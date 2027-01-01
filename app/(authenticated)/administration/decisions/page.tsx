import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { updateManagementDecisionAction } from '@/lib/actions/decisions';
import { Card, Pill, inputClass, buttonClass } from '@/components/ui/primitives';
import { InteractiveTable } from '@/components/ui/interactive-table';
import { isUuidString } from '@/lib/validation-guards';

// wave-2A: every key in this set is refusal-definite — input validation, authority,
// existence, or zero-row single-statement outcomes where no write occurred (byte-analyzed
// against lib/actions/decisions.ts). Unknown or future-drifted keys are outcome-uncertain
// by construction and must never assert write state in either direction — they render the
// uncertainty fallback below. Co-extensivity is machine-verified by
// tests/unit/decisions-refusal-copy.test.ts.
const decisionRefusalKeys = new Set([
  'invalid-decision-version',
  'missing',
  'invalid',
  'not-found',
  'legal-resolution-requires-legal-approval-authority',
  'legal-resolution-requires-counsel-evidence',
  'stale-or-missing-decision'
]);

export default async function ManagementDecisionsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; updated?: string; error?: string }> }) {
  const context = await requireManagementContext('decisions.manage');
  const params = await searchParams;
  const q = (params.q ?? '').trim();
  const status = (params.status ?? '').trim();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const decisions = await db.query(
      `select id,decision_identifier,document_identifier,affected_agreements,description,category,responsible_approver,required_evidence,legal_significance,financial_significance,recommended_resolution,status,execution_blocking,resolution_text,row_version,updated_at
         from management_decisions
        where organization_id=$1
          and ($2='' or description ilike '%'||$2||'%' or decision_identifier ilike '%'||$2||'%' or document_identifier ilike '%'||$2||'%')
          and ($3='' or status=$3)
        order by execution_blocking desc, decision_identifier
        limit 200`,
      [context.organizationId, q, status]
    );
    const decisionsCount = await db.query(
      `select count(*)::text as total
         from management_decisions
        where organization_id=$1
          and ($2='' or description ilike '%'||$2||'%' or decision_identifier ilike '%'||$2||'%' or document_identifier ilike '%'||$2||'%')
          and ($3='' or status=$3)`,
      [context.organizationId, q, status]
    );
    const stats = await db.query(`select status,count(*)::text count from management_decisions where organization_id=$1 group by status order by status`, [context.organizationId]);
    const parsedTotal = Number(decisionsCount.rows[0]?.total ?? 0);
    const updatedRef = typeof params.updated === 'string' && isUuidString(params.updated) ? params.updated : null;
    const updatedVerified = updatedRef ? (await db.query(`select id from management_decisions where id=$1 and organization_id=$2 limit 1`, [updatedRef, context.organizationId])).rows.length > 0 : false;
    return { decisions, stats, totalCount: parsedTotal > 0 || decisions.rows.length === 0 ? parsedTotal : undefined, updatedVerified };
  });
  const total = data.stats.rows.reduce((sum, row) => sum + Number(row.count), 0);
  const decisionRows = data.decisions.rows.map((row) => ({
    id: row.id,
    searchText: [row.decision_identifier, row.document_identifier, row.description, row.category, row.responsible_approver, row.status, row.resolution_text].filter(Boolean).join(' '),
    sortValues: [row.decision_identifier, row.description, row.required_evidence, row.status, ''],
    cells: [
      <span key={`${row.id}-id`}><strong>{row.decision_identifier}</strong><br /><span className="text-xs text-muted">{row.document_identifier ?? 'program-level'}</span></span>,
      <span key={`${row.id}-description`} className="block max-w-xl"><span className="font-medium">{row.description}</span><br /><span className="text-xs text-muted">{row.category} · {row.responsible_approver}</span>{row.execution_blocking ? <span className="ml-2"><Pill tone="red">blocks execution</Pill></span> : null}</span>,
      <span key={`${row.id}-evidence`} className="block max-w-xs text-xs">{row.required_evidence}<br /><br />Legal: {row.legal_significance}<br />Financial: {row.financial_significance}</span>,
      <span key={`${row.id}-status`}><Pill tone={row.status === 'resolved' ? 'green' : row.status === 'open' ? 'red' : 'amber'}>{row.status}</Pill>{row.resolution_text ? <span className="mt-2 block max-w-xs text-xs text-muted">{row.resolution_text}</span> : null}</span>,
      <form key={`${row.id}-form`} action={updateManagementDecisionAction} className="min-w-72 space-y-2">
        <input type="hidden" name="decisionId" value={row.decision_identifier} /><input type="hidden" name="expectedRowVersion" value={row.row_version} />
        <select aria-label={`${row.decision_identifier} status`} className={inputClass} name="status" defaultValue={row.status === 'open' ? 'management_selected' : row.status}>{['management_selected','pending_counsel','pending_accounting','resolved','deferred','not_applicable'].map((value) => <option key={value} value={value}>{value}</option>)}</select>
        <textarea aria-label={`${row.decision_identifier} resolution evidence`} className={inputClass} rows={3} name="resolutionText" required placeholder="Decision, evidence reference, and approval basis" />
        <button className={buttonClass} type="submit">Record</button>
      </form>
    ]
  }));
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><Pill tone="blue">management decision register</Pill><h1 className="mt-3 text-3xl font-bold">Management Decisions</h1><p className="mt-2 max-w-3xl text-sm text-muted">Tracks unresolved business, legal, financial, and technical decisions. Management selection does not substitute for required legal or accounting approval, and execution-blocking status is preserved.</p></div><Link className="rounded-lg border border-border px-4 py-2 text-sm" href="/legal-documents">Legal document library</Link></div>
    {data.updatedVerified ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Decision updated and audit event recorded.</div> : null}
    {params.error && decisionRefusalKeys.has(params.error) ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">Decision update rejected ({params.error}). No record was written.</div> : null}
    {params.error && !decisionRefusalKeys.has(params.error) ? <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">This action&apos;s outcome could not be confirmed ({params.error}). The write may or may not have completed — verify the decision record on this page before retrying.</div> : null}
    <div className="grid gap-4 md:grid-cols-4"><Card title="Total decisions"><div className="text-3xl font-bold">{total}</div></Card>{data.stats.rows.slice(0, 3).map((row) => <Card key={row.status} title={row.status}><div className="text-3xl font-bold">{row.count}</div></Card>)}</div>
    <Card title="Filter decisions"><form method="get" className="grid gap-3 md:grid-cols-[1fr_240px_auto]"><input aria-label="Search decision register" className={inputClass} name="q" defaultValue={q} placeholder="Search ID, document, or description" /><select aria-label="Filter decision status" className={inputClass} name="status" defaultValue={status}><option value="">All statuses</option>{['open','management_selected','pending_counsel','pending_accounting','resolved','deferred','not_applicable'].map((value) => <option key={value} value={value}>{value}</option>)}</select><button className={buttonClass} type="submit">Filter</button></form></Card>
    <Card title={`Decision rows (${data.decisions.rows.length}${data.decisions.rows.length === 200 ? ' maximum shown' : ''})`} subtitle="Interactive register with local saved views; execution-blocking meaning remains visible and server-enforced">
      <InteractiveTable tableKey="management-decisions" caption="Management decision register" headers={['ID', 'Decision', 'Required evidence', 'Status', 'Resolution update']} rows={decisionRows} totalCount={data.totalCount} orderingDescription="by execution-blocking priority" emptyMessage="No decisions match the current view" />
    </Card>
  </div>;
}
