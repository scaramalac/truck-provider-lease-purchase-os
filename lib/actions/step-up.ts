'use server';

import { redirect } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { getSessionTokenHash, getSessionUser } from '@/lib/auth/session';
import { query, withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { decryptSecret } from '@/lib/crypto';
import { verifyTotpStep } from '@/lib/mfa';
import type { PrivilegedActionClass } from '@/lib/step-up';

// R-4 step-up ceremony: a privileged actor presents a fresh TOTP code at action time;
// the code is verified and consumed exactly like enrollment confirmation (replay-safe),
// and the step-up verification record is written for the action class. The enforcement
// oracle in migration 0253 then permits the privileged action within the policy window.

const ACTION_CLASSES: readonly PrivilegedActionClass[] = ['financial_approval', 'legal_execution', 'administrative_configuration'];

type MfaEnrollmentRow = { secret_package: string };

function safeReturnPath(raw: string): string {
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/dashboard';
  return raw.split('?')[0] ?? '/dashboard';
}

export async function recordStepUpAction(formData: FormData) {
  const context = await requireManagementContext();
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) redirect('/login');
  const returnPath = safeReturnPath(String(formData.get('returnPath') ?? ''));
  // refusal-feedback param keys differ per surface (signing_error on legal-workflows,
  // error elsewhere) — the form carries its surface's key; validated against the allowlist,
  // never free-form.
  const rawErrorParam = String(formData.get('errorParam') ?? 'error');
  const errorParam = rawErrorParam === 'signing_error' ? 'signing_error' : 'error';
  const actionClass = String(formData.get('actionClass') ?? '') as PrivilegedActionClass;
  if (!ACTION_CLASSES.includes(actionClass)) redirect(`${returnPath}?${errorParam}=step-up-invalid`);
  const code = String(formData.get('code') ?? '').trim();
  const enrollment = await query<MfaEnrollmentRow>('select * from auth_mfa_enrollment_read($1)', [tokenHash]);
  const row = enrollment.rows[0];
  if (!row) redirect(`${returnPath}?${errorParam}=step-up-enrollment-missing`);
  const step = verifyTotpStep(decryptSecret(row.secret_package), code);
  if (step === null) redirect(`${returnPath}?${errorParam}=step-up-invalid`);
  const confirmed = await query<{ auth_mfa_confirm: boolean }>('select * from auth_mfa_confirm($1,$2)', [tokenHash, Number(step)]);
  if (confirmed.rows[0]?.auth_mfa_confirm !== true) redirect(`${returnPath}?${errorParam}=step-up-invalid`);
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: session.userId }, async (db) => {
    await db.query('select record_privileged_step_up($1,$2,$3,$4)', [context.organizationId, session.userId, actionClass, 'totp']);
    await auditLog({ organizationId: context.organizationId, actorUserId: session.userId, actorType: 'management', action: 'auth.step_up_verified', entityType: 'user', entityId: session.userId }, db);
  });
  redirect(`${returnPath}?step_up=recorded`);
}
