import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { DocumentUploadForm } from '@/components/forms/document-upload-form';
import { Card, DataTable, Pill } from '@/components/ui/primitives';

export default async function LegalDocumentsPage() {
  const context = await requireManagementContext('documents.read');
  const data = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const documentsResult = await db.query(`select id,original_filename,classification,content_type,size_bytes,sha256,immutable_executed,legal_hold,created_at from document_objects order by created_at desc limit 100`);
    const contractorsResult = await db.query(`select id,legal_name from contractors order by legal_name limit 100`);
    return { documents: documentsResult, contractors: contractorsResult };
  });
  const { documents, contractors } = data;
  return <div className="space-y-6">
    <div><Pill tone="blue">Private document storage foundation</Pill><h1 className="mt-3 text-3xl font-bold">Legal Documents</h1></div>
    <Card title="Upload document"><DocumentUploadForm contractors={contractors.rows} /></Card>
    <Card title="Document inventory"><DataTable headers={['Filename', 'Classification', 'Type', 'Bytes', 'SHA-256', 'Protection', 'Download']} rows={documents.rows.length ? documents.rows.map((row) => [
      row.original_filename,
      row.classification,
      row.content_type,
      row.size_bytes,
      <code key={row.id} className="text-xs">{row.sha256.slice(0, 16)}…</code>,
      `${row.immutable_executed ? 'executed-immutable' : 'standard'}${row.legal_hold ? ' + legal hold' : ''}`,
      <a key={row.id} className="text-primary" href={`/api/documents/${row.id}/download`}>authorized download</a>
    ]) : [['—', 'No documents uploaded', '—', '—', '—', '—', '—']]} /></Card>
  </div>;
}
