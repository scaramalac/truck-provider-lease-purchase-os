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

// Step-up attempt evidence + throttle (0293 — CTO refusal-legibility doctrine,
// SR-SU atoms): every ceremony outcome is recorded through the governed definers
// on the management request-runtime lane. The throttle mirrors the ratified 0288
// login anatomy: throttled rows never re-anchor the window (lockout-DoS bound
// preserved), and a throttled attempt never reaches the ceremony, so the monotonic
// OTP step is never consumed by a refused attempt (SR-SU-3 structural).
const STEP_UP_FAILURE_THROTTLE_BOUND = 5;
const STEP_UP_THROTTLE_WINDOW_MINUTES = 15;

async function recordStepUpAttempt(input: {
  organizationId: string;
  userId: string;
  actionClass: PrivilegedActionClass;
  success: boolean;
  throttled: boolean;
  failureSpecies: 'invalid_code' | 'replayed_or_consumed' | 'ceremony_refused' | null;
}) {
  await withDbContext({ actorType: 'management', organizationId: input.organizationId, userId: input.userId }, async (db) => {
    await db.query('select public.step_up_record_attempt_scoped($1,$2,$3,$4,$5,$6)', [
      input.organizationId, input.userId, input.actionClass, input.success, input.throttled, input.failureSpecies
    ]);
  });
}

async function stepUpRecentFailureCount(organizationId: string, userId: string, actionClass: PrivilegedActionClass): Promise<number> {
  return withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
    const counted = await db.query<{ step_up_recent_failure_count_scoped: number }>('select public.step_up_recent_failure_count_scoped($1,$2,$3,$4)', [organizationId, userId, actionClass, STEP_UP_THROTTLE_WINDOW_MINUTES]);
    return Number(counted.rows[0]?.step_up_recent_failure_count_scoped ?? 0);
  });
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
  // Enrollment-existence oracle analysis (registered openly against arman/compliance's
  // unification endorsement): the divergent key leaks zero information — the session user
  // can read their own enrollment state on ordinary surfaces, so a session hijacker
  // inherits that visibility regardless — while the key carries genuine remediation copy
  // for the legitimate unenrolled-user case. Uniform-oracle discipline is satisfied in
  // substance because the oracle is empty; unification would cost usability for no gain.
  if (!row) redirect(`${returnPath}?${errorParam}=step-up-enrollment-missing`);
  // Throttle gate before any cryptography or consumption: at the consecutive-failure
  // bound the attempt is recorded as throttled evidence and refused without ever
  // reaching the ceremony — refused attempts consume no monotonic step (SR-SU-3),
  // and throttled rows never count toward re-anchoring (lockout-DoS bound preserved).
  const recentFailures = await stepUpRecentFailureCount(context.organizationId, session.userId, actionClass);
  if (recentFailures >= STEP_UP_FAILURE_THROTTLE_BOUND) {
    await recordStepUpAttempt({ organizationId: context.organizationId, userId: session.userId, actionClass, success: false, throttled: true, failureSpecies: null });
    redirect(`${returnPath}?${errorParam}=step-up-invalid`);
  }
  const step = verifyTotpStep(decryptSecret(row.secret_package), code);
  if (step === null) {
    // SR-SU-1: failure evidence precedes the redirect — the null-step path is no
    // longer evidence-silent.
    await recordStepUpAttempt({ organizationId: context.organizationId, userId: session.userId, actionClass, success: false, throttled: false, failureSpecies: 'invalid_code' });
    redirect(`${returnPath}?${errorParam}=step-up-invalid`);
  }
  // P1-SEC-1 repair: evidence is written only through the controlled security-definer
  // ceremony — session-authenticated, membership-validated, otp-step-consuming, atomic.
  // The application tier verifies TOTP cryptography (AUTH-A residual: secrets are encrypted
  // app-side); the database consumes the monotonic step and binds it to the evidence row
  // in one operation. There is no direct-insert path for runtime lanes.
  // The ceremony executes on the management runtime lane (least-permissive execution
  // grant: management only) — never the anonymous pool.
  let evidenceId: string | null = null;
  let ceremonyRejection: Error | null = null;
  try {
    await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: session.userId }, async (db) => {
      const ceremony = await db.query<{ record_privileged_step_up_ceremony: string }>(
        'select * from record_privileged_step_up_ceremony($1,$2,$3,$4,$5)',
        [tokenHash, context.organizationId, actionClass, Number(step), 'totp']
      );
      evidenceId = ceremony.rows[0]?.record_privileged_step_up_ceremony ?? null;
      if (evidenceId) {
        await auditLog({ organizationId: context.organizationId, actorUserId: session.userId, actorType: 'management', action: 'auth.step_up_verified', entityType: 'user', entityId: session.userId }, db);
      }
    });
  } catch (error) {
    evidenceId = null;
    ceremonyRejection = error instanceof Error ? error : new Error(String(error));
  }
  if (!evidenceId) {
    // SR-SU-4: ceremony rejections are species-discriminated evidence, never swallowed.
    // Replay of a consumed step is unambiguous adversarial signal and carries its own
    // species; every other refusal (stale session, membership, unknown class) is
    // legitimate-cause dominated but still recorded — darkness is not justified by
    // benign-majority traffic.
    const message = ceremonyRejection?.message ?? '';
    const failureSpecies = message.includes('replayed') ? 'replayed_or_consumed' as const : 'ceremony_refused' as const;
    await recordStepUpAttempt({ organizationId: context.organizationId, userId: session.userId, actionClass, success: false, throttled: false, failureSpecies });
    redirect(`${returnPath}?${errorParam}=step-up-invalid`);
  }
  // success row: resets the consecutive-failure series exactly as at login; the
  // auth.step_up_verified audit shape above is unchanged byte-identical (SR-SU-5).
  await recordStepUpAttempt({ organizationId: context.organizationId, userId: session.userId, actionClass, success: true, throttled: false, failureSpecies: null });
  redirect(`${returnPath}?step_up=recorded`);
}
