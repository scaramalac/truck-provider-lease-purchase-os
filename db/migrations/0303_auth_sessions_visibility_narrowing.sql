-- 0303_auth_sessions_visibility_narrowing.sql
--
-- wave-2B tranche-2c: auth_sessions visibility narrowing — the standing honest residual
-- across all five session-binding conversion tranches (0298..0302) is closed.
--
-- The conversions bind organization and actor context to the server-side session row,
-- closing the zero-context pivot and forge genus across the settlement, enforcement,
-- audit, step-up, export, and legal signing planes. Every tranche carried the same
-- honest residual: session token hashes remained lane-readable, so a caller at injection
-- depth could read any victim's live session token hash out of auth_sessions and assert
-- it as their own — re-opening the forgery primitive the conversions closed, one
-- indirection deeper.
--
-- Measurement driving this tranche:
--   - Zero application code in lib/ or app/ touches auth_sessions directly. The complete
--     session lifecycle — issuance (auth_begin_password_login/auth_complete_password_login),
--     resolution (auth_resolve_session), selection (auth_select_session_organization),
--     revocation (auth_revoke_session) — is definer-mediated through the 0225 control-plane
--     family. Security definer functions execute as the migration owner and are unaffected
--     by lane grant narrowing.
--   - The 0225 registry rows carried mutable_no_delete for all four lanes with the honest
--     narration "transitional until CUT/0226" — the cutover never completed the narrowing.
--     The direct grants are legacy residue never exercised in production, exploitable
--     exactly for the stolen-hash assertion primitive above.
--
-- Shape copies the 0233 precedent: governed registry flip, realignment, migration-internal
-- catalog validation. Test fixture arrangement is unaffected — atoms mint session rows
-- through migrationFixtureDb (the migration-owner arrangement lane), never through runtime
-- lane grants.
--
-- Honest residual carried forward: none for the stolen-hash read primitive. Session
-- resolution remains definer-mediated exactly as before; no production behavior changes.

-- Enforcement-chain continuity repair (measured regression genus): exactly one security
-- invoker reader exists in the estate — enforce_noncontractor_role_mfa, the user_roles
-- trigger that forces MFA re-verification when a non-contractor role is assigned. Its
-- mutation is fixed-shape and protective (mfa_required=true, mfa_verified=false), never
-- caller-parametric, so definer conversion widens nothing the caller controls; it only
-- restores the enforcement chain the narrowing would otherwise fail closed. All seventeen
-- other auth_sessions readers are already security definer (0225 control-plane family).
create or replace function public.enforce_noncontractor_role_mfa()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if NEW.role_code <> 'contractor' and NEW.revoked_at is null then
    update users set mfa_required=true,updated_at=now() where id=NEW.user_id;
    update auth_sessions set mfa_verified=false where user_id=NEW.user_id and revoked_at is null and expires_at>now();
  end if;
  return NEW;
end;
$function$;

-- The migration runner's governance invariant requires every SECURITY DEFINER function
-- to carry a runtime execution policy row. The conversion above is trigger-invoked
-- enforcement machinery — no lane may execute it directly, so all lanes are denied.
insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute,
  allow_management_execute, allow_contractor_execute, allow_system_execute, allow_anonymous_execute,
  rationale, migration_version
) values
  ('public.enforce_noncontractor_role_mfa()', false, false, false, false, false, 'trigger-invoked MFA enforcement machinery; executes only through user_roles trigger mediation, never direct lane invocation', '0303')
on conflict(function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

update public.runtime_table_privilege_policy
   set privilege_mode='no_access',
       rationale='wave-2B tranche-2c: session lifecycle is fully definer-mediated through the 0225 control-plane family; direct lane access is unexercised legacy residue and exposes live session token hashes to stolen-hash assertion at injection depth',
       migration_version='0303'
 where table_name='auth_sessions'
   and actor_class in ('anonymous','contractor','management','system');

do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal catalog validation: no runtime lane may retain any direct privilege
-- on auth_sessions after realignment.
do $$
begin
  if exists(
    select 1
      from (values ('lpos_runtime_anonymous'),('lpos_runtime_management'),('lpos_runtime_contractor'),('lpos_runtime_system')) lanes(role_name)
     where has_table_privilege(lanes.role_name,'public.auth_sessions','SELECT')
        or has_table_privilege(lanes.role_name,'public.auth_sessions','INSERT')
        or has_table_privilege(lanes.role_name,'public.auth_sessions','UPDATE')
        or has_table_privilege(lanes.role_name,'public.auth_sessions','DELETE')
  ) then
    raise exception 'auth_sessions visibility narrowing incomplete: a runtime lane retains direct privilege';
  end if;
end;
$$;
