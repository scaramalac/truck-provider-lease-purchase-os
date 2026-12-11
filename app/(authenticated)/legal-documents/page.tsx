import Link from 'next/link';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { DocumentUploadForm } from '@/components/forms/document-upload-form';
import { Card, DataTable, Pill, inputClass, buttonClass } from '@/components/ui/primitives';

export default async function LegalDocumentsPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const context = await requireManagementContext('documents.read');
  const params = await searchParams;
  const q = (params.q ?? '').trim();
  const category = (params.category ?? '').trim();
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const templates = await db.query(
      `select t.id,t.document_identifier,t.slug,t.title,t.category,t.document_classification,t.status,v.id version_id,v.version,v.html_sha256,v.docx_sha256,v.pdf_sha256,
              (select count(*)::text from legal_document_dependencies d where d.template_id=t.id and d.organization_id=t.organization_id) dependency_count
         from legal_document_templates t join legal_document_versions v on v.id=t.current_version_id and v.organization_id=t.organization_id
        where t.organization_id=$1
          and ($2='' or t.title ilike '%'||$2||'%' or t.document_identifier ilike '%'||$2||'%' or t.slug ilike '%'||$2||'%')
          and ($3='' or t.category=$3)
        order by t.document_identifier`,
      [context.organizationId, q, category]
    );
    const categories = await db.query(`select distinct category from legal_document_templates where organization_id=$1 order by category`, [context.organizationId]);
    const uploaded = await db.query(`select id,original_filename,classification,content_type,size_bytes,sha256,immutable_executed,legal_hold,malware_scan_status,quarantined_at,scan_evidence_reference,created_at from document_objects order by created_at desc limit 25`);
    const contractors = await db.query(`select id,legal_name from contractors order by legal_name limit 100`);
    const decisionStats = await db.query(`select status,count(*)::text count from management_decisions where organization_id=$1 group by status order by status`, [context.organizationId]);
    const libraryStats = await db.query(`select (select count(*)::text from legal_document_templates where organization_id=$1) templates,(select count(*)::text from legal_document_versions where organization_id=$1) versions,(select count(*)::text from legal_document_dependencies where organization_id=$1) dependencies`, [context.organizationId]);
    return { templates, categories, uploaded, contractors, decisionStats, libraryStats };
  });
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><Pill tone="blue">37-document authoritative legal package</Pill><h1 className="mt-3 text-3xl font-bold">Legal Documents</h1><p className="mt-2 max-w-3xl text-sm text-muted">Versioned substantive legal templates with full-content parity validation. They remain pending counsel/business approval and are not executable agreements.</p></div>
      <div className="flex gap-3">{context.permissions.has('documents.download') ? <Link className={buttonClass} href="/api/legal-documents/package-zip">Download package ZIP</Link> : null}<Link className="rounded-lg border border-border px-4 py-2 text-sm font-semibold" href="/administration/decisions">Decision register</Link></div>
    </div>
    <Card title="Search legal document library">
      <form className="grid gap-3 md:grid-cols-[1fr_260px_auto]" method="get">
        <input className={inputClass} name="q" defaultValue={q} placeholder="Search title, document ID, or slug" />
        <select className={inputClass} name="category" defaultValue={category}><option value="">All categories</option>{data.categories.rows.map((row) => <option key={row.category} value={row.category}>{row.category}</option>)}</select>
        <button className={buttonClass} type="submit">Search</button>
      </form>
    </Card>
    <div className="grid gap-4 md:grid-cols-4">
      <Card title="Templates"><div className="text-3xl font-bold">{data.templates.rows.length}</div><p className="text-xs text-muted">current filtered result</p></Card>
      <Card title="Immutable versions"><div className="text-3xl font-bold">{data.libraryStats.rows[0]?.versions ?? '—'}</div><p className="text-xs text-muted">hash-verified HTML/DOCX/PDF across immutable version history</p></Card>
      <Card title="Dependency links"><div className="text-3xl font-bold">{data.libraryStats.rows[0]?.dependencies ?? '—'}</div><p className="text-xs text-muted">cross-references and exhibits</p></Card>
      <Card title="Decision items"><div className="text-3xl font-bold">{data.decisionStats.rows.reduce((sum, row) => sum + Number(row.count), 0)}</div><p className="text-xs text-muted">open/selected/resolved statuses</p></Card>
    </div>
    <Card title="Document library"><DataTable headers={['ID', 'Document', 'Category', 'Classification', 'Version', 'Hashes', 'Dependencies', 'Formats']} rows={data.templates.rows.length ? data.templates.rows.map((row) => [
      row.document_identifier,
      <Link key={row.id} className="font-semibold text-primary" href={`/legal-documents/${row.id}`}>{row.title}</Link>,
      row.category,
      row.document_classification.replaceAll('_', ' '),
      <span key={`${row.id}-version`}>{row.version}<br /><Pill tone="amber">pending approval</Pill></span>,
      <code key={`${row.id}-hash`} className="text-xs">HTML {row.html_sha256.slice(0, 10)}…<br />DOCX {row.docx_sha256.slice(0, 10)}…<br />PDF {row.pdf_sha256?.slice(0, 10) ?? 'missing'}…</code>,
      row.dependency_count,
      <span key={`${row.id}-formats`} className="space-x-2">{context.permissions.has('documents.download') ? <><a className="text-primary" href={`/api/legal-documents/version/${row.version_id}/docx`}>DOCX</a> <a className="text-primary" href={`/api/legal-documents/version/${row.version_id}/pdf`}>PDF</a> </> : <span className="text-xs text-muted">download permission required </span>}<a className="text-primary" href={`/api/legal-documents/version/${row.version_id}/html`}>HTML</a></span>
    ]) : [['—', 'No documents match the search', '—', '—', '—', '—', '—', '—']]} /></Card>
    <Card title="Upload transaction-specific document"><DocumentUploadForm contractors={data.contractors.rows} /></Card>
    <Card title="Uploaded private document inventory"><DataTable headers={['Filename', 'Classification', 'Type', 'Bytes', 'SHA-256', 'Protection', 'Scan/quarantine', 'Download']} rows={data.uploaded.rows.length ? data.uploaded.rows.map((row) => [
      row.original_filename,
      row.classification,
      row.content_type,
      row.size_bytes,
      <code key={row.id} className="text-xs">{row.sha256.slice(0, 16)}…</code>,
      `${row.immutable_executed ? 'executed-immutable' : 'standard'}${row.legal_hold ? ' + legal hold' : ''}`,
      row.quarantined_at ? <span key={`${row.id}-scan`}><Pill tone="red">quarantined</Pill><br /><span className="text-xs text-muted">{row.malware_scan_status}; {row.scan_evidence_reference}</span></span> : <span key={`${row.id}-scan`}><Pill tone="green">{row.malware_scan_status}</Pill><br /><span className="text-xs text-muted">development heuristic scan</span></span>,
      row.quarantined_at ? <span key={row.id} className="text-xs font-semibold text-red-700">download blocked</span> : context.permissions.has('documents.download') ? <a key={row.id} className="text-primary" href={`/api/documents/${row.id}/download`}>authorized download</a> : <span key={row.id} className="text-xs text-muted">download permission required</span>
    ]) : [['—', 'No uploaded documents', '—', '—', '—', '—', '—', '—']]} /></Card>
  </div>;
}
