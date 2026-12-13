'use server';

import { z } from 'zod';
import type { PoolClient } from 'pg';
import bcrypt from 'bcryptjs';
import { requirePermission } from '@/lib/auth/guard';
import { systemDb, withDbContext } from '@/lib/db';
import { hashToken, randomToken } from '@/lib/crypto';
import { auditLog } from '@/lib/audit';
import { getEnv } from '@/lib/env';
import { issuePasswordResetToken } from '@/lib/auth/token-issuance';

export type InviteState = { status: 'idle' | 'error' | 'success'; message: string; inviteUrl?: string };


async function bindScopedOrganizationContext(db: Pick<PoolClient, 'query'>, organizationId: string, userId?: string | null) {
  await db.query('select set_config($1,$2,true)', ['app.organization_id', organizationId]);
  await db.query('select set_config($1,$2,true)', ['app.user_id', userId ?? '']);
}

const privilegedRoles = new Set(['company_owner', 'executive_management', 'financial_controller', 'accounting', 'compliance', 'legal_counsel', 'independent_auditor', 'system_administrator']);

function assertCanAssignRole(context: { permissions: Set<string> }, roleCode: string) {
  if (privilegedRoles.has(roleCode) && !context.permissions.has('users.assign_privileged')) {
    throw new Error('Assigning this privileged or launch-gate-critical role requires users.assign_privileged');
  }
}

const idempotencyKeySchema = z.string().min(16).max(128).regex(/^[A-Za-z0-9_-]+$/);

const inviteSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(200),
  roleCode: z.string().min(2),
  contractorId: z.string().uuid().optional().or(z.literal('')),
  idempotencyKey: idempotencyKeySchema
});

