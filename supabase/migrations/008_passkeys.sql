-- =============================================================================
-- 008_passkeys.sql
-- Passkey sign-in. The server keeps a public key per passkey, which is of no use
-- to anyone who steals the table. Accounts can now exist without a password, and
-- get a recovery code (stored hashed) for when a passkey is lost.
-- =============================================================================

alter table public.app_users
  alter column password_hash drop not null,
  alter column password_salt drop not null,
  alter column password_params drop not null,
  add column recovery_hash text;

create table public.passkeys (
  id text primary key, -- credential id, base64url
  user_id uuid not null references public.app_users(id) on delete cascade,
  public_key text not null, -- COSE key, base64url
  counter bigint not null default 0,
  transports text[] not null default '{}',
  name text not null,
  synced boolean not null default false,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create index passkeys_user_idx on public.passkeys (user_id, created_at);

alter table public.passkeys enable row level security;
-- Service-role only.

-- One row per ceremony. A challenge is deleted when it is used, so an answer
-- cannot be sent twice.
create table public.passkey_challenges (
  id uuid primary key default gen_random_uuid(),
  purpose text not null check (purpose in ('signup', 'add', 'signin', 'confirm')),
  challenge text not null,
  user_id uuid references public.app_users(id) on delete cascade,
  email text,
  name text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index passkey_challenges_expiry_idx on public.passkey_challenges (expires_at);

alter table public.passkey_challenges enable row level security;
-- Service-role only.
