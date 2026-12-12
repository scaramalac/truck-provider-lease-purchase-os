import { cookies } from 'next/headers';
import { cache } from 'react';
import bcrypt from 'bcryptjs';
import { query, systemDb } from '@/lib/db';
import { hashToken, randomToken } from '@/lib/crypto';
import { assertProductionAuthenticationIsolation } from '@/lib/auth/production-isolation';

export const SESSION_COOKIE = 'lpos_session';
const SESSION_HOURS = 12;

export type SessionUser = {
  userId: string;
  email: string;
  fullName: string;
  status: string;
  mfaRequired: boolean;
  mfaEnabled: boolean;
  sessionId: string;
  mfaVerified: boolean;
  selectedOrganizationId: string | null;
};

export async function createSession(userId: string, options: { mfaVerified: boolean; ip?: string; userAgent?: string }) {
  const token = randomToken(32);
  const tokenHash = hashToken(token);
  const expires = new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000);
  const defaultOrganization = await query<{ organization_id: string }>(
    `select organization_id from organization_memberships where user_id=$1 and membership_status='active' order by created_at asc, organization_id asc limit 1`,
    [userId]
  );
  const result = await query<{ id: string }>(
    `insert into auth_sessions(user_id,session_token_hash,mfa_verified,ip_address,user_agent,expires_at,selected_organization_id)
     values($1,$2,$3,$4,$5,$6,$7) returning id`,
    [userId, tokenHash, options.mfaVerified, options.ip ?? null, options.userAgent ?? null, expires, defaultOrganization.rows[0]?.organization_id ?? null]
  );
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires
  });
  return { token, sessionId: result.rows[0]!.id, expires };
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  await assertProductionAuthenticationIsolation();
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenHash = hashToken(token);
  const result = await query<{
    id: string; email: string; full_name: string; status: string; mfa_required: boolean; mfa_enabled: boolean; session_id: string; session_mfa_verified: boolean; selected_organization_id: string | null;
  }>(
    `select u.id,u.email,u.full_name,u.status,u.mfa_required,u.mfa_enabled,s.id session_id,s.mfa_verified session_mfa_verified,s.selected_organization_id
     from auth_sessions s join users u on u.id=s.user_id
     where s.session_token_hash=$1 and s.revoked_at is null and s.expires_at>now() and u.status='active'
     limit 1`,
    [tokenHash]
  );
  const row = result.rows[0];
  if (!row) return null;
  await query('update auth_sessions set last_seen_at=now() where id=$1', [row.session_id]);
  return {
    userId: row.id,
    email: row.email,
    fullName: row.full_name,
    status: row.status,
    mfaRequired: row.mfa_required,
    mfaEnabled: row.mfa_enabled,
    sessionId: row.session_id,
    mfaVerified: row.session_mfa_verified,
    selectedOrganizationId: row.selected_organization_id
  };
});

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await query('update auth_sessions set revoked_at=now() where session_token_hash=$1', [hashToken(token)]);
  store.delete(SESSION_COOKIE);
}

export async function markSessionMfaVerified(sessionId: string) {
  await query('update auth_sessions set mfa_verified=true where id=$1', [sessionId]);
}

export async function verifyPassword(userId: string, password: string) {
  const result = await query<{ password_hash: string | null }>('select password_hash from users where id=$1', [userId]);
  const hash = result.rows[0]?.password_hash;
  return Boolean(hash && await bcrypt.compare(password, hash));
}

export async function getUserContext(userId: string, selectedOrganizationId?: string | null) {
  return systemDb(async (db) => {
    const memberships = await db.query<{ organization_id: string; legal_name: string }>(
      `select om.organization_id,o.legal_name from organization_memberships om join organizations o on o.id=om.organization_id
       where om.user_id=$1 and om.membership_status='active' order by om.created_at asc, om.organization_id asc`, [userId]
    );
    const organizationIds = memberships.rows.map((row) => row.organization_id);
    const organizationId = selectedOrganizationId && organizationIds.includes(selectedOrganizationId)
      ? selectedOrganizationId
      : organizationIds[0] ?? null;
    const selectedMembership = memberships.rows.find((row) => row.organization_id === organizationId);
    const roles = organizationId ? await db.query<{ role_code: string }>(
      `select role_code from user_roles where organization_id=$1 and user_id=$2 and revoked_at is null and scope_type='organization' and (scope_id is null or scope_id=$1)`, [organizationId, userId]
    ) : { rows: [] as { role_code: string }[] };
    const permissions = organizationId ? await db.query<{ permission_code: string }>(
      `select distinct rp.permission_code from user_roles ur join role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=$1 and ur.user_id=$2 and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=$1)`, [organizationId, userId]
    ) : { rows: [] as { permission_code: string }[] };
    const managementPermissions = organizationId ? await db.query<{ permission_code: string }>(
      `select distinct rp.permission_code from user_roles ur join role_permissions rp on rp.role_code=ur.role_code
       where ur.organization_id=$1 and ur.user_id=$2 and ur.revoked_at is null and ur.scope_type='organization' and (ur.scope_id is null or ur.scope_id=$1) and ur.role_code<>'contractor'`, [organizationId, userId]
    ) : { rows: [] as { permission_code: string }[] };
    const contractorRows = organizationId ? await db.query<{ contractor_id: string }>(
      `select contractor_id from contractor_users where organization_id=$1 and user_id=$2 and portal_status='active'`, [organizationId, userId]
    ) : { rows: [] as { contractor_id: string }[] };
    return {
      organizationId,
      organizationIds,
      organizationName: selectedMembership?.legal_name ?? null,
      contractorIds: contractorRows.rows.map((row) => row.contractor_id),
      roles: roles.rows.map((row) => row.role_code),
      permissions: new Set(permissions.rows.map((row) => row.permission_code)),
      managementPermissions: new Set(managementPermissions.rows.map((row) => row.permission_code))
    };
  });
}


export function landingPathForAccess(roles: string[], permissions: Set<string>) {
  const managementRole = roles.some((role) => role !== 'contractor');
  if (!managementRole && roles.includes('contractor')) return '/portal';
  const candidates: [string, string][] = [
    ['dashboard.executive.read', '/dashboard'],
    ['contractor.read', '/contractors'],
    ['equipment.read', '/equipment'],
    ['contracts.read', '/lease-agreements'],
    ['purchase.read', '/ownership-progress'],
    ['finance.profitability.read', '/profitability'],
    ['settlement.read', '/settlements'],
    ['escrow.read', '/escrow-reserves'],
    ['operations.kpi.read', '/operating-kpis'],
    ['governance.read', '/compliance'],
    ['dispute.read', '/disputes'],
    ['documents.read', '/legal-documents'],
    ['audit.read_scoped', '/reports'],
    ['integrations.manage', '/integrations'],
    ['users.manage', '/administration']
  ];
  return candidates.find(([permission]) => permissions.has(permission))?.[1] ?? '/forbidden';
}

export function hasPermission(permissions: Set<string>, permission: string) {
  return permissions.has(permission);
}
