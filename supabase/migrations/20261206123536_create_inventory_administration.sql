-- MCTELLS CUSTOMS
-- PHASE 6D.4A: INVENTORY ADMINISTRATION


-- ==================================================
-- 1. SECURE ADMINISTRATIVE INVENTORY VIEW
-- ==================================================

create view public.admin_inventory_overview

with (security_invoker = true)

as

select

    i.variant_id,

    v.product_id,

    p.name as product_name,

    v.variant_name,

    v.sku,

    v.is_active as variant_is_active,

    p.is_active as product_is_active,

    p.archived_at,

    i.on_hand,

    i.reserved,

    i.available,

    i.low_stock_threshold,

    i.updated_at,

    (
        i.available <= i.low_stock_threshold
    ) as is_low_stock

from public.inventory_levels i

join public.product_variants v
    on v.id = i.variant_id

join public.products p
    on p.id = v.product_id

where (
    select private.can_manage_catalogue()
);


revoke all on public.admin_inventory_overview
from public, anon, authenticated;

grant select on public.admin_inventory_overview
to authenticated;


-- ==================================================
-- 2. STOCK MOVEMENT HISTORY INDEX
-- ==================================================

create index if not exists
    stock_movements_admin_history_idx

on public.stock_movements (
    variant_id,
    created_at desc,
    id desc
);


-- ==================================================
-- 3. ADMINISTRATIVE STOCK ADJUSTMENT FUNCTION
-- ==================================================

create function public.admin_record_stock_movement(

    p_variant_id uuid,

    p_delta integer,

    p_reason text,

    p_note text,

    p_request_id uuid

)

returns uuid

language plpgsql

security invoker

set search_path = ''

as $$

declare

    v_archived_at timestamptz;

    v_on_hand integer;

    v_reserved integer;

begin

    -- Authorize the active owner

    if not coalesce(
        private.can_manage_catalogue(),
        false
    ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;


    -- Validate request identifiers and quantity

    if p_variant_id is null
       or p_request_id is null
       or p_delta is null
       or p_delta = 0
       or p_delta not between -1000000000
                          and 1000000000 then

        raise exception 'Invalid stock adjustment'
        using errcode = '22023';

    end if;


    -- Validate the adjustment reason

    if p_reason is null
       or p_reason not in (

           'opening_stock',
           'purchase',
           'return',
           'damage',
           'external_sale',
           'correction'

       ) then

        raise exception 'Invalid stock movement reason'
        using errcode = '22023';

    end if;


    -- Validate stock direction

    if p_reason in (
        'opening_stock',
        'purchase',
        'return'
    )
    and p_delta <= 0 then

        raise exception
            'This reason requires a stock increase'
        using errcode = '22023';

    end if;


    if p_reason in (
        'damage',
        'external_sale'
    )
    and p_delta >= 0 then

        raise exception
            'This reason requires a stock decrease'
        using errcode = '22023';

    end if;


    -- Require a meaningful audit note

    if p_note is null
       or char_length(trim(p_note))
          not between 1 and 500 then

        raise exception
            'A stock movement note is required'
        using errcode = '22023';

    end if;


    -- Lock the parent product

    select p.archived_at

    into v_archived_at

    from public.products p

    join public.product_variants v
        on v.product_id = p.id

    where v.id = p_variant_id

    for update of p;


    if not found then

        raise exception 'Product variant not found'
        using errcode = '22023';

    end if;


    -- Protect archived inventory

    if v_archived_at is not null then

        raise exception
            'Restore the archived product before adjusting stock'
        using errcode = '22023';

    end if;


    -- Lock the existing inventory record

    select
        i.on_hand,
        i.reserved

    into
        v_on_hand,
        v_reserved

    from public.inventory_levels i

    where i.variant_id = p_variant_id

    for update;


    if not found then

        raise exception 'Inventory record not found'
        using errcode = '22023';

    end if;


    -- Opening stock is allowed only at initialization.
    -- Existing request IDs can be safely retried.

    if p_reason = 'opening_stock'

       and not exists (

           select 1

           from public.stock_movements

           where id = p_request_id

       )

       and (

           v_on_hand <> 0

           or v_reserved <> 0

           or exists (

               select 1

               from public.stock_movements

               where variant_id = p_variant_id

           )

       ) then

        raise exception
            'Opening stock has already been initialized. Use a purchase or correction instead.'
        using errcode = '22023';

    end if;


    -- Reuse our existing transactional stock function

    perform public.adjust_stock(

        p_variant_id,

        p_delta,

        p_reason,

        trim(p_note),

        p_request_id

    );


    -- Confirm that the movement exists

    if not exists (

        select 1

        from public.stock_movements

        where id = p_request_id

        and variant_id = p_variant_id

        and quantity_delta = p_delta

        and reason = p_reason

    ) then

        raise exception
            'Stock movement could not be confirmed';

    end if;


    return p_request_id;

end;

$$;


revoke all on function
public.admin_record_stock_movement(
    uuid,
    integer,
    text,
    text,
    uuid
)
from public, anon, authenticated;


grant execute on function
public.admin_record_stock_movement(
    uuid,
    integer,
    text,
    text,
    uuid
)
to authenticated;


-- ==================================================
-- 4. UPDATE LOW-STOCK THRESHOLDS
-- ==================================================

create function public.admin_set_low_stock_threshold(

    p_variant_id uuid,

    p_expected_threshold integer,

    p_new_threshold integer

)

returns integer

language plpgsql

security invoker

set search_path = ''

as $$

declare

    v_archived_at timestamptz;

    v_current_threshold integer;

begin

    if not coalesce(
        private.can_manage_catalogue(),
        false
    ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;


    if p_variant_id is null
       or p_expected_threshold is null
       or p_new_threshold is null
       or p_new_threshold not between 0 and 1000000000 then

        raise exception
            'Invalid low-stock threshold'
        using errcode = '22023';

    end if;


    -- Lock and verify the parent product

    select p.archived_at

    into v_archived_at

    from public.products p

    join public.product_variants v
        on v.product_id = p.id

    where v.id = p_variant_id

    for update of p;


    if not found then

        raise exception 'Product variant not found'
        using errcode = '22023';

    end if;


    if v_archived_at is not null then

        raise exception
            'Restore this product before changing its inventory settings'
        using errcode = '22023';

    end if;


    -- Lock the inventory record

    select low_stock_threshold

    into v_current_threshold

    from public.inventory_levels

    where variant_id = p_variant_id

    for update;


    if not found then

        raise exception 'Inventory record not found'
        using errcode = '22023';

    end if;


    -- Safely accept a repeated confirmed value

    if v_current_threshold = p_new_threshold then

        return v_current_threshold;

    end if;


    -- Prevent overwriting another administrator's changes

    if v_current_threshold
       is distinct from p_expected_threshold then

        raise exception 'THRESHOLD_VERSION_CONFLICT'
        using errcode = 'P0001';

    end if;


    update public.inventory_levels

    set low_stock_threshold = p_new_threshold

    where variant_id = p_variant_id;


    return p_new_threshold;

end;

$$;


revoke all on function
public.admin_set_low_stock_threshold(
    uuid,
    integer,
    integer
)
from public, anon, authenticated;


grant execute on function
public.admin_set_low_stock_threshold(
    uuid,
    integer,
    integer
)
to authenticated;