
-- ============================================================
-- MCTELL CUSTOMS
-- PHASE 7A.4 AND 7A.5
-- SECURE PUBLIC CATALOGUE AND AVAILABILITY
-- ============================================================

-- ============================================================
-- 1. STRENGTHEN EXISTING PUBLIC PRODUCT VISIBILITY
-- ============================================================

alter policy "Public can read active products"
on public.products
to anon, authenticated
using (

    is_active = true

    and archived_at is null

    and exists (
        select 1
        from public.categories c
        where c.id = products.category_id
        and c.is_active = true
    )

    and (
        brand_id is null

        or exists (
            select 1
            from public.brands b
            where b.id = products.brand_id
            and b.is_active = true
        )
    )

);

-- ============================================================
-- 2. STRENGTHEN PUBLIC VARIANT VISIBILITY
-- ============================================================

alter policy "Public can read active variants"
on public.product_variants
to anon, authenticated
using (

    is_active = true

    and exists (
        select 1

        from public.products p

        where p.id = product_variants.product_id

        and p.is_active = true

        and p.archived_at is null

        and exists (
            select 1
            from public.categories c
            where c.id = p.category_id
            and c.is_active = true
        )

        and (
            p.brand_id is null

            or exists (
                select 1
                from public.brands b
                where b.id = p.brand_id
                and b.is_active = true
            )
        )
    )

);

-- ============================================================
-- 3. STRENGTHEN PUBLIC PRODUCT IMAGE VISIBILITY
-- ============================================================

alter policy "Public reads published product images"
on public.product_images
to anon, authenticated
using (

    exists (
        select 1

        from public.products p

        where p.id = product_images.product_id

        and p.is_active = true

        and p.archived_at is null

        and exists (
            select 1
            from public.categories c
            where c.id = p.category_id
            and c.is_active = true
        )

        and (
            p.brand_id is null

            or exists (
                select 1
                from public.brands b
                where b.id = p.brand_id
                and b.is_active = true
            )
        )
    )

    and (
        variant_id is null

        or exists (
            select 1

            from public.product_variants v

            where v.id = product_images.variant_id

            and v.product_id =
                product_images.product_id

            and v.is_active = true
        )
    )

);

-- ============================================================
-- 4. STRENGTHEN PUBLIC WHOLESALE TIER VISIBILITY
-- ============================================================

alter policy "Public can read available bulk tiers"
on public.bulk_price_tiers
to anon, authenticated
using (

    exists (
        select 1

        from public.product_variants v

        join public.products p
            on p.id = v.product_id

        where v.id = bulk_price_tiers.variant_id

        and v.is_active = true

        and p.is_active = true

        and p.archived_at is null

        and exists (
            select 1
            from public.categories c
            where c.id = p.category_id
            and c.is_active = true
        )

        and (
            p.brand_id is null

            or exists (
                select 1
                from public.brands b
                where b.id = p.brand_id
                and b.is_active = true
            )
        )
    )

);

-- ============================================================
-- 5. PUBLIC CATEGORY CONTRACT
-- ============================================================

create view public.storefront_categories

with (
    security_invoker = true,
    security_barrier = true
)

as

select
    c.id,
    c.name,
    c.slug,
    c.description,
    c.image_path,
    c.parent_id,
    c.sort_order

from public.categories c

where c.is_active = true;

-- ============================================================
-- 6. PUBLIC BRAND CONTRACT
-- ============================================================

create view public.storefront_brands

with (
    security_invoker = true,
    security_barrier = true
)

as

select
    b.id,
    b.name,
    b.slug,
    b.description

from public.brands b

where b.is_active = true;

-- ============================================================
-- 7. RESTRICTED PUBLIC STOCK AVAILABILITY
-- ============================================================
--
-- Deliberately uses view-owner permissions.
--
-- This is necessary because anonymous users cannot
-- SELECT directly from public.inventory_levels.
--
-- Only variant_id and availability_status are exposed.
--
-- Every publication rule is explicitly enforced.
-- No exact stock quantity, cost or reservation data
-- may be added to this view.
-- ============================================================

create view public.storefront_variant_availability

with (
    security_invoker = false,
    security_barrier = true
)

as

select

    v.id as variant_id,

    case

        when i.variant_id is null
            or i.available is null

            then 'unavailable'

        when i.available <= 0

            then 'out_of_stock'

        when i.available <= i.low_stock_threshold

            then 'low_stock'

        else 'in_stock'

    end::text as availability_status

from public.product_variants v

join public.products p
    on p.id = v.product_id

join public.categories c
    on c.id = p.category_id

left join public.brands b
    on b.id = p.brand_id

left join public.inventory_levels i
    on i.variant_id = v.id

where

    v.is_active = true

    and p.is_active = true

    and p.archived_at is null

    and c.is_active = true

    and (
        p.brand_id is null
        or b.is_active = true
    );

-- ============================================================
-- 8. PUBLIC PRODUCT VARIANTS
-- ============================================================

create view public.storefront_variants

with (
    security_invoker = true,
    security_barrier = true
)

as

select

    v.id as variant_id,

    v.product_id,

    v.sku,

    v.variant_name,

    v.options,

    v.specifications,

    v.retail_price,

    v.sale_price,

    coalesce(
        v.sale_price,
        v.retail_price
    )::numeric(12,2) as effective_price,

    (
        v.sale_price is not null
        and v.sale_price < v.retail_price
    ) as has_discount,

    v.minimum_bulk_quantity,

    v.weight_grams,

    v.sort_order,

    a.availability_status,

    (
        a.availability_status in (
            'in_stock',
            'low_stock'
        )
    ) as is_in_stock

from public.product_variants v

join public.storefront_variant_availability a
    on a.variant_id = v.id

where v.is_active = true;

-- ============================================================
-- 9. PUBLIC PRODUCT PHOTOGRAPHS
-- ============================================================

create view public.storefront_product_images

with (
    security_invoker = true,
    security_barrier = true
)

as

select

    img.id as image_id,

    img.product_id,

    img.variant_id,

    img.cloudinary_public_id,

    img.cloudinary_version,

    img.width,

    img.height,

    img.format,

    img.alt_text,

    img.sort_order

from public.product_images img

join public.products p
    on p.id = img.product_id

join public.storefront_categories c
    on c.id = p.category_id

left join public.storefront_brands b
    on b.id = p.brand_id

where

    p.is_active = true

    and p.archived_at is null

    and (
        p.brand_id is null
        or b.id is not null
    )

    and exists (
        select 1

        from public.storefront_variants v

        where v.product_id = p.id
    )

    and (
        img.variant_id is null

        or exists (
            select 1

            from public.storefront_variants v

            where v.variant_id = img.variant_id

            and v.product_id = img.product_id
        )
    );

-- ============================================================
-- 10. PUBLIC WHOLESALE PRICE TIERS
-- ============================================================

create view public.storefront_bulk_price_tiers

with (
    security_invoker = true,
    security_barrier = true
)

as

select

    t.id as tier_id,

    t.variant_id,

    t.minimum_quantity,

    t.unit_price

from public.bulk_price_tiers t

join public.storefront_variants v
    on v.variant_id = t.variant_id;

-- ============================================================
-- 11. PUBLIC PRODUCT LISTING CONTRACT
-- ============================================================

create view public.storefront_products

with (
    security_invoker = true,
    security_barrier = true
)

as

select

    p.id as product_id,

    p.name,

    p.slug,

    p.short_description,

    p.description,

    p.specifications,

    p.warranty_months,

    p.category_id,

    c.name as category_name,

    c.slug as category_slug,

    p.brand_id,

    b.name as brand_name,

    b.slug as brand_slug,

    p.is_featured,

    p.is_on_offer,

    p.seo_title,

    p.seo_description,

    p.created_at,

    p.updated_at,

    pricing.variant_count,

    pricing.minimum_retail_price,

    pricing.minimum_effective_price,

    pricing.maximum_effective_price,

    pricing.has_discount,

    pricing.availability_status,

    (
        pricing.availability_status in (
            'in_stock',
            'low_stock'
        )
    ) as is_in_stock,

    cover.image_id as cover_image_id,

    cover.cloudinary_public_id
        as cover_cloudinary_public_id,

    cover.cloudinary_version
        as cover_cloudinary_version,

    cover.width as cover_width,

    cover.height as cover_height,

    cover.alt_text as cover_alt_text

