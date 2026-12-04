
-- ==================================================
-- MCTELLS CUSTOMS
-- Professional Product Catalogue
-- ==================================================

-- 1. Catalogue authorization helper

create function private.can_manage_catalogue()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
    select exists (
        select 1
        from public.staff_members
        where user_id = (select auth.uid())
        and is_active = true
        and role = 'owner'
    );
$$;

grant usage on schema private to authenticated;

revoke all
on function private.can_manage_catalogue()
from public, anon, authenticated;

grant execute
on function private.can_manage_catalogue()
to authenticated;


-- 2. Product brands

create table public.brands (
    id uuid primary key default gen_random_uuid(),

    name text not null
        check (char_length(trim(name)) between 1 and 150),

    slug text not null unique
        check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

    description text,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()
);


-- 3. Main products

create table public.products (
    id uuid primary key default gen_random_uuid(),

    category_id uuid not null
        references public.categories(id)
        on delete restrict,

    brand_id uuid
        references public.brands(id)
        on delete restrict,

    name text not null
        check (char_length(trim(name)) between 1 and 250),

    slug text not null unique
        check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

    short_description text,

    description text,

    specifications jsonb not null default '{}'::jsonb
        check (jsonb_typeof(specifications) = 'object'),

    warranty_months integer
        check (warranty_months >= 0),

    is_active boolean not null default false,

    is_featured boolean not null default false,

    is_on_offer boolean not null default false,

    seo_title text,

    seo_description text,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()
);


-- 4. Product variants and purchasable SKUs

create table public.product_variants (
    id uuid primary key default gen_random_uuid(),

    product_id uuid not null
        references public.products(id)
        on delete restrict,

    sku text not null
        check (
            char_length(trim(sku)) between 1 and 100
            and sku = trim(sku)
        ),

    variant_name text not null default 'Standard'
        check (char_length(trim(variant_name)) between 1 and 150),

    options jsonb not null default '{}'::jsonb
        check (jsonb_typeof(options) = 'object'),

    specifications jsonb not null default '{}'::jsonb
        check (jsonb_typeof(specifications) = 'object'),

    retail_price numeric(12, 2) not null
        check (
            retail_price between 0.01 and 9999999999.99
        ),

    sale_price numeric(12, 2)
        check (
            sale_price is null
            or (
                sale_price > 0
                and sale_price < retail_price
            )
        ),

    minimum_bulk_quantity integer
        check (minimum_bulk_quantity >= 1),

    weight_grams integer
        check (weight_grams >= 0),

    is_active boolean not null default true,

    sort_order integer not null default 0,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now()
);


-- 5. Wholesale price tiers

create table public.bulk_price_tiers (
    id uuid primary key default gen_random_uuid(),

    variant_id uuid not null
        references public.product_variants(id)
        on delete restrict,

    minimum_quantity integer not null
        check (minimum_quantity >= 1),

    unit_price numeric(12, 2) not null
        check (
            unit_price between 0.01 and 9999999999.99
        ),

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint unique_bulk_quantity
        unique (variant_id, minimum_quantity)
);


-- 6. Database indexes

create unique index brands_name_unique_idx
on public.brands (lower(trim(name)));

create unique index product_variants_sku_unique_idx
on public.product_variants (lower(sku));

create index products_category_idx
on public.products (category_id);

create index products_brand_idx
on public.products (brand_id);

create index product_variants_product_idx
on public.product_variants (product_id);

create index active_products_created_idx
on public.products (created_at desc)
where is_active = true;

create index featured_products_idx
on public.products (created_at desc)
where is_active = true
and is_featured = true;

create index offer_products_idx
on public.products (created_at desc)
where is_active = true
and is_on_offer = true;


-- 7. Automatic update timestamps

create function private.update_catalogue_timestamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger update_brands_timestamp
before update on public.brands
for each row
execute function private.update_catalogue_timestamp();

create trigger update_products_timestamp
before update on public.products
for each row
execute function private.update_catalogue_timestamp();

create trigger update_product_variants_timestamp
before update on public.product_variants
for each row
execute function private.update_catalogue_timestamp();

create trigger update_bulk_price_tiers_timestamp
before update on public.bulk_price_tiers
for each row
execute function private.update_catalogue_timestamp();

revoke all
on function private.update_catalogue_timestamp()
from public, anon, authenticated;


-- 8. Enable Row Level Security

alter table public.brands
enable row level security;

alter table public.products
enable row level security;

alter table public.product_variants
enable row level security;

alter table public.bulk_price_tiers
enable row level security;


-- 9. Configure database privileges

revoke all
on public.brands,
   public.products,
   public.product_variants,
   public.bulk_price_tiers
from public, anon, authenticated;

grant select
on public.brands,
   public.products,
   public.product_variants,
   public.bulk_price_tiers
to anon, authenticated;

grant insert, update
on public.brands,
   public.products,
   public.product_variants,
   public.bulk_price_tiers
to authenticated;

grant delete
on public.bulk_price_tiers
to authenticated;

grant insert, update
on public.categories
to authenticated;


-- 10. Public catalogue reading policies

create policy "Public can read active brands"
on public.brands
for select
to anon, authenticated
using (is_active = true);


create policy "Public can read active products"
on public.products
for select
to anon, authenticated
using (
    is_active = true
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


create policy "Public can read active variants"
on public.product_variants
for select
to anon, authenticated
using (
    is_active = true
    and exists (
        select 1
        from public.products p
        where p.id = product_variants.product_id
        and p.is_active = true
    )
);


create policy "Public can read available bulk tiers"
on public.bulk_price_tiers
for select
to anon, authenticated
using (
    exists (
        select 1
        from public.product_variants v
        where v.id = bulk_price_tiers.variant_id
        and v.is_active = true
    )
);


-- 11. Owner catalogue management policies

create policy "Owner manages categories"
on public.categories
for all
to authenticated
using ((select private.can_manage_catalogue()))
with check ((select private.can_manage_catalogue()));


create policy "Owner manages brands"
on public.brands
for all
to authenticated
using ((select private.can_manage_catalogue()))
with check ((select private.can_manage_catalogue()));


create policy "Owner manages products"
on public.products
for all
to authenticated
using ((select private.can_manage_catalogue()))
with check ((select private.can_manage_catalogue()));


create policy "Owner manages product variants"
on public.product_variants
for all
to authenticated
using ((select private.can_manage_catalogue()))
with check ((select private.can_manage_catalogue()));


create policy "Owner manages bulk pricing"
on public.bulk_price_tiers
for all
to authenticated
using ((select private.can_manage_catalogue()))
with check ((select private.can_manage_catalogue()));
