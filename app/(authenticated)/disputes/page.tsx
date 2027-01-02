import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { updateDisputeStatusAction } from '@/lib/actions/lifecycle';
import { Card, Pill } from '@/components/ui/primitives';
import { InteractiveTable } from '@/components/ui/interactive-table';
import { isUuidString } from '@/lib/validation-guards';

export default async function DisputesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('dispute.read');
  const { disputes, totalCount, disputeStatusVerified } = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const disputesResult = await db.query(`select d.id,c.legal_name,d.category,d.subject,d.description,d.status,d.priority,d.confidential,d.created_at::text,d.resolved_at::text,d.resolution_summary from contractor_disputes d join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id order by d.created_at desc limit 200`);
    const countResult = await db.query(`select count(*)::text as total from contractor_disputes d join contractors c on c.id=d.contractor_id and c.organization_id=d.organization_id`);
    const parsedTotal = Number(countResult.rows[0]?.total ?? 0);
    const disputeRef = typeof params.dispute === 'string' && isUuidString(params.dispute) ? params.dispute : null;
    const status = typeof params.status === 'string' ? params.status : '';
    const disputeStatusVerified = disputeRef && status ? (await db.query(`select id from contractor_disputes where id=$1 and organization_id=$2 and status=$3 limit 1`, [disputeRef, context.organizationId, status])).rows.length > 0 : false;
    return { disputes: disputesResult, totalCount: parsedTotal > 0 || disputesResult.rows.length === 0 ? parsedTotal : undefined, disputeStatusVerified };
  });
  const disputeRows = disputes.rows.map((row) => ({
    id: row.id,
    searchText: [row.legal_name, row.subject, row.category, row.priority, row.status, row.resolution_summary].filter(Boolean).join(' '),
    sortValues: [row.legal_name, row.subject, row.category, row.priority, row.status, row.created_at, row.resolution_summary ?? '', ''],
    cells: [
      row.legal_name,row.subject,row.category,row.priority,<Pill key="s" tone={row.status === 'resolved' || row.status === 'closed' ? 'green' : 'amber'}>{row.status}</Pill>,row.created_at,row.resolution_summary ?? '—',
      <form key={row.id} action={updateDisputeStatusAction} className="flex min-w-64 gap-2"><input type="hidden" name="disputeId" value={row.id} /><select aria-label="Dispute status" className="input-compact" name="status" defaultValue={row.status}>{['open','under_review','resolution_proposed','resolved','closed','withdrawn'].map((value) => <option key={value} value={value}>{value}</option>)}</select><input aria-label="Resolution summary" className="w-full input-compact" name="resolutionSummary" placeholder="Resolution summary" /><button className="rounded bg-slate-800 px-2 py-1 text-xs text-white" type="submit">Save</button></form>
    ]
  }));
  return <div className="space-y-6"><div><Pill tone="amber">Confidential contractor dispute workflow</Pill><h1 className="mt-3 text-3xl font-bold">Complaints and disputes</h1><p className="mt-2 text-sm text-muted">Dispatcher roles do not receive dispute-management permission. Records are contractor-confidential by default and status changes are audit logged.</p></div>
    {disputeStatusVerified ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Dispute status state is recorded on the exact dispute.</p> : null}
    <Card title="Dispute register" subtitle="Searchable confidential workflow with sortable status, priority and resolution fields">
      <InteractiveTable tableKey="dispute-register" caption="Dispute register" headers={['Contractor','Subject','Category','Priority','Status','Submitted','Resolution','Update']} rows={disputeRows} totalCount={totalCount} emptyMessage="No disputes match the current view" />
    </Card>
  </div>;
}
