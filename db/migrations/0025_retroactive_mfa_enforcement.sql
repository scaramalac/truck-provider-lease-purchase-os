-- Backfill mandatory MFA for existing active non-contractor role holders and force session re-verification.

update users
set mfa_required=true,updated_at=now()
where exists(
  select 1 from user_roles ur
  where ur.user_id=users.id and ur.role_code <> 'contractor' and ur.revoked_at is null
);

update auth_sessions
set mfa_verified=false
where revoked_at is null
  and expires_at>now()
  and exists(
    select 1 from user_roles ur
    where ur.user_id=auth_sessions.user_id and ur.role_code <> 'contractor' and ur.revoked_at is null
  );
