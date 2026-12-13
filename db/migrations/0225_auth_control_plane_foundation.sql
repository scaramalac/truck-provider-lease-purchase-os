-- Authentication control-plane foundation.
--
-- AUTH-A is additive function/schema governance plus authoritative transitional
-- anonymous/contractor auth access. It does not implement the CUT request-path cutover
-- and does not enforce the final AUTH-B control-plane RLS state. MFA verification assurance remains explicitly
-- application-tier-bound: database functions enforce state transitions and monotonic OTP
-- step consumption only; they do not independently prove TOTP possession.

-- Named production hardening blocker registry. The per-table transitional rows below link
-- to this blocker so the remaining broad business-table privilege reality is explicit and
-- machine-queryable rather than hidden in prose.
create table if not exists runtime_privilege_hardening_blocker_registry (
  blocker_key text primary key check (blocker_key ~ '^[a-z][a-z0-9_]*$'),
  blocker_name text not null,
  blocker_status text not null default 'open' check (blocker_status in ('open','mitigated','closed')),
  blocking_scope text not null,
  resolution_requirement text not null,
  migration_version text not null,
  created_at timestamptz not null default now()
);

insert into runtime_privilege_hardening_blocker_registry(
  blocker_key,blocker_name,blocker_status,blocking_scope,resolution_requirement,migration_version
) values
(
  'business_table_privilege_classification',
  'Per-table business privilege classification is deferred',
  'open',
  'Transitional legacy_mutable rows preserve the current broad direct mutable runtime reality for ordinary tenant-scoped business tables while explicit per-actor, per-table least-privilege modes are classified.',
  'Classify every ordinary business table for every actor class and replace legacy_mutable with explicit least-privilege modes before production authorization.',
  '0225'
),
(
  'anonymous_business_table_mutable_access',
  'Anonymous business-table direct mutable access classification is deferred',
  'open',
  'Transitional legacy_mutable rows preserve the current broad direct mutable runtime reality for ordinary tenant-scoped business tables, including the anonymous request-runtime lane.',
  'Classify every ordinary business table exposed to anonymous runtime and replace anonymous legacy_mutable with explicit least-privilege modes before production authorization.',
  '0225'
) on conflict(blocker_key) do nothing;

alter table runtime_table_privilege_policy
  drop constraint if exists runtime_table_privilege_policy_privilege_mode_check;
alter table runtime_table_privilege_policy
  add constraint runtime_table_privilege_policy_privilege_mode_check
  check (privilege_mode in ('append_only','read_only','legacy_mutable','mutable','mutable_no_delete','no_access','control_plane'));
alter table runtime_table_privilege_policy
  add column if not exists select_columns text[];
alter table runtime_table_privilege_policy
  add column if not exists hardening_blocker_key text references runtime_privilege_hardening_blocker_registry(blocker_key);

insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,rationale,migration_version) values
  ('runtime_privilege_hardening_blocker_registry','management','read_only','privilege hardening blocker registry is migration-maintained metadata','0225'),
  ('runtime_privilege_hardening_blocker_registry','contractor','read_only','privilege hardening blocker registry is migration-maintained metadata','0225'),
  ('runtime_privilege_hardening_blocker_registry','system','read_only','privilege hardening blocker registry is migration-maintained metadata','0225'),
  ('runtime_privilege_hardening_blocker_registry','anonymous','read_only','privilege hardening blocker registry is migration-maintained metadata','0225')
on conflict(table_name,actor_class) do nothing;

-- Explicit auth/session/identity/RBAC/throttle rows. Security's authoritative AUTH-A
-- constraint is that anonymous auth/session/identity access must remain transitional until
-- CUT/AUTH-B: pre-0225 anonymous direct access is preserved but delete is removed where the
-- table is lifecycle-mutable. Existing direct anonymous dependencies are users,
-- auth_sessions, auth_login_attempts, mfa_enrollments, organization_memberships, and roles;
-- reset/invitation/RBAC claim writes currently use controlled system-lane fallbacks and are
-- cut over only in CUT. Contractor narrowing is likewise deferred because the current
-- inventory is short of exact transitive contractor-lane proof; the new function-internal
-- auth_login_challenges table is the exception and never receives broad transitional access.
-- Management/system remain transitional pending CUT/0226.
insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,select_columns,rationale,migration_version) values
  ('users','anonymous','mutable_no_delete',null,'pre-CUT anonymous login/MFA flow still requires bounded direct users access; delete is denied','0225'),
  ('users','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('users','management','mutable_no_delete',null,'management identity administration remains transitional until CUT/0226','0225'),
  ('users','system','mutable_no_delete',null,'controlled system identity claim paths remain transitional until CUT/0226','0225'),
  ('auth_sessions','anonymous','mutable_no_delete',null,'pre-CUT anonymous session lifecycle still requires bounded direct access; delete is denied','0225'),
  ('auth_sessions','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('auth_sessions','management','mutable_no_delete',null,'management session administration remains transitional until CUT/0226','0225'),
  ('auth_sessions','system','mutable_no_delete',null,'controlled system session claim paths remain transitional until CUT/0226','0225'),
  ('auth_login_attempts','anonymous','append_only',null,'login throttling evidence is inserted/read by the pre-CUT anonymous login lane without update/delete','0225'),
  ('auth_login_attempts','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('auth_login_attempts','management','read_only',array['id','email','ip_address','success','created_at'],'management may inspect non-secret throttling metadata only','0225'),
  ('auth_login_attempts','system','mutable_no_delete',null,'controlled investigation/throttling lane remains transitional until CUT/0226','0225'),
  ('mfa_enrollments','anonymous','mutable_no_delete',null,'pre-CUT anonymous MFA enrollment flow still requires bounded direct access; delete is denied','0225'),
  ('mfa_enrollments','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('mfa_enrollments','management','mutable_no_delete',null,'management MFA administration remains transitional until CUT/0226','0225'),
  ('mfa_enrollments','system','mutable',null,'controlled synthetic MFA fixture lifecycle currently requires delete and remains transitional until CUT/0226','0225'),
  ('password_reset_tokens','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('password_reset_tokens','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('password_reset_tokens','management','mutable_no_delete',null,'management reset issuance remains transitional until CUT/0226','0225'),
  ('password_reset_tokens','system','mutable',null,'controlled synthetic reset fixture lifecycle currently requires delete and remains transitional until CUT/0226','0225'),
  ('auth_invitations','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('auth_invitations','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('auth_invitations','management','mutable_no_delete',null,'management invitation administration remains transitional until CUT/0226','0225'),
  ('auth_invitations','system','mutable_no_delete',null,'controlled invitation claim path remains transitional until CUT/0226','0225'),
  ('organization_memberships','anonymous','read_only',null,'pre-CUT anonymous session creation reads active membership only','0225'),
  ('organization_memberships','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('organization_memberships','management','mutable_no_delete',null,'management membership administration remains transitional until CUT/0226','0225'),
  ('organization_memberships','system','mutable_no_delete',null,'controlled membership claim/context paths remain transitional until CUT/0226','0225'),
  ('contractor_users','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('contractor_users','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('contractor_users','management','mutable_no_delete',null,'management contractor identity administration remains transitional until CUT/0226','0225'),
  ('contractor_users','system','mutable_no_delete',null,'controlled contractor claim/context paths remain transitional until CUT/0226','0225'),
  ('user_roles','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('user_roles','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('user_roles','management','mutable_no_delete',null,'management role administration remains transitional until CUT/0226','0225'),
  ('user_roles','system','mutable_no_delete',null,'controlled role assignment/context paths remain transitional until CUT/0226','0225'),
  ('roles','anonymous','read_only',null,'legacy administration page currently reads role reference data through the anonymous pool before CUT','0225'),
  ('roles','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('roles','management','read_only',null,'management reads RBAC reference data only','0225'),
  ('roles','system','mutable_no_delete',null,'controlled bootstrap paths remain transitional until CUT/0226','0225'),
  ('permissions','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('permissions','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('permissions','management','read_only',null,'management reads RBAC reference data only','0225'),
  ('permissions','system','mutable_no_delete',null,'controlled bootstrap paths remain transitional until CUT/0226','0225'),
  ('role_permissions','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('role_permissions','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('role_permissions','management','read_only',null,'management reads RBAC reference data only','0225'),
  ('role_permissions','system','mutable_no_delete',null,'controlled bootstrap paths remain transitional until CUT/0226','0225'),
  ('organizations','anonymous','mutable_no_delete',null,'AUTH-A keeps transitional broad pre-CUT anonymous access because anonymous no_access is AUTH-B-only after CUT; delete is denied','0225'),
  ('organizations','contractor','mutable_no_delete',null,'AUTH-A defers contractor auth/identity narrowing because transitive contractor-lane dependency proof is not exact; pre-CUT broad access remains transitional and delete is denied','0225'),
  ('organizations','management','mutable_no_delete',null,'management tenant administration remains transitional until CUT/0226','0225'),
  ('organizations','system','mutable_no_delete',null,'controlled tenant bootstrap/context paths remain transitional until CUT/0226','0225'),
  ('schema_migrations','anonymous','read_only',null,'migration ledger is read-only runtime metadata','0225'),
  ('schema_migrations','contractor','read_only',null,'migration ledger is read-only runtime metadata','0225'),
  ('schema_migrations','management','read_only',null,'migration ledger is read-only runtime metadata','0225'),
  ('schema_migrations','system','read_only',null,'migration ledger is read-only runtime metadata','0225'),
  ('signature_webhook_rate_limits','anonymous','no_access',null,'anonymous runtime has no verified direct webhook rate-limit dependency before CUT','0225'),
  ('signature_webhook_rate_limits','contractor','no_access',null,'contractor runtime has no verified direct webhook rate-limit dependency','0225'),
  ('signature_webhook_rate_limits','management','read_only',null,'management may review webhook throttle metadata only','0225'),
  ('signature_webhook_rate_limits','system','mutable',null,'controlled webhook ingest cleanup currently deletes expired throttle rows and remains transitional until CUT/0226','0225'),
  ('signature_provider_configurations','anonymous','no_access',null,'anonymous runtime has no verified direct provider-configuration dependency before CUT','0225'),
  ('signature_provider_configurations','contractor','no_access',null,'contractor runtime has no verified direct provider-configuration dependency','0225'),
  ('signature_provider_configurations','management','mutable_no_delete',null,'management provider configuration remains transitional until CUT/0226','0225'),
  ('signature_provider_configurations','system','mutable_no_delete',null,'controlled webhook provider lookup remains transitional until CUT/0226','0225'),
  ('signature_webhook_intake','anonymous','no_access',null,'anonymous runtime has no verified direct webhook-intake dependency before CUT','0225'),
  ('signature_webhook_intake','contractor','no_access',null,'contractor runtime has no verified direct webhook-intake dependency','0225'),
  ('signature_webhook_intake','management','read_only',null,'management may review tenant-scoped webhook intake only','0225'),
  ('signature_webhook_intake','system','mutable',null,'controlled webhook quarantine retention currently deletes expired rows and remains transitional until CUT/0226','0225'),
  ('signature_reconciliation_runs','anonymous','no_access',null,'anonymous runtime has no verified direct webhook reconciliation dependency before CUT','0225'),
  ('signature_reconciliation_runs','contractor','no_access',null,'contractor runtime has no verified direct webhook reconciliation dependency','0225'),
  ('signature_reconciliation_runs','management','read_only',null,'management may review tenant-scoped webhook reconciliation only','0225'),
  ('signature_reconciliation_runs','system','mutable_no_delete',null,'controlled webhook reconciliation path remains transitional until CUT/0226','0225'),
  ('signature_envelopes','management','mutable_no_delete',null,'management signing workflow projection remains transitional until CUT/0226','0225'),
  ('signature_envelopes','system','mutable_no_delete',null,'controlled signing workflow projection remains transitional until CUT/0226','0225')
on conflict(table_name,actor_class) do nothing;

-- One-time login challenges are new control-plane state and never pass through a broad
-- transitional grant state.
create table if not exists auth_login_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id),
  challenge_token_hash text not null unique check (challenge_token_hash ~ '^[0-9a-f]{64}$'),
  ip_address inet,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists auth_login_challenges_user_time on auth_login_challenges(user_id,created_at desc);
create index if not exists auth_login_challenges_expiry on auth_login_challenges(expires_at) where consumed_at is null;

alter table auth_login_challenges enable row level security;
alter table auth_login_challenges force row level security;
drop policy if exists auth_login_challenges_control_plane on auth_login_challenges;
create policy auth_login_challenges_control_plane on auth_login_challenges
  for all
  using (public.app_actor_type()='system')
  with check (public.app_actor_type()='system');

insert into runtime_table_privilege_policy(table_name,actor_class,privilege_mode,select_columns,rationale,migration_version) values
  ('auth_login_challenges','anonymous','no_access',null,'login challenge token material is function-internal only','0225'),
  ('auth_login_challenges','contractor','no_access',null,'login challenge token material is function-internal only','0225'),
  ('auth_login_challenges','management','no_access',null,'login challenge token material is function-internal only','0225'),
  ('auth_login_challenges','system','control_plane',array['id','user_id','ip_address','expires_at','consumed_at','created_at'],'controlled system may inspect non-token login challenge metadata only','0225')
on conflict(table_name,actor_class) do nothing;

-- Machine-enforced completeness: inventory every current ordinary public table that is
-- not explicit auth/session/identity/RBAC/throttle/control-plane state and preserve its
-- current behavior exactly as transitional legacy_mutable. Future unregistered public
-- tables make alignment fail closed.
do $$
declare
  control_plane_tables text[] := array[
    'users','auth_sessions','auth_login_attempts','auth_login_challenges','mfa_enrollments','password_reset_tokens','auth_invitations',
    'organization_memberships','contractor_users','user_roles','roles','permissions','role_permissions','organizations',
    'audit_events','financial_migration_evidence','schema_migrations',
    'runtime_actor_role_policy','runtime_table_privilege_policy','runtime_security_definer_function_policy','runtime_privilege_hardening_blocker_registry',
    'signature_webhook_rate_limits','signature_provider_configurations','signature_webhook_intake','signature_webhook_processing_events',
    'signature_envelopes','signature_events','signature_reconciliation_runs'
  ];
  actor text;
begin
  foreach actor in array array['anonymous','contractor','management','system'] loop
    insert into runtime_table_privilege_policy(
      table_name,actor_class,privilege_mode,rationale,migration_version,hardening_blocker_key
    )
    select c.relname,actor,'legacy_mutable',
      'transitional inventory-derived row preserving current broad direct business-table privileges; per-table least-privilege classification is deferred',
      '0225',case actor when 'anonymous' then 'anonymous_business_table_mutable_access' else 'business_table_privilege_classification' end
      from pg_class c
      join pg_namespace n on n.oid=c.relnamespace
     where n.nspname='public'
       and c.relkind='r'
       and not c.relname = any(control_plane_tables)
       and not exists (
         select 1
           from runtime_table_privilege_policy existing
          where existing.table_name=c.relname
            and existing.actor_class=actor
       )
    on conflict(table_name,actor_class) do nothing;
  end loop;

  if exists (
    select 1
      from pg_class c
      join pg_namespace n on n.oid=c.relnamespace
      join runtime_table_privilege_policy policy on policy.table_name=c.relname
     where n.nspname='public'
       and c.relkind='r'
       and c.relname = any(control_plane_tables)
       and policy.privilege_mode='legacy_mutable'
  ) then
    raise exception 'auth/session/identity/RBAC/throttle/control-plane tables must not receive legacy_mutable privilege rows';
  end if;
end;
$$;

-- Internal password verification helper. It is deliberately executable by no runtime
-- actor. The regex accepts the exact 60-character bcrypt $2a$ shape; malformed, null, or
-- absent stored hashes collapse to the same dummy-hash verification path as a missing user.
create or replace function auth_password_matches(p_stored_hash text, p_password text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_dummy constant text := '$2a$12$vN8AG4aDbRwcAEWhnYzJ5OuH9z8qNzsGchEmxle1J7P5xTdB7uuNu';
  v_hash text;
begin
  if p_password is null then
    return false;
  end if;
  if p_stored_hash is not null and p_stored_hash ~ '^\$2a\$[0-9]{2}\$[./A-Za-z0-9]{53}$' then
    v_hash := p_stored_hash;
  else
    v_hash := v_dummy;
  end if;
  return crypt(p_password, v_hash) = v_hash;
exception when others then
  return false;
end;
$$;

create or replace function auth_session_user_id(p_session_token_hash text)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
begin
  if p_session_token_hash is null or p_session_token_hash !~ '^[0-9a-f]{64}$' then
    return null;
  end if;
  select s.user_id into v_user_id
    from auth_sessions s
    join users u on u.id=s.user_id
   where s.session_token_hash=p_session_token_hash
     and s.revoked_at is null
     and s.expires_at>now()
     and u.status='active'
   limit 1;
  return v_user_id;
end;
$$;

create or replace function auth_session_has_permission(p_session_token_hash text, p_organization_id uuid, p_permission text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
begin
  v_user_id := auth_session_user_id(p_session_token_hash);
  if v_user_id is null or p_organization_id is null or p_permission is null then
    return false;
  end if;
  return exists(
    select 1
      from auth_sessions s
      join users u on u.id=s.user_id
      join user_roles ur on ur.user_id=u.id
      join role_permissions rp on rp.role_code=ur.role_code
     where s.session_token_hash=p_session_token_hash
       and s.revoked_at is null
       and s.expires_at>now()
       and u.status='active'
       and (not (u.mfa_required or u.mfa_enabled) or s.mfa_verified)
       and ur.organization_id=p_organization_id
       and ur.revoked_at is null
       and ur.scope_type='organization'
       and (ur.scope_id is null or ur.scope_id=p_organization_id)
       and rp.permission_code=p_permission
  );
end;
$$;

create or replace function auth_insert_audit(
  p_organization_id uuid,
  p_actor_user_id uuid,
  p_actor_type text,
  p_action text,
  p_entity_type text,
  p_entity_id uuid,
  p_after_reference jsonb default null
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_id uuid;
begin
  insert into audit_events(
    organization_id,actor_user_id,actor_type,action,entity_type,entity_id,after_reference,request_id,application_version
  ) values (
    p_organization_id,p_actor_user_id,p_actor_type,p_action,p_entity_type,p_entity_id,p_after_reference,gen_random_uuid()::text,'auth-control-plane-foundation-0225'
  ) returning id into v_id;
  return v_id;
end;
$$;

create or replace function auth_assert_production_isolation()
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if exists(
    select 1
      from users
     where users.status='active'
       and (users.email ilike '%@example.invalid' or lower(users.full_name) like 'synthetic %')
  ) then
    raise exception 'production authentication isolation check failed';
  end if;
end;
$$;

create or replace function auth_begin_password_login(p_email text, p_password text, p_ip inet)
returns table(
  login_challenge_token text,
  user_id uuid,
  email text,
  mfa_required boolean,
  mfa_enabled boolean,
  mfa_secret_package text,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user users%rowtype;
  v_token text;
  v_hash text;
  v_expires timestamptz;
  v_failure_count integer;
  v_password_matches boolean;
begin
  if p_email is null or btrim(p_email)='' or p_password is null then
    return;
  end if;

  select count(*) into v_failure_count
    from auth_login_attempts attempt
   where attempt.email=lower(p_email)
     and attempt.success=false
     and attempt.created_at>now() - interval '15 minutes'
     and attempt.created_at>coalesce((
       select max(success_attempt.created_at)
         from auth_login_attempts success_attempt
        where success_attempt.email=lower(p_email)
          and success_attempt.success=true
     ), '-infinity'::timestamptz);
  if v_failure_count >= 5 then
    return;
  end if;

  select * into v_user
    from users
   where users.email=lower(p_email)
   limit 1;

  v_password_matches := auth_password_matches(v_user.password_hash, p_password);
  if v_user.id is null or v_user.status <> 'active' or not v_password_matches then
    insert into auth_login_attempts(email,ip_address,success) values (lower(p_email),p_ip,false);
    return;
  end if;

  v_token := encode(gen_random_bytes(32),'hex');
  v_hash := encode(digest(v_token,'sha256'),'hex');
  v_expires := now() + interval '5 minutes';
  insert into auth_login_challenges(user_id,challenge_token_hash,ip_address,expires_at)
  values(v_user.id,v_hash,p_ip,v_expires);

  return query
    select v_token,
           v_user.id,
           v_user.email::text,
           v_user.mfa_required,
           v_user.mfa_enabled,
           enrollment.secret_ciphertext,
           v_expires
      from users u
      left join mfa_enrollments enrollment
        on enrollment.user_id=u.id
       and enrollment.confirmed_at is not null
       and enrollment.disabled_at is null
     where u.id=v_user.id;
end;
$$;

create or replace function auth_complete_password_login(
  p_challenge_token text,
  p_session_token_hash text,
  p_app_verified_mfa boolean,
  p_app_verified_otp_step bigint,
  p_ip inet,
  p_user_agent text
)
returns table(
  session_id uuid,
  user_id uuid,
  email text,
  full_name text,
  mfa_required boolean,
  mfa_enabled boolean,
  mfa_verified boolean,
  selected_organization_id uuid,
  expires_at timestamptz,
  actor_hint text
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_challenge auth_login_challenges%rowtype;
  v_user users%rowtype;
  v_session_id uuid;
  v_expires timestamptz := now() + interval '12 hours';
  v_default_organization uuid;
  v_mfa_verified boolean := false;
  v_step_consumed boolean := true;
  v_actor_hint text;
begin
  if p_challenge_token is null or p_session_token_hash is null or p_session_token_hash !~ '^[0-9a-f]{64}$' then
    return;
  end if;

  select * into v_challenge
    from auth_login_challenges
   where challenge_token_hash=encode(digest(p_challenge_token,'sha256'),'hex')
   limit 1;
  if v_challenge.id is null then
    return;
  end if;

  update auth_login_challenges
     set consumed_at=now()
   where id=v_challenge.id
     and consumed_at is null
     and expires_at>now()
  returning * into v_challenge;
  if v_challenge.id is null then
    return;
  end if;

  select * into v_user from users where id=v_challenge.user_id and status='active' limit 1;
  if v_user.id is null then
    return;
  end if;

  if v_user.mfa_enabled then
    if not coalesce(p_app_verified_mfa,false) or p_app_verified_otp_step is null then
      insert into auth_login_attempts(email,ip_address,success) values (v_user.email,p_ip,false);
      return;
    end if;
    update mfa_enrollments
       set last_otp_step=p_app_verified_otp_step
     where user_id=v_user.id
       and confirmed_at is not null
       and disabled_at is null
       and (last_otp_step is null or last_otp_step < p_app_verified_otp_step);
    v_step_consumed := found;
    if not v_step_consumed then
      insert into auth_login_attempts(email,ip_address,success) values (v_user.email,p_ip,false);
      return;
    end if;
    v_mfa_verified := true;
  elsif not v_user.mfa_required then
    v_mfa_verified := true;
  end if;

  select membership.organization_id into v_default_organization
    from organization_memberships membership
   where membership.user_id=v_user.id
     and membership.membership_status='active'
   order by membership.created_at asc, membership.organization_id asc
   limit 1;

  insert into auth_sessions(user_id,session_token_hash,mfa_verified,ip_address,user_agent,expires_at,selected_organization_id)
  values(v_user.id,p_session_token_hash,v_mfa_verified,p_ip,p_user_agent,v_expires,v_default_organization)
  returning id into v_session_id;

  insert into auth_login_attempts(email,ip_address,success) values (v_user.email,p_ip,true);
  v_actor_hint := case when exists(select 1 from contractor_users where user_id=v_user.id and portal_status='active') then 'contractor' else 'management' end;
  perform auth_insert_audit(v_default_organization,v_user.id,v_actor_hint,'auth.login_success','user',v_user.id,null);

  return query
    select v_session_id,v_user.id,v_user.email::text,v_user.full_name,v_user.mfa_required,v_user.mfa_enabled,v_mfa_verified,v_default_organization,v_expires,v_actor_hint;
end;
$$;

create or replace function auth_resolve_session(p_session_token_hash text, p_touch boolean)
returns table(
  session_id uuid,
  user_id uuid,
  email text,
  full_name text,
  status text,
  mfa_required boolean,
  mfa_enabled boolean,
  mfa_verified boolean,
  selected_organization_id uuid,
  expires_at timestamptz,
  last_seen_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_session auth_sessions%rowtype;
begin
  if p_session_token_hash is null or p_session_token_hash !~ '^[0-9a-f]{64}$' then
    return;
  end if;
  select * into v_session
    from auth_sessions
   where session_token_hash=p_session_token_hash
     and revoked_at is null
     and expires_at>now()
   limit 1;
  if v_session.id is null or not exists(select 1 from users u where u.id=v_session.user_id and u.status='active') then
    return;
  end if;
  if coalesce(p_touch,false) and (v_session.last_seen_at is null or v_session.last_seen_at < now() - interval '60 seconds') then
    update auth_sessions
       set last_seen_at=now()
     where id=v_session.id
       and (last_seen_at is null or last_seen_at < now() - interval '60 seconds')
    returning last_seen_at into v_session.last_seen_at;
  end if;
  return query
    select v_session.id,u.id,u.email::text,u.full_name,u.status,u.mfa_required,u.mfa_enabled,v_session.mfa_verified,v_session.selected_organization_id,v_session.expires_at,v_session.last_seen_at
      from users u
     where u.id=v_session.user_id
       and u.status='active';
end;
$$;

create or replace function auth_revoke_session(p_session_token_hash text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if p_session_token_hash is null or p_session_token_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;
  update auth_sessions
     set revoked_at=now()
   where session_token_hash=p_session_token_hash
     and revoked_at is null;
  return found;
end;
$$;

create or replace function auth_list_session_organizations(p_session_token_hash text)
returns table(organization_id uuid, legal_name text, organization_type text)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
begin
  v_user_id := auth_session_user_id(p_session_token_hash);
  if v_user_id is null then
    return;
  end if;
  return query
    select membership.organization_id,o.legal_name,o.organization_type
      from organization_memberships membership
      join organizations o on o.id=membership.organization_id
     where membership.user_id=v_user_id
       and membership.membership_status='active'
     order by o.legal_name;
end;
$$;

create or replace function auth_select_session_organization(p_session_token_hash text, p_organization_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_session_id uuid;
  v_actor_hint text;
begin
  select s.id,s.user_id into v_session_id,v_user_id
    from auth_sessions s
    join users u on u.id=s.user_id
   where s.session_token_hash=p_session_token_hash
     and s.revoked_at is null
     and s.expires_at>now()
     and u.status='active'
   limit 1;
  if v_user_id is null or p_organization_id is null then
    return false;
  end if;
  if not exists(
    select 1 from organization_memberships
     where user_id=v_user_id
       and organization_id=p_organization_id
       and membership_status='active'
  ) then
    return false;
  end if;
  update auth_sessions
     set selected_organization_id=p_organization_id
   where id=v_session_id;
  v_actor_hint := case
    when exists(
      select 1 from contractor_users contractor_mapping
       where contractor_mapping.organization_id=p_organization_id
         and contractor_mapping.user_id=v_user_id
         and contractor_mapping.portal_status='active'
    ) and not exists(
      select 1 from user_roles management_role
       where management_role.organization_id=p_organization_id
         and management_role.user_id=v_user_id
         and management_role.revoked_at is null
         and management_role.role_code<>'contractor'
    ) then 'contractor'
    else 'management'
  end;
  perform auth_insert_audit(p_organization_id,v_user_id,v_actor_hint,'auth.organization_selected','organization',p_organization_id,null);
  return true;
end;
$$;

create or replace function auth_session_access_context(p_session_token_hash text, p_organization_id uuid)
returns table(
  user_id uuid,
  organization_id uuid,
  organization_ids uuid[],
  organization_name text,
  contractor_ids uuid[],
  roles text[],
  permissions text[],
  management_permissions text[],
  actor_hint text
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_organization_ids uuid[];
  v_selected uuid;
begin
  v_user_id := auth_session_user_id(p_session_token_hash);
  if v_user_id is null then
    return;
  end if;
  select array_agg(membership.organization_id order by membership.created_at asc, membership.organization_id asc)
    into v_organization_ids
    from organization_memberships membership
   where membership.user_id=v_user_id
     and membership.membership_status='active';
  if v_organization_ids is null then
    return;
  end if;
  v_selected := case when p_organization_id = any(v_organization_ids) then p_organization_id else v_organization_ids[1] end;
  return query
    select v_user_id,
           v_selected,
           v_organization_ids,
           (select o.legal_name from organizations o where o.id=v_selected),
           coalesce((select array_agg(cu.contractor_id) from contractor_users cu where cu.organization_id=v_selected and cu.user_id=v_user_id and cu.portal_status='active'),array[]::uuid[]),
           coalesce((select array_agg(ur.role_code) from user_roles ur where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected)),array[]::text[]),
           coalesce((select array_agg(distinct rp.permission_code) from user_roles ur join role_permissions rp on rp.role_code=ur.role_code where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected)),array[]::text[]),
           coalesce((select array_agg(distinct rp.permission_code) from user_roles ur join role_permissions rp on rp.role_code=ur.role_code where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=v_selected) and ur.role_code<>'contractor'),array[]::text[]),
           case when exists(select 1 from contractor_users cu where cu.organization_id=v_selected and cu.user_id=v_user_id and cu.portal_status='active') and not exists(select 1 from user_roles ur where ur.organization_id=v_selected and ur.user_id=v_user_id and ur.revoked_at is null and ur.role_code<>'contractor') then 'contractor' else 'management' end;
end;
$$;

create or replace function auth_claim_invitation(p_invitation_token_hash text, p_password_hash text)
returns table(user_id uuid, organization_id uuid)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_invitation auth_invitations%rowtype;
  v_user_id uuid;
begin
  if p_invitation_token_hash is null or p_invitation_token_hash !~ '^[0-9a-f]{64}$'
     or p_password_hash is null or p_password_hash !~ '^\$2a\$[0-9]{2}\$[./A-Za-z0-9]{53}$' then
    return;
  end if;
  update auth_invitations
     set accepted_at=now()
   where token_hash=p_invitation_token_hash
     and accepted_at is null
     and revoked_at is null
     and expires_at>now()
  returning * into v_invitation;
  if v_invitation.id is null then
    return;
  end if;
  update users
     set password_hash=p_password_hash,status='active',updated_at=now()
   where users.email=v_invitation.email
     and users.status='invited'
  returning users.id into v_user_id;
  if v_user_id is null then
    raise exception 'invitation claim rejected: account is not in invited state';
  end if;
  update auth_invitations
     set revoked_at=now()
   where auth_invitations.email=v_invitation.email
     and auth_invitations.id<>v_invitation.id
     and auth_invitations.organization_id=v_invitation.organization_id
     and auth_invitations.accepted_at is null
     and auth_invitations.revoked_at is null;
  update organization_memberships
     set membership_status='active'
   where organization_id=v_invitation.organization_id
     and organization_memberships.user_id=v_user_id;
  insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
  values(v_invitation.organization_id,v_user_id,v_invitation.role_code,'organization',v_invitation.organization_id)
  on conflict(organization_id,user_id,role_code,scope_type,scope_id) do update set revoked_at=null;
  if v_invitation.role_code='contractor' and v_invitation.contractor_id is not null then
    insert into contractor_users(organization_id,contractor_id,user_id,portal_status)
    values(v_invitation.organization_id,v_invitation.contractor_id,v_user_id,'active')
    on conflict(organization_id,contractor_id,user_id) do nothing;
  end if;
  perform auth_insert_audit(v_invitation.organization_id,v_user_id,'anonymous','user.invitation_accepted','auth_invitation',v_invitation.id,null);
  return query select v_user_id,v_invitation.organization_id;
end;
$$;

create or replace function auth_claim_password_reset(p_reset_token_hash text, p_password_hash text)
returns table(user_id uuid)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_reset password_reset_tokens%rowtype;
begin
  if p_reset_token_hash is null or p_reset_token_hash !~ '^[0-9a-f]{64}$'
     or p_password_hash is null or p_password_hash !~ '^\$2a\$[0-9]{2}\$[./A-Za-z0-9]{53}$' then
    return;
  end if;
  update password_reset_tokens
     set used_at=now()
   where token_hash=p_reset_token_hash
     and used_at is null
     and revoked_at is null
     and expires_at>now()
  returning * into v_reset;
  if v_reset.id is null then
    return;
  end if;
  update users set password_hash=p_password_hash,updated_at=now() where id=v_reset.user_id;
  update auth_sessions set revoked_at=now() where auth_sessions.user_id=v_reset.user_id and revoked_at is null;
  perform auth_insert_audit((select membership.organization_id from organization_memberships membership where membership.user_id=v_reset.user_id and membership.membership_status='active' order by membership.created_at limit 1),v_reset.user_id,'anonymous','auth.password_reset','user',v_reset.user_id,null);
  return query select v_reset.user_id;
end;
$$;

create or replace function auth_mfa_enrollment_read(p_session_token_hash text)
returns table(secret_package text, confirmed_at timestamptz, disabled_at timestamptz, created_at timestamptz)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
begin
  v_user_id := auth_session_user_id(p_session_token_hash);
  if v_user_id is null then
    return;
  end if;
  return query
    select enrollment.secret_ciphertext,enrollment.confirmed_at,enrollment.disabled_at,enrollment.created_at
      from mfa_enrollments enrollment
     where enrollment.user_id=v_user_id
       and enrollment.disabled_at is null
     order by enrollment.created_at desc
     limit 1;
end;
$$;

create or replace function auth_mfa_enrollment_replace(p_session_token_hash text, p_password text, p_secret_package text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user users%rowtype;
begin
  select u.* into v_user
    from users u
   where u.id=auth_session_user_id(p_session_token_hash)
   limit 1;
  if v_user.id is null or p_secret_package is null or btrim(p_secret_package)='' or not auth_password_matches(v_user.password_hash,p_password) then
    return false;
  end if;
  insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at,last_otp_step)
  values(v_user.id,p_secret_package,null,null,null)
  on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=null,disabled_at=null,last_otp_step=null;
  update users set mfa_enabled=false where id=v_user.id;
  return true;
end;
$$;

create or replace function auth_mfa_confirm(p_session_token_hash text, p_app_verified_otp_step bigint)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_enrollment_id uuid;
  v_session_id uuid;
begin
  select s.user_id,s.id into v_user_id,v_session_id
    from auth_sessions s
    join users u on u.id=s.user_id
   where s.session_token_hash=p_session_token_hash
     and s.revoked_at is null
     and s.expires_at>now()
     and u.status='active'
   limit 1;
  if v_user_id is null or p_app_verified_otp_step is null then
    return false;
  end if;
  update mfa_enrollments
     set confirmed_at=coalesce(confirmed_at,now()),
         last_otp_step=p_app_verified_otp_step
   where id=(
     select enrollment.id
       from mfa_enrollments enrollment
      where enrollment.user_id=v_user_id
        and enrollment.disabled_at is null
      order by enrollment.created_at desc
      limit 1
   )
     and user_id=v_user_id
     and disabled_at is null
     and (last_otp_step is null or last_otp_step < p_app_verified_otp_step)
  returning id into v_enrollment_id;
  if v_enrollment_id is null then
    return false;
  end if;
  update users set mfa_enabled=true where id=v_user_id;
  update auth_sessions set mfa_verified=true where id=v_session_id;
  return true;
end;
$$;

create or replace function admin_issue_password_reset(p_session_token_hash text, p_organization_id uuid, p_email text, p_idempotency_key text)
returns table(status text, password_reset_token_id uuid, reset_token text)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_user_id uuid;
  v_existing uuid;
  v_count integer;
  v_token text;
  v_id uuid;
  v_target_roles text[];
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor','system_administrator'];
begin
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return;
  end if;
  select u.id into v_user_id
    from users u
    join organization_memberships membership
      on membership.user_id=u.id
     and membership.organization_id=p_organization_id
     and membership.membership_status='active'
   where u.email=lower(p_email)
     and u.status='active'
   limit 1;
  if v_user_id is null then
    return query select 'unavailable'::text,null::uuid,null::text;
    return;
  end if;
  select coalesce(array_agg(user_roles.role_code),array[]::text[]) into v_target_roles
    from user_roles
   where user_roles.organization_id=p_organization_id
     and user_roles.user_id=v_user_id
     and user_roles.revoked_at is null;
  if 'company_owner'=any(v_target_roles) and not exists(
    select 1
      from user_roles actor_role
     where actor_role.organization_id=p_organization_id
       and actor_role.user_id=auth_session_user_id(p_session_token_hash)
       and actor_role.role_code='company_owner'
       and actor_role.revoked_at is null
  ) then
    raise exception 'only a company owner can initiate a reset for another company owner';
  end if;
  if exists(select 1 from unnest(v_target_roles) target_role(role_code) where target_role.role_code=any(v_privileged))
     and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'resetting this privileged role requires users.assign_privileged';
  end if;
  select id into v_existing from password_reset_tokens where password_reset_tokens.user_id=v_user_id and idempotency_key=p_idempotency_key limit 1;
  if v_existing is not null then
    perform auth_insert_audit(p_organization_id,auth_session_user_id(p_session_token_hash),'management','auth.password_reset_duplicate_retry','password_reset_token',v_existing,null);
    return query select 'duplicate'::text,v_existing,null::text;
    return;
  end if;
  select count(*) into v_count from password_reset_tokens where password_reset_tokens.user_id=v_user_id and created_at>now() - interval '1 hour';
  if v_count >= 5 then
    return query select 'unavailable'::text,null::uuid,null::text;
    return;
  end if;
  update password_reset_tokens set revoked_at=now() where password_reset_tokens.user_id=v_user_id and used_at is null and revoked_at is null;
  v_token := encode(gen_random_bytes(32),'hex');
  insert into password_reset_tokens(user_id,token_hash,expires_at,idempotency_key)
  values(v_user_id,encode(digest(v_token,'sha256'),'hex'),now() + interval '30 minutes',p_idempotency_key)
  returning id into v_id;
  perform auth_insert_audit(p_organization_id,auth_session_user_id(p_session_token_hash),'management','auth.password_reset_issued','password_reset_token',v_id,null);
  return query select 'created'::text,v_id,v_token;
end;
$$;

create or replace function admin_invite_user(
  p_session_token_hash text,
  p_organization_id uuid,
  p_email text,
  p_full_name text,
  p_role_code text,
  p_contractor_id uuid,
  p_idempotency_key text
)
returns table(status text, invitation_id uuid, invitation_token text)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor uuid;
  v_existing uuid;
  v_user_id uuid;
  v_token text;
  v_invitation uuid;
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor','system_administrator'];
begin
  v_actor := auth_session_user_id(p_session_token_hash);
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return;
  end if;
  if p_role_code = any(v_privileged) and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'assigning this privileged role requires users.assign_privileged';
  end if;
  if p_role_code='contractor' and p_contractor_id is null then
    raise exception 'contractor invitations require contractor scope';
  end if;
  if p_role_code<>'contractor' and p_contractor_id is not null then
    raise exception 'only contractor invitations may include contractor scope';
  end if;
  select id into v_existing from auth_invitations where organization_id=p_organization_id and idempotency_key=p_idempotency_key limit 1;
  if v_existing is not null then
    perform auth_insert_audit(p_organization_id,v_actor,'management','user.invite_duplicate_retry','auth_invitation',v_existing,null);
    return query select 'duplicate'::text,v_existing,null::text;
    return;
  end if;
  if exists(select 1 from users where users.email=lower(p_email) and users.status='active') then
    raise exception 'active users must receive role changes through controlled role assignment, not a new invitation';
  end if;
  insert into users(email,full_name,status,mfa_required)
  values(lower(p_email),p_full_name,'invited',true)
  on conflict(email) do update set full_name=excluded.full_name
  returning id into v_user_id;
  insert into organization_memberships(organization_id,user_id,membership_status)
  values(p_organization_id,v_user_id,'invited') on conflict do nothing;
  select id into v_existing
    from auth_invitations
   where organization_id=p_organization_id
     and idempotency_key=p_idempotency_key
   limit 1;
  if v_existing is not null then
    perform auth_insert_audit(p_organization_id,v_actor,'management','user.invite_duplicate_retry','auth_invitation',v_existing,null);
    return query select 'duplicate'::text,v_existing,null::text;
    return;
  end if;
  update auth_invitations set revoked_at=now() where auth_invitations.email=lower(p_email) and accepted_at is null and revoked_at is null;
  v_token := encode(gen_random_bytes(32),'hex');
  insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,invited_by,expires_at,idempotency_key)
  values(p_organization_id,lower(p_email),p_role_code,p_contractor_id,encode(digest(v_token,'sha256'),'hex'),v_actor,now() + interval '72 hours',p_idempotency_key)
  returning id into v_invitation;
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.invited','auth_invitation',v_invitation,null);
  return query select 'created'::text,v_invitation,v_token;
end;
$$;

create or replace function admin_assign_user_role(p_session_token_hash text, p_organization_id uuid, p_user_id uuid, p_role_code text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor uuid;
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor','system_administrator'];
begin
  v_actor := auth_session_user_id(p_session_token_hash);
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return false;
  end if;
  if p_role_code='contractor' then
    raise exception 'use a contractor-scoped invitation to assign contractor access';
  end if;
  if p_role_code = any(v_privileged) and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'assigning this privileged role requires users.assign_privileged';
  end if;
  if not exists(select 1 from organization_memberships where organization_id=p_organization_id and user_id=p_user_id) then
    return false;
  end if;
  insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id,granted_by)
  values(p_organization_id,p_user_id,p_role_code,'organization',p_organization_id,v_actor)
  on conflict(organization_id,user_id,role_code,scope_type,scope_id) do update set revoked_at=null,granted_by=excluded.granted_by,granted_at=now();
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.role_assigned','user_role',null,jsonb_build_object('userId',p_user_id,'roleCode',p_role_code));
  return true;
end;
$$;

create or replace function admin_revoke_user_role(p_session_token_hash text, p_organization_id uuid, p_user_role_id uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_actor uuid;
  v_role text;
  v_privileged constant text[] := array['company_owner','executive_management','financial_controller','accounting','compliance','legal_counsel','independent_auditor','system_administrator'];
begin
  v_actor := auth_session_user_id(p_session_token_hash);
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return false;
  end if;
  select role_code into v_role from user_roles where id=p_user_role_id and organization_id=p_organization_id and revoked_at is null;
  if v_role is null then
    return false;
  end if;
  if v_role = any(v_privileged) and not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.assign_privileged') then
    raise exception 'revoking this privileged role requires users.assign_privileged';
  end if;
  update user_roles set revoked_at=now() where id=p_user_role_id and organization_id=p_organization_id and revoked_at is null;
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.role_revoked','user_role',p_user_role_id,null);
  return true;
end;
$$;

create or replace function admin_revoke_user_sessions(p_session_token_hash text, p_organization_id uuid, p_target_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_count integer;
begin
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return 0;
  end if;
  if not exists(select 1 from organization_memberships where organization_id=p_organization_id and user_id=p_target_user_id) then
    return 0;
  end if;
  update auth_sessions
     set revoked_at=now()
   where user_id=p_target_user_id
     and revoked_at is null
     and exists(select 1 from organization_memberships membership where membership.user_id=auth_sessions.user_id and membership.organization_id=p_organization_id);
  get diagnostics v_count = row_count;
  perform auth_insert_audit(p_organization_id,auth_session_user_id(p_session_token_hash),'management','user.sessions_revoked','user',p_target_user_id,jsonb_build_object('count',v_count));
  return v_count;
end;
$$;

create or replace function admin_session_inventory(p_session_token_hash text, p_organization_id uuid)
returns table(user_id uuid,email text,full_name text,active_session_count bigint,last_seen_at timestamptz)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if not auth_session_has_permission(p_session_token_hash,p_organization_id,'users.manage') then
    return;
  end if;
  return query
    select u.id,u.email::text,u.full_name,count(s.id),max(s.last_seen_at)
      from users u
      join organization_memberships membership on membership.user_id=u.id and membership.organization_id=p_organization_id
      left join auth_sessions s on s.user_id=u.id and s.revoked_at is null and s.expires_at>now()
     group by u.id,u.email,u.full_name
     order by u.email;
end;
$$;

create or replace function audit_insert_scoped(
  p_organization_id uuid,
  p_contractor_id uuid,
  p_actor_user_id uuid,
  p_action text,
  p_entity_type text,
  p_entity_id uuid,
  p_before_reference jsonb,
  p_after_reference jsonb
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  v_id uuid;
  v_actor_class text;
begin
  select mapping.actor_class into v_actor_class
    from runtime_actor_role_policy mapping
   where mapping.role_name=session_user
     and mapping.enabled
     and mapping.lane='request_runtime'
     and mapping.actor_class in ('management','contractor')
   limit 1;
  if v_actor_class is null then
    raise exception 'scoped audit insertion requires a registered management or contractor request-runtime credential';
  end if;
  if p_organization_id is null or nullif(current_setting('app.organization_id', true),'') is distinct from p_organization_id::text then
    raise exception 'audit organization scope does not match transaction organization context';
  end if;
  if current_setting('app.contractor_id', true) is not null
     and nullif(current_setting('app.contractor_id', true),'') is not null
     and p_contractor_id is not null
     and nullif(current_setting('app.contractor_id', true),'')::uuid is distinct from p_contractor_id then
    raise exception 'audit contractor scope does not match transaction contractor context';
  end if;
  insert into audit_events(organization_id,contractor_id,actor_user_id,actor_type,action,entity_type,entity_id,before_reference,after_reference,request_id,application_version)
  values(p_organization_id,p_contractor_id,p_actor_user_id,v_actor_class,p_action,p_entity_type,p_entity_id,p_before_reference,p_after_reference,gen_random_uuid()::text,'auth-control-plane-foundation-0225')
  returning id into v_id;
  return v_id;
end;
$$;

comment on function auth_begin_password_login(text,text,inet) is 'Returns generic empty results for malformed, missing, inactive, throttled, or incorrect credentials; never returns password hashes. MFA ciphertext is returned only after database-side bcrypt password verification succeeds. MFA assurance remains application-tier-bound.';
comment on function auth_complete_password_login(text,text,boolean,bigint,inet,text) is 'Consumes one-time login challenges and binds application-tier MFA assertions. app_verified_mfa/app_verified_otp_step are not database-verified TOTP proof.';
comment on function auth_mfa_confirm(text,bigint) is 'Monotonically consumes an application-asserted OTP step; database does not independently validate TOTP possession. Secret packages are opaque and versionable.';

-- Register every new SECURITY DEFINER function explicitly. Internal helpers are denied to
-- all runtime actors; only narrow outer functions are executable by their approved class.
insert into runtime_security_definer_function_policy(
  function_identity,allow_runtime_execute,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute,rationale,migration_version
) values
  ('public.auth_password_matches(text, text)',false,false,false,false,false,'internal bcrypt helper is never a runtime oracle','0225'),
  ('public.auth_session_user_id(text)',false,false,false,false,false,'internal session resolver is not directly executable','0225'),
  ('public.auth_assert_production_isolation()',false,false,false,false,true,'anonymous pre-authentication production isolation attestation is opaque and migration-owned','0225'),
  ('public.auth_session_has_permission(text, uuid, text)',false,false,false,false,false,'internal authorization helper is not directly executable','0225'),
  ('public.auth_insert_audit(uuid, uuid, text, text, text, uuid, jsonb)',false,false,false,false,false,'internal audit helper is not directly executable','0225'),
  ('public.auth_begin_password_login(text, text, inet)',false,false,false,false,true,'anonymous login challenge beginning is a narrow governed function','0225'),
  ('public.auth_complete_password_login(text, text, boolean, bigint, inet, text)',false,false,false,false,true,'anonymous login completion/session creation is a narrow governed function','0225'),
  ('public.auth_resolve_session(text, boolean)',false,false,false,false,true,'anonymous may resolve only the presented session token','0225'),
  ('public.auth_revoke_session(text)',false,false,false,false,true,'anonymous may revoke only the presented session token','0225'),
  ('public.auth_list_session_organizations(text)',false,false,false,false,true,'anonymous may list organizations only for the presented session user','0225'),
  ('public.auth_select_session_organization(text, uuid)',false,false,false,false,true,'anonymous may select organization only for the presented session user','0225'),
  ('public.auth_session_access_context(text, uuid)',false,false,false,false,true,'anonymous may resolve access context only for the presented session user','0225'),
  ('public.auth_claim_invitation(text, text)',false,false,false,false,true,'anonymous invitation claim is a narrow governed function','0225'),
  ('public.auth_claim_password_reset(text, text)',false,false,false,false,true,'anonymous password-reset claim is a narrow governed function','0225'),
  ('public.auth_mfa_enrollment_read(text)',false,false,false,false,true,'anonymous may read MFA enrollment only for the presented session user','0225'),
  ('public.auth_mfa_enrollment_replace(text, text, text)',false,false,false,false,true,'anonymous may replace MFA enrollment only after password verification for the presented session user','0225'),
  ('public.auth_mfa_confirm(text, bigint)',false,false,false,false,true,'anonymous may confirm MFA only for the presented session user using an application-tier assertion','0225'),
  ('public.admin_issue_password_reset(text, uuid, text, text)',false,true,false,false,false,'management reset issuance is tenant-authorized and function-governed','0225'),
  ('public.admin_invite_user(text, uuid, text, text, text, uuid, text)',false,true,false,false,false,'management invitation issuance is tenant-authorized and function-governed','0225'),
  ('public.admin_assign_user_role(text, uuid, uuid, text)',false,true,false,false,false,'management role assignment is tenant-authorized and function-governed','0225'),
  ('public.admin_revoke_user_role(text, uuid, uuid)',false,true,false,false,false,'management role revocation is tenant-authorized and function-governed','0225'),
  ('public.admin_revoke_user_sessions(text, uuid, uuid)',false,true,false,false,false,'management session revocation is tenant-authorized and function-governed','0225'),
  ('public.admin_session_inventory(text, uuid)',false,true,false,false,false,'management session inventory exposes no token hashes','0225'),
  ('public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb)',false,true,true,false,false,'management/contractor caller-class audit fallback validates transaction scope','0225')
on conflict(function_identity) do nothing;

-- Atomic alignment replacement. Registry coverage is now exhaustive for public tables:
-- every table must have an explicit row for the mapped actor class, and future
-- unregistered tables fail closed. legacy_mutable intentionally preserves current broad
-- business-table behavior while the named hardening blocker tracks per-table replacement.
create or replace function align_runtime_privileges(p_runtime_role text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
#variable_conflict use_column
declare
  role_actor_class text;
  table_policy record;
  function_policy record;
  column_revoke record;
  missing_tables text;
  missing_functions text;
  invalid_columns text;
  column_list text;
  control_plane_tables text[] := array[
    'users','auth_sessions','auth_login_attempts','auth_login_challenges','mfa_enrollments','password_reset_tokens','auth_invitations',
    'organization_memberships','contractor_users','user_roles','roles','permissions','role_permissions','organizations',
    'audit_events','financial_migration_evidence','schema_migrations',
    'runtime_actor_role_policy','runtime_table_privilege_policy','runtime_security_definer_function_policy','runtime_privilege_hardening_blocker_registry',
    'signature_webhook_rate_limits','signature_provider_configurations','signature_webhook_intake','signature_webhook_processing_events',
    'signature_envelopes','signature_events','signature_reconciliation_runs'
  ];
begin
  if p_runtime_role is null or btrim(p_runtime_role)='' then
    raise exception 'runtime role is required';
  end if;
  if to_regrole(p_runtime_role) is null then
    raise exception 'runtime role % does not exist', p_runtime_role;
  end if;

  select mapping.actor_class into role_actor_class
    from public.runtime_actor_role_policy mapping
   where mapping.role_name=p_runtime_role
     and mapping.enabled
     and mapping.lane in ('request_runtime','controlled_system');
  if role_actor_class is null then
    raise exception 'runtime role % is not registered in runtime_actor_role_policy', p_runtime_role;
  end if;

  select string_agg(c.relname, ', ' order by c.relname) into missing_tables
    from pg_class c
    join pg_namespace n on n.oid=c.relnamespace
    left join runtime_table_privilege_policy policy
      on policy.table_name=c.relname
     and policy.actor_class=role_actor_class
   where n.nspname='public'
     and c.relkind='r'
     and policy.table_name is null;
  if missing_tables is not null then
    raise exception 'public tables missing % runtime privilege policy: %', role_actor_class, missing_tables;
  end if;

  select string_agg(distinct table_name, ', ' order by table_name) into missing_tables
    from runtime_table_privilege_policy
   where actor_class=role_actor_class
     and to_regclass('public.'||table_name) is null;
  if missing_tables is not null then
    raise exception 'runtime privilege policy references missing tables: %', missing_tables;
  end if;

  select string_agg(distinct table_name, ', ' order by table_name) into missing_tables
    from runtime_table_privilege_policy
   where actor_class=role_actor_class
     and privilege_mode='legacy_mutable'
     and table_name = any(control_plane_tables);
  if missing_tables is not null then
    raise exception 'control-plane tables must not use legacy_mutable privilege rows: %', missing_tables;
  end if;

  select string_agg(distinct table_name, ', ' order by table_name) into missing_tables
    from runtime_table_privilege_policy
   where actor_class=role_actor_class
     and privilege_mode='control_plane'
     and role_actor_class <> 'system';
  if missing_tables is not null then
    raise exception 'control_plane privilege mode is limited to controlled system actor rows: %', missing_tables;
  end if;

  with database_functions as (
    select format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
      from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
     where n.nspname='public'
       and p.prosecdef
  )
  select string_agg(database_functions.function_identity, ', ' order by database_functions.function_identity) into missing_functions
    from database_functions
    left join runtime_security_definer_function_policy policy on policy.function_identity=database_functions.function_identity
   where policy.function_identity is null;
  if missing_functions is not null then
    raise exception 'SECURITY DEFINER functions missing runtime execution policy: %', missing_functions;
  end if;

  select string_agg(function_identity, ', ' order by function_identity) into missing_functions
    from runtime_security_definer_function_policy
   where to_regprocedure(function_identity) is null;
  if missing_functions is not null then
    raise exception 'runtime execution policy references missing functions: %', missing_functions;
  end if;

  execute format('grant usage on schema public to %I', p_runtime_role);
  execute format('revoke all on all tables in schema public from %I', p_runtime_role);
  -- Column grants are independent ACL entries in PostgreSQL. Remove stale column-level
  -- grants explicitly before regranting the registry shape; table-level REVOKE alone does
  -- not provide a narrowing boundary if a prior alignment or migration granted columns.
  for column_revoke in
    select distinct table_name,column_name,privilege_type
      from information_schema.column_privileges
     where table_schema='public'
       and grantee=p_runtime_role
  loop
    execute format('revoke %s (%I) on table public.%I from %I', column_revoke.privilege_type, column_revoke.column_name, column_revoke.table_name, p_runtime_role);
  end loop;
  execute format('grant usage on all sequences in schema public to %I', p_runtime_role);

  for table_policy in
    select * from runtime_table_privilege_policy
     where actor_class=role_actor_class
  loop
    if table_policy.select_columns is not null then
      select string_agg(column_name, ', ' order by column_name) into invalid_columns
        from (
          select column_name
            from unnest(table_policy.select_columns) requested(column_name)
           where not exists (
             select 1
               from pg_attribute attribute
               join pg_class c on c.oid=attribute.attrelid
               join pg_namespace n on n.oid=c.relnamespace
              where n.nspname='public'
                and c.relname=table_policy.table_name
                and attribute.attname=requested.column_name
                and attribute.attnum>0
                and not attribute.attisdropped
           )
        ) invalid;
      if invalid_columns is not null then
        raise exception 'runtime privilege policy for table % references missing select columns: %', table_policy.table_name, invalid_columns;
      end if;
      select string_agg(format('%I', column_name), ',' order by column_name) into column_list
        from unnest(table_policy.select_columns) requested(column_name);
    else
      column_list := null;
    end if;

    if table_policy.privilege_mode in ('legacy_mutable','mutable') then
      execute format('grant select, insert, update, delete on table public.%I to %I', table_policy.table_name, p_runtime_role);
    elsif table_policy.privilege_mode='no_access' then
      continue;
    elsif table_policy.privilege_mode='append_only' then
      if column_list is not null then
        execute format('grant select (%s) on table public.%I to %I', column_list, table_policy.table_name, p_runtime_role);
      else
        execute format('grant select on table public.%I to %I', table_policy.table_name, p_runtime_role);
      end if;
      execute format('grant insert on table public.%I to %I', table_policy.table_name, p_runtime_role);
    elsif table_policy.privilege_mode in ('read_only','control_plane') then
      if column_list is not null then
        execute format('grant select (%s) on table public.%I to %I', column_list, table_policy.table_name, p_runtime_role);
      else
        execute format('grant select on table public.%I to %I', table_policy.table_name, p_runtime_role);
      end if;
    elsif table_policy.privilege_mode='mutable_no_delete' then
      execute format('grant select, insert, update on table public.%I to %I', table_policy.table_name, p_runtime_role);
    else
      raise exception 'unsupported runtime privilege mode % for table %', table_policy.privilege_mode, table_policy.table_name;
    end if;
  end loop;

  for function_policy in
    select (case
             when role_actor_class='management' then policy.allow_management_execute
             when role_actor_class='contractor' then policy.allow_contractor_execute
             when role_actor_class='system' then policy.allow_system_execute
             when role_actor_class='anonymous' then policy.allow_anonymous_execute
             else false
           end) as allow_execute,
           format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
      from pg_proc p
      join pg_namespace n on n.oid=p.pronamespace
      join runtime_security_definer_function_policy policy
        on policy.function_identity=format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes))
     where n.nspname='public'
       and p.prosecdef
  loop
    execute format('revoke execute on function %s from public', function_policy.function_identity);
    execute format('revoke execute on function %s from %I', function_policy.function_identity, p_runtime_role);
    if function_policy.allow_execute then
      execute format('grant execute on function %s to %I', function_policy.function_identity, p_runtime_role);
    end if;
  end loop;
end;
$$;

revoke execute on function public.align_runtime_privileges(text) from public;

comment on table runtime_privilege_hardening_blocker_registry is 'Machine-readable production hardening blockers for runtime privilege governance. synthetic development metadata only; not production authorization.';
comment on table auth_login_challenges is 'One-time login challenge state. Token hashes and lifecycle writes are function-internal; no direct serving-role table access is legitimate.';
