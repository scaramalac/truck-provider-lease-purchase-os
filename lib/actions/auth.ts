'use server';

import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { query, systemDb } from '@/lib/db';
import { createSession, revokeCurrentSession, getSessionUser, markSessionMfaVerified, verifyPassword, getUserContext, landingPathForAccess } from '@/lib/auth/session';
import { decryptSecret, encryptSecret } from '@/lib/crypto';
import { verifyTotpStep } from '@/lib/mfa';
import { auditLog } from '@/lib/audit';
import { assertProductionAuthenticationIsolation, previewDemoMfaBypassEnabled } from '@/lib/auth/production-isolation';

const dummyPasswordHash = '$2a$12$vN8AG4aDbRwcAEWhnYzJ5OuH9z8qNzsGchEmxle1J7P5xTdB7uuNu';

async function loginThrottleExceeded(email: string) {
  const result = await query<{ count: string }>(
    `select count(*)::text count from auth_login_attempts
      where email=$1 and success=false and created_at>now() - interval '15 minutes'
        and created_at>coalesce((select max(created_at) from auth_login_attempts where email=$1 and success=true), '-infinity'::timestamptz)`,
    [email]
  );
  return Number(result.rows[0]?.count ?? 0) >= 5;
}


async function primaryOrganizationId(userId: string) {
  return systemDb(async (db) => {
    const result = await db.query<{ organization_id: string }>(
      `select organization_id from organization_memberships where user_id=$1 and membership_status='active' order by created_at limit 1`,
      [userId]
    );
    return result.rows[0]?.organization_id ?? null;
  });
}

async function recordLoginAttempt(email: string, success: boolean) {
  await query('insert into auth_login_attempts(email,success) values($1,$2)', [email, success]);
}


async function consumeTotpCode(userId: string, otp: string, enrollmentId?: string) {
  const enrollment = await query<{ id: string; secret_ciphertext: string }>(
    enrollmentId
      ? 'select id,secret_ciphertext from mfa_enrollments where user_id=$1 and id=$2 and disabled_at is null'
      : 'select id,secret_ciphertext from mfa_enrollments where user_id=$1 and confirmed_at is not null and disabled_at is null',
    enrollmentId ? [userId, enrollmentId] : [userId]
  );
  const row = enrollment.rows[0];
  if (!row) return false;
  const step = verifyTotpStep(decryptSecret(row.secret_ciphertext), otp);
  if (step === null) return false;
  const consumed = await query<{ id: string }>(
    `update mfa_enrollments
        set last_otp_step=$2
      where id=$1 and (last_otp_step is null or last_otp_step < $2)
      returning id`,
    [row.id, step.toString()]
  );
  return Boolean(consumed.rows[0]);
}

export async function loginAction(formData: FormData) {
  await assertProductionAuthenticationIsolation();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const otp = String(formData.get('otp') ?? '').trim();
  if (!email || !password) redirect('/login?error=missing');
  const userResult = await query<{ id: string; password_hash: string | null; status: string; mfa_required: boolean; mfa_enabled: boolean }>(
    'select id,password_hash,status,mfa_required,mfa_enabled from users where email=$1 limit 1', [email]
  );
  if (await loginThrottleExceeded(email)) redirect('/login?error=invalid');
  const user = userResult.rows[0];
  const passwordMatches = await bcrypt.compare(password, user?.password_hash ?? dummyPasswordHash);
  if (!user?.password_hash || user.status !== 'active' || !passwordMatches) {
    await recordLoginAttempt(email, false);
    redirect('/login?error=invalid');
  }
  const previewMfaBypass = previewDemoMfaBypassEnabled(email);
  let mfaVerified = !user.mfa_required || previewMfaBypass;
  if (user.mfa_enabled && !previewMfaBypass) {
    const enrollment = await query<{ secret_ciphertext: string }>('select secret_ciphertext from mfa_enrollments where user_id=$1 and confirmed_at is not null and disabled_at is null', [user.id]);
    if (!enrollment.rows[0] || !(await consumeTotpCode(user.id, otp))) {
      await recordLoginAttempt(email, false);
      redirect('/login?error=mfa');
    }
    mfaVerified = true;
  }
  await recordLoginAttempt(email, true);
  await createSession(user.id, { mfaVerified });
  const contractorScope = await systemDb(async (db) => db.query<{ count: string }>('select count(*)::text count from contractor_users where user_id=$1 and portal_status=$2', [user.id, 'active']));
  await auditLog({ organizationId: await primaryOrganizationId(user.id), actorUserId: user.id, actorType: Number(contractorScope.rows[0]?.count ?? 0) > 0 ? 'contractor' : 'management', action: 'auth.login_success', entityType: 'user', entityId: user.id });
  if (user.mfa_required && !user.mfa_enabled && !previewMfaBypass) redirect('/mfa-setup');
  const access = await getUserContext(user.id);
  redirect(landingPathForAccess(access.roles, access.permissions));
}


