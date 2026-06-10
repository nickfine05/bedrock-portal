-- ============================================================================
-- Bedrock Commerce — Creator Deal Portal
-- Migration 0001: schema, row-level security, triggers
-- ============================================================================
-- Security model
--   * RLS is ON for both tables and denies by default.
--   * A creator may read their own creator row, and read/respond to their own
--     deals only. Column privileges restrict creator writes to exactly the
--     negotiation fields (status, creator_counter_amount, creator_counter_notes).
--   * The admin is NOT granted access through these client-facing policies.
--     Admin reads/writes run server-side with the Supabase service role key,
--     which bypasses RLS, gated by ADMIN_EMAIL. This keeps the privileged
--     surface off the browser entirely and out of the JWT.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table creators (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users (id) on delete set null,
  name         text not null,
  email        text not null unique,
  niche        text,
  monthly_fee  numeric default 100,
  status       text   not null default 'active',   -- active | paused
  created_at   timestamptz not null default now(),
  constraint creators_status_chk check (status in ('active', 'paused'))
);

create table deals (
  id                     uuid primary key default gen_random_uuid(),
  creator_id             uuid not null references creators (id) on delete cascade,
  brand_name             text not null,
  retainer_amount        numeric not null,          -- e.g. 2000
  platform_cut_pct       numeric not null default 40,
  deliverables           text,
  term_length            text,                       -- e.g. "3 months"
  status                 text not null default 'pending',
                         -- pending | negotiating | accepted | declined | confirmed
  creator_counter_amount numeric,
  creator_counter_notes  text,
  admin_notes            text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  constraint deals_status_chk check (
    status in ('pending', 'negotiating', 'accepted', 'declined', 'confirmed')
  )
);

create index deals_creator_id_idx on deals (creator_id);
create index deals_status_idx     on deals (status);
create index creators_user_id_idx on creators (user_id);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger deals_set_updated_at
  before update on deals
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table creators enable row level security;
alter table deals    enable row level security;

-- Helper: the creators.id belonging to the current authenticated user.
create or replace function current_creator_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from creators where user_id = auth.uid();
$$;

-- --- creators table -------------------------------------------------------
-- A creator can read only their own row. No client-side writes to creators;
-- admin manages creators via the service role.
create policy "creator reads own row"
  on creators
  for select
  to authenticated
  using (user_id = auth.uid());

-- --- deals table ----------------------------------------------------------
-- A creator can read only their own deals.
create policy "creator reads own deals"
  on deals
  for select
  to authenticated
  using (creator_id = current_creator_id());

-- A creator can update only their own deals. Column-level GRANTs below pin
-- *which* columns; this policy pins *which rows*. WITH CHECK keeps the row
-- owned by the same creator after the update.
create policy "creator updates own deals"
  on deals
  for update
  to authenticated
  using (creator_id = current_creator_id())
  with check (creator_id = current_creator_id());

-- ---------------------------------------------------------------------------
-- Column-level privileges
-- ---------------------------------------------------------------------------
-- Supabase grants broad table privileges to anon/authenticated by default.
-- Lock deals down so an authenticated creator can SELECT, and UPDATE only the
-- three negotiation columns. INSERT/DELETE and all other column writes are
-- reserved for the service role (admin).
revoke all on table deals    from anon, authenticated;
revoke all on table creators from anon, authenticated;

grant select on table creators to authenticated;
grant select on table deals    to authenticated;
grant update (status, creator_counter_amount, creator_counter_notes)
  on table deals to authenticated;
