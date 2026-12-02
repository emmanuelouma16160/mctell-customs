
-- ==================================================
-- MCTELLS CUSTOMS
-- User Profiles and Staff Authorization
-- ==================================================

-- 1. Private schema for internal database functions

create schema if not exists private;


-- 2. Customer and user profiles

create table public.profiles (
    id uuid primary key
        references auth.users(id)
        on delete cascade,

    full_name text,

    phone text,

    created_at timestamptz not null default now(),

    updated_at timestamptz not null default now(),

    constraint profile_name_length
        check (char_length(full_name) <= 150),

    constraint profile_phone_length
        check (char_length(phone) <= 30)
);


-- 3. Staff memberships and administrative roles

create table public.staff_members (
    user_id uuid primary key
        references auth.users(id)
        on delete cascade,

    role text not null,

    is_active boolean not null default true,

    created_at timestamptz not null default now(),

    constraint valid_staff_role
        check (
            role in (
                'owner',
                'manager',
                'sales',
                'finance',
                'inventory',
                'content_manager'
            )
        )
);


-- 4. Automatically update profile timestamps

create function private.update_profile_timestamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

create trigger update_profile_timestamp
before update on public.profiles
for each row
execute function private.update_profile_timestamp();


-- 5. Automatically create a profile for new users

create function private.create_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (id)
    values (new.id)
    on conflict (id) do nothing;

    return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function private.create_user_profile();


-- 6. Create profiles for existing authenticated users

insert into public.profiles (id)
select id
from auth.users
on conflict (id) do nothing;


-- 7. Restrict direct execution of internal functions

revoke all
on function private.create_user_profile()
from public, anon, authenticated;

revoke all
on function private.update_profile_timestamp()
from public, anon, authenticated;


-- 8. Enable Row Level Security

alter table public.profiles
enable row level security;

alter table public.staff_members
enable row level security;


-- 9. Remove default application permissions

revoke all on public.profiles
from public, anon, authenticated;

revoke all on public.staff_members
from public, anon, authenticated;


-- 10. Grant limited profile permissions

grant select on public.profiles
to authenticated;

grant update (full_name, phone)
on public.profiles
to authenticated;


-- 11. Grant limited staff membership permissions

grant select on public.staff_members
to authenticated;


-- 12. Users can view only their own profile

create policy "Users can read own profile"
on public.profiles
for select
to authenticated
using (
    id = (select auth.uid())
);


-- 13. Users can update only their own profile

create policy "Users can update own profile"
on public.profiles
for update
to authenticated
using (
    id = (select auth.uid())
)
with check (
    id = (select auth.uid())
);


-- 14. Staff can view only their own membership

create policy "Staff can read own membership"
on public.staff_members
for select
to authenticated
using (
    user_id = (select auth.uid())
);
