import crypto from 'node:crypto';
import JSZip from 'jszip';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard } from '@/lib/export-governance';
import { safeFilename } from '@/lib/legal-document-access';

export async function GET(request: Request) {
  const context = await requireManagementContext('documents.download');
  const documents = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => db.query<{
    id: string; template_id: string; document_identifier: string; slug: string; title: string; version: string;
    html_content: string; html_sha256: string; docx_bytes: Buffer; docx_sha256: string; pdf_bytes: Buffer | null; pdf_sha256: string | null;
  }>(
    `select v.id,v.template_id,t.document_identifier,t.slug,t.title,v.version,v.html_content,v.html_sha256,v.docx_bytes,v.docx_sha256,v.pdf_bytes,v.pdf_sha256
       from legal_document_versions v join legal_document_templates t on t.current_version_id=v.id and t.organization_id=v.organization_id
      where v.organization_id=$1 order by t.document_identifier`,
    [context.organizationId]
  ));
  // Controlled-export governance: the package-zip is a bulk organization-grain
  // export inside the anti-exfiltration regime. The guard binds before any
  // assembly or evidence row persists — a rejected export leaves no assembly
  // record, no controlled-export evidence event, no disclosure, and no zip
  // bytes are ever generated. The assembly hash is exactly the sha256 content
  // fingerprint of the exported bytes.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', grain: 'organization', rowCount: documents.rows.length, artifact: 'legal_package', format: 'zip'});
  if (!guard.allowed) return new Response(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const zip = new JSZip();
  const manifest = documents.rows.map((row) => ({
    document_identifier: row.document_identifier,
    slug: row.slug,
    title: row.title,
    version: row.version,
    html_sha256: row.html_sha256,
    docx_sha256: row.docx_sha256,
    pdf_sha256: row.pdf_sha256
  }));
  for (const row of documents.rows) {
    zip.file(`${row.document_identifier}-${safeFilename(row.slug)}.html`, row.html_content);
    zip.file(`${row.document_identifier}-${safeFilename(row.slug)}.docx`, row.docx_bytes);
    if (row.pdf_bytes) zip.file(`${row.document_identifier}-${safeFilename(row.slug)}.pdf`, row.pdf_bytes);
  }
  zip.file('manifest.json', `${JSON.stringify({ generated_at: new Date().toISOString(), synthetic_templates: true, documents: manifest }, null, 2)}\n`);
  const bytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const hash = crypto.createHash('sha256').update(bytes).digest('hex');
  const result = { bytes, hash, manifest, count: documents.rows.length };
  let requestId = '';
  const assemblyId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const assembly = await db.query<{ id: string }>(
      `insert into contract_package_assemblies(organization_id,package_name,status,manifest,manifest_sha256,created_by)
       values($1,$5,'assembled',$2,$3,$4) returning id`,
      [context.organizationId, JSON.stringify({ documents: result.manifest, zip_sha256: result.hash }), result.hash, context.session.userId, `${result.manifest.length}-document legal template package`]
    );
    requestId = await recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: 'legal_package', format: 'zip', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), grain: 'organization', rowCount: result.count, byteLength: result.bytes.length, artifactHash: result.hash });
    return assembly.rows[0]!.id;
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'legal.package_zip_generated', entityType: 'contract_package_assembly', entityId: assemblyId, afterHash: result.hash, afterReference: { document_count: result.count } });
  return new Response(new Uint8Array(result.bytes), {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="truck-provider-legal-package.zip"`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff',
      'x-package-sha256': result.hash,
      'x-request-id': requestId
    }
  });
}
