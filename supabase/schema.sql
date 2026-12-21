-- Run once in the Supabase dashboard: SQL Editor, New query, paste, Run.
-- One row per order started on the site. Amounts are in naira.

create table if not exists public.orders (
  reference      text primary key,
  created_at     timestamptz not null default now(),
  status         text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  paid_at        timestamptz,
  channel        text,
  amount         integer not null,
  subtotal       integer not null,
  delivery       integer not null,
  items          jsonb not null,
  customer_name  text not null,
  email          text not null,
  phone          text not null,
  address        text not null,
  city           text not null,
  state          text not null,
  note           text not null default '',
  fulfilment     text not null default 'new' check (fulfilment in ('new', 'sent', 'delivered')),
  sent_at        timestamptz,
  delivered_at   timestamptz
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- Locked down: no public access at all. Only the website's server, using the
-- service role key, can read or write orders.
alter table public.orders enable row level security;