export async function inviteUserAction(_previous: InviteState, formData: FormData): Promise<InviteState> {
  let auditContext: { organizationId: string; actorUserId: string } | null = null;
  try {
    const context = await requirePermission('users.manage');
    auditContext = { organizationId: context.organizationId, actorUserId: context.session.userId };
    const parsed = inviteSchema.parse({ email: formData.get('email'), fullName: formData.get('fullName'), roleCode: formData.get('roleCode'), contractorId: formData.get('contractorId'), idempotencyKey: formData.get('idempotencyKey') });
    assertCanAssignRole(context, parsed.roleCode);
    if (parsed.roleCode === 'contractor' && !parsed.contractorId) throw new Error('Contractor invitations require a contractor scope');
    if (parsed.roleCode !== 'contractor' && parsed.contractorId) throw new Error('Only contractor invitations may include contractor scope');

    const token = randomToken(32);
    const inviteUrl = `${getEnv().APP_URL}/accept-invite?token=${token}`;
    const issuance = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const existingDuplicate = await db.query<{ id: string }>(
        `select id from auth_invitations where organization_id=$1 and idempotency_key=$2`,
        [context.organizationId, parsed.idempotencyKey]
      );
      if (existingDuplicate.rows[0]) {
        await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'user.invite_duplicate_retry', entityType: 'auth_invitation', entityId: existingDuplicate.rows[0].id }, db);
        return { duplicate: true as const, invitationId: existingDuplicate.rows[0].id };
      }
      const existingUser = await db.query<{ id: string; status: string }>('select id,status from users where email=$1 limit 1', [parsed.email.toLowerCase()]);
      if (existingUser.rows[0]?.status === 'active') throw new Error('Active users must receive role changes through controlled role assignment, not a new invitation');
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required)
         values($1,$2,'invited',true)
         on conflict(email) do update set full_name=excluded.full_name
         returning id`,
        [parsed.email.toLowerCase(), parsed.fullName]
      );
      const userId = user.rows[0]!.id;
      await db.query('insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,$3) on conflict do nothing', [context.organizationId, userId, 'invited']);
      const duplicateAfterUserLock = await db.query<{ id: string }>(
        `select id from auth_invitations where organization_id=$1 and idempotency_key=$2`,
        [context.organizationId, parsed.idempotencyKey]
      );
      if (duplicateAfterUserLock.rows[0]) {
        await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'user.invite_duplicate_retry', entityType: 'auth_invitation', entityId: duplicateAfterUserLock.rows[0].id }, db);
        return { duplicate: true as const, invitationId: duplicateAfterUserLock.rows[0].id };
      }
      await db.query('update auth_invitations set revoked_at=now() where email=$1 and accepted_at is null and revoked_at is null', [parsed.email.toLowerCase()]);
      const invitation = await db.query<{ id: string }>(
        `insert into auth_invitations(organization_id,email,role_code,contractor_id,token_hash,invited_by,expires_at,idempotency_key)
         values($1,$2,$3,$4,$5,$6,now() + interval '72 hours',$7) returning id`,
        [context.organizationId, parsed.email.toLowerCase(), parsed.roleCode, parsed.contractorId || null, hashToken(token), context.session.userId, parsed.idempotencyKey]
      );
      await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'user.invited', entityType: 'auth_invitation', entityId: invitation.rows[0]!.id }, db);
      return { duplicate: false as const, invitationId: invitation.rows[0]!.id };
    });
    if (issuance.duplicate) {
      return { status: 'success', message: 'Duplicate invitation request already processed. Use the original invitation link; no second invitation was created.' };
    }
    return { status: 'success', message: 'Invitation created. Copy this one-time development link; production email delivery is not configured.', inviteUrl };
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      try {
        if (auditContext) await auditLog({ organizationId: auditContext.organizationId, actorUserId: auditContext.actorUserId, actorType: 'management', action: 'user.invite_conflict_rejected', entityType: 'auth_invitation', afterReference: { emailSha256: hashToken(String(formData.get('email') ?? '').toLowerCase()) } });
      } catch {
        // Conflict evidence must not mask the user-safe rejection.
      }
      return { status: 'error', message: 'Invitation conflicts with an existing active or duplicate request. Use the original invitation link or revoke the existing invitation before reissuing.' };
    }
    return { status: 'error', message: error instanceof Error ? error.message : 'Invitation failed' };
  }
}

export async function revokeUserSessionsAction(formData: FormData) {
  const context = await requirePermission('users.manage');
  const userId = String(formData.get('userId') ?? '');
  if (!userId) return;
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`update auth_sessions set revoked_at=now() where user_id=$1 and revoked_at is null and exists(select 1 from organization_memberships om where om.user_id=auth_sessions.user_id and om.organization_id=$2)`, [userId, context.organizationId]);
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'auth.sessions_revoked', entityType: 'user', entityId: userId });
}

export async function acceptInvitationAction(formData: FormData) {
  const token = String(formData.get('token') ?? '');
  const password = String(formData.get('password') ?? '');
  if (!token || password.length < 12) throw new Error('A valid token and password of at least 12 characters are required');
  const tokenHash = hashToken(token);
  // The bearer-token claim is the only pre-tenant step; immediately bind the
  // transaction to the resolved organization before dependent control-plane writes.
  // This remains a controlled system-lane synthetic flow until anonymous claim functions are implemented.
  await withDbContext({ actorType: 'system' }, async (db) => {
    const invite = await db.query<{ id: string; organization_id: string; email: string; role_code: string; contractor_id: string | null }>(
      `update auth_invitations
          set accepted_at=now()
        where token_hash=$1 and accepted_at is null and revoked_at is null and expires_at>now()
        returning id,organization_id,email,role_code,contractor_id`,
      [tokenHash]
    );
    const row = invite.rows[0];
    if (!row) throw new Error('Invitation is invalid or expired');
    await bindScopedOrganizationContext(db, row.organization_id);
    const existingUser = await db.query<{ id: string; status: string }>(`select id,status from users where email=$1 limit 1`, [row.email]);
    if (existingUser.rows[0]?.status === 'active') throw new Error('Active accounts cannot accept another password-setting invitation; use controlled organization linking and role assignment');
    const passwordHash = await bcrypt.hash(password, 12);
    const activated = await db.query<{ id: string }>(`update users set password_hash=$1,status='active',updated_at=now() where email=$2 and status='invited' returning id`, [passwordHash, row.email]);
    if (!activated.rows[0]) throw new Error('Only invited accounts can accept a password-setting invitation; active, suspended or disabled accounts require controlled organization linking or account recovery');
    await bindScopedOrganizationContext(db, row.organization_id, activated.rows[0].id);
    await db.query(`update auth_invitations set revoked_at=now() where email=$1 and id<>$2 and organization_id=$3 and accepted_at is null and revoked_at is null`, [row.email, row.id, row.organization_id]);
    await db.query(`update organization_memberships set membership_status='active' where organization_id=$1 and user_id=(select id from users where email=$2)`, [row.organization_id, row.email]);
    await db.query(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id)
       values($1,(select id from users where email=$2),$3,'organization',$1)
       on conflict(organization_id,user_id,role_code,scope_type,scope_id) do update set revoked_at=null`,
      [row.organization_id, row.email, row.role_code]
    );
    if (row.role_code === 'contractor' && row.contractor_id) {
      await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,(select id from users where email=$3),'active') on conflict do nothing`, [row.organization_id, row.contractor_id, row.email]);
    }
    await auditLog({ organizationId: row.organization_id, actorType: 'anonymous', action: 'user.invitation_accepted', entityType: 'auth_invitation', entityId: row.id }, db);
  });
}


export async function assignUserRoleAction(formData: FormData) {
  const context = await requirePermission('users.manage');
  const userId = String(formData.get('userId') ?? '');
  const roleCode = String(formData.get('roleCode') ?? '');
  if (!userId || !roleCode) throw new Error('User and role are required');
  if (roleCode === 'contractor') throw new Error('Use a contractor-scoped invitation to assign contractor access');
  assertCanAssignRole(context, roleCode);
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const member = await db.query('select user_id from organization_memberships where organization_id=$1 and user_id=$2', [context.organizationId, userId]);
    if (!member.rows[0]) throw new Error('User is not a member of this organization');
    const role = await db.query<{ id: string }>(
      `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id,granted_by)
       values($1,$2,$3,'organization',$1,$4) on conflict(organization_id,user_id,role_code,scope_type,scope_id) do update set revoked_at=null,granted_by=excluded.granted_by,granted_at=now() returning id`,
      [context.organizationId, userId, roleCode, context.session.userId]
    );
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'user.role_assigned', entityType: 'user_role', entityId: role.rows[0]?.id ?? null, afterReference: { userId, roleCode } }, db);
  });
}

export async function revokeUserRoleAction(formData: FormData) {
  const context = await requirePermission('users.manage');
  const userRoleId = String(formData.get('userRoleId') ?? '');
  if (!userRoleId) throw new Error('User role is required');
  await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const existing = await db.query<{ role_code: string }>('select role_code from user_roles where id=$1 and organization_id=$2 and revoked_at is null', [userRoleId, context.organizationId]);
    if (!existing.rows[0]) throw new Error('User role not found in this organization');
    assertCanAssignRole(context, existing.rows[0].role_code);
    await db.query('update user_roles set revoked_at=now() where id=$1 and organization_id=$2 and revoked_at is null', [userRoleId, context.organizationId]);
    await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'user.role_revoked', entityType: 'user_role', entityId: userRoleId }, db);
  });
}

export type ResetState = { status: 'idle' | 'error' | 'success'; message: string; resetUrl?: string };

export async function requestPasswordResetAction(_previous: ResetState, formData: FormData): Promise<ResetState> {
  const context = await requirePermission('users.manage');
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const idempotencyKey = String(formData.get('idempotencyKey') ?? '');
  if (!email) return { status: 'error', message: 'Email is required' };
  if (!idempotencyKeySchema.safeParse(idempotencyKey).success) return { status: 'error', message: 'A valid one-time request key is required' };
  const authorization = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const target = await db.query<{ id: string }>(
      `select u.id from users u join organization_memberships om on om.user_id=u.id
        where u.email=$1 and u.status='active' and om.organization_id=$2 and om.membership_status='active' limit 1`,
      [email, context.organizationId]
    );
    if (!target.rows[0]) return { allowed: false, reason: 'not-found' as const, roles: [] as string[] };
    const roles = await db.query<{ role_code: string }>('select role_code from user_roles where organization_id=$1 and user_id=$2 and revoked_at is null', [context.organizationId, target.rows[0].id]);
    return { allowed: true, reason: null, roles: roles.rows.map((row) => row.role_code) };
  });
  if (!authorization.allowed) return { status: 'error', message: 'No active account belongs to this organization for that email' };
  if (authorization.roles.includes('company_owner') && !context.roles.includes('company_owner')) {
    return { status: 'error', message: 'Only a company owner can initiate a reset for another company owner' };
  }
  if (authorization.roles.some((role) => privilegedRoles.has(role)) && !context.permissions.has('users.assign_privileged')) {
    return { status: 'error', message: 'Resetting privileged or launch-gate-critical roles requires users.assign_privileged' };
  }
  let issuance;
  try {
    issuance = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
      const result = await issuePasswordResetToken(db, { email, idempotencyKey });
      if (result.status === 'duplicate') {
        await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'auth.password_reset_duplicate_retry', entityType: 'password_reset_token', entityId: result.passwordResetTokenId }, db);
      }
      return result;
    });
  } catch (error) {
    if ((error as { code?: string }).code === '23505') {
      try {
        await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'auth.password_reset_conflict_rejected', entityType: 'password_reset_token', afterReference: { emailSha256: hashToken(email) } });
      } catch {
        // Conflict evidence must not mask the user-safe rejection.
      }
      return { status: 'error', message: 'Reset request conflicts with an existing active or duplicate request. Use the original reset link before requesting another.' };
    }
    throw error;
  }
  const isNonProduction = getEnv().APP_ENV !== 'production';
  if (issuance.status === 'duplicate') {
    return { status: 'success', message: 'Duplicate reset request already processed. Use the original reset link; no second reset token was created.' };
  }
  const token = issuance.status === 'created' ? issuance.token : null;
  return {
    status: 'success',
    message: isNonProduction ? 'Development reset link ready. Production email delivery is not configured.' : 'If the account exists, reset instructions have been sent through the configured email channel.',
    ...(token && isNonProduction ? { resetUrl: `${getEnv().APP_URL}/reset-password?token=${token}` } : {})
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
  await systemDb(async (db) => {
    const reset = await db.query<{ id: string; user_id: string }>(
      `update password_reset_tokens
          set used_at=now()
        where token_hash=$1 and used_at is null and revoked_at is null and expires_at>now()
        returning id,user_id`,
      [hashToken(token)]
    );
    const row = reset.rows[0];
    if (!row) throw new Error('Reset token is invalid or expired');
    const passwordHash = await bcrypt.hash(password, 12);
    await db.query('update users set password_hash=$1,updated_at=now() where id=$2', [passwordHash, row.user_id]);
    await db.query('update auth_sessions set revoked_at=now() where user_id=$1 and revoked_at is null', [row.user_id]);
    const membership = await db.query<{ organization_id: string }>(`select organization_id from organization_memberships where user_id=$1 and membership_status='active' order by created_at limit 1`, [row.user_id]);
    await auditLog({ organizationId: membership.rows[0]?.organization_id ?? null, actorUserId: row.user_id, actorType: 'system', action: 'auth.password_reset', entityType: 'user', entityId: row.user_id }, db);
  });
}
