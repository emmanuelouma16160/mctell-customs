
-- ==================================================
-- MCTELLS CUSTOMS
-- Inventory and Stock Management
-- ==================================================

-- 1. Inventory balances per product variant

create table public.inventory_levels (
    variant_id uuid primary key
        references public.product_variants(id)
        on delete restrict,

    on_hand integer not null default 0
        check (on_hand between 0 and 1000000000),

    reserved integer not null default 0
        check (reserved >= 0),

    available integer generated always as
        (on_hand - reserved) stored,

    low_stock_threshold integer not null default 5
        check (low_stock_threshold >= 0),

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint reserved_stock_limit
        check (reserved <= on_hand)
);


-- 2. Stock movement history

create table public.stock_movements (
    id uuid primary key,

    variant_id uuid not null
        references public.product_variants(id)
        on delete restrict,

    quantity_delta integer not null
        check (quantity_delta <> 0),

    reason text not null
        check (
            reason in (
                'opening_stock',
                'purchase',
                'return',
                'damage',
                'external_sale',
                'correction'
            )
        ),

    note text not null
        check (
            char_length(trim(note)) between 1 and 500
        ),

    on_hand_after integer not null
        check (on_hand_after >= 0),

    performed_by uuid
        references auth.users(id)
        on delete set null,

    created_at timestamptz not null default now()
);


-- 3. Private purchase costs

create table public.variant_costs (
    variant_id uuid primary key
        references public.product_variants(id)
        on delete restrict,

    unit_cost numeric(12, 2) not null
        check (
            unit_cost between 0 and 9999999999.99
        ),

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()
);


-- 4. Database indexes

create index stock_movements_variant_date_idx
on public.stock_movements (
    variant_id,
    created_at desc
);

create index stock_movements_actor_idx
on public.stock_movements (performed_by);

create index inventory_low_stock_idx
on public.inventory_levels (available)
where available <= low_stock_threshold;


-- 5. Automatic update timestamps

create trigger update_inventory_timestamp
before update on public.inventory_levels
for each row
execute function private.update_catalogue_timestamp();

create trigger update_variant_costs_timestamp
before update on public.variant_costs
for each row
execute function private.update_catalogue_timestamp();


-- 6. Create inventory automatically for new SKUs

create function private.initialize_inventory_level()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin

    insert into public.inventory_levels (variant_id)
    values (new.id)
    on conflict (variant_id) do nothing;

    return new;

end;
$$;

revoke all
on function private.initialize_inventory_level()
from public, anon, authenticated;

create trigger on_product_variant_created
after insert on public.product_variants
for each row
execute function private.initialize_inventory_level();


-- 7. Create inventory for any existing variants

insert into public.inventory_levels (variant_id)
select id
from public.product_variants
on conflict (variant_id) do nothing;


-- 8. Enable Row Level Security

alter table public.inventory_levels
enable row level security;

alter table public.stock_movements
enable row level security;

alter table public.variant_costs
enable row level security;


-- 9. Remove default permissions

revoke all
on public.inventory_levels,
   public.stock_movements,
   public.variant_costs
from public, anon, authenticated;


-- 10. Grant limited authenticated permissions

grant select
on public.inventory_levels,
   public.stock_movements,
   public.variant_costs
to authenticated;

grant update (low_stock_threshold)
on public.inventory_levels
to authenticated;

grant insert, update
on public.variant_costs
to authenticated;


-- 11. Owner inventory access policies

create policy "Owner reads inventory"
on public.inventory_levels
for select
to authenticated
using (
    (select private.can_manage_catalogue())
);

create policy "Owner updates stock threshold"
on public.inventory_levels
for update
to authenticated
using (
    (select private.can_manage_catalogue())
)
with check (
    (select private.can_manage_catalogue())
);

create policy "Owner reads stock movements"
on public.stock_movements
for select
to authenticated
using (
    (select private.can_manage_catalogue())
);

create policy "Owner manages private costs"
on public.variant_costs
for all
to authenticated
using (
    (select private.can_manage_catalogue())
)
with check (
    (select private.can_manage_catalogue())
);


-- 12. Secure transactional stock adjustment

