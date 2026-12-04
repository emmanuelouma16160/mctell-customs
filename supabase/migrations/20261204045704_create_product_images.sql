
-- ==================================================
-- MCTELLS CUSTOMS
-- PHASE 6C: CLOUDINARY PRODUCT IMAGE MANAGEMENT
-- ==================================================


-- ==================================================
-- 1. Ensure product variants belong to their products
-- ==================================================

alter table public.product_variants
add constraint product_variants_id_product_key
unique (id, product_id);


-- ==================================================
-- 2. Create the product images table
-- ==================================================

create table public.product_images (

    id uuid primary key
        default gen_random_uuid(),

    product_id uuid not null
        references public.products(id)
        on delete restrict,

    variant_id uuid,

    cloudinary_asset_id text not null unique,

    cloudinary_public_id text not null unique,

    cloudinary_version bigint not null
        check (cloudinary_version > 0),

    width integer not null
        check (width > 0),

    height integer not null
        check (height > 0),

    format text not null
        check (
            format in (
                'jpg',
                'jpeg',
                'png',
                'webp'
            )
        ),

    bytes bigint not null
        check (bytes > 0),

    alt_text text not null
        check (
            char_length(trim(alt_text))
            between 1 and 250
        ),

    sort_order integer not null
        check (sort_order between 1 and 5),

    created_at timestamptz not null
        default now(),

    updated_at timestamptz not null
        default now(),

    constraint image_variant_product_match
        foreign key (variant_id, product_id)
        references public.product_variants (
            id,
            product_id
        )
        on delete restrict,

    constraint unique_product_image_position
        unique (
            product_id,
            sort_order
        )
);


-- ==================================================
-- 3. Database indexes
-- ==================================================

create index product_images_variant_idx
on public.product_images (
    variant_id,
    product_id
);


-- ==================================================
-- 4. Automatic update timestamps
-- ==================================================

create trigger update_product_images_timestamp
before update on public.product_images
for each row
execute function private.update_catalogue_timestamp();


-- ==================================================
-- 5. Enable Row Level Security
-- ==================================================

alter table public.product_images
enable row level security;


-- ==================================================
-- 6. Remove default application permissions
-- ==================================================

revoke all
on public.product_images
from public, anon, authenticated;


-- ==================================================
-- 7. Grant read-only application access
-- ==================================================

grant select
on public.product_images
to anon, authenticated;


-- ==================================================
-- 8. Public reading policy
-- ==================================================

create policy "Public reads published product images"
on public.product_images
for select
to anon, authenticated
using (

    exists (
        select 1
        from public.products p
        where p.id = product_images.product_id
        and p.is_active = true
    )

    and (

        variant_id is null

        or exists (
            select 1
            from public.product_variants v
            where v.id = product_images.variant_id
            and v.product_id = product_images.product_id
            and v.is_active = true
        )

    )
);


-- ==================================================
-- 9. Owner reading policy
-- ==================================================

create policy "Owner reads all product images"
on public.product_images
for select
to authenticated
using (
    (select private.can_manage_catalogue())
);
