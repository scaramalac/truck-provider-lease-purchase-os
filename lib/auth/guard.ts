import { redirect } from 'next/navigation';
import { getSessionUser, getUserContext, hasPermission, MANAGEMENT_ROLE_CODES } from '@/lib/auth/session';

export async function requireSession() {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  return session;
}

export async function requireManagementContext(requiredPermission?: string) {
  const session = await requireSession();
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  if (!context.organizationId) redirect('/login?error=no-organization');
  const hasManagementRole = context.roles.some((role) => MANAGEMENT_ROLE_CODES.has(role));
  if (context.roles.includes('contractor') && !hasManagementRole) redirect('/portal');
  if (hasManagementRole && (session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) redirect('/mfa-setup');
  // Management-surface admission evaluates the management-provenance permission set only.
  // The union set (context.permissions) includes contractor-role grants; a dual-role user
  // (any management role + contractor portal mapping) would otherwise transmute contractor
  // self-record visibility (e.g. settlement.read granted to the contractor role) into
  // admission to the org-wide management money plane. Contractor-role permissions are
  // never authority on management surfaces.
  if (requiredPermission && !hasPermission(context.managementPermissions, requiredPermission)) redirect('/forbidden');
  return { session, ...context, organizationId: context.organizationId as string };
}

export async function requirePermission(permission: string) {
  return requireManagementContext(permission);
}

export async function requireContractorContext(requiredPermission?: string) {
  const session = await requireSession();
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  if (!context.organizationId) redirect('/login?error=no-organization');
  if (!context.roles.includes('contractor') || context.contractorIds.length !== 1) redirect('/dashboard');
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) redirect('/mfa-setup');
  if (requiredPermission && !hasPermission(context.permissions, requiredPermission)) redirect('/forbidden');
  return { session, ...context, organizationId: context.organizationId as string, contractorId: context.contractorIds[0] as string };
}
