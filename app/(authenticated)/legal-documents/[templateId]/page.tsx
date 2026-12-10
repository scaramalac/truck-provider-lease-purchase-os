import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { Card, DataTable, Pill, inputClass, buttonClass } from '@/components/ui/primitives';
import { recordLegalDocumentApprovalAction } from '@/lib/actions/legal-documents';

type Section = { heading: string; body: string };

export default async function LegalDocumentDetailPage({ params, searchParams }: { params: Promise<{ templateId: string }>; searchParams: Promise<{ approvalRecorded?: string; approvalError?: string }> }) {
  const { templateId } = await params;
  const query = await searchParams;
  const context = await requireManagementContext('documents.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const template = await db.query(
      `select t.id,t.document_identifier,t.slug,t.title,t.category,t.purpose,t.execution_scope,t.parties,t.status,t.source_hash,
              v.id version_id,v.version,v.status version_status,v.counsel_review_status,v.html_sha256,v.docx_sha256,v.pdf_sha256,v.source_sections,v.created_at
         from legal_document_templates t join legal_document_versions v on v.id=t.current_version_id and v.organization_id=t.organization_id
        where t.id=$1 and t.organization_id=$2`,
      [templateId, context.organizationId]
    );
    if (!template.rows[0]) return null;
    const versions = await db.query(`select id,version,status,counsel_review_status,html_sha256,docx_sha256,pdf_sha256,created_at,superseded_at from legal_document_versions where organization_id=$1 and template_id=$2 order by created_at desc`, [context.organizationId, templateId]);
    const dependencies = await db.query(
      `select d.dependency_type,d.required,dt.document_identifier,dt.slug,dt.title,dt.id template_id,
              case when dt.current_version_id is not null then 'present' else 'missing' end validation_status
         from legal_document_dependencies d join legal_document_templates dt on dt.id=d.depends_on_template_id and dt.organization_id=d.organization_id
        where d.organization_id=$1 and d.template_id=$2 order by d.dependency_type,dt.document_identifier`,
      [context.organizationId, templateId]
    );
    const dependents = await db.query(
      `select t.document_identifier,t.title,t.id template_id from legal_document_dependencies d join legal_document_templates t on t.id=d.template_id and t.organization_id=d.organization_id where d.organization_id=$1 and d.depends_on_template_id=$2 order by t.document_identifier`,
      [context.organizationId, templateId]
    );
    const approvals = await db.query(
      `select a.id,a.approval_type,a.status,a.decision_text,a.decided_at,u.full_name from legal_document_approvals a left join users u on u.id=a.approver_user_id where a.organization_id=$1 and a.template_id=$2 order by a.created_at desc`,
      [context.organizationId, templateId]
    );
    const decisions = await db.query(
      `select decision_identifier,description,category,status,execution_blocking,responsible_approver,required_evidence from management_decisions where organization_id=$1 and document_identifier=$2 order by decision_identifier limit 100`,
      [context.organizationId, template.rows[0].document_identifier]
    );
    return { template: template.rows[0], versions, dependencies, dependents, approvals, decisions };
  });
  if (!data) notFound();
  const document = data.template;
  const sections = (document.source_sections ?? []) as Section[];
  const combinedText = sections.map((section) => `${section.heading}\n${section.body}`).join('\n');
  const placeholderCount = (combinedText.match(/BUSINESS INPUT REQUIRED|\[____\]|____/g) ?? []).length;
  const counselBlockers = (combinedText.match(/COUNSEL REVIEW REQUIRED|EXECUTION BLOCKED/g) ?? []).length;
  const canApprove = context.permissions.has('contracts.counsel_approve') || context.permissions.has('contracts.business_approve') || context.permissions.has('integrations.manage');
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><Pill tone="amber">pending counsel/business approval — not for signature</Pill><h1 className="mt-3 text-3xl font-bold">{document.title}</h1><p className="mt-2 text-sm text-muted">{document.document_identifier} · {document.category} · {document.version}</p></div>
      <div className="flex flex-wrap gap-2"><Link className="rounded-lg border border-border px-3 py-2 text-sm" href="/legal-documents">Back to library</Link><a className={buttonClass} href={`/api/legal-documents/version/${document.version_id}/docx`}>DOCX</a><a className={buttonClass} href={`/api/legal-documents/version/${document.version_id}/pdf`}>PDF</a></div>
    </div>
    {query.approvalRecorded ? <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Approval decision recorded. This does not execute an agreement or waive unresolved legal gates.</div> : null}
    {query.approvalError ? <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">Approval could not be recorded. Complete all required fields with an authorized role.</div> : null}
    <div className="grid gap-4 lg:grid-cols-4">
      <Card title="Version integrity"><div className="space-y-2 text-sm"><div>Status: <Pill tone="amber">{document.counsel_review_status}</Pill></div><code className="block text-xs">HTML {document.html_sha256}</code><code className="block text-xs">DOCX {document.docx_sha256}</code><code className="block text-xs">PDF {document.pdf_sha256}</code></div></Card>
      <Card title="Required input validation"><div className="text-3xl font-bold">{placeholderCount}</div><p className="mt-2 text-xs text-muted">transaction-specific blanks or required business inputs detected; execution remains blocked</p></Card>
      <Card title="Counsel blockers"><div className="text-3xl font-bold">{counselBlockers}</div><p className="mt-2 text-xs text-muted">explicit review/execution-blocking markers in authoritative content</p></Card>
      <Card title="Redlines"><div className="mt-2 flex flex-col gap-2 text-sm"><a className="text-primary" href={`/api/legal-documents/template/${document.id}/redline?format=html`}>HTML redline diff</a><a className="text-primary" href={`/api/legal-documents/template/${document.id}/redline?format=docx`}>DOCX-text redline diff</a></div></Card>
    </div>
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <Card title="HTML preview">
        <iframe title={`${document.title} preview`} sandbox="" className="h-[760px] w-full rounded-lg border border-border bg-white" src={`/api/legal-documents/version/${document.version_id}/html`} />
      </Card>
      <div className="space-y-6">
        <Card title="Document control">
          <dl className="space-y-2 text-sm"><div><dt className="font-semibold">Purpose</dt><dd className="text-muted">{document.purpose}</dd></div><div><dt className="font-semibold">Execution scope</dt><dd className="text-muted">{document.execution_scope}</dd></div><div><dt className="font-semibold">Parties</dt><dd className="text-muted">{document.parties}</dd></div><div><dt className="font-semibold">Source hash</dt><dd><code className="text-xs">{document.source_hash}</code></dd></div></dl>
        </Card>
        <Card title="Required exhibits and dependencies">
          <DataTable headers={['Type', 'Document', 'Validation']} rows={data.dependencies.rows.length ? data.dependencies.rows.map((row) => [
            row.dependency_type,
            <Link key={row.template_id} className="text-primary" href={`/legal-documents/${row.template_id}`}>{row.document_identifier} — {row.title}</Link>,
            <Pill key={`${row.template_id}-status`} tone={row.validation_status === 'present' ? 'green' : 'red'}>{row.validation_status}</Pill>
          ]) : [['—', 'No outbound dependencies', '—']]} />
        </Card>
        <Card title="Referenced by">
          {data.dependents.rows.length ? <ul className="list-inside list-disc space-y-1 text-sm">{data.dependents.rows.map((row) => <li key={row.template_id}><Link className="text-primary" href={`/legal-documents/${row.template_id}`}>{row.document_identifier} — {row.title}</Link></li>)}</ul> : <p className="text-sm text-muted">No dependent documents mapped.</p>}
        </Card>
      </div>
    </div>
    <Card title="Version history"><DataTable headers={['Version', 'Status', 'Counsel status', 'Created', 'Hashes', 'Downloads']} rows={data.versions.rows.map((row) => [
      row.version,
      row.status,
      row.counsel_review_status,
      String(row.created_at),
      <code key={row.id} className="text-xs">HTML {row.html_sha256.slice(0, 12)}…<br />DOCX {row.docx_sha256.slice(0, 12)}…</code>,
      <span key={`${row.id}-links`} className="space-x-2"><a className="text-primary" href={`/api/legal-documents/version/${row.id}/html`}>HTML</a><a className="text-primary" href={`/api/legal-documents/version/${row.id}/docx`}>DOCX</a><a className="text-primary" href={`/api/legal-documents/version/${row.id}/pdf`}>PDF</a></span>
    ])} /></Card>
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Approval history"><DataTable headers={['Type', 'Status', 'Approver', 'Decision', 'Decided at']} rows={data.approvals.rows.length ? data.approvals.rows.map((row) => [row.approval_type, row.status, row.full_name ?? '—', row.decision_text, String(row.decided_at)]) : [['—', 'No approvals recorded', '—', '—', '—']]} /></Card>
      <Card title="Record approval decision">
        {canApprove ? <form action={recordLegalDocumentApprovalAction} className="space-y-3">
          <input type="hidden" name="templateId" value={document.id} /><input type="hidden" name="versionId" value={document.version_id} />
          <label className="block text-sm font-medium"><span className="mb-1 block">Approval type</span><select className={inputClass} name="approvalType"><option value="management">management</option><option value="business">business</option><option value="attorney">attorney</option><option value="technical">technical</option></select></label>
          <label className="block text-sm font-medium"><span className="mb-1 block">Decision</span><select className={inputClass} name="status"><option value="approved">approved</option><option value="rejected">rejected</option></select></label>
          <label className="block text-sm font-medium"><span className="mb-1 block">Written basis / evidence reference</span><textarea className={inputClass} rows={4} name="decisionText" required placeholder="Record the exact approval basis. Do not claim independent attorney approval unless supported by evidence." /></label>
          <button className={buttonClass} type="submit">Record decision</button>
        </form> : <p className="text-sm text-muted">Your role does not include contract approval permissions.</p>}
      </Card>
    </div>
    <Card title="Related unresolved decision-register items"><DataTable headers={['ID', 'Description', 'Category', 'Status', 'Execution blocking']} rows={data.decisions.rows.length ? data.decisions.rows.map((row) => [
      row.decision_identifier,
      row.description,
      row.category,
      row.status,
      row.execution_blocking ? <Pill key={row.decision_identifier} tone="red">blocks execution</Pill> : 'no'
    ]) : [['—', 'No decision-register items mapped', '—', '—', '—']]} /></Card>
  </div>;
}