from public.products p

join public.storefront_categories c
    on c.id = p.category_id

left join public.storefront_brands b
    on b.id = p.brand_id

join lateral (

    select

        count(*)::integer as variant_count,

        min(v.retail_price)
            as minimum_retail_price,

        min(v.effective_price)
            as minimum_effective_price,

        max(v.effective_price)
            as maximum_effective_price,

        bool_or(v.has_discount)
            as has_discount,

        case

            when bool_or(
                v.availability_status = 'in_stock'
            )
                then 'in_stock'

            when bool_or(
                v.availability_status = 'low_stock'
            )
                then 'low_stock'

            when bool_or(
                v.availability_status = 'unavailable'
            )
                then 'unavailable'

            else 'out_of_stock'

        end::text as availability_status

    from public.storefront_variants v

    where v.product_id = p.id

) pricing

    on pricing.variant_count > 0

left join lateral (

    select

        img.image_id,

        img.cloudinary_public_id,

        img.cloudinary_version,

        img.width,

        img.height,

        img.alt_text

    from public.storefront_product_images img

    where img.product_id = p.id

    order by
        img.sort_order asc,
        img.image_id asc

    limit 1

) cover on true

where

    p.is_active = true

    and p.archived_at is null

    and (
        p.brand_id is null
        or b.id is not null
    );

-- ============================================================
-- 12. EXPLICIT READ-ONLY PUBLIC VIEW PERMISSIONS
-- ============================================================

revoke all privileges on table

    public.storefront_categories,

    public.storefront_brands,

    public.storefront_variant_availability,

    public.storefront_variants,

    public.storefront_product_images,

    public.storefront_bulk_price_tiers,

    public.storefront_products

from public, anon, authenticated;

grant select on table

    public.storefront_categories,

    public.storefront_brands,

    public.storefront_variant_availability,

    public.storefront_variants,

    public.storefront_product_images,

    public.storefront_bulk_price_tiers,

    public.storefront_products

to anon, authenticated;

-- ============================================================
-- 13. CORRECT FINANCIAL SUMMARY ELIGIBILITY
-- ============================================================
--
-- Preserve:
--   Existing function signature
--   Existing JSON response keys
--   Existing owner authorization
--   Existing financial precision
--   Existing archived inventory reporting
--
-- Correct:
--   Sales projections must require BOTH
--   active products AND active variants.
-- ============================================================

create or replace function public.admin_cost_summary()

returns jsonb

language plpgsql

stable

security invoker

set search_path = ''

as $function$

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
                filter (
                    where archived_at is null
                ),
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

                    and product_is_active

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

                    and product_is_active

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

                and product_is_active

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

            and product_is_active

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

$function$;

-- Preserve protected summary execution permissions.

revoke all privileges

on function public.admin_cost_summary()

from public, anon, authenticated;

grant execute

on function public.admin_cost_summary()

to authenticated;

-- ============================================================
-- 14. DOCUMENT SECURITY-SENSITIVE DATABASE OBJECTS
-- ============================================================

comment on view public.storefront_variant_availability

is 'Read-only public stock status. Intentionally uses view-owner permissions with explicit publication filters. Never expose exact inventory quantities or financial information.';

comment on view public.storefront_products

is 'Public catalogue of active, nonarchived products with active variants and active classifications. Includes effective selling price ranges and eligible cover photographs.';

comment on view public.storefront_variants

is 'Public active product variants with authoritative selling prices and restricted availability status.';

comment on function public.admin_cost_summary()

is 'Owner-only financial summary. Sales projections require active parent products, active variants and nonarchived status. Physical inventory valuation includes nonarchived inactive stock.';

-- ============================================================
-- END OF MIGRATION
-- ============================================================