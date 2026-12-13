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
