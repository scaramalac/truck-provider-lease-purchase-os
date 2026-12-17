import { redirect } from 'next/navigation';
import { getSessionUser, getUserContext, hasPermission } from '@/lib/auth/session';

export async function requireSession() {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  return session;
}

export async function requireManagementContext(requiredPermission?: string) {
  const session = await requireSession();
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  if (!context.organizationId) redirect('/login?error=no-organization');
  const hasManagementRole = context.roles.some((role) => role !== 'contractor');
  if (context.roles.includes('contractor') && !hasManagementRole) redirect('/portal');
  if (hasManagementRole && (session.mfaRequired || session.mfaEnabled) && !session.mfaVerified) redirect('/mfa-setup');
  if (requiredPermission && !hasPermission(context.permissions, requiredPermission)) redirect('/forbidden');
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
