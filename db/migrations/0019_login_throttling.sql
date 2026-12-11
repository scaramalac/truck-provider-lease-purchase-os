-- Authentication throttling evidence. This table is service-internal and intentionally
-- does not store passwords, bearer tokens, or MFA secrets.

create table auth_login_attempts (
  id uuid primary key default gen_random_uuid(),
  email citext not null,
  ip_address inet,
  success boolean not null,
  created_at timestamptz not null default now()
);

create index auth_login_attempts_email_time on auth_login_attempts(email, created_at desc);
