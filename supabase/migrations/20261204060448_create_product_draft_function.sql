
-- ==================================================
-- MCTELLS CUSTOMS
-- PHASE 6D.1: TRANSACTIONAL PRODUCT CREATION
-- ==================================================

create function public.create_product_draft(
    p_name text,
    p_slug text,
    p_category_id uuid,
    p_brand_id uuid,
    p_short_description text,
    p_sku text,
    p_variant_name text,
    p_retail_price numeric
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_product_id uuid;
begin

    -- 1. Verify administrator authorization

    if not coalesce(
        private.can_manage_catalogue(),
        false
    ) then
        raise exception 'Catalogue access denied'
        using errcode = '42501';
    end if;


    -- 2. Validate product name

    if p_name is null
       or char_length(trim(p_name))
          not between 1 and 250 then

        raise exception 'Invalid product name'
        using errcode = '22023';

    end if;


    -- 3. Validate product slug

    if p_slug is null
       or char_length(p_slug) > 250
       or p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then

        raise exception 'Invalid product slug'
        using errcode = '22023';

    end if;


    -- 4. Validate category

    if not exists (
        select 1
        from public.categories
        where id = p_category_id
        and is_active = true
    ) then

        raise exception 'Invalid or inactive category'
        using errcode = '22023';

    end if;


    -- 5. Validate optional brand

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


    -- 6. Validate short description

    if char_length(p_short_description) > 500 then

        raise exception 'Description is too long'
        using errcode = '22023';

    end if;


    -- 7. Validate SKU

    if p_sku is null
       or p_sku !~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$' then

        raise exception 'Invalid product SKU'
        using errcode = '22023';

    end if;


    -- 8. Validate variant name

    if p_variant_name is null
       or char_length(trim(p_variant_name))
          not between 1 and 150 then

        raise exception 'Invalid variant name'
        using errcode = '22023';

    end if;


    -- 9. Validate retail price

    if p_retail_price is null
       or p_retail_price not between
          0.01 and 9999999999.99
       or p_retail_price <>
          round(p_retail_price, 2) then

        raise exception 'Invalid retail price'
        using errcode = '22023';

    end if;


    -- 10. Create the parent product as a draft

    insert into public.products (
        name,
        slug,
        category_id,
        brand_id,
        short_description,
        is_active
    )
    values (
        trim(p_name),
        p_slug,
        p_category_id,
        p_brand_id,
        nullif(trim(p_short_description), ''),
        false
    )
    returning id into v_product_id;


    -- 11. Create the first purchasable variant

    insert into public.product_variants (
        product_id,
        sku,
        variant_name,
        retail_price,
        is_active
    )
    values (
        v_product_id,
        upper(p_sku),
        trim(p_variant_name),
        p_retail_price,
        true
    );


    -- 12. The existing inventory trigger automatically
    -- initializes the new variant's stock to zero.

    return v_product_id;

end;
$$;


-- ==================================================
-- 13. Restrict execution permissions
-- ==================================================

revoke all
on function public.create_product_draft(
    text,
    text,
    uuid,
    uuid,
    text,
    text,
    text,
    numeric
)
from public, anon, authenticated;


grant execute
on function public.create_product_draft(
    text,
    text,
    uuid,
    uuid,
    text,
    text,
    text,
    numeric
)
to authenticated;


-- ==================================================
-- 14. Index for ordered catalogue pagination
-- ==================================================

create index if not exists products_admin_created_id_idx
on public.products (
    created_at desc,
    id desc
);
