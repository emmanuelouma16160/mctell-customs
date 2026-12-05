
-- MCTELLS CUSTOMS
-- PHASE 6D.2C: PRODUCT ARCHIVING

alter table public.products
add column archived_at timestamptz;

alter table public.products
add constraint products_archived_must_be_inactive
check (
    archived_at is null
    or is_active = false
);

create index products_archive_listing_idx
on public.products (
    archived_at,
    created_at desc,
    id desc
);


-- Protect archived products from ordinary editing

create function private.prevent_archived_product_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin

    if old.archived_at is not null
       and new.archived_at is not null then

        raise exception
            'Restore this archived product before editing it'
        using errcode = '22023';

    end if;

    return new;

end;
$$;

create trigger protect_archived_products
before update on public.products
for each row
execute function private.prevent_archived_product_update();


-- Protect variants belonging to archived products

create function private.prevent_archived_variant_update()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$

declare
    v_archived_at timestamptz;

begin

    select p.archived_at
    into v_archived_at
    from public.products p
    where p.id = new.product_id
    for share;

    if v_archived_at is not null then

        raise exception
            'Restore the parent product before modifying variants'
        using errcode = '22023';

    end if;

    return new;

end;
$$;

create trigger protect_archived_product_variants
before insert or update
on public.product_variants
for each row
execute function private.prevent_archived_variant_update();


-- Secure product archive and restore workflow

create function public.set_product_archived(

    p_product_id uuid,
    p_expected_updated_at timestamptz,
    p_archive boolean

)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$

declare
    v_product public.products%rowtype;

begin

    if not coalesce(
        private.can_manage_catalogue(),
        false
    ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;


    if p_product_id is null
       or p_expected_updated_at is null
       or p_archive is null then

        raise exception 'Invalid archive request'
        using errcode = '22023';

    end if;


    select p.*
    into v_product
    from public.products p
    where p.id = p_product_id
    for update;


    if not found then

        raise exception 'Product not found'
        using errcode = '22023';

    end if;


    if v_product.updated_at
       is distinct from p_expected_updated_at then

        raise exception 'PRODUCT_VERSION_CONFLICT'
        using errcode = 'P0001';

    end if;


    if p_archive then

        if v_product.archived_at is not null then
            return p_product_id;
        end if;

        update public.products
        set
            archived_at = clock_timestamp(),
            is_active = false
        where id = p_product_id;

    else

        if v_product.archived_at is null then
            return p_product_id;
        end if;

        update public.products
        set
            archived_at = null,
            is_active = false
        where id = p_product_id;

    end if;


    return p_product_id;

end;
$$;


revoke all on function public.set_product_archived(
    uuid,
    timestamptz,
    boolean
)
from public, anon, authenticated;

grant execute on function public.set_product_archived(
    uuid,
    timestamptz,
    boolean
)
to authenticated;


revoke all on function
private.prevent_archived_product_update()
from public, anon, authenticated;

revoke all on function
private.prevent_archived_variant_update()
from public, anon, authenticated;
