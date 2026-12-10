import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { approveDatatruckImportAction, uploadDatatruckCsvAction } from '@/lib/actions/integrations';
import { buttonClass, Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const context = await requireManagementContext('integrations.manage');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const connectionsResult = await db.query(`select provider,environment,status,capabilities,updated_at from integration_connections order by provider`);
    const batchesResult = await db.query(`select id,batch_reference,status,row_count,control_totals,validation_errors,file_sha256,created_at,approved_at from integration_import_batches order by created_at desc limit 50`);
    const rowsResult = await db.query(`select r.entity_type,r.external_record_id,r.revision_identifier,r.validation_status,r.validation_errors,b.batch_reference from integration_import_rows r join integration_import_batches b on b.id=r.batch_id order by r.created_at desc limit 100`);
    return { connections: connectionsResult, batches: batchesResult, importRows: rowsResult };
  });
  const { connections, batches, importRows } = data;
  return <div className="space-y-6">
    <div><Pill tone="blue">Datatruck adapter foundation; live API disabled</Pill><p className="mt-2 max-w-4xl text-xs text-muted">Synthetic freight rows approve into settlement staging only when contractor_external_record_id contains the development contractor UUID. Authoritative Datatruck contractor mapping remains a later integration-gated workflow.</p><h1 className="mt-3 text-3xl font-bold">Integrations</h1>{params.replay ? <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Replay rejected: this exact CSV file was already imported as a batch.</p> : null}{params.missingHeaders ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">CSV rejected before preview because required identity headers are missing: {params.missingHeaders}</p> : null}{params.csvError ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">CSV rejected before preview: {params.csvError}</p> : null}</div>
    <Card title="Connection status"><DataTable headers={['Provider', 'Environment', 'Status', 'Capabilities']} rows={connections.rows.map((row) => [row.provider, row.environment, row.status, <code key={row.provider} className="text-xs">{JSON.stringify(row.capabilities)}</code>])} /><p className="mt-3 text-xs text-muted">Email/SMS rows are disabled adapter placeholders only. No credential is configured, no external delivery is operational, and no production delivery is claimed.</p></Card>
    <Card title="Upload validated synthetic Datatruck CSV"><form action={uploadDatatruckCsvAction} className="space-y-4"><input className="w-full rounded-lg border border-border px-3 py-2" name="file" type="file" accept=".csv" required /><button className={buttonClass} type="submit">Preview CSV import</button><p className="text-xs text-muted">Foundation supports preview, validation, duplicate detection, control totals, approval and replay protection. No production write-back or live API access is implemented.</p></form></Card>
    <Card title="Import batches"><DataTable headers={['Batch', 'Status', 'Rows', 'Control totals', 'Validation exceptions', 'SHA-256', 'Approval']} rows={batches.rows.length ? batches.rows.map((row) => {
      const errors = Array.isArray(row.validation_errors) ? row.validation_errors.length : 0;
      return [row.batch_reference, row.status, row.row_count, <code key={row.id} className="text-xs">{JSON.stringify(row.control_totals)}</code>, errors, <code key={row.id} className="text-xs">{String(row.file_sha256).slice(0, 16)}…</code>, row.approved_at ? 'approved' : errors === 0 ? <form key={row.id} action={approveDatatruckImportAction}><input type="hidden" name="batchId" value={row.id} /><button className="text-primary" type="submit">Approve import batch</button></form> : 'resolve exceptions'];
    }) : [['—', 'No import batches yet', '—', '—', '—', '—', '—']]} /></Card>
    <Card title="Import row validation and mapping exceptions"><DataTable headers={['Batch', 'Row/Entity', 'External ID', 'Revision', 'Validation status', 'Errors']} rows={(() => {
      const batchExceptions = batches.rows.flatMap((batch) => Array.isArray(batch.validation_errors) ? batch.validation_errors.map((exception: { line?: number; errors?: string[] }, index: number) => [batch.batch_reference, `CSV row ${exception.line ?? index + 1}`, 'not imported', '—', 'batch_exception', JSON.stringify(exception.errors ?? [])]) : []);
      const savedRows = importRows.rows.map((row) => [row.batch_reference, row.entity_type, row.external_record_id, row.revision_identifier, row.validation_status, Array.isArray(row.validation_errors) && row.validation_errors.length ? JSON.stringify(row.validation_errors) : '—']);
      const combined = [...batchExceptions, ...savedRows];
      return combined.length ? combined : [['—', 'No imported rows or validation exceptions yet', '—', '—', '—', '—']];
    })()} /></Card>
  </div>;
}
