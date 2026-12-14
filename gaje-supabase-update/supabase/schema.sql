-- Gaje Homes (Negros Occidental Real Estate) — Supabase Schema
-- Run this in your Supabase Project → SQL Editor

create table if not exists public.subdivisions (
  id text primary key,
  name text not null,
  city text not null,
  barangay text not null,
  developer text not null,
  description text,
  amenities text[] default '{}',
  banner_image text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz default now()
);

create table if not exists public.agents (
  id text primary key,
  name text not null,
  role text not null,
  photo text,
  bio text,
  phone text,
  email text,
  license text,
  status text default 'Active',
  created_at timestamptz default now()
);

create table if not exists public.properties (
  id bigint primary key,
  title text not null,
  mode text not null check (mode in ('buy', 'rent', 'sold')),
  availability_status text default 'Available',
  featured boolean default false,
  property_type text not null,
  price numeric not null,
  address text not null,
  barangay text not null,
  city text not null,
  zip text,
  subdivision_id text references public.subdivisions(id) on delete set null,
  agent_id text references public.agents(id) on delete set null,
  beds integer default 0,
  baths integer default 0,
  floor_sqm numeric default 0,
  floor_sqft numeric default 0,
  lot_sqm numeric default 0,
  year_built integer,
  hoa_fee_monthly numeric default 0,
  annual_property_tax numeric default 0,
  description text,
  images text[] default '{}',
  amenities text[] default '{}',
  latitude double precision not null,
  longitude double precision not null,
  flood_risk text default 'Low',
  created_at timestamptz default now()
);

create table if not exists public.reservations (
  id text primary key,
  property_id bigint references public.properties(id) on delete set null,
  property_title text not null,
  property_price numeric not null,
  reservation_fee numeric not null default 50000,
  reservation_date date not null default current_date,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  status text not null default 'Confirmed',
  created_at timestamptz default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reservation_id text references public.reservations(id) on delete set null,
  property_id bigint,
  user_id uuid,
  property_price numeric not null,
  reservation_fee numeric not null default 50000,
  down_payment numeric not null default 0,
  amount_paid numeric not null,
  remaining_balance numeric not null,
  payment_type text not null check (payment_type in ('Reservation Fee', 'Down Payment', 'Installment')),
  payment_method text not null check (payment_method in ('Bank Transfer', 'Bank Financing', 'Other Approved Payment')),
  payment_schedule text,
  reference_number text not null,
  status text not null default 'Confirmed',
  interest_rate numeric default 6,
  loan_term_years integer default 10,
  estimated_monthly_payment numeric default 0,
  created_at timestamptz default now()
);

create table if not exists public.inquiries (
  id text primary key,
  property_id bigint,
  property_title text not null,
  name text not null,
  email text not null,
  phone text not null,
  message text not null,
  pipeline text default 'New',
  notes text default '',
  follow_up_date date,
  created_at timestamptz default now()
);

create table if not exists public.reviews (
  id text primary key,
  target_type text not null check (target_type in ('Property', 'Agent')),
  target_name text not null,
  author text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  status text default 'Pending',
  created_at timestamptz default now()
);

create table if not exists public.audit_log (
  id text primary key,
  actor text not null,
  action text not null,
  target text not null,
  created_at timestamptz default now()
);

-- Enable Row Level Security (public read for catalog, open insert for demo inquiries/reservations/payments)
alter table public.subdivisions enable row level security;
alter table public.agents enable row level security;
alter table public.properties enable row level security;
alter table public.reservations enable row level security;
alter table public.payments enable row level security;
alter table public.inquiries enable row level security;
alter table public.reviews enable row level security;
alter table public.audit_log enable row level security;

create policy "Public read subdivisions" on public.subdivisions for select using (true);
create policy "Public read agents" on public.agents for select using (true);
create policy "Public read properties" on public.properties for select using (true);
create policy "Public read approved reviews" on public.reviews for select using (lower(status::text) = 'approved');
create policy "Public insert reservations" on public.reservations for insert with check (true);
create policy "Public insert payments" on public.payments for insert with check (true);
create policy "Public insert inquiries" on public.inquiries for insert with check (true);

-- NEXT: run supabase/auth-and-transactions.sql (customer accounts + rent/buy transactions)
