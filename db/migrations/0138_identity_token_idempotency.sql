-- Identity bearer-token issuance must leave at most one usable token per
-- subject and preserve enough idempotency metadata to recognize exact retries.
-- Pending-invitation uniqueness is organization-scoped: one tenant must not
-- revoke or block another tenant's invitation for the same global identity.

alter table auth_invitations add column if not exists idempotency_key text;
alter table password_reset_tokens add column if not exists idempotency_key text;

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

with ranked as (
  select id,
         row_number() over(partition by user_id order by created_at desc, id desc) subject_rank
    from password_reset_tokens
   where used_at is null and revoked_at is null
)
update password_reset_tokens target
   set revoked_at=now()
  from ranked
 where target.id=ranked.id
   and ranked.subject_rank>1;

drop index if exists auth_invitations_one_unresolved_per_email_idx;

create unique index if not exists auth_invitations_one_unresolved_per_org_email_idx
  on auth_invitations (organization_id,email)
  where accepted_at is null and revoked_at is null;

create unique index if not exists password_reset_tokens_one_unresolved_per_user_idx
  on password_reset_tokens (user_id)
  where used_at is null and revoked_at is null;

create unique index if not exists auth_invitations_idempotency_key_idx
  on auth_invitations (organization_id, idempotency_key)
  where idempotency_key is not null;

create unique index if not exists password_reset_tokens_idempotency_key_idx
  on password_reset_tokens (user_id, idempotency_key)
  where idempotency_key is not null;


-- User status is global, while invitation lifecycle authority is tenant-scoped.
-- A global status transition must not silently revoke another tenant's pending
-- invitation. Invalid-status acceptance remains blocked transactionally, and
-- operators may explicitly revoke their own organization's invitation.
drop trigger if exists users_revoke_invitations_when_not_invited on users;
drop function if exists revoke_auth_invitations_when_user_not_invited();
