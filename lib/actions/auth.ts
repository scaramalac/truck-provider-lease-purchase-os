'use server';

import { redirect } from 'next/navigation';
import { query } from '@/lib/db';
import {
  getSessionTokenHash,
  getSessionUser,
  getUserContext,
  landingPathForAccess,
  revokeCurrentSession,
  selectSessionOrganization,
  setSessionCookie
} from '@/lib/auth/session';
import { decryptSecret, encryptSecret, hashToken, randomToken } from '@/lib/crypto';
import { verifyTotpStep } from '@/lib/mfa';
import { auditLog } from '@/lib/audit';
import { assertProductionAuthenticationIsolation, previewDemoMfaBypassEnabled } from '@/lib/auth/production-isolation';

type BeginLoginRow = {
  login_challenge_token: string;
  user_id: string;
  email: string;
  mfa_required: boolean;
  mfa_enabled: boolean;
  mfa_secret_package: string | null;
  expires_at: Date;
};

type CompleteLoginRow = {
  session_id: string;
  user_id: string;
  email: string;
  full_name: string;
  mfa_required: boolean;
  mfa_enabled: boolean;
  mfa_verified: boolean;
  selected_organization_id: string | null;
  expires_at: Date;
  actor_hint: string;
};

type MfaEnrollmentRow = {
  secret_package: string;
  confirmed_at: Date | null;
  disabled_at: Date | null;
  created_at: Date;
};

function currentTotpStep() {
  return Math.floor(Date.now() / 1000 / 30);
}

export async function loginAction(formData: FormData) {
  await assertProductionAuthenticationIsolation();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const otp = String(formData.get('otp') ?? '').trim();
  if (!email || !password) redirect('/login?error=missing');

  const begin = await query<BeginLoginRow>('select * from auth_begin_password_login($1,$2,null)', [email, password]);
  const login = begin.rows[0];
  if (!login) redirect('/login?error=invalid');

  const previewMfaBypass = previewDemoMfaBypassEnabled(email);
  let appVerifiedMfa = false;
  let appVerifiedOtpStep: number | null = null;
  if (login.mfa_enabled) {
    if (previewMfaBypass) {
      appVerifiedMfa = true;
      appVerifiedOtpStep = currentTotpStep();
    } else {
      const step = login.mfa_secret_package ? verifyTotpStep(decryptSecret(login.mfa_secret_package), otp) : null;
      appVerifiedMfa = step !== null;
      appVerifiedOtpStep = step === null ? null : Number(step);
    }
  }

  const token = randomToken(32);
  const tokenHash = hashToken(token);
  const complete = await query<CompleteLoginRow>(
    'select * from auth_complete_password_login($1,$2,$3,$4,null,null)',
    [login.login_challenge_token, tokenHash, appVerifiedMfa, appVerifiedOtpStep]
  );
  const session = complete.rows[0];
  if (!session) redirect(login.mfa_enabled ? '/login?error=mfa' : '/login?error=invalid');
  await setSessionCookie(token, session.expires_at);

  if (login.mfa_required && !login.mfa_enabled && !previewMfaBypass) redirect('/mfa-setup');
  const access = await getUserContext(session.user_id, session.selected_organization_id, tokenHash);
  redirect(landingPathForAccess(access.roles, access.permissions));
}

export async function selectOrganizationAction(formData: FormData) {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const organizationId = String(formData.get('organizationId') ?? '');
  if (!(await selectSessionOrganization(organizationId))) redirect('/select-organization?error=unauthorized');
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
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) redirect('/login');
  const code = String(formData.get('code') ?? '').trim();
  const enrollment = await query<MfaEnrollmentRow>('select * from auth_mfa_enrollment_read($1)', [tokenHash]);
  const row = enrollment.rows[0];
  if (!row) redirect('/mfa-setup?error=missing');
  const step = verifyTotpStep(decryptSecret(row.secret_package), code);
  if (step === null) redirect('/mfa-setup?error=invalid');
  const confirmed = await query<{ auth_mfa_confirm: boolean }>('select * from auth_mfa_confirm($1,$2)', [tokenHash, Number(step)]);
  if (confirmed.rows[0]?.auth_mfa_confirm !== true) redirect('/mfa-setup?error=invalid');
  const access = await getUserContext(session.userId, session.selectedOrganizationId, tokenHash);
  await auditLog({ organizationId: access.organizationId, actorUserId: session.userId, actorType: 'management', action: 'auth.mfa_enabled', entityType: 'user', entityId: session.userId });
  redirect(landingPathForAccess(access.roles, access.permissions));
}

export async function rotateMfaSecretAction(formData: FormData) {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) redirect('/login');
  const password = String(formData.get('password') ?? '');
  if (!password) redirect('/mfa-setup?error=invalid');

  if (session.mfaEnabled) {
    const otp = String(formData.get('otp') ?? '').trim();
    const enrollment = await query<MfaEnrollmentRow>('select * from auth_mfa_enrollment_read($1)', [tokenHash]);
    const row = enrollment.rows[0];
    const step = row ? verifyTotpStep(decryptSecret(row.secret_package), otp) : null;
    if (step === null) redirect('/mfa-setup?error=invalid');
    const consumed = await query<{ auth_mfa_confirm: boolean }>('select * from auth_mfa_confirm($1,$2)', [tokenHash, Number(step)]);
    if (consumed.rows[0]?.auth_mfa_confirm !== true) redirect('/mfa-setup?error=invalid');
  }

  const { generateTotpSecret } = await import('@/lib/mfa');
  const secret = generateTotpSecret();
  const replaced = await query<{ auth_mfa_enrollment_replace: boolean }>(
    'select * from auth_mfa_enrollment_replace($1,$2,$3)',
    [tokenHash, password, encryptSecret(secret)]
  );
  if (replaced.rows[0]?.auth_mfa_enrollment_replace !== true) redirect('/mfa-setup?error=invalid');
  redirect('/mfa-setup');
}
