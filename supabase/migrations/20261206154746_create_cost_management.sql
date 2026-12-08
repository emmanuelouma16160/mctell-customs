-- MCTELLS CUSTOMS
-- PHASE 6D.4B: COST MANAGEMENT AND PROFITABILITY


-- 1. CONFIDENTIAL PURCHASE COSTS

alter table public.variant_costs
enable row level security;

revoke all on public.variant_costs
from public, anon, authenticated;

grant select on public.variant_costs
to authenticated;

create policy "Cost management owner read"
on public.variant_costs
for select
to authenticated
using ((select private.can_manage_catalogue()));

create policy "Cost management mandatory owner restriction"
on public.variant_costs
as restrictive
for select
to authenticated
using ((select private.can_manage_catalogue()));


-- 2. PERMANENT COST CHANGE HISTORY

create table public.variant_cost_history (

    id uuid primary key,

    variant_id uuid not null
        references public.product_variants(id)
        on delete restrict,

    previous_cost numeric(12,2),

    previous_updated_at timestamptz,

    new_cost numeric(12,2) not null
        check (new_cost > 0),

    note text not null
        check (
            char_length(trim(note))
            between 1 and 500
        ),

    performed_by uuid not null,

    created_at timestamptz not null default now()

);

create index variant_cost_history_listing_idx
on public.variant_cost_history(
    variant_id,
    created_at desc,
    id desc
);

alter table public.variant_cost_history
enable row level security;

revoke all on public.variant_cost_history
from public, anon, authenticated;

grant select on public.variant_cost_history
to authenticated;

create policy "Owner reads cost history"
on public.variant_cost_history
for select
to authenticated
using ((select private.can_manage_catalogue()));


-- 3. TRANSACTIONAL COST UPDATE

