
-- MCTELLS CUSTOMS
-- PHASE 6D.3: PRODUCT PHOTOGRAPH WORKFLOW

-- 1. Prevent duplicate drafts during retries

create table private.product_draft_requests (
    request_id uuid primary key,
    owner_id uuid not null,
    payload jsonb not null,
    product_id uuid not null
        references public.products(id) on delete restrict,
    created_at timestamptz not null default now()
);

revoke all on private.product_draft_requests
from public, anon, authenticated;


create function private.create_product_draft_once(
    p_request_id uuid,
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
security definer
set search_path = ''
as $$
declare
    v_owner uuid := auth.uid();
    v_payload jsonb;
    v_request private.product_draft_requests%rowtype;
    v_product uuid;
begin

    if v_owner is null
       or not coalesce(private.can_manage_catalogue(), false) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;

    if p_request_id is null then

        raise exception 'Request identifier required'
        using errcode = '22023';

    end if;

    v_payload := jsonb_build_array(
        p_name,
        p_slug,
        p_category_id,
        p_brand_id,
        p_short_description,
        p_sku,
        p_variant_name,
        p_retail_price
    );

    perform pg_advisory_xact_lock(
        hashtextextended(
            'draft:' || p_request_id::text,
            0
        )
    );

    select *
    into v_request
    from private.product_draft_requests
    where request_id = p_request_id;

    if found then

        if v_request.owner_id <> v_owner
           or v_request.payload is distinct from v_payload then

            raise exception 'DRAFT_REQUEST_CONFLICT'
            using errcode = 'P0001';

        end if;

        return v_request.product_id;

    end if;

    v_product := public.create_product_draft(
        p_name,
        p_slug,
        p_category_id,
        p_brand_id,
        p_short_description,
        p_sku,
        p_variant_name,
        p_retail_price
    );

    insert into private.product_draft_requests(
        request_id,
        owner_id,
        payload,
        product_id
    )
    values (
        p_request_id,
        v_owner,
        v_payload,
        v_product
    );

    return v_product;

end;
$$;


create function public.create_product_draft_once(
    p_request_id uuid,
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
language sql
security invoker
set search_path = ''
as $$
    select private.create_product_draft_once(
        p_request_id,
        p_name,
        p_slug,
        p_category_id,
        p_brand_id,
        p_short_description,
        p_sku,
        p_variant_name,
        p_retail_price
    );
$$;


revoke all on function
private.create_product_draft_once(
    uuid,text,text,uuid,uuid,text,text,text,numeric
)
from public, anon, authenticated;

revoke all on function
public.create_product_draft_once(
    uuid,text,text,uuid,uuid,text,text,text,numeric
)
from public, anon, authenticated;

grant execute on function
private.create_product_draft_once(
    uuid,text,text,uuid,uuid,text,text,text,numeric
)
to authenticated;

grant execute on function
public.create_product_draft_once(
    uuid,text,text,uuid,uuid,text,text,text,numeric
)
to authenticated;


-- 2. Track individual photo uploads

create table private.product_photo_jobs (
    id uuid primary key default gen_random_uuid(),

    product_id uuid not null
        references public.products(id) on delete restrict,

    content_hash text not null
        check (content_hash ~ '^[0-9a-f]{64}$'),

    alt_text text not null
        check (
            char_length(trim(alt_text)) between 1 and 250
        ),

    status text not null default 'pending'
        check (
            status in ('pending', 'attached', 'cancelled')
        ),

    created_by uuid not null,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()
);


create unique index product_photo_live_hash_idx
on private.product_photo_jobs(
    product_id,
    content_hash
)
where status in ('pending', 'attached');


create index product_photo_jobs_status_idx
on private.product_photo_jobs(
    product_id,
    status
);


revoke all on private.product_photo_jobs
from public, anon, authenticated;


-- 3. Allow safe rearrangement of gallery positions

alter table public.product_images
drop constraint unique_product_image_position;

alter table public.product_images
add constraint unique_product_image_position
unique(product_id, sort_order)
deferrable initially immediate;


-- 4. Verify administrator and product status

create function private.require_photo_product(
    p_actor uuid,
    p_product_id uuid,
    p_write boolean
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_product public.products%rowtype;
begin

    if p_actor is null or not exists (
        select 1
        from public.staff_members
        where user_id = p_actor
        and role = 'owner'
        and is_active = true
    ) then

        raise exception 'Catalogue access denied'
        using errcode = '42501';

    end if;

    select *
    into v_product
    from public.products
    where id = p_product_id
    for update;

    if not found
       or v_product.archived_at is not null then

        raise exception 'Product not found or archived'
        using errcode = '22023';

    end if;

    if p_write and v_product.is_active then

        raise exception
            'Restore the product to draft through the publication workflow before changing photos'
        using errcode = '22023';

    end if;

end;
$$;


revoke all on function
private.require_photo_product(uuid,uuid,boolean)
from public, anon, authenticated;


-- 5. Reserve a photo slot

create function public.reserve_product_photo(
    p_actor uuid,
    p_product_id uuid,
    p_content_hash text,
    p_alt_text text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_job private.product_photo_jobs%rowtype;
begin

    perform private.require_photo_product(
        p_actor,
        p_product_id,
        true
    );

    if p_content_hash is null
       or p_content_hash !~ '^[0-9a-f]{64}$'
       or p_alt_text is null
       or char_length(trim(p_alt_text))
           not between 1 and 250 then

        raise exception 'Invalid photo information'
        using errcode = '22023';

    end if;

    select *
    into v_job
    from private.product_photo_jobs
    where product_id = p_product_id
    and content_hash = p_content_hash
    and status in ('pending', 'attached');

    if not found then

        if (
            select count(*)
            from public.product_images
            where product_id = p_product_id
        ) + (
            select count(*)
            from private.product_photo_jobs
            where product_id = p_product_id
            and status = 'pending'
        ) >= 5 then

            raise exception
                'Maximum five photographs per product, including pending uploads'
            using errcode = '22023';

        end if;

        insert into private.product_photo_jobs(
            product_id,
            content_hash,
            alt_text,
            created_by
        )
        values(
            p_product_id,
            p_content_hash,
            trim(p_alt_text),
            p_actor
        )
        returning * into v_job;

    elsif v_job.status = 'pending' then

        update private.product_photo_jobs
        set
            alt_text = trim(p_alt_text),
            updated_at = clock_timestamp()
        where id = v_job.id
        returning * into v_job;

    end if;

    return jsonb_build_object(
        'id', v_job.id,
        'status', v_job.status,
        'public_id',
            'mctell-customs/products/'
            || p_product_id::text
            || '/'
            || v_job.id::text
    );

end;
$$;


-- 6. Attach verified Cloudinary metadata

create function public.attach_product_photo(
    p_actor uuid,
    p_product_id uuid,
    p_job_id uuid,
    p_metadata jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_job private.product_photo_jobs%rowtype;
    v_public_id text;
    v_position integer;
begin

    perform private.require_photo_product(
        p_actor,
        p_product_id,
        true
    );

    select *
    into v_job
    from private.product_photo_jobs
    where id = p_job_id
    and product_id = p_product_id
    for update;

    if not found or v_job.status = 'cancelled' then

        raise exception 'Photo upload was cancelled or not found'
        using errcode = '22023';

    end if;

    if v_job.status = 'attached' then

        if not exists (
            select 1
            from public.product_images
            where id = p_job_id
            and product_id = p_product_id
        ) then

            raise exception
                'Photo record is inconsistent; reconciliation required';

        end if;

        return p_job_id;

    end if;

    v_public_id :=
        'mctell-customs/products/'
        || p_product_id::text
        || '/'
        || p_job_id::text;

    if p_metadata->>'public_id'
       is distinct from v_public_id then

        raise exception 'Cloudinary identifier mismatch'
        using errcode = '22023';

    end if;

    select position
    into v_position
    from generate_series(1, 5) as positions(position)
    where not exists (
        select 1
        from public.product_images
        where product_id = p_product_id
        and sort_order = position
    )
    order by position
    limit 1;

    if v_position is null then

        raise exception 'Photo limit reached'
        using errcode = '22023';

    end if;

    insert into public.product_images(
        id,
        product_id,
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
    values(
        p_job_id,
        p_product_id,
        p_metadata->>'asset_id',
        v_public_id,
        (p_metadata->>'version')::bigint,
        (p_metadata->>'width')::integer,
        (p_metadata->>'height')::integer,
        p_metadata->>'format',
        (p_metadata->>'bytes')::bigint,
        v_job.alt_text,
        v_position
    );

    update private.product_photo_jobs
    set
        status = 'attached',
        updated_at = clock_timestamp()
    where id = p_job_id;

    return p_job_id;

end;
$$;


-- 7. Retrieve saved gallery and unfinished uploads

create function public.get_product_photo_gallery(
    p_actor uuid,
    p_product_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin

    perform private.require_photo_product(
        p_actor,
        p_product_id,
        false
    );

    return jsonb_build_object(

        'images',

        coalesce(
            (
                select jsonb_agg(
                    to_jsonb(i) order by i.sort_order
                )
                from public.product_images i
                where i.product_id = p_product_id
            ),
            '[]'::jsonb
        ),

        'pending',

        coalesce(
            (
                select jsonb_agg(
                    jsonb_build_object(
                        'id', j.id,
                        'alt_text', j.alt_text,
                        'created_at', j.created_at
                    )
                    order by j.created_at
                )
                from private.product_photo_jobs j
                where j.product_id = p_product_id
                and j.status = 'pending'
            ),
            '[]'::jsonb
        )

    );

end;
$$;


-- 8. Save image order, cover and alternative text

create function public.save_product_photo_gallery(
    p_actor uuid,
    p_product_id uuid,
    p_expected jsonb,
    p_items jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_current jsonb;
    v_count integer;
begin

    perform private.require_photo_product(
        p_actor,
        p_product_id,
        true
    );

    select
        coalesce(
            jsonb_agg(
                jsonb_build_object(
                    'id', id,
                    'updated_at', updated_at
                )
                order by sort_order
            ),
            '[]'::jsonb
        ),
        count(*)
    into v_current, v_count
    from public.product_images
    where product_id = p_product_id;

    if p_expected is distinct from v_current then

        raise exception 'GALLERY_VERSION_CONFLICT'
        using errcode = 'P0001';

    end if;

    if p_items is null
       or jsonb_typeof(p_items) <> 'array' then

        raise exception 'Invalid gallery'
        using errcode = '22023';

    end if;

    if jsonb_array_length(p_items) <> v_count
       or v_count > 5 then

        raise exception
            'Gallery must contain every attached image exactly once'
        using errcode = '22023';

    end if;

    if (
        select count(distinct value->>'id')
        from jsonb_array_elements(p_items)
    ) <> v_count

    or exists (

        select 1
        from jsonb_array_elements(p_items) as item(value)

        where value->>'alt_text' is null

        or char_length(trim(value->>'alt_text'))
            not between 1 and 250

        or not exists (
            select 1
            from public.product_images i
            where i.product_id = p_product_id
            and i.id::text = value->>'id'
        )

    ) then

        raise exception 'Invalid image or alternative text'
        using errcode = '22023';

    end if;

    update public.product_images i
    set
        sort_order = item.position::integer,
        alt_text = trim(item.value->>'alt_text')
    from jsonb_array_elements(p_items)
        with ordinality as item(value, position)
    where i.product_id = p_product_id
    and i.id::text = item.value->>'id';

end;
$$;


-- 9. Remove photos and cancel unfinished uploads

create function public.remove_product_photo(
    p_actor uuid,
    p_product_id uuid,
    p_job_id uuid
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_job private.product_photo_jobs%rowtype;
begin

    perform private.require_photo_product(
        p_actor,
        p_product_id,
        true
    );

    select *
    into v_job
    from private.product_photo_jobs
    where id = p_job_id
    and product_id = p_product_id
    for update;

    if not found then

        raise exception
            'Photo was not created through this upload workflow'
        using errcode = '22023';

    end if;

    update private.product_photo_jobs
    set
        status = 'cancelled',
        updated_at = clock_timestamp()
    where id = p_job_id;

    delete from public.product_images
    where product_id = p_product_id
    and id = p_job_id;

    update public.product_images i
    set sort_order = ordered.position
    from (
        select
            id,
            row_number() over(
                order by sort_order
            )::integer as position
        from public.product_images
        where product_id = p_product_id
    ) ordered
    where i.product_id = p_product_id
    and i.id = ordered.id
    and i.sort_order <> ordered.position;

    return
        'mctell-customs/products/'
        || p_product_id::text
        || '/'
        || p_job_id::text;

end;
$$;


-- 10. Restrict privileged functions

revoke all on function
public.reserve_product_photo(uuid,uuid,text,text)
from public, anon, authenticated;

revoke all on function
public.attach_product_photo(uuid,uuid,uuid,jsonb)
from public, anon, authenticated;

revoke all on function
public.get_product_photo_gallery(uuid,uuid)
from public, anon, authenticated;

revoke all on function
public.save_product_photo_gallery(uuid,uuid,jsonb,jsonb)
from public, anon, authenticated;

revoke all on function
public.remove_product_photo(uuid,uuid,uuid)
from public, anon, authenticated;


grant execute on function
public.reserve_product_photo(uuid,uuid,text,text)
to service_role;

grant execute on function
public.attach_product_photo(uuid,uuid,uuid,jsonb)
to service_role;

grant execute on function
public.get_product_photo_gallery(uuid,uuid)
to service_role;

grant execute on function
public.save_product_photo_gallery(uuid,uuid,jsonb,jsonb)
to service_role;

grant execute on function
public.remove_product_photo(uuid,uuid,uuid)
to service_role;
