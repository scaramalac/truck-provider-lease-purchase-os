import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { updateDisputeStatusAction } from '@/lib/actions/lifecycle';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function DisputesPage() {
  const context = await requireManagementContext('dispute.read');
  const disputes = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) =>
    db.query(`select d.id,c.legal_name,d.category,d.subject,d.description,d.status,d.priority,d.confidential,d.created_at::text,d.resolved_at::text,d.resolution_summary from contractor_disputes d join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id order by d.created_at desc limit 200`)
  );
  return <div className="space-y-6"><div><Pill tone="amber">Confidential contractor dispute workflow</Pill><h1 className="mt-3 text-3xl font-bold">Complaints and disputes</h1><p className="mt-2 text-sm text-muted">Dispatcher roles do not receive dispute-management permission. Records are contractor-confidential by default and status changes are audit logged.</p></div>
    <Card title="Dispute register">
      <DataTable headers={['Contractor','Subject','Category','Priority','Status','Submitted','Resolution','Update']} rows={disputes.rows.map((row) => [
        row.legal_name,row.subject,row.category,row.priority,<Pill key="s" tone={row.status === 'resolved' || row.status === 'closed' ? 'green' : 'amber'}>{row.status}</Pill>,row.created_at,row.resolution_summary ?? '—',
        <form key={row.id} action={updateDisputeStatusAction} className="flex min-w-64 gap-2"><input type="hidden" name="disputeId" value={row.id} /><select className="rounded border border-border px-2 py-1 text-xs" name="status" defaultValue={row.status}>{['open','under_review','resolution_proposed','resolved','closed','withdrawn'].map((value) => <option key={value} value={value}>{value}</option>)}</select><input className="w-full rounded border border-border px-2 py-1 text-xs" name="resolutionSummary" placeholder="Resolution summary" /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Save</button></form>
      ])} />
    </Card>
  </div>;
}
