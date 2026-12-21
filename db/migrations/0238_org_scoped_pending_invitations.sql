-- Pending-invitation uniqueness is tenant-scoped. User identity/email is global,
-- but invitation lifecycle authority belongs to each organization; one tenant
-- must not block or revoke another tenant's pending invitation for that email.

with ranked as (
  select id,
         row_number() over(partition by organization_id,email order by created_at desc, id desc) subject_rank
    from auth_invitations
   where accepted_at is null and revoked_at is null
)
update auth_invitations target
   set revoked_at=now()
  from ranked
 where target.id=ranked.id
   and ranked.subject_rank>1;

drop index if exists auth_invitations_one_unresolved_per_email_idx;

create unique index if not exists auth_invitations_one_unresolved_per_org_email_idx
  on auth_invitations (organization_id,email)
  where accepted_at is null and revoked_at is null;

-- User status is global while invitation lifecycle authority is tenant-scoped.
-- A global status transition cannot identify one correct tenant whose invitation
-- should be revoked. Invalid-status acceptance remains blocked transactionally;
-- tenant operators retain explicit revocation authority for their own invitations.
drop trigger if exists users_revoke_invitations_when_not_invited on users;
drop function if exists revoke_auth_invitations_when_user_not_invited();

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
  update auth_invitations set revoked_at=now() where auth_invitations.organization_id=p_organization_id and auth_invitations.email=lower(p_email) and accepted_at is null and revoked_at is null;
  v_token := encode(gen_random_bytes(32),'hex');
  insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,invited_by,expires_at,idempotency_key)
  values(p_organization_id,lower(p_email),p_role_code,p_contractor_id,encode(digest(v_token,'sha256'),'hex'),v_actor,now() + interval '72 hours',p_idempotency_key)
  returning id into v_invitation;
  perform auth_insert_audit(p_organization_id,v_actor,'management','user.invited','auth_invitation',v_invitation,null);
  return query select 'created'::text,v_invitation,v_token;
end;
$$;