create function private.adjust_stock(
    p_variant_id uuid,
    p_delta integer,
    p_reason text,
    p_note text,
    p_request_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_actor uuid := auth.uid();

    v_inventory public.inventory_levels%rowtype;

    v_existing public.stock_movements%rowtype;

    v_new_stock bigint;

begin

    -- Verify current administrative permission

    if v_actor is null or not exists (
        select 1
        from public.staff_members
        where user_id = v_actor
        and role = 'owner'
        and is_active = true
    ) then

        raise exception 'Inventory access denied'
        using errcode = '42501';

    end if;


    -- Validate required inputs

    if p_variant_id is null
       or p_request_id is null
       or p_delta is null
       or p_delta = 0 then

        raise exception 'Invalid stock adjustment'
        using errcode = '22023';

    end if;


    -- Validate movement reason

    if p_reason is null or p_reason not in (
        'opening_stock',
        'purchase',
        'return',
        'damage',
        'external_sale',
        'correction'
    ) then

        raise exception 'Invalid movement reason'
        using errcode = '22023';

    end if;


    -- Validate movement direction

    if (
        p_reason in (
            'opening_stock',
            'purchase',
            'return'
        )
        and p_delta < 0
    ) or (
        p_reason in ('damage', 'external_sale')
        and p_delta > 0
    ) then

        raise exception 'Invalid movement direction'
        using errcode = '22023';

    end if;


    -- Require an adjustment explanation

    if p_note is null
       or char_length(trim(p_note)) not between 1 and 500 then

        raise exception 'A valid stock movement note is required'
        using errcode = '22023';

    end if;


    -- Lock this SKU's inventory row

    select *
    into v_inventory
    from public.inventory_levels
    where variant_id = p_variant_id
    for update;

    if not found then

        raise exception 'Inventory record not found'
        using errcode = '22023';

    end if;


    -- Prevent duplicate stock adjustments

    select *
    into v_existing
    from public.stock_movements
    where id = p_request_id;

    if found then

        if v_existing.variant_id = p_variant_id
           and v_existing.quantity_delta = p_delta
           and v_existing.reason = p_reason
           and v_existing.note = trim(p_note)
           and v_existing.performed_by = v_actor then

            return p_request_id;

        end if;

        raise exception 'Request ID already used'
        using errcode = '22023';

    end if;


    -- Calculate the new physical stock

    v_new_stock :=
        v_inventory.on_hand::bigint
        + p_delta::bigint;


    -- Reject impossible stock balances

    if v_new_stock < v_inventory.reserved
       or v_new_stock > 1000000000 then

        raise exception
            'Adjustment would create an invalid stock balance'
        using errcode = '23514';

    end if;


    -- Update inventory

    update public.inventory_levels
    set on_hand = v_new_stock::integer
    where variant_id = p_variant_id;


    -- Record the inventory movement

    insert into public.stock_movements (
        id,
        variant_id,
        quantity_delta,
        reason,
        note,
        on_hand_after,
        performed_by
    )
    values (
        p_request_id,
        p_variant_id,
        p_delta,
        p_reason,
        trim(p_note),
        v_new_stock::integer,
        v_actor
    );

    return p_request_id;

end;
$$;


-- 13. Restrict execution of the private function

revoke all
on function private.adjust_stock(
    uuid, integer, text, text, uuid
)
from public, anon, authenticated;

grant execute
on function private.adjust_stock(
    uuid, integer, text, text, uuid
)
to authenticated;


-- 14. Public RPC wrapper for Next.js

create function public.adjust_stock(
    p_variant_id uuid,
    p_delta integer,
    p_reason text,
    p_note text,
    p_request_id uuid
)
returns uuid
language sql
security invoker
set search_path = ''
as $$
    select private.adjust_stock(
        p_variant_id,
        p_delta,
        p_reason,
        p_note,
        p_request_id
    );
$$;

revoke all
on function public.adjust_stock(
    uuid, integer, text, text, uuid
)
from public, anon, authenticated;

grant execute
on function public.adjust_stock(
    uuid, integer, text, text, uuid
)
to authenticated;
