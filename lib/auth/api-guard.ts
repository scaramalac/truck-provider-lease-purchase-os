import { getSessionUser, getUserContext, MANAGEMENT_ROLE_CODES, type SessionUser } from '@/lib/auth/session';

// API-route admission at the canonical management altitude: positive management-role
// provenance (fail-closed on phantom/future/zero roles) plus the management-provenance
// permission set — never the union set, which would transmute contractor self-record
// grants into management-plane export authority. Mirrors requireManagementContext
// semantics for routes that must return status responses instead of redirecting.
// Returns null when admission fails after writing no bytes; caller decides the status.
export async function getApiManagementContext(): Promise<
  | { admitted: true; session: SessionUser; organizationId: string; userId: string; managementPermissions: Set<string>; permissions: Set<string> }
  | { admitted: false; status: 401 | 403 }
> {
  const session = await getSessionUser();
  if (!session) return { admitted: false, status: 401 };
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  if (!context.organizationId) return { admitted: false, status: 403 };
  const hasManagementRole = context.roles.some((role) => MANAGEMENT_ROLE_CODES.has(role));
  if (!hasManagementRole) return { admitted: false, status: 403 };
  if ((session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) return { admitted: false, status: 403 };
  return {
    admitted: true,
    session,
    organizationId: context.organizationId,
    userId: session.userId,
    managementPermissions: context.managementPermissions,
    permissions: context.permissions
  };
}
