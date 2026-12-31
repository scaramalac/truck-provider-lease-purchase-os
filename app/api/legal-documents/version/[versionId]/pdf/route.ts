import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard, fingerprintExportContent } from '@/lib/export-governance';
import { getAuthorizedLegalVersion, safeFilename } from '@/lib/legal-document-access';

export async function GET(request: Request, { params }: { params: Promise<{ versionId: string }> }) {
  const { versionId } = await params;
  const context = await requireManagementContext('documents.download');
  const document = await getAuthorizedLegalVersion(versionId, 'documents.download');
  if (!document?.pdf_bytes) return new Response('Not found', { status: 404 });
  // Controlled-export governance: single legal-version downloads are record-grain
  // exports of exactly the artifact bytes the governed package-zip carries in bulk —
  // leaving them ungoverned would bypass the boundary member-by-member.
  const guard = await enforceControlledExportGuard({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', grain: 'record', rowCount: 1, artifact: 'legal_version', format: 'pdf'});
  if (!guard.allowed) return new Response(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  const requestId = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    return recordExportEvidence(db, { organizationId: context.organizationId, actorUserId: context.session.userId, artifact: 'legal_version', format: 'pdf', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose')), grain: 'record', rowCount: 1, byteLength: document.pdf_bytes!.length, artifactHash: fingerprintExportContent(document.pdf_bytes!) });
  });
  const filename = `${safeFilename(document.slug)}.pdf`;
  return new Response(new Uint8Array(document.pdf_bytes), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff',
      'x-request-id': requestId
    }
  });
}
