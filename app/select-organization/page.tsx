import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { systemDb } from '@/lib/db';
import { selectOrganizationAction } from '@/lib/actions/auth';
import { Card, Pill } from '@/components/ui/primitives';

export default async function SelectOrganizationPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const params = await searchParams;
  const memberships = await systemDb(async (db) => db.query<{ organization_id: string; legal_name: string; organization_type: string }>(
    `select om.organization_id,o.legal_name,o.organization_type
       from organization_memberships om join organizations o on o.id=om.organization_id
      where om.user_id=$1 and om.membership_status='active'
      order by o.legal_name`,
    [session.userId]
  ));
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
    <div className="w-full max-w-2xl">
      <Card title="Select organization">
        <Pill tone="blue">explicit tenant boundary</Pill>
        <p className="mt-3 text-sm text-muted">Choose the organization scope for this authenticated session. Access is reauthorized against organization membership on every request.</p>
        {params.error ? <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">Unauthorized organization selection.</div> : null}
        <div className="mt-5 space-y-3">
          {memberships.rows.map((membership) => <form key={membership.organization_id} action={selectOrganizationAction} className="flex items-center justify-between rounded-lg border border-border p-4">
            <div><div className="font-semibold">{membership.legal_name}</div><div className="text-xs text-muted">{membership.organization_type}</div></div>
            <input type="hidden" name="organizationId" value={membership.organization_id} />
            <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white" type="submit">Use organization</button>
          </form>)}
          {!memberships.rows.length ? <p className="text-sm text-muted">No active organization membership is available for this account.</p> : null}
        </div>
      </Card>
    </div>
  </main>;
}
