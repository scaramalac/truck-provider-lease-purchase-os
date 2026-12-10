import { redirect } from 'next/navigation';
import { getSessionUser, getUserContext, landingPathForAccess } from '@/lib/auth/session';

export default async function Home() {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const access = await getUserContext(session.userId, session.selectedOrganizationId);
  redirect(landingPathForAccess(access.roles, access.permissions));
}
