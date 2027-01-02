import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { getSessionUser, getUserContext, hasPermission, MANAGEMENT_ROLE_CODES } from '@/lib/auth/session';
import { permissionRefusalPath } from '@/lib/permission-refusal';

async function redirectPermissionRefusal(): Promise<never> {
  let requestHeaders: Headers | null = null;
  try {
    // Unit harnesses that predate this repair sometimes mock next/headers with
    // cookies only. Absence or an unavailable request scope must never weaken
    // the denial; it merely selects the structural /forbidden fallback.
    requestHeaders = typeof headers === 'function' ? await headers() : null;
  } catch {
    requestHeaders = null;
  }
  redirect(permissionRefusalPath({
    nextAction: requestHeaders?.get('next-action') ?? null,
    contentType: requestHeaders?.get('content-type') ?? null,
    referer: requestHeaders?.get('referer') ?? null
  }));
}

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
  if (requiredPermission && !hasPermission(context.managementPermissions, requiredPermission)) await redirectPermissionRefusal();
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
  if (requiredPermission && !hasPermission(context.permissions, requiredPermission)) await redirectPermissionRefusal();
  return { session, ...context, organizationId: context.organizationId as string, contractorId: context.contractorIds[0] as string };
}
