-- Permission resolution must agree across application and database triggers.
-- Scoped roles fail closed until object-aware scope validation is implemented.

alter table user_roles drop constraint if exists user_roles_scope_consistency_check;
alter table user_roles add constraint user_roles_scope_consistency_check check (
  (scope_type='organization' and (scope_id is null or scope_id=organization_id))
  or (scope_type in ('contractor','equipment','legal_entity') and scope_id is not null)
);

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
      and ur.scope_type='organization'
      and (ur.scope_id is null or ur.scope_id=p_organization_id)
      and om.membership_status = 'active'
      and u.status = 'active'
      and rp.permission_code = p_permission_code
  )
$$;
