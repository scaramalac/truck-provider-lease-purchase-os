-- Backup/restoration hardening: SECURITY-definer-independent application functions must not
-- depend on the caller's search_path. pg_dump and pg_restore intentionally use a restrictive
-- search_path, so helper functions need explicit schema qualification and fixed search paths.

create or replace function contractor_visible(p_contractor_id uuid)
returns boolean
language sql
stable
set search_path = public
as $$
  select public.app_actor_type() <> 'contractor' or p_contractor_id = public.app_current_contractor_id()
$$;

create or replace function user_has_permission(p_organization_id uuid, p_user_id uuid, p_permission_code text)
returns boolean
language sql
stable
set search_path = public
as $$
  select exists(
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_code = ur.role_code
    join public.organization_memberships om on om.organization_id = ur.organization_id and om.user_id = ur.user_id
    join public.users u on u.id = ur.user_id
    where ur.organization_id = p_organization_id
      and ur.user_id = p_user_id
      and ur.revoked_at is null
      and om.membership_status = 'active'
      and u.status = 'active'
      and rp.permission_code = p_permission_code
  )
$$;

-- Pin search_path for every application-owned plain function. pg_catalog remains implicitly
-- available. The scan must restrict to prokind 'f': pg_proc also carries aggregates (prokind 'a',
-- notably citext min/max created by 0001), procedures ('p'), and window functions ('w'), and
-- ALTER FUNCTION against any of those raises a hard error that rolls back the migration chain
-- on fresh provisioning.
do $$
declare
  function_record record;
begin
  for function_record in
    select p.oid, p.proname, pg_catalog.pg_get_function_identity_arguments(p.oid) as identity_arguments
    from pg_catalog.pg_proc p
    join pg_catalog.pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proowner = current_user::regrole
      and p.prokind = 'f'
  loop
    execute format('alter function public.%I(%s) set search_path = public', function_record.proname, function_record.identity_arguments);
  end loop;
end $$;
