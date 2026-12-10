import { redirect } from 'next/navigation';
import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function ContractorPortalPage() {
  const session = await getSessionUser();
  if (!session) redirect('/login');
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  const contractorId = context.roles.includes('contractor') ? context.contractorIds[0] : undefined;
  const contractorData = contractorId && context.organizationId ? await withDbContext({ actorType: 'contractor', organizationId: context.organizationId, contractorId }, async (db) => {
    const contractor = await db.query(`select legal_name,status,synthetic from contractors where id=$1 and organization_id=$2`, [contractorId, context.organizationId]);
    const assignments = await db.query(`select eu.unit_type,eu.unit_number,eu.model_year,ea.status,ea.assigned_at::text from equipment_assignments ea join equipment_units eu on eu.id=ea.equipment_unit_id where ea.contractor_id=$1 and ea.organization_id=$2 and ea.status='active'`, [contractorId, context.organizationId]);
    return { contractor: contractor.rows[0], assignments: assignments.rows };
  }) : null;
  return <main className="min-h-screen p-5 md:p-8">
    <div className="mx-auto max-w-5xl space-y-6">
      <div><Pill tone="blue">Mobile-responsive contractor portal shell</Pill><h1 className="mt-3 text-3xl font-bold">Contractor Portal</h1><p className="mt-2 text-sm text-muted">Portal navigation is present. Operational settlement, escrow, document, dispute, and ownership workflows are not yet implemented.</p></div>
      {!contractorId ? <Card title="Access boundary"><Pill tone="amber">Management session</Pill><p className="mt-3 text-sm text-muted">You are signed in with a management account. Contractor-scoped data is not shown through this shell. Cross-contractor access is restricted by server authorization and database row-level security.</p></Card> : null}
      {contractorData?.contractor ? <Card title="My contractor record"><div className="flex flex-wrap items-center gap-3"><strong>{contractorData.contractor.legal_name}</strong><Pill tone="blue">{contractorData.contractor.status}</Pill>{contractorData.contractor.synthetic ? <Pill tone="amber">synthetic</Pill> : null}</div><div className="mt-4"><DataTable headers={['Equipment', 'Unit', 'Model year', 'Assignment status', 'Assigned at']} rows={contractorData.assignments.length ? contractorData.assignments.map((row) => [row.unit_type, row.unit_number, row.model_year, row.status, row.assigned_at]) : [['—', 'No active assignment', '—', '—', '—']]} /></div></Card> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {['My settlements', 'My escrow and reserves', 'My documents', 'My ownership progress', 'Submit dispute'].map((module) => <Card key={module} title={module}><Pill tone="amber">Not yet implemented</Pill><p className="mt-3 text-sm text-muted">This contractor workflow will be implemented in a later phase and will only display records owned by the authenticated contractor.</p></Card>)}
      </div>
    </div>
  </main>;
}