create function private.save_variant_unit_cost(

    p_variant_id uuid,

    p_expected_updated_at timestamptz,

    p_unit_cost numeric,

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

    v_archived_at timestamptz;

    v_old_cost numeric;

    v_old_version timestamptz;

    v_request public.variant_cost_history%rowtype;

begin

    -- Verify current owner authorization

    if v_actor is null

       or not coalesce(
           private.can_manage_catalogue(),
           false
       ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;


    -- Validate identifiers and monetary precision

    if p_variant_id is null
       or p_request_id is null
       or p_unit_cost is null
       or p_unit_cost not between
            0.01 and 9999999999.99
       or p_unit_cost <> round(p_unit_cost, 2)
       or p_note is null
       or char_length(trim(p_note))
            not between 1 and 500 then

        raise exception
            'Invalid purchase cost or adjustment note'
        using errcode = '22023';

    end if;


    -- Serialize retries using the request identifier

    perform pg_advisory_xact_lock(
        hashtextextended(
            'variant-cost:' || p_request_id::text,
            0
        )
    );


    -- Check whether this request already succeeded

    select *
    into v_request
    from public.variant_cost_history
    where id = p_request_id;

    if found then

        if v_request.variant_id
               is distinct from p_variant_id

           or v_request.performed_by
               is distinct from v_actor

           or v_request.new_cost
               is distinct from p_unit_cost

           or v_request.note
               is distinct from trim(p_note)

           or v_request.previous_updated_at
               is distinct from p_expected_updated_at then

            raise exception 'COST_REQUEST_CONFLICT'
            using errcode = 'P0001';

        end if;

        return p_request_id;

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
            'Restore this product before updating its cost'
        using errcode = '22023';

    end if;


    -- Retrieve the current cost and version

    select unit_cost, updated_at
    into v_old_cost, v_old_version
    from public.variant_costs
    where variant_id = p_variant_id
    for update;

    if v_old_version
       is distinct from p_expected_updated_at then

        raise exception 'COST_VERSION_CONFLICT'
        using errcode = 'P0001';

    end if;

    if v_old_cost = p_unit_cost then

        raise exception 'The purchase cost is unchanged'
        using errcode = '22023';

    end if;


    -- Create or update the current cost

    insert into public.variant_costs (
        variant_id,
        unit_cost
    )
    values (
        p_variant_id,
        p_unit_cost
    )
    on conflict (variant_id)
    do update set

        unit_cost = excluded.unit_cost,

        updated_at = clock_timestamp();


    -- Record the audit history in the same transaction

    insert into public.variant_cost_history (

        id,
        variant_id,
        previous_cost,
        previous_updated_at,
        new_cost,
        note,
        performed_by

    )
    values (

        p_request_id,
        p_variant_id,
        v_old_cost,
        v_old_version,
        p_unit_cost,
        trim(p_note),
        v_actor

    );

    return p_request_id;

end;

$$;


-- 4. PUBLIC RPC WRAPPER

create function public.save_variant_unit_cost(

    p_variant_id uuid,

    p_expected_updated_at timestamptz,

    p_unit_cost numeric,

    p_note text,

    p_request_id uuid

)
returns uuid
language sql
security invoker
set search_path = ''
as $$

    select private.save_variant_unit_cost(

        p_variant_id,

        p_expected_updated_at,

        p_unit_cost,

        p_note,

        p_request_id

    );

$$;


revoke all on function
private.save_variant_unit_cost(
    uuid,timestamptz,numeric,text,uuid
)
from public, anon, authenticated;

revoke all on function
public.save_variant_unit_cost(
    uuid,timestamptz,numeric,text,uuid
)
from public, anon, authenticated;

grant execute on function
private.save_variant_unit_cost(
    uuid,timestamptz,numeric,text,uuid
)
to authenticated;

grant execute on function
public.save_variant_unit_cost(
    uuid,timestamptz,numeric,text,uuid
)
to authenticated;


-- 5. PRIVATE FINANCIAL REPORTING VIEW

create view public.admin_variant_profitability

with (
    security_invoker = true,
    security_barrier = true
)

as

select

    i.variant_id,

    i.product_id,

    i.product_name,

    i.variant_name,

    i.sku,

    i.variant_is_active,

    i.product_is_active,

    i.archived_at,

    i.on_hand,

    i.reserved,

    i.available,


    -- Prices and confidential purchase cost

    v.retail_price::text
        as retail_price,

    v.sale_price::text
        as sale_price,

    coalesce(
        v.sale_price,
        v.retail_price
    )::text as effective_price,

    c.unit_cost::text
        as unit_cost,

    c.updated_at
        as cost_updated_at,

    (c.unit_cost is not null)
        as has_cost,


    -- Profit per unit at normal retail price

    round(
        v.retail_price - c.unit_cost,
        2
    )::text as retail_profit_per_unit,


    -- Profit per unit at effective selling price

    round(
        coalesce(v.sale_price, v.retail_price)
        - c.unit_cost,
        2
    )::text as gross_profit_per_unit,


    -- Gross profit margin

    round(

        (
            coalesce(v.sale_price, v.retail_price)
            - c.unit_cost
        ) * 100

        / nullif(
            coalesce(v.sale_price, v.retail_price),
            0
        ),

        2

    )::text as gross_margin_pct,


    -- Markup on purchase cost

    round(

        (
            coalesce(v.sale_price, v.retail_price)
            - c.unit_cost
        ) * 100

        / nullif(c.unit_cost, 0),

        2

    )::text as markup_pct,


    -- Warning when selling below recorded cost

    coalesce(

        coalesce(v.sale_price, v.retail_price)
        < c.unit_cost,

        false

    ) as below_cost,


    -- Current physical inventory at recorded cost

    round(
        i.on_hand * c.unit_cost,
        2
    )::text as physical_cost_value,


    -- Potential revenue from available stock

    round(
        i.available
        * coalesce(v.sale_price, v.retail_price),
        2
    )::text as potential_revenue,


    -- Potential gross profit from available stock

    round(

        i.available * (
            coalesce(v.sale_price, v.retail_price)
            - c.unit_cost
        ),

        2

    )::text as potential_gross_profit


from public.admin_inventory_overview i

join public.product_variants v
    on v.id = i.variant_id

left join public.variant_costs c
    on c.variant_id = i.variant_id

where (
    select private.can_manage_catalogue()
);


revoke all on public.admin_variant_profitability
from public, anon, authenticated;

grant select on public.admin_variant_profitability
to authenticated;


-- 6. CATALOGUE-WIDE FINANCIAL SUMMARY

create function public.admin_cost_summary()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$

declare

    v_summary jsonb;

begin

    if not coalesce(
        private.can_manage_catalogue(),
        false
    ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;


    select jsonb_build_object(

        'known_physical_cost',

        round(
            coalesce(
                sum(physical_cost_value::numeric)
                filter (where archived_at is null),
                0
            ),
            2
        )::text,


        'uncosted_physical_units',

        coalesce(
            sum(on_hand)
            filter (
                where archived_at is null
                and not has_cost
            ),
            0
        )::text,


        'potential_revenue',

        round(
            coalesce(
                sum(potential_revenue::numeric)
                filter (
                    where archived_at is null
                    and variant_is_active
                ),
                0
            ),
            2
        )::text,


        'known_potential_profit',

        round(
            coalesce(
                sum(potential_gross_profit::numeric)
                filter (
                    where archived_at is null
                    and variant_is_active
                    and has_cost
                ),
                0
            ),
            2
        )::text,


        'uncosted_available_units',

        coalesce(
            sum(available)
            filter (
                where archived_at is null
                and variant_is_active
                and not has_cost
            ),
            0
        )::text,


        'missing_cost_skus',

        count(*)
        filter (
            where archived_at is null
            and not has_cost
        ),


        'below_cost_skus',

        count(*)
        filter (
            where archived_at is null
            and variant_is_active
            and below_cost
        ),


        'archived_known_cost',

        round(
            coalesce(
                sum(physical_cost_value::numeric)
                filter (
                    where archived_at is not null
                ),
                0
            ),
            2
        )::text,


        'archived_uncosted_units',

        coalesce(
            sum(on_hand)
            filter (
                where archived_at is not null
                and not has_cost
            ),
            0
        )::text

    )

    into v_summary

    from public.admin_variant_profitability;


    return v_summary;

end;

$$;


revoke all on function public.admin_cost_summary()
from public, anon, authenticated;

grant execute on function public.admin_cost_summary()
to authenticated;