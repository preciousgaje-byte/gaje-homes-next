-- Gaje Homes: customer accounts + rent/buy transactions
-- Run this ONCE in Supabase -> SQL Editor (safe to re-run).
-- Run it AFTER supabase/schema.sql.

-- 1) Customer profiles: every sign-up in Supabase Auth gets a row here automatically
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  created_at timestamptz default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Back-fill anyone who already signed up
insert into public.profiles (id, full_name, email, phone)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', ''),
       u.email,
       coalesce(u.raw_user_meta_data->>'phone', '')
from auth.users u
on conflict (id) do nothing;

-- 2) Tie transactions to the customer and say whether it is a rent or a buy
alter table public.reservations add column if not exists user_id uuid references auth.users(id) on delete set null;
alter table public.reservations add column if not exists transaction_type text default 'buy' check (transaction_type in ('buy', 'rent'));
alter table public.payments add column if not exists transaction_type text default 'buy' check (transaction_type in ('buy', 'rent'));

-- 3) Row Level Security
alter table public.profiles enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = auth.uid());

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- A customer can only create rows for themselves (or anonymous rows with no user_id)
drop policy if exists "Public insert reservations" on public.reservations;
create policy "Insert own or guest reservations" on public.reservations
  for insert with check (user_id is null or user_id = auth.uid());

drop policy if exists "Public insert payments" on public.payments;
create policy "Insert own or guest payments" on public.payments
  for insert with check (user_id is null or user_id = auth.uid());

-- A customer can read their own transactions back
drop policy if exists "Users read own reservations" on public.reservations;
create policy "Users read own reservations" on public.reservations
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments" on public.payments
  for select to authenticated using (user_id = auth.uid());
