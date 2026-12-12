-- Identity bearer-token issuance must leave at most one usable token per
-- subject and preserve enough idempotency metadata to recognize exact retries.

alter table auth_invitations add column if not exists idempotency_key text;
alter table password_reset_tokens add column if not exists idempotency_key text;

with ranked as (
  select id,
         row_number() over(partition by email order by created_at desc, id desc) subject_rank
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

create unique index if not exists auth_invitations_one_unresolved_per_email_idx
  on auth_invitations (email)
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
