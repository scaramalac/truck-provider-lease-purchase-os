-- 0288 audit-darkness repair: throttled login attempts are recorded without
-- re-anchoring the lockout window (adjudication:
-- lane-evidence/cto/lockout-erratum2-adjudication-revision-2026-12-29.md)
--
-- Defect (byte-verified at 0225 auth_begin_password_login, no later overrides):
-- the throttled early-return wrote no auth_login_attempts row. Exactly when
-- traffic is most certainly hostile — sustained pressure against a locked
-- account — the audit plane was blind: an evidence gap as well as a security
-- gap (importance-correlated darkness).
--
-- Repair: additive throttled discriminator. The throttled path now records
-- (email, ip_address, success=false, throttled=true); the failure-count query
-- excludes throttled rows. Preservation constraint honored: throttled rows do
-- NOT re-anchor the 15-minute window, so sustained attack pressure cannot
-- self-sustain a victim's lockout — the intermittent-access lockout-DoS bound
-- is byte-identical to the pre-repair behavior. Cost is one indexed insert per
-- throttled attempt, orders of magnitude below the bcrypt cost the throttle
-- exists to bound — no cost amplification, and the insert volume itself becomes
-- the audit signal of sustained attack pressure.
--
-- Function body is byte-identical to 0225 except the count-query exclusion and
-- the throttled-path insert. The verification atoms in
-- tests/unit/auth-control-plane-foundation.test.ts pin both directions:
-- throttled attempts ARE recorded (darkness closed) and the window does NOT
-- self-sustain under throttled-only pressure (lockout-DoS bound preserved).

alter table auth_login_attempts
  add column throttled boolean not null default false;

comment on column auth_login_attempts.throttled is 'true for attempts refused by the per-email throttle before credential verification. Throttled rows are audit evidence only: they never count toward lockout anchoring, so sustained attack pressure cannot extend a victim lockout.';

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
     and attempt.throttled=false
     and attempt.created_at>now() - interval '15 minutes'
     and attempt.created_at>coalesce((
       select max(success_attempt.created_at)
         from auth_login_attempts success_attempt
        where success_attempt.email=lower(p_email)
          and success_attempt.success=true
     ), '-infinity'::timestamptz);
  if v_failure_count >= 5 then
    insert into auth_login_attempts(email,ip_address,success,throttled) values (lower(p_email),p_ip,false,true);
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
