
create table public.categories (
    id uuid primary key default gen_random_uuid(),

    name text not null,

    slug text not null unique,

    description text,

    image_path text,

    parent_id uuid references public.categories(id),

    is_active boolean not null default true,

    sort_order integer not null default 0,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint category_name_not_empty
        check (length(trim(name)) > 0),

    constraint category_cannot_parent_itself
        check (parent_id is null or parent_id <> id)
);

-- Improve category query performance
create index categories_parent_id_idx
on public.categories(parent_id);

-- Enable database security
alter table public.categories
enable row level security;

-- Restrict unauthorized database operations
revoke all on public.categories
from anon, authenticated;

grant select on public.categories
to anon, authenticated;

-- Allow customers to view active categories
create policy "Public can view active categories"
on public.categories
for select
to anon, authenticated
using (is_active = true);

-- Insert the four main business categories
insert into public.categories
    (name, slug, sort_order)
values
    ('Lighting', 'lighting', 1),
    ('Accessories', 'accessories', 2),
    ('Solar Products', 'solar-products', 3),
    ('Electronics', 'electronics', 4);
