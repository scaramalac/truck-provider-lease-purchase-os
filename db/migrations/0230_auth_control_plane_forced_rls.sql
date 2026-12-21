-- Forced row-level security prerequisite for auth/session/identity/RBAC control-plane tables.
--
-- This lane deliberately does not implement AUTH-B privilege enforcement or narrow the
-- runtime table privilege registry. It enables and forces RLS on the eight target tables,
-- adds migration-owner-scoped policies using the migrating current_user role dynamically,
-- and preserves the sanctioned Class-3 management RBAC reference reads through
-- select-only policies for the registered runtime management role.
--
-- Migration-time validation reads pg_roles.rolbypassrls for the migrating current_user and
-- emits that environment-specific fact as a notice. It cannot be hard-coded in immutable
-- migration SQL. When BYPASSRLS (or superuser) is present, the owner policies are redundant
-- but harmless; when absent, those policies are the mechanism carrying migration-owner and
-- security-definer function access under FORCE RLS. Machine conformance evidence must record
-- the live role attributes rather than assume either mechanism.
--
-- Runtime-lane governed-function success and runtime direct-access denial are intentionally
-- proven outside this migration transaction as actual runtime roles. The migration owner is
-- mapped to the migration lane and deliberately cannot SET ROLE into runtime lanes.

do $$
declare
  v_owner text := current_user;
  v_owner_bypassrls boolean;
  v_owner_superuser boolean;
  v_management_role text;
  v_management_count integer;
  v_table_name text;
  v_target_tables constant text[] := array[
    'users',
    'auth_sessions',
    'auth_login_attempts',
    'mfa_enrollments',
    'password_reset_tokens',
    'roles',
    'permissions',
    'role_permissions'
  ];
  v_proof_id uuid := gen_random_uuid();
  v_user_id uuid;
  v_session_id uuid;
  v_attempt_id uuid;
  v_mfa_id uuid;
  v_reset_id uuid;
  v_email text;
  v_role_code text;
  v_permission_code text;
begin
  select roles_row.rolbypassrls,roles_row.rolsuper
    into v_owner_bypassrls,v_owner_superuser
    from pg_roles roles_row
   where roles_row.rolname=v_owner;
  if not found then
    raise exception 'migrating role % is missing from pg_roles', v_owner;
  end if;
  raise notice '0230 migration owner %: rolbypassrls=%, rolsuper=%; owner policies are %',
    v_owner,v_owner_bypassrls,v_owner_superuser,
    case when v_owner_bypassrls or v_owner_superuser then 'redundant-but-harmless for this environment' else 'load-bearing for this environment' end;

  select count(*),min(mapping.role_name)
    into v_management_count,v_management_role
    from public.runtime_actor_role_policy mapping
   where mapping.actor_class='management'
     and mapping.lane='request_runtime'
     and mapping.enabled;
  if v_management_count<>1 or v_management_role is null then
    raise exception 'expected exactly one enabled management request-runtime role, found %', v_management_count;
  end if;
  if to_regrole(v_management_role) is null then
    raise exception 'registered management runtime role % does not exist', v_management_role;
  end if;

  foreach v_table_name in array v_target_tables loop
    execute format('alter table public.%I enable row level security', v_table_name);
    execute format('alter table public.%I force row level security', v_table_name);
    execute format('drop policy if exists migration_owner_control_plane on public.%I', v_table_name);
    execute format(
      'create policy migration_owner_control_plane on public.%I for all to %I using (true) with check (true)',
      v_table_name,
      v_owner
    );
  end loop;

  foreach v_table_name in array array['roles','permissions','role_permissions']::text[] loop
    execute format('drop policy if exists %I on public.%I', v_table_name||'_management_reference_read', v_table_name);
    execute format(
      'create policy %I on public.%I for select to %I using (true)',
      v_table_name||'_management_reference_read',
      v_table_name,
      v_management_role
    );
  end loop;

  foreach v_table_name in array v_target_tables loop
    if not exists(
      select 1
        from pg_class table_row
        join pg_namespace schema_row on schema_row.oid=table_row.relnamespace
       where schema_row.nspname='public'
         and table_row.relname=v_table_name
         and table_row.relkind='r'
         and table_row.relrowsecurity
         and table_row.relforcerowsecurity
    ) then
      raise exception 'RLS enable/force validation failed for %', v_table_name;
    end if;

    if not exists(
      select 1
        from pg_policies policy
       where policy.schemaname='public'
         and policy.tablename=v_table_name
         and policy.policyname='migration_owner_control_plane'
         and policy.roles=array[v_owner]::name[]
         and policy.cmd='ALL'
         and policy.qual='true'
         and policy.with_check='true'
    ) then
      raise exception 'migration-owner policy validation failed for %', v_table_name;
    end if;
  end loop;

  foreach v_table_name in array array['roles','permissions','role_permissions']::text[] loop
    if not exists(
      select 1
        from pg_policies policy
       where policy.schemaname='public'
         and policy.tablename=v_table_name
         and policy.policyname=v_table_name||'_management_reference_read'
         and policy.roles=array[v_management_role]::name[]
         and policy.cmd='SELECT'
         and policy.qual='true'
         and policy.with_check is null
    ) then
      raise exception 'management % reference-read policy validation failed', v_table_name;
    end if;
  end loop;

  if exists(
    select 1
      from pg_policies policy
     where policy.schemaname='public'
       and policy.tablename=any(v_target_tables)
       and not (
         policy.policyname='migration_owner_control_plane'
         or (
           policy.tablename::text=any(array['roles','permissions','role_permissions']::text[])
           and policy.policyname::text=policy.tablename::text||'_management_reference_read'
           and policy.cmd='SELECT'
         )
       )
  ) then
    raise exception 'unexpected policy exists on a forced auth identity table';
  end if;

  if exists(
    select 1
      from pg_policies policy
     where policy.schemaname='public'
       and policy.tablename::text=any(array['roles','permissions','role_permissions']::text[])
       and policy.policyname::text=policy.tablename::text||'_management_reference_read'
       and policy.roles<>array[v_management_role]::name[]
  ) then
    raise exception 'management reference-read policy is not exclusive to the registered runtime management role';
  end if;

  -- Catalog proof: every registered governed security-definer function is present, is
  -- security-definer, and is owned by the migrating role. This intentionally validates the
  -- complete governed registry as a superset of the functions reading or writing the eight
  -- target tables; PostgreSQL does not reliably dependency-track PL/pgSQL table references.
  if exists(
    select 1
      from public.runtime_security_definer_function_policy function_policy
      left join pg_proc procedure_row
        on procedure_row.oid=to_regprocedure(function_policy.function_identity)
      left join pg_roles owner_role
        on owner_role.oid=procedure_row.proowner
     where procedure_row.oid is null
        or owner_role.oid is null
        or not procedure_row.prosecdef
        or owner_role.rolname is distinct from v_owner
  ) then
    raise exception 'registered governed security-definer functions must exist and be owned by migration owner %', v_owner;
  end if;

  -- Owner read/write proof on every forced table. The proof rows are removed in the same
  -- migration transaction after catalog validation; insert success is the write proof and
  -- the existence check is the read proof.
  v_email := 'rls0230-'||replace(v_proof_id::text,'-','')||'@example.invalid';
  v_role_code := 'rls0230_'||replace(v_proof_id::text,'-','');
  v_permission_code := 'rls0230.'||replace(v_proof_id::text,'-','');

  insert into public.users(email,full_name,status)
  values(v_email,'RLS 0230 Proof','disabled')
  returning id into v_user_id;
  if not exists(select 1 from public.users where id=v_user_id) then
    raise exception 'migration owner read proof failed for users';
  end if;

  insert into public.auth_sessions(user_id,session_token_hash,expires_at)
  values(v_user_id,encode(digest('0230-session-'||v_user_id::text,'sha256'),'hex'),now()+interval '5 minutes')
  returning id into v_session_id;
  if not exists(select 1 from public.auth_sessions where id=v_session_id) then
    raise exception 'migration owner read proof failed for auth_sessions';
  end if;

  insert into public.auth_login_attempts(email,success)
  values(v_email,false)
  returning id into v_attempt_id;
  if not exists(select 1 from public.auth_login_attempts where id=v_attempt_id) then
    raise exception 'migration owner read proof failed for auth_login_attempts';
  end if;

  insert into public.mfa_enrollments(user_id,secret_ciphertext)
  values(v_user_id,'0230-owner-proof')
  returning id into v_mfa_id;
  if not exists(select 1 from public.mfa_enrollments where id=v_mfa_id) then
    raise exception 'migration owner read proof failed for mfa_enrollments';
  end if;

  insert into public.password_reset_tokens(user_id,token_hash,expires_at,idempotency_key)
  values(v_user_id,encode(digest('0230-reset-'||v_user_id::text,'sha256'),'hex'),now()+interval '5 minutes','0230-'||v_proof_id::text)
  returning id into v_reset_id;
  if not exists(select 1 from public.password_reset_tokens where id=v_reset_id) then
    raise exception 'migration owner read proof failed for password_reset_tokens';
  end if;

  insert into public.roles(code,name)
  values(v_role_code,'RLS 0230 proof role');
  if not exists(select 1 from public.roles where code=v_role_code) then
    raise exception 'migration owner read proof failed for roles';
  end if;

  insert into public.permissions(code,description)
  values(v_permission_code,'RLS 0230 proof permission');
  if not exists(select 1 from public.permissions where code=v_permission_code) then
    raise exception 'migration owner read proof failed for permissions';
  end if;

  insert into public.role_permissions(role_code,permission_code)
  values(v_role_code,v_permission_code);
  if not exists(select 1 from public.role_permissions where role_code=v_role_code and permission_code=v_permission_code) then
    raise exception 'migration owner read proof failed for role_permissions';
  end if;

  delete from public.role_permissions where role_code=v_role_code and permission_code=v_permission_code;
  delete from public.permissions where code=v_permission_code;
  delete from public.roles where code=v_role_code;
  delete from public.password_reset_tokens where id=v_reset_id;
  delete from public.mfa_enrollments where id=v_mfa_id;
  delete from public.auth_login_attempts where id=v_attempt_id;
  delete from public.auth_sessions where id=v_session_id;
  delete from public.users where id=v_user_id;

  if exists(
    select 1
      from public.users proof_user
      left join public.auth_sessions proof_session on proof_session.user_id=proof_user.id
      left join public.mfa_enrollments proof_mfa on proof_mfa.user_id=proof_user.id
      left join public.password_reset_tokens proof_reset on proof_reset.user_id=proof_user.id
     where proof_user.id=v_user_id
        or proof_session.id=v_session_id
        or proof_mfa.id=v_mfa_id
        or proof_reset.id=v_reset_id
  ) then
    raise exception 'migration owner proof cleanup failed for user-linked rows';
  end if;
end;
$$;
