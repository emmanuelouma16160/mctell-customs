
-- ============================================================
-- MCTELL CUSTOMS
-- ROLLBACK-ONLY PUBLIC CATALOGUE VERIFICATION
--
-- Execute the ENTIRE file in Supabase SQL Editor.
-- Never replace ROLLBACK with COMMIT.
-- ============================================================

begin;

-- ============================================================
-- 1. CREATE ISOLATED TEMPORARY TEST FIXTURES
-- ============================================================

do $fixture$

declare

    v_category uuid := gen_random_uuid();

    v_inactive_category uuid := gen_random_uuid();

    v_brand uuid := gen_random_uuid();

    v_inactive_brand uuid := gen_random_uuid();

    v_suffix text :=
        replace(gen_random_uuid()::text, '-', '');

    v_product uuid;

    v_variant uuid;

    v_state text;

    v_active boolean;

    v_category_id uuid;

    v_brand_id uuid;

    v_stock integer;

begin

    perform set_config(
        'mctell.test_suffix',
        v_suffix,
        true
    );

    insert into public.categories (
        id,
        name,
        slug,
        is_active
    )
    values
    (
        v_category,
        'Rollback category ' || v_suffix,
        'rollback-category-' || v_suffix,
        true
    ),
    (
        v_inactive_category,
        'Inactive rollback category ' || v_suffix,
        'rollback-hidden-category-' || v_suffix,
        false
    );

    insert into public.brands (
        id,
        name,
        slug,
        is_active
    )
    values
    (
        v_brand,
        'Rollback brand ' || v_suffix,
        'rollback-brand-' || v_suffix,
        true
    ),
    (
        v_inactive_brand,
        'Inactive rollback brand ' || v_suffix,
        'rollback-hidden-brand-' || v_suffix,
        false
    );

    foreach v_state in array array[

        'in-stock',

        'low-stock',

        'out-of-stock',

        'inactive-product',

        'inactive-variant',

        'inactive-category',

        'inactive-brand',

        'no-brand',

        'no-variant',

        'archived',

        'missing-inventory'

    ]

    loop

        v_product := gen_random_uuid();

        v_variant := gen_random_uuid();

        v_active :=
            v_state not in (
                'inactive-product',
                'archived'
            );

        v_category_id :=
            case

                when v_state = 'inactive-category'

                    then v_inactive_category

                else v_category

            end;

        v_brand_id :=
            case

                when v_state = 'inactive-brand'

                    then v_inactive_brand

                when v_state = 'no-brand'

                    then null

                else v_brand

            end;

        insert into public.products (

            id,

            category_id,

            brand_id,

            name,

            slug,

            short_description,

            is_active

        )

        values (

            v_product,

            v_category_id,

            v_brand_id,

            'Rollback test ' || v_state,

            'rollback-' || v_state || '-' || v_suffix,

            'Temporary verification fixture',

            v_active

        );

        if v_state <> 'no-variant' then

            insert into public.product_variants (

                id,

                product_id,

                sku,

                variant_name,

                retail_price,

                sale_price,

                minimum_bulk_quantity,

                is_active

            )

            values (

                v_variant,

                v_product,

                'TEST-' || v_state || '-' || v_suffix,

                'Standard',

                2500.00,

                2000.00,

                10,

                v_state <> 'inactive-variant'

            );

            v_stock :=
                case

                    when v_state = 'low-stock'
                        then 5

                    when v_state = 'out-of-stock'
                        then 5

                    else 20

                end;

            update public.inventory_levels

            set

                on_hand = v_stock,

                reserved =
                    case

                        when v_state = 'out-of-stock'
                            then 5

                        else 0

                    end,

                low_stock_threshold = 5

            where variant_id = v_variant;

            if not found then

                raise exception
                    'FAIL: Inventory initialization missing';

            end if;

            if v_state = 'missing-inventory' then

                delete from public.inventory_levels

                where variant_id = v_variant;

            end if;

            insert into public.bulk_price_tiers (

                variant_id,

                minimum_quantity,

                unit_price

            )

            values (

                v_variant,

                10,

                1800.00

            );

            insert into public.product_images (

                product_id,

                variant_id,

                cloudinary_asset_id,

                cloudinary_public_id,

                cloudinary_version,

                width,

                height,

                format,

                bytes,

                alt_text,

                sort_order

            )

            values (

                v_product,

                v_variant,

                gen_random_uuid()::text,

                'rollback-tests/' ||
                    v_state || '-' || v_suffix,

                1,

                800,

                800,

                'jpg',

                10000,

                'Temporary product photograph',

                1

            );

        end if;

        if v_state = 'archived' then

            update public.products

            set

                archived_at = clock_timestamp(),

                is_active = false

            where id = v_product;

        end if;

    end loop;

