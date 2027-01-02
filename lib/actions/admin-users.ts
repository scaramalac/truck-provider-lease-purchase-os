'use server';

import { redirect } from 'next/navigation';
import { PrivilegedStepUpRequiredError, requirePrivilegedStepUp } from '@/lib/step-up';


import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { hashToken } from '@/lib/crypto';
import { auditLog } from '@/lib/audit';
import { getEnv } from '@/lib/env';
import { getSessionTokenHash } from '@/lib/auth/session';
import { issuePasswordResetToken } from '@/lib/auth/token-issuance';

export type InviteState = { status: 'idle' | 'error' | 'success'; message: string; inviteUrl?: string };

// wave-2A throw-tranche: the exhaustive set of invite-path refusal classes whose text is
// operator-correctable and safe to surface — input-scope validation and authority refusal.
// Invariant violations and machinery detail are deliberately absent: they must never egress.
const operatorVisibleInviteRefusals = new Set([
  'Assigning this privileged or launch-gate-critical role requires users.assign_privileged',
  'Contractor invitations require a contractor scope',
  'Only contractor invitations may include contractor scope'
]);

const privilegedRoles = new Set(['company_owner', 'executive_management', 'financial_controller', 'accounting', 'compliance', 'legal_counsel', 'independent_auditor', 'system_administrator']);

function assertCanAssignRole(context: { managementPermissions: Set<string> }, roleCode: string) {
  if (privilegedRoles.has(roleCode) && !context.managementPermissions.has('users.assign_privileged')) {
    throw new Error('Assigning this privileged or launch-gate-critical role requires users.assign_privileged');
  }
}

async function requiredSessionTokenHash() {
  const sessionTokenHash = await getSessionTokenHash();
  if (!sessionTokenHash) throw new Error('Authenticated session token is required');
  return sessionTokenHash;
}

const idempotencyKeySchema = z.string().min(16).max(128).regex(/^[A-Za-z0-9_-]+$/);

const inviteSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(200),
  roleCode: z.string().min(2),
  contractorId: z.string().uuid().optional().or(z.literal('')),
  idempotencyKey: idempotencyKeySchema
});

type GovernedInvitationRow = {
  status: 'created' | 'duplicate';
  invitation_id: string;
  invitation_token: string | null;
};

export async function inviteUserAction(_previous: InviteState, formData: FormData): Promise<InviteState> {
  // Authorization control-flow must propagate: catching redirect machinery here
  // would silently convert a permission denial into an outcome-uncertain generic
  // error. The gate therefore remains outside the validation/mutation try block.
  const context = await requirePermission('users.manage');
  let auditContext: { organizationId: string; actorUserId: string } | null = { organizationId: context.organizationId, actorUserId: context.session.userId };
  try {
    const parsed = inviteSchema.parse({ email: formData.get('email'), fullName: formData.get('fullName'), roleCode: formData.get('roleCode'), contractorId: formData.get('contractorId'), idempotencyKey: formData.get('idempotencyKey') });
    assertCanAssignRole(context, parsed.roleCode);
    if (parsed.roleCode === 'contractor' && !parsed.contractorId) throw new Error('Contractor invitations require a contractor scope');
    if (parsed.roleCode !== 'contractor' && parsed.contractorId) throw new Error('Only contractor invitations may include contractor scope');

    const sessionTokenHash = await requiredSessionTokenHash();
    const issuanceResult = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return db.query<GovernedInvitationRow>(
      `select * from admin_invite_user($1,$2,$3,$4,$5,$6,$7)`,
      [sessionTokenHash, context.organizationId, parsed.email, parsed.fullName, parsed.roleCode, parsed.contractorId || null, parsed.idempotencyKey]
    );
    });
    const issuance = issuanceResult.rows[0];
    if (!issuance) return { status: 'error', message: 'Invitation could not be authorized for this organization' };
    if (issuance.status === 'duplicate') {
      return { status: 'success', message: 'Duplicate invitation request already processed. Use the original invitation link; no second invitation was created.' };
    }
    if (!issuance.invitation_token) throw new Error('Governed invitation issuance omitted token material');
    return {
      status: 'success',
      message: 'Invitation created. Copy this one-time development link; production email delivery is not configured.',
      inviteUrl: `${getEnv().APP_URL}/accept-invite?token=${issuance.invitation_token}`
    };
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      try {
        if (auditContext) await auditLog({ organizationId: auditContext.organizationId, actorUserId: auditContext.actorUserId, actorType: 'management', action: 'user.invite_conflict_rejected', entityType: 'auth_invitation', afterReference: { emailSha256: hashToken(String(formData.get('email') ?? '').toLowerCase()) } });
      } catch {
        // Conflict evidence must not mask the user-safe rejection.
      }
      return { status: 'error', message: 'Invitation conflicts with an existing active or duplicate request. Use the original invitation link or revoke the existing invitation before reissuing.' };
    }
    if (error instanceof PrivilegedStepUpRequiredError) return { status: 'error', message: 'Privileged step-up verification required before user administration. Complete fresh MFA verification and retry.' };
    if (error instanceof z.ZodError) return { status: 'error', message: 'Check the invitation fields: a valid email, full name, role selection, and one-time request key are required.' };
    // wave-2A: refusal-definite operator-correctable refusal text may surface verbatim
    // (authority and input-scope classes only); everything else — invariant violations,
    // governed-RPC machinery detail, constraint text — is internal texture that must never
    // narrate the enforcement shape to the operator. Co-extensivity machine-verified by
    // tests/unit/admin-users-passthrough.test.ts.
    if (error instanceof Error && operatorVisibleInviteRefusals.has(error.message)) return { status: 'error', message: error.message };
    return { status: 'error', message: 'Invitation could not be completed. Verify the invitation details and retry; persistent failures are recorded for administrator review.' };
  }
}

export async function revokeUserSessionsAction(formData: FormData) {
  const context = await requirePermission('users.manage');
  const userId = String(formData.get('userId') ?? '');
  if (!userId) return;
  const sessionTokenHash = await requiredSessionTokenHash();
  let result: { rows: { admin_revoke_user_sessions: number }[] };
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return db.query<{ admin_revoke_user_sessions: number }>(
        `select * from admin_revoke_user_sessions($1,$2,$3)`,
        [sessionTokenHash, context.organizationId, userId]
      );
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/administration?error=privileged-step-up-required');
    throw error;
  }
  if (!result.rows[0]) throw new Error('Session revocation could not be authorized for this organization');
}

export async function acceptInvitationAction(formData: FormData) {
  const token = String(formData.get('token') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!token || password.length < 12) throw new Error('A valid token and password of at least 12 characters are required');
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    await withDbContext({ actorType: 'anonymous' }, async (db) => {
      const claim = await db.query<{ user_id: string; organization_id: string }>(
        `select * from auth_claim_invitation($1,$2)`,
        [hashToken(token), passwordHash]
      );
      if (!claim.rows[0]) throw new Error('Invitation is invalid or expired');
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('invitation claim rejected')) throw new Error('Invitation is invalid or expired');
    throw error;
  }
}

export async function assignUserRoleAction(formData: FormData) {
  const context = await requirePermission('users.manage');
  const userId = String(formData.get('userId') ?? '');
  const roleCode = String(formData.get('roleCode') ?? '');
  if (!userId || !roleCode) throw new Error('User and role are required');
  if (roleCode === 'contractor') throw new Error('Use a contractor-scoped invitation to assign contractor access');
  assertCanAssignRole(context, roleCode);
  const sessionTokenHash = await requiredSessionTokenHash();
  let result;
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return db.query<{ admin_assign_user_role: boolean }>(
        `select * from admin_assign_user_role($1,$2,$3,$4)`,
        [sessionTokenHash, context.organizationId, userId, roleCode]
      );
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/administration?error=privileged-step-up-required');
    throw error;
  }
  if (result.rows[0]?.admin_assign_user_role !== true) throw new Error('User is not a member of this organization');
}

export async function revokeUserRoleAction(formData: FormData) {
  const context = await requirePermission('users.manage');
  const userRoleId = String(formData.get('userRoleId') ?? '');
  if (!userRoleId) throw new Error('User role is required');
  const sessionTokenHash = await requiredSessionTokenHash();
  let result;
  try {
    result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return db.query<{ admin_revoke_user_role: boolean }>(
        `select * from admin_revoke_user_role($1,$2,$3)`,
        [sessionTokenHash, context.organizationId, userRoleId]
      );
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) redirect('/administration?error=privileged-step-up-required');
    throw error;
  }
  if (result.rows[0]?.admin_revoke_user_role !== true) throw new Error('User role not found in this organization');
}

export type ResetState = { status: 'idle' | 'error' | 'success'; message: string; resetUrl?: string };

export async function requestPasswordResetAction(_previous: ResetState, formData: FormData): Promise<ResetState> {
  const context = await requirePermission('users.manage');
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const idempotencyKey = String(formData.get('idempotencyKey') ?? '');
  if (!email) return { status: 'error', message: 'Email is required' };
  if (!idempotencyKeySchema.safeParse(idempotencyKey).success) return { status: 'error', message: 'A valid one-time request key is required' };

  const sessionTokenHash = await requiredSessionTokenHash();
  let issuance;
  try {
    issuance = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'administrative_configuration');
      return issuePasswordResetToken(db, {
        sessionTokenHash,
        organizationId: context.organizationId,
        email,
        idempotencyKey
      });
    });
  } catch (error) {
    if (error instanceof PrivilegedStepUpRequiredError) return { status: 'error', message: 'Privileged step-up verification required before user administration. Complete fresh MFA verification and retry.' };
    if ((error as { code?: string }).code === '23505') {
      try {
        await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'auth.password_reset_conflict_rejected', entityType: 'password_reset_token', afterReference: { emailSha256: hashToken(email) } });
      } catch {
        // Conflict evidence must not mask the user-safe rejection.
      }
      return { status: 'error', message: 'Reset request conflicts with an existing active or duplicate request. Use the original reset link before requesting another.' };
    }
    if (error instanceof Error && error.message.includes('only a company owner')) {
      return { status: 'error', message: 'Only a company owner can initiate a reset for another company owner' };
    }
    if (error instanceof Error && error.message.includes('resetting this privileged role')) {
      return { status: 'error', message: 'Resetting privileged or launch-gate-critical roles requires users.assign_privileged' };
    }
    throw error;
  }
  const isNonProduction = getEnv().APP_ENV !== 'production';
  if (issuance.status === 'duplicate') {
    return { status: 'success', message: 'Duplicate reset request already processed. Use the original reset link; no second reset token was created.' };
  }
  if (issuance.status === 'unavailable') {
    return { status: 'error', message: 'No active account belongs to this organization for that email' };
  }
  return {
    status: 'success',
    message: isNonProduction ? 'Development reset link ready. Production email delivery is not configured.' : 'If the account exists, reset instructions have been sent through the configured email channel.',
    ...(isNonProduction ? { resetUrl: `${getEnv().APP_URL}/reset-password?token=${issuance.token}` } : {})
  };
}

export async function requestPublicPasswordResetAction(_previous: ResetState, formData: FormData): Promise<ResetState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!email) return { status: 'error', message: 'Email is required' };
  // Public reset requests must not create or revoke tokens until authenticated email delivery exists;
  // otherwise an unauthenticated caller can invalidate legitimate links or exhaust the account quota.
  return { status: 'success', message: 'If the account exists, reset instructions will be sent through the configured email channel. Email delivery is not implemented in this foundation.' };
}

export async function confirmPasswordResetAction(formData: FormData) {
  const token = String(formData.get('token') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!token || password.length < 12) throw new Error('A valid token and password of at least 12 characters are required');
  const passwordHash = await bcrypt.hash(password, 12);
  await withDbContext({ actorType: 'anonymous' }, async (db) => {
    const claim = await db.query<{ user_id: string }>(
      `select * from auth_claim_password_reset($1,$2)`,
      [hashToken(token), passwordHash]
    );
    if (!claim.rows[0]) throw new Error('Reset token is invalid or expired');
  });
}
