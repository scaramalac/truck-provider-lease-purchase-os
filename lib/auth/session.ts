import { cookies } from 'next/headers';
import { cache } from 'react';
import { query } from '@/lib/db';
import { hashToken } from '@/lib/crypto';
import { assertProductionAuthenticationIsolation } from '@/lib/auth/production-isolation';

export const SESSION_COOKIE = 'lpos_session';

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

type GovernedSessionRow = {
  session_id: string;
  user_id: string;
  email: string;
  full_name: string;
  status: string;
  mfa_required: boolean;
  mfa_enabled: boolean;
  mfa_verified: boolean;
  selected_organization_id: string | null;
  expires_at: Date;
  last_seen_at: Date | null;
};

export async function getSessionTokenHash() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return token ? hashToken(token) : null;
}

export async function setSessionCookie(token: string, expiresAt: Date | string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: new Date(expiresAt)
  });
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  await assertProductionAuthenticationIsolation();
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) return null;
  const result = await query<GovernedSessionRow>('select * from auth_resolve_session($1,true)', [tokenHash]);
  const row = result.rows[0];
  if (!row) return null;
  return {
    userId: row.user_id,
    email: row.email,
    fullName: row.full_name,
    status: row.status,
    mfaRequired: row.mfa_required,
    mfaEnabled: row.mfa_enabled,
    sessionId: row.session_id,
    mfaVerified: row.mfa_verified,
    selectedOrganizationId: row.selected_organization_id
  };
});

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await query('select * from auth_revoke_session($1)', [hashToken(token)]);
  store.delete(SESSION_COOKIE);
}

export async function listSessionOrganizations() {
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) return [];
  const result = await query<{ organization_id: string; legal_name: string; organization_type: string }>(
    'select * from auth_list_session_organizations($1)',
    [tokenHash]
  );
  return result.rows;
}

export async function selectSessionOrganization(organizationId: string) {
  const tokenHash = await getSessionTokenHash();
  if (!tokenHash) return false;
  const result = await query<{ auth_select_session_organization: boolean }>(
    'select * from auth_select_session_organization($1,$2)',
    [tokenHash, organizationId]
  );
  return result.rows[0]?.auth_select_session_organization === true;
}

function emptyUserContext() {
  return {
    organizationId: null,
    organizationIds: [] as string[],
    organizationName: null,
    contractorIds: [] as string[],
    roles: [] as string[],
    permissions: new Set<string>(),
    managementPermissions: new Set<string>()
  };
}

export async function getUserContext(userId: string, selectedOrganizationId?: string | null, sessionTokenHash?: string) {
  const tokenHash = sessionTokenHash ?? await getSessionTokenHash();
  if (!tokenHash) return emptyUserContext();
  const result = await query<{
    user_id: string;
    organization_id: string | null;
    organization_ids: string[] | null;
    organization_name: string | null;
    contractor_ids: string[] | null;
    roles: string[] | null;
    permissions: string[] | null;
    management_permissions: string[] | null;
  }>('select * from auth_session_access_context($1,$2)', [tokenHash, selectedOrganizationId ?? null]);
  const row = result.rows[0];
  if (!row || row.user_id !== userId) return emptyUserContext();
  return {
    organizationId: row.organization_id,
    organizationIds: row.organization_ids ?? [],
    organizationName: row.organization_name,
    contractorIds: row.contractor_ids ?? [],
    roles: row.roles ?? [],
    permissions: new Set(row.permissions ?? []),
    managementPermissions: new Set(row.management_permissions ?? [])
  };
}

// Positive enumeration of management-class role codes, mirroring the canonical
// data-plane enumeration (migration 0261/0286 step-up ceremony provenance predicate).
// Positive shape is deliberate: phantom, typo'd or future role codes fail CLOSED
// (no management admission, no management landing) instead of inheriting authority
// from what the role is not. A future legitimate management role must be added here
// and in the data-plane enumeration in the same change.
export const MANAGEMENT_ROLE_CODES: ReadonlySet<string> = new Set([
  'executive_management',
  'company_owner',
  'financial_controller',
  'accounting',
  'compliance',
  'dispatcher',
  'equipment_management',
  'independent_auditor',
  'legal_counsel'
]);

export function landingPathForAccess(roles: string[], permissions: Set<string>) {
  const managementRole = roles.some((role) => MANAGEMENT_ROLE_CODES.has(role));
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
