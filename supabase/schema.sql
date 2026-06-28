create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('client', 'freelancer')),
  full_name text not null,
  phone text,
  city text,
  state text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  description text,
  icon text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.professional_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id),
  bio text,
  hourly_rate numeric(10,2) not null default 0,
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  available boolean not null default true,
  latitude double precision,
  longitude double precision,
  last_location_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id),
  professional_id uuid references public.professional_profiles(id),
  service_id uuid not null references public.services(id),
  title text not null,
  description text,
  address text,
  scheduled_at timestamptz,
  price numeric(10,2) not null default 0,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'in_progress', 'completed', 'cancelled')),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  client_id uuid not null references public.profiles(id),
  professional_id uuid not null references public.professional_profiles(id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles(id) on delete cascade,
  order_id uuid references public.orders(id),
  label text not null,
  amount numeric(10,2) not null,
  type text not null check (type in ('in', 'out')),
  status text not null check (status in ('available', 'pending', 'withdrawn', 'failed')),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.reject_professional_rating_client_update()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  if new.rating is distinct from old.rating
    or new.review_count is distinct from old.review_count then
    raise exception 'rating and review_count cannot be updated from the client';
  end if;

  return new;
end;
$$;

create or replace function public.validate_order_client_insert()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  if new.client_id = (select auth.uid())
    and (new.status is distinct from 'pending' or new.cancelled_at is not null) then
    raise exception 'client-created orders must start pending without cancelled_at';
  end if;

  return new;
end;
$$;

create or replace function public.validate_order_safe_update()
returns trigger
language plpgsql
as $$
declare
  acting_professional_id uuid;
  is_client boolean;
  is_professional boolean;
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  select id
  into acting_professional_id
  from public.professional_profiles
  where user_id = (select auth.uid())
  limit 1;

  is_client := old.client_id = (select auth.uid());
  is_professional := old.professional_id = acting_professional_id;

  if new.client_id is distinct from old.client_id
    or new.professional_id is distinct from old.professional_id
    or new.service_id is distinct from old.service_id
    or new.title is distinct from old.title
    or new.description is distinct from old.description
    or new.address is distinct from old.address
    or new.scheduled_at is distinct from old.scheduled_at
    or new.price is distinct from old.price then
    raise exception 'order identity and request details cannot be changed from the client';
  end if;

  if is_client then
    if old.status in ('pending', 'accepted')
      and new.status = 'cancelled'
      and new.cancelled_at is not null then
      return new;
    end if;

    raise exception 'clients may only cancel their own pending or accepted orders';
  end if;

  if is_professional then
    if new.cancelled_at is distinct from old.cancelled_at then
      raise exception 'professionals cannot change cancelled_at';
    end if;

    if (old.status = 'pending' and new.status = 'accepted')
      or (old.status = 'accepted' and new.status = 'in_progress')
      or (old.status = 'in_progress' and new.status = 'completed')
      or (new.status = old.status) then
      return new;
    end if;

    raise exception 'unsafe professional order status transition';
  end if;

  raise exception 'only order participants can update order status';
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists professional_profiles_set_updated_at on public.professional_profiles;
create trigger professional_profiles_set_updated_at before update on public.professional_profiles
for each row execute function public.set_updated_at();

drop trigger if exists professional_profiles_reject_rating_client_update on public.professional_profiles;
create trigger professional_profiles_reject_rating_client_update before update on public.professional_profiles
for each row execute function public.reject_professional_rating_client_update();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists orders_validate_client_insert on public.orders;
create trigger orders_validate_client_insert before insert on public.orders
for each row execute function public.validate_order_client_insert();

drop trigger if exists orders_validate_safe_update on public.orders;
create trigger orders_validate_safe_update before update on public.orders
for each row execute function public.validate_order_safe_update();

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.professional_profiles enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.wallet_transactions enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
for select to authenticated
using ((select auth.uid()) = id);

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated" on public.profiles
for select to authenticated
-- Phase one join support: app queries should request only minimal profile fields.
using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
for insert to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "services_select_active" on public.services;
create policy "services_select_active" on public.services
for select to authenticated
using (active = true);

drop policy if exists "professional_profiles_select_available" on public.professional_profiles;
create policy "professional_profiles_select_available" on public.professional_profiles
for select to authenticated
using (available = true or user_id = (select auth.uid()));

drop policy if exists "professional_profiles_insert_own" on public.professional_profiles;
create policy "professional_profiles_insert_own" on public.professional_profiles
for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "professional_profiles_update_own" on public.professional_profiles;
create policy "professional_profiles_update_own" on public.professional_profiles
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "orders_select_participants" on public.orders;
create policy "orders_select_participants" on public.orders
for select to authenticated
using (
  client_id = (select auth.uid())
  or professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
);

drop policy if exists "orders_insert_client_own" on public.orders;
create policy "orders_insert_client_own" on public.orders
for insert to authenticated
with check (
  client_id = (select auth.uid())
  and status = 'pending'
  and cancelled_at is null
);

drop policy if exists "orders_update_client_cancel" on public.orders;
create policy "orders_update_client_cancel" on public.orders
for update to authenticated
using (client_id = (select auth.uid()) and status in ('pending', 'accepted'))
with check (client_id = (select auth.uid()) and status = 'cancelled' and cancelled_at is not null);

drop policy if exists "orders_update_professional_status" on public.orders;
create policy "orders_update_professional_status" on public.orders
for update to authenticated
using (
  professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
)
with check (
  professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
);

drop policy if exists "reviews_select_authenticated" on public.reviews;
create policy "reviews_select_authenticated" on public.reviews
for select to authenticated
using (true);

drop policy if exists "reviews_insert_client_completed_order" on public.reviews;
create policy "reviews_insert_client_completed_order" on public.reviews
for insert to authenticated
with check (
  client_id = (select auth.uid())
  and exists (
    select 1 from public.orders
    where id = order_id
      and client_id = (select auth.uid())
      and professional_id = reviews.professional_id
      and status = 'completed'
  )
);

drop policy if exists "wallet_select_professional_own" on public.wallet_transactions;
create policy "wallet_select_professional_own" on public.wallet_transactions
for select to authenticated
using (
  professional_id in (
    select id from public.professional_profiles where user_id = (select auth.uid())
  )
);

insert into public.services (title, slug, description, icon)
values
  ('Eletricista', 'eletricista', 'Instalacoes, reparos e manutencao eletrica.', 'Zap'),
  ('Antenista', 'antenista', 'Instalacao e ajuste de antenas.', 'Radio'),
  ('Limpeza', 'limpeza', 'Diaristas e limpeza pesada.', 'Sparkles'),
  ('Ar-condicionado', 'ar-condicionado', 'Instalacao, limpeza e conserto.', 'Wind'),
  ('Encanamento', 'encanamento', 'Vazamentos, torneiras e tubulacoes.', 'Wrench'),
  ('Marcenaria', 'marcenaria', 'Moveis planejados e pequenos reparos.', 'Hammer')
on conflict (slug) do update
set title = excluded.title,
    description = excluded.description,
    icon = excluded.icon,
    active = true;
