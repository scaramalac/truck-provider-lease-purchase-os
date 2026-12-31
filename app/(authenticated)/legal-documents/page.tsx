import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { DocumentUploadForm } from '@/components/forms/document-upload-form';
import { legalRedlineSlugs } from '@/lib/legal-document-access';
import { Card, DataTable, Pill, buttonClass, MetricCard, PageHeader, secondaryButtonClass } from '@/components/ui/primitives';
import { LegalDocumentLibrary } from '@/components/legal/legal-document-library';
import { FileCheck2, FolderGit2, LibraryBig, Scale } from 'lucide-react';
import { RefusalFallbackBanner } from '@/components/refusal-banner';

export default async function LegalDocumentsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; classification?: string; sort?: string; uploaded?: string; duplicate?: string; error?: string }> }) {
  const context = await requireManagementContext('documents.read');
  const params = await searchParams;
  const redlineSlugs = await legalRedlineSlugs('html');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const templates = await db.query(
      `select t.id,t.document_identifier,t.slug,t.title,t.category,t.document_classification,t.status,v.id version_id,v.version,v.html_sha256,v.docx_sha256,v.pdf_sha256,
              (select count(*)::text from legal_document_dependencies d where d.template_id=t.id and d.organization_id=t.organization_id) dependency_count,
              (select count(*)::text from management_decisions md where md.organization_id=t.organization_id and md.document_identifier=t.document_identifier) decision_count,
              (select count(*)::text from management_decisions md where md.organization_id=t.organization_id and md.document_identifier=t.document_identifier and md.execution_blocking=true and md.status not in ('resolved','not_applicable')) execution_blocker_count
         from legal_document_templates t join legal_document_versions v on v.id=t.current_version_id and v.organization_id=t.organization_id
        where t.organization_id=$1
        order by t.document_identifier`,
      [context.organizationId]
    );
    const categories = await db.query(`select distinct category from legal_document_templates where organization_id=$1 order by category`, [context.organizationId]);
    const uploaded = await db.query(`select id,original_filename,classification,content_type,size_bytes,sha256,immutable_executed,legal_hold,malware_scan_status,quarantined_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose,created_at from document_objects order by created_at desc limit 25`);
    const uploadedCount = await db.query(`select count(*)::text as total from document_objects`);
    const contractors = await db.query(`select id,legal_name from contractors order by legal_name limit 100`);
    const decisionStats = await db.query(`select status,count(*)::text count from management_decisions where organization_id=$1 group by status order by status`, [context.organizationId]);
    const libraryStats = await db.query(`select (select count(*)::text from legal_document_templates where organization_id=$1) templates,(select count(*)::text from legal_document_versions where organization_id=$1) versions,(select count(*)::text from legal_document_dependencies where organization_id=$1) dependencies,(select count(*)::text from management_decisions where organization_id=$1 and execution_blocking=true and status not in ('resolved','not_applicable')) execution_blockers`, [context.organizationId]);
    const uploadedTotal = Number(uploadedCount.rows[0]?.total ?? 0);
    return { templates, categories, uploaded, uploadedTotalCount: uploadedTotal > 0 || uploaded.rows.length === 0 ? uploadedTotal : undefined, contractors, decisionStats, libraryStats };
  });
  const libraryRows = data.templates.rows.map((row) => ({ ...row, has_redline: redlineSlugs.has(row.slug) }));
  return <div className="space-y-6">
    <PageHeader
      eyebrow={<Pill tone="blue">{data.templates.rows.length}-document authoritative legal package</Pill>}
      title="Legal document workspace"
      description="Versioned substantive legal templates with full-content parity validation, dependency visibility, execution blockers and controlled downloads. Documents remain pending counsel/business approval and are not executable agreements."
      actions={<div className="flex flex-wrap gap-3">{context.permissions.has('documents.download') ? <a className={buttonClass} href="/api/legal-documents/package-zip">Download package ZIP</a> : null}<Link className={secondaryButtonClass} href="/administration/decisions">Decision register</Link></div>}
    />
    {params.uploaded ? <p className="rounded-2xl border border-success/30 bg-success/10 p-3 text-sm text-foreground">Document uploaded and preserved with scan evidence.</p> : null}
    {params.duplicate === 'upload' ? <p className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground">Duplicate upload retry recognized. The original document record was preserved and no second scan or document record was created.</p> : null}
    <RefusalFallbackBanner errorKey={params.error} coveredKeys={['upload-idempotency-conflict']} className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground" />{params.error === 'upload-idempotency-conflict' ? <p className="rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground">Upload rejected: this one-time request key was already used with different document input.</p> : null}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Templates" value={data.libraryStats.rows[0]?.templates ?? data.templates.rows.length} detail="authoritative controlled library" tone="blue" icon={<LibraryBig className="h-5 w-5" />} />
      <MetricCard label="Immutable versions" value={data.libraryStats.rows[0]?.versions ?? '—'} detail="hash-verified HTML/DOCX/PDF history" tone="violet" icon={<FolderGit2 className="h-5 w-5" />} />
      <MetricCard label="Dependency links" value={data.libraryStats.rows[0]?.dependencies ?? '—'} detail="cross-references and exhibits" tone="cyan" icon={<FileCheck2 className="h-5 w-5" />} />
      <MetricCard label="Execution blockers" value={data.libraryStats.rows[0]?.execution_blockers ?? '0'} detail={`${data.decisionStats.rows.reduce((sum, row) => sum + Number(row.count), 0)} total decision-register items`} tone="red" icon={<Scale className="h-5 w-5" />} />
    </div>
    <LegalDocumentLibrary rows={libraryRows} categories={data.categories.rows.map((row) => row.category)} canDownload={context.permissions.has('documents.download')} initialSearch={params.q ?? ''} initialCategory={params.category ?? 'all'} initialClassification={params.classification ?? 'all'} initialSort={params.sort ?? 'identifier'} />
    <Card title="Upload transaction-specific document"><DocumentUploadForm contractors={data.contractors.rows} /></Card>
    <Card title="Uploaded private document inventory"><DataTable totalCount={data.uploadedTotalCount} headers={['Filename', 'Classification', 'Type', 'Bytes', 'SHA-256', 'Protection', 'Scan/quarantine', 'Download']} rows={data.uploaded.rows.length ? data.uploaded.rows.map((row) => [
      row.original_filename,
      row.classification,
      row.content_type,
      row.size_bytes,
      <code key={row.id} className="text-xs">{row.sha256.slice(0, 16)}…</code>,
      `${row.immutable_executed ? 'executed-immutable' : 'standard'}${row.legal_hold ? ' + legal hold' : ''}${row.contractor_visible ? ` + shared: ${row.contractor_shared_purpose}` : ' + not contractor-visible'}`,
      row.quarantined_at ? <span key={`${row.id}-scan`}><Pill tone="red">quarantined</Pill><br /><span className="text-xs text-muted">{row.malware_scan_status}; {row.scan_evidence_reference}</span></span> : <span key={`${row.id}-scan`}><Pill tone="green">{row.malware_scan_status}</Pill><br /><span className="text-xs text-muted">development heuristic scan</span></span>,
      row.quarantined_at ? <span key={row.id} className="text-xs font-semibold text-red-700">download blocked</span> : context.permissions.has('documents.download') ? <a key={row.id} className="text-primary" href={`/api/documents/${row.id}/download`}>authorized download</a> : <span key={row.id} className="text-xs text-muted">download permission required</span>
    ]) : [['—', 'No uploaded documents', '—', '—', '—', '—', '—', '—']]} /></Card>
  </div>;
}
