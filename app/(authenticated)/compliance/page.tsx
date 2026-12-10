import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { submitLaunchGateApprovalAction } from '@/lib/actions/launch-gates';
import { buttonClass, Card, DataTable, Field, inputClass, Pill } from '@/components/ui/primitives';

export default async function CompliancePage() {
  const context = await requireManagementContext('launch_gate.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const gatesResult = await db.query(`select id,code,name,status,evidence_requirements,required,updated_at from launch_gates order by code`);
    const configsResult = await db.query(`select version,status,effective_from,effective_to,config_hash,management_approved_at,legal_approval_reference,terms from business_config_versions order by created_at desc limit 10`);
    return { gates: gatesResult, configs: configsResult };
  });
  const { gates, configs } = data;
  return <div className="space-y-6">
    <div><Pill tone="red">Production consequential actions remain disabled</Pill><h1 className="mt-3 text-3xl font-bold">Compliance</h1></div>
    <Card title="Launch gates"><DataTable headers={['Code', 'Gate', 'Status', 'Evidence required']} rows={gates.rows.map((row) => [row.code, row.name, <Pill key={row.id} tone={row.status === 'approved' ? 'green' : row.status === 'rejected' ? 'red' : 'amber'}>{row.status}</Pill>, row.evidence_requirements])} /></Card>
    <Card title="Submit evidence-backed launch-gate approval"><form action={submitLaunchGateApprovalAction} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2"><Field label="Launch gate"><select className={inputClass} name="launchGateId">{gates.rows.map((gate) => <option key={gate.id} value={gate.id}>{gate.name}</option>)}</select></Field><Field label="Approval domain"><select className={inputClass} name="domain"><option value="business">Business</option><option value="financial">Financial</option><option value="legal">Legal</option><option value="technical">Technical</option></select></Field></div>
      <div className="grid gap-4 md:grid-cols-2"><Field label="Evidence document ID"><input className={inputClass} name="evidenceDocumentId" required /></Field><Field label="Artifact SHA-256"><input className={inputClass} name="artifactHash" placeholder="Optional document SHA-256 cross-check" /></Field></div>
      <Field label="Conditions"><input className={inputClass} name="conditions" placeholder="Leave blank for unqualified approval" /></Field>
      <button className={buttonClass} type="submit">Record approval</button>
      <p className="text-xs text-muted">This requires an uploaded organization evidence document and optionally verifies its SHA-256. It records evidence-backed approval only. It does not create financial transactions or activate production workflows. Backend and database constraints independently enforce gates.</p>
    </form></Card>
    <Card title="Business configuration versions"><DataTable headers={['Version', 'Status', 'Effective', 'Hash', 'Management approval', 'Legal approval reference']} rows={configs.rows.map((row) => [row.version, row.status, `${row.effective_from} to ${row.effective_to ?? 'open'}`, <code key={row.version} className="text-xs">{String(row.config_hash).slice(0, 16)}…</code>, row.management_approved_at ? 'recorded' : 'not recorded', row.legal_approval_reference ?? 'not recorded'])} /></Card>
    <Card title="Approved management selections recorded in configuration"><pre className="max-h-96 overflow-auto rounded-lg bg-slate-950 p-4 text-xs text-slate-100">{JSON.stringify(configs.rows[0]?.terms ?? {}, null, 2)}</pre><p className="mt-3 text-xs text-muted">These are management-approved modeling inputs subject to counsel/accounting approval. They are not executable legal terms until required approvals are recorded.</p></Card>
  </div>;
}
