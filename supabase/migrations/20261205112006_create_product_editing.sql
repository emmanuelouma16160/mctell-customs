
-- ==================================================
-- MCTELLS CUSTOMS
-- PHASE 6D.2A: SECURE PRODUCT EDITING
-- ==================================================

create function public.update_product_draft(

    p_product_id uuid,
    p_expected_updated_at timestamptz,

    p_name text,
    p_slug text,

    p_category_id uuid,
    p_brand_id uuid,

    p_short_description text,
    p_description text,
    p_specifications jsonb,

    p_warranty_months integer,

    p_seo_title text,
    p_seo_description text

)
returns timestamptz
language plpgsql
security invoker
set search_path = ''
as $$

declare

    v_current_updated_at timestamptz;
    v_is_active boolean;
    v_new_updated_at timestamptz;

begin

    -- 1. Verify owner authorization

    if not coalesce(
        private.can_manage_catalogue(),
        false
    ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;


    -- 2. Validate identifiers

    if p_product_id is null
       or p_expected_updated_at is null then

        raise exception 'Invalid product identifier or version'
        using errcode = '22023';

    end if;


    -- 3. Validate product name

    if p_name is null
       or char_length(trim(p_name))
          not between 1 and 250 then

        raise exception 'Invalid product name'
        using errcode = '22023';

    end if;


    -- 4. Validate product slug

    if p_slug is null
       or char_length(p_slug) > 250
       or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then

        raise exception 'Invalid product slug'
        using errcode = '22023';

    end if;


    -- 5. Validate descriptions

    if char_length(p_short_description) > 500 then

        raise exception 'Short description is too long'
        using errcode = '22023';

    end if;

    if char_length(p_description) > 20000 then

        raise exception 'Product description is too long'
        using errcode = '22023';

    end if;


    -- 6. Validate technical specifications

    if p_specifications is null
       or jsonb_typeof(p_specifications) <> 'object'
       or octet_length(p_specifications::text) > 65536 then

        raise exception 'Invalid product specifications'
        using errcode = '22023';

    end if;


    -- 7. Validate warranty

    if p_warranty_months is not null
       and p_warranty_months not between 0 and 120 then

        raise exception 'Warranty must be between 0 and 120 months'
        using errcode = '22023';

    end if;


    -- 8. Validate SEO information

    if char_length(p_seo_title) > 70 then

        raise exception 'SEO title must not exceed 70 characters'
        using errcode = '22023';

    end if;

    if char_length(p_seo_description) > 160 then

        raise exception 'SEO description must not exceed 160 characters'
        using errcode = '22023';

    end if;


    -- 9. Lock the product row

    select
        p.updated_at,
        p.is_active
    into
        v_current_updated_at,
        v_is_active
    from public.products p
    where p.id = p_product_id
    for update;


    -- 10. Verify product existence

    if not found then

        raise exception 'Product not found'
        using errcode = '22023';

    end if;


    -- 11. Restrict this workflow to drafts

    if v_is_active then

        raise exception 'Only draft products can be edited through this workflow'
        using errcode = '22023';

    end if;


    -- 12. Prevent stale form submissions

    if v_current_updated_at
       is distinct from p_expected_updated_at then

        raise exception 'PRODUCT_VERSION_CONFLICT'
        using errcode = 'P0001';

    end if;


    -- 13. Verify the category

    if not exists (

        select 1
        from public.categories
        where id = p_category_id
        and is_active = true

    ) then

        raise exception 'Invalid or inactive category'
        using errcode = '22023';

    end if;


    -- 14. Verify the optional brand

    if p_brand_id is not null
       and not exists (

           select 1
           from public.brands
           where id = p_brand_id
           and is_active = true

       ) then

        raise exception 'Invalid or inactive brand'
        using errcode = '22023';

    end if;


    -- 15. Update the product

    update public.products

    set

        name = trim(p_name),

        slug = p_slug,

        category_id = p_category_id,

        brand_id = p_brand_id,

        short_description =
            nullif(trim(p_short_description), ''),

        description =
            nullif(trim(p_description), ''),

        specifications = p_specifications,

        warranty_months = p_warranty_months,

        seo_title =
            nullif(trim(p_seo_title), ''),

        seo_description =
            nullif(trim(p_seo_description), '')

    where id = p_product_id

    returning updated_at
    into v_new_updated_at;


    -- 16. Confirm the update

    if not found then

        raise exception 'Product update was not completed';

    end if;


    return v_new_updated_at;

end;
$$;


-- ==================================================
-- 17. Restrict function execution
-- ==================================================

revoke all
on function public.update_product_draft(
    uuid,
    timestamptz,
    text,
    text,
    uuid,
    uuid,
    text,
    text,
    jsonb,
    integer,
    text,
    text
)
from public, anon, authenticated;


grant execute
on function public.update_product_draft(
    uuid,
    timestamptz,
    text,
    text,
    uuid,
    uuid,
    text,
    text,
    jsonb,
    integer,
    text,
    text
)
to authenticated;