export async function selectOrganizationAction(formData: FormData) {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const organizationId = String(formData.get('organizationId') ?? '');
  const membership = await systemDb(async (db) => db.query<{ organization_id: string }>(
    `select organization_id from organization_memberships where user_id=$1 and organization_id=$2 and membership_status='active'`,
    [session.userId, organizationId]
  ));
  if (!membership.rows[0]) redirect('/select-organization?error=unauthorized');
  await systemDb(async (db) => db.query('update auth_sessions set selected_organization_id=$1 where id=$2', [organizationId, session.sessionId]));
  await auditLog({ organizationId, actorUserId: session.userId, actorType: 'management', action: 'auth.organization_selected', entityType: 'organization', entityId: organizationId });
  const access = await getUserContext(session.userId, organizationId);
  redirect(landingPathForAccess(access.roles, access.permissions));
}

export async function logoutAction() {
  await revokeCurrentSession();
  redirect('/login');
}

export async function confirmMfaAction(formData: FormData) {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const code = String(formData.get('code') ?? '').trim();
  const enrollment = await query<{ id: string; secret_ciphertext: string }>('select id,secret_ciphertext from mfa_enrollments where user_id=$1 and disabled_at is null order by created_at desc limit 1', [session.userId]);
  const row = enrollment.rows[0];
  if (!row) redirect('/mfa-setup?error=missing');
  if (!(await consumeTotpCode(session.userId, code, row.id))) redirect('/mfa-setup?error=invalid');
  await query('update mfa_enrollments set confirmed_at=coalesce(confirmed_at,now()) where id=$1', [row.id]);
  await query('update users set mfa_enabled=true where id=$1', [session.userId]);
  await markSessionMfaVerified(session.sessionId);
  await auditLog({ organizationId: await primaryOrganizationId(session.userId), actorUserId: session.userId, actorType: 'management', action: 'auth.mfa_enabled', entityType: 'user', entityId: session.userId });
  const access = await getUserContext(session.userId, session.selectedOrganizationId);
  redirect(landingPathForAccess(access.roles, access.permissions));
}

export async function rotateMfaSecretAction(formData: FormData) {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const password = String(formData.get('password') ?? '');
  if (!password || !(await verifyPassword(session.userId, password))) redirect('/mfa-setup?error=invalid');
  if (session.mfaEnabled) {
    const otp = String(formData.get('otp') ?? '').trim();
    const enrollment = await query<{ id: string; secret_ciphertext: string }>('select id,secret_ciphertext from mfa_enrollments where user_id=$1 and confirmed_at is not null and disabled_at is null', [session.userId]);
    if (!enrollment.rows[0] || !(await consumeTotpCode(session.userId, otp, enrollment.rows[0].id))) redirect('/mfa-setup?error=invalid');
  }
  const { generateTotpSecret } = await import('@/lib/mfa');
  const secret = generateTotpSecret();
  await query(
    `insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at,disabled_at)
     values($1,$2,null,null)
     on conflict(user_id) do update set secret_ciphertext=excluded.secret_ciphertext,confirmed_at=null,disabled_at=null,last_otp_step=null`,
    [session.userId, encryptSecret(secret)]
  );
  await query('update users set mfa_enabled=false where id=$1', [session.userId]);
  redirect('/mfa-setup');
}