end;

$fixture$;

-- ============================================================
-- 2. SIMULATE AN ANONYMOUS STOREFRONT VISITOR
-- ============================================================

select set_config(

    'request.jwt.claims',

    '{"role":"anon"}',

    true

);

select set_config(

    'request.jwt.claim.sub',

    '',

    true

);

set local role anon;

-- ============================================================
-- 3. ASSERT ANONYMOUS PUBLIC CATALOGUE BEHAVIOUR
-- ============================================================

do $verification$

declare

    v_suffix text :=
        current_setting('mctell.test_suffix');

    v_count integer;

    v_status text;

    v_price numeric;

    v_cover text;

    v_state text;

begin

    if current_user <> 'anon'
       or auth.uid() is not null then

        raise exception
            'FAIL: Anonymous simulation is invalid';

    end if;

    -- Exactly five published products should be visible.

    select count(*)

    into v_count

    from public.storefront_products

    where slug like
        'rollback-%-' || v_suffix;

    if v_count <> 5 then

        raise exception

            'FAIL: Expected 5 visible products, got %',

            v_count;

    end if;

    -- Verify hidden publication scenarios.

    foreach v_state in array array[

        'inactive-product',

        'inactive-variant',

        'inactive-category',

        'inactive-brand',

        'no-variant',

        'archived'

    ]

    loop

        if exists (

            select 1

            from public.storefront_products

            where slug =
                'rollback-' || v_state || '-' || v_suffix

        ) then

            raise exception

                'FAIL: Hidden product exposed: %',

                v_state;

        end if;

    end loop;

    -- Verify in-stock status.

    select availability_status

    into v_status

    from public.storefront_products

    where slug =
        'rollback-in-stock-' || v_suffix;

    if v_status is distinct from 'in_stock' then

        raise exception
            'FAIL: In-stock classification';

    end if;

    -- Verify low-stock status.

    select availability_status

    into v_status

    from public.storefront_products

    where slug =
        'rollback-low-stock-' || v_suffix;

    if v_status is distinct from 'low_stock' then

        raise exception
            'FAIL: Low-stock classification';

    end if;

    -- Verify reserved stock is not available.

    select availability_status

    into v_status

    from public.storefront_products

    where slug =
        'rollback-out-of-stock-' || v_suffix;

    if v_status is distinct from 'out_of_stock' then

        raise exception
            'FAIL: Out-of-stock classification';

    end if;

    -- Verify missing inventory fails closed.

    select availability_status

    into v_status

    from public.storefront_products

    where slug =
        'rollback-missing-inventory-' || v_suffix;

    if v_status is distinct from 'unavailable' then

        raise exception
            'FAIL: Missing inventory classification';

    end if;

    -- Verify products without brands remain visible.

    if not exists (

        select 1

        from public.storefront_products

        where slug =
            'rollback-no-brand-' || v_suffix

        and brand_id is null

    ) then

        raise exception
            'FAIL: Optional brand behaviour';

    end if;

    -- Verify effective sale pricing.

    select minimum_effective_price

    into v_price

    from public.storefront_products

    where slug =
        'rollback-in-stock-' || v_suffix;

    if v_price is distinct from 2000.00 then

        raise exception
            'FAIL: Effective selling price';

    end if;

    -- Verify public cover photograph.

    select cover_cloudinary_public_id

    into v_cover

    from public.storefront_products

    where slug =
        'rollback-in-stock-' || v_suffix;

    if v_cover is distinct from
        'rollback-tests/in-stock-' || v_suffix then

        raise exception
            'FAIL: Cover photograph selection';

    end if;

    -- Verify public wholesale pricing.

    if not exists (

        select 1

        from public.storefront_bulk_price_tiers t

        join public.storefront_variants v

            on v.variant_id = t.variant_id

        where v.sku =
            'TEST-in-stock-' || v_suffix

        and t.minimum_quantity = 10

        and t.unit_price = 1800.00

    ) then

        raise exception
            'FAIL: Public wholesale pricing';

    end if;

    -- Verify hidden products cannot be retrieved
    -- through the underlying product table.

    foreach v_state in array array[

        'inactive-product',

        'inactive-category',

        'inactive-brand',

        'archived'

    ]

    loop

        if exists (

            select 1

            from public.products

            where slug =
                'rollback-' || v_state || '-' || v_suffix

        ) then

            raise exception

                'FAIL: Underlying product exposure: %',

                v_state;

        end if;

    end loop;

    -- Verify only eligible fixture variants are exposed.

    select count(*)

    into v_count

    from public.product_variants

    where sku like 'TEST-%-' || v_suffix;

    if v_count <> 5 then

        raise exception

            'FAIL: Expected 5 visible base variants, got %',

            v_count;

    end if;

    select count(*)

    into v_count

    from public.storefront_variants

    where sku like 'TEST-%-' || v_suffix;

    if v_count <> 5 then

        raise exception
            'FAIL: Public variant visibility';

    end if;

    -- Verify underlying image visibility.

    select count(*)

    into v_count

    from public.product_images

    where cloudinary_public_id like
        'rollback-tests/%-' || v_suffix;

    if v_count <> 5 then

        raise exception
            'FAIL: Underlying image visibility';

    end if;

    -- Verify public gallery visibility.

    select count(*)

    into v_count

    from public.storefront_product_images

    where cloudinary_public_id like
        'rollback-tests/%-' || v_suffix;

    if v_count <> 5 then

        raise exception
            'FAIL: Public gallery visibility';

    end if;

    -- Verify confidential inventory cannot be read.

    if has_table_privilege(

        current_user,

        'public.inventory_levels',

        'SELECT'

    ) then

        raise exception
            'FAIL: Private inventory SELECT granted';

    end if;

    begin

        perform 1
        from public.inventory_levels
        limit 1;

        raise exception
            'FAIL: Anonymous inventory read succeeded';

    exception

        when insufficient_privilege then
            null;

    end;

    -- Verify financial information cannot be retrieved.

    begin

        perform 1
        from public.variant_costs
        limit 1;

        raise exception
            'FAIL: Anonymous cost read succeeded';

    exception

        when insufficient_privilege then
            null;

    end;

    -- Verify anonymous financial summary denial.

    begin

        perform public.admin_cost_summary();

        raise exception
            'FAIL: Anonymous financial summary succeeded';

    exception

        when insufficient_privilege then
            null;

    end;

    -- Verify public views cannot be modified.

    begin

        update public.storefront_products

        set name = 'Unauthorized change'

        where slug =
            'rollback-in-stock-' || v_suffix;

        raise exception
            'FAIL: Public view update succeeded';

    exception

        when insufficient_privilege then
            null;

    end;

end;

$verification$;

-- ============================================================
-- 4. DISPLAY SUCCESSFUL PUBLIC TEST RESULTS
-- ============================================================

select

    name,

    minimum_retail_price,

    minimum_effective_price,

    availability_status,

    is_in_stock,

    variant_count

from public.storefront_products

where slug like

    'rollback-%-' ||
        current_setting('mctell.test_suffix')

order by name;

-- ============================================================
-- 5. REMOVE ALL TEMPORARY FIXTURES
-- ============================================================

rollback;

-- ============================================================
-- END OF VERIFICATION
-- ============================================================