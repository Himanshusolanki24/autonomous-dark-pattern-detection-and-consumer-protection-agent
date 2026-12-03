-- =============================================================================
-- 006_auth_subscriptions.sql
-- App accounts (custom JWT auth), extension pairing codes, and subscription
-- accounts added from the Chrome/Edge extension.
--
-- The app verifies passwords with scrypt in Node and never stores plaintext.
-- Supabase Auth is not used, so the Next.js server talks to Postgres with the
-- service role and the API layer is the authorization boundary. RLS stays
-- enabled with no anon/authenticated policies so a leaked anon key cannot read
-- credentials or user rows directly.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
create type public.subscription_status as enum (
  'active',
  'cancelling',
  'cancelled',
  'paused'
);

create type public.subscription_source as enum (
  'extension',
  'manual',
  'agent'
);

-- -----------------------------------------------------------------------------
-- app_users — password credentials live here, never in profiles
-- -----------------------------------------------------------------------------
create table public.app_users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  avatar_url text,
  password_hash text not null,
  password_salt text not null,
  password_params text not null default 'scrypt$16384$8$1$64',
  token_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index app_users_email_lower_idx on public.app_users (lower(email));

create trigger app_users_set_updated_at
  before update on public.app_users
  for each row execute function public.set_updated_at();

alter table public.app_users enable row level security;
-- No anon/authenticated policies: only the service role (the Next.js server)
-- may read credentials.

-- -----------------------------------------------------------------------------
-- Carry over any existing Supabase Auth users so the foreign keys below can be
-- rewired without dropping rows. These accounts get an unusable random
-- password hash and must set a password / register again before signing in.
-- On a fresh database this inserts nothing.
-- -----------------------------------------------------------------------------
insert into public.app_users (id, email, name, avatar_url, password_hash, password_salt)
select
  u.id,
  -- Phone-only Supabase users have no email. Give them a non-routable
  -- placeholder so the profiles foreign key below cannot fail.
  coalesce(lower(u.email), u.id::text || '@phone.invalid'),
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
  u.raw_user_meta_data ->> 'avatar_url',
  encode(gen_random_bytes(32), 'hex'),
  encode(gen_random_bytes(16), 'hex')
from auth.users u
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- Rewire every user-owned table from auth.users to app_users.
-- Constraint names are the Postgres defaults from 001_initial_schema.sql.
-- -----------------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_id_fkey;
alter table public.profiles
  add constraint profiles_id_fkey
  foreign key (id) references public.app_users (id) on delete cascade;

alter table public.agent_sessions drop constraint if exists agent_sessions_user_id_fkey;
alter table public.agent_sessions
  add constraint agent_sessions_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete cascade;

alter table public.agent_events drop constraint if exists agent_events_user_id_fkey;
alter table public.agent_events
  add constraint agent_events_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete cascade;

alter table public.dark_pattern_detections drop constraint if exists dark_pattern_detections_user_id_fkey;
alter table public.dark_pattern_detections
  add constraint dark_pattern_detections_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete cascade;

alter table public.cancellation_tasks drop constraint if exists cancellation_tasks_user_id_fkey;
alter table public.cancellation_tasks
  add constraint cancellation_tasks_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete cascade;

alter table public.agent_approvals drop constraint if exists agent_approvals_user_id_fkey;
alter table public.agent_approvals
  add constraint agent_approvals_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete cascade;

alter table public.audit_logs drop constraint if exists audit_logs_user_id_fkey;
alter table public.audit_logs
  add constraint audit_logs_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete set null;

alter table public.idempotency_keys drop constraint if exists idempotency_keys_user_id_fkey;
alter table public.idempotency_keys
  add constraint idempotency_keys_user_id_fkey
  foreign key (user_id) references public.app_users (id) on delete cascade;

-- -----------------------------------------------------------------------------
-- Create the profile row for custom-auth users (replaces the auth.users trigger
-- from 004_functions_triggers.sql, which would fail profiles_id_fkey if left on
-- auth.users because profiles now references app_users).
-- -----------------------------------------------------------------------------
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

create or replace function public.handle_new_app_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, email)
  values (new.id, new.name, new.avatar_url, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_app_user_created on public.app_users;
create trigger on_app_user_created
  after insert on public.app_users
  for each row execute function public.handle_new_app_user();

-- -----------------------------------------------------------------------------
-- extension_pairings — one-time, short-lived connection codes
-- -----------------------------------------------------------------------------
create table public.extension_pairings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  code_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index extension_pairings_user_idx on public.extension_pairings (user_id, created_at desc);
create index extension_pairings_expiry_idx on public.extension_pairings (expires_at);

alter table public.extension_pairings enable row level security;
-- Service-role only.

-- -----------------------------------------------------------------------------
-- subscriptions — accounts the user wants TrapKiller to watch/cancel
-- -----------------------------------------------------------------------------
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.app_users(id) on delete cascade,
  service_name text not null,
  domain text not null,
  account_url text not null,
  account_email text,
  plan_name text,
  price text,
  currency text not null default 'INR',
  status public.subscription_status not null default 'active',
  source public.subscription_source not null default 'manual',
  notes text,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_user_idx on public.subscriptions (user_id, created_at desc);
-- One tracked account per site per user. The API checks first; this index is
-- the race-safe backstop for two simultaneous "Add this page" requests.
create unique index subscriptions_user_domain_uidx on public.subscriptions (user_id, domain);

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;
-- Service-role only.

-- -----------------------------------------------------------------------------
-- Link cancellation runs back to the subscription account they belong to.
-- -----------------------------------------------------------------------------
alter table public.cancellation_tasks
  add column subscription_id uuid references public.subscriptions(id) on delete set null,
  add column source public.subscription_source not null default 'manual';

create index cancellation_tasks_subscription_idx
  on public.cancellation_tasks (subscription_id)
  where subscription_id is not null;
