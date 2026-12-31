import { NextResponse } from 'next/server';
import { Readable } from 'node:stream';
import { getSessionUser } from '@/lib/auth/session';
import { auditLog } from '@/lib/audit';
import { authorizeDocumentAccess } from '@/lib/documents/access';
import { withDbContext } from '@/lib/db';
import { exportPurpose, recordExportEvidence } from '@/lib/export-evidence';
import { enforceControlledExportGuard } from '@/lib/export-governance';
import { createDocumentObjectReadStream, hashDocumentObject } from '@/lib/storage';

export async function GET(request: Request, { params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = await params;
  const session = await getSessionUser();
  if (!session) return new NextResponse('Unauthorized', { status: 401 });
  const document = await authorizeDocumentAccess(documentId);
  if (!document) return new NextResponse('Forbidden', { status: 403 });
  if (await hashDocumentObject(document.storage_key) !== document.sha256) {
    return new NextResponse('Document integrity verification failed', { status: 409 });
  }
  // Controlled-export governance: document downloads are record-grain exports
  // inside the anti-exfiltration regime for whichever lane the authorized
  // access resolves to. The integrity-verified document sha256 is exactly the
  // content fingerprint of the streamed bytes.
  const guard = await enforceControlledExportGuard({ organizationId: document.organization_id, actorUserId: session.userId, actorType: document.actor_type, grain: 'record', rowCount: 1, artifact: 'document_download', format: document.content_type?.split('/')[1] ?? 'bin', ...(document.contractor_id ? { contractorId: document.contractor_id } : {})});
  if (!guard.allowed) return new NextResponse(guard.detail ?? 'export rejected by controlled-export governance', { status: guard.status ?? 403 });
  let requestId = '';
  await withDbContext({ actorType: document.actor_type, organizationId: document.organization_id, ...(document.actor_type === 'contractor' && document.contractor_id ? { contractorId: document.contractor_id } : {}) }, async (db) => {
    requestId = await recordExportEvidence(db, { organizationId: document.organization_id, actorUserId: session.userId, actorType: document.actor_type, ...(document.contractor_id ? { contractorId: document.contractor_id } : {}), artifact: 'document_download', format: document.content_type?.split('/')[1] ?? 'bin', purpose: exportPurpose(new URL(request.url).searchParams.get('purpose'), document.actor_type === 'contractor' ? 'contractor_self_service' : 'management_review'), grain: 'record', rowCount: 1, artifactHash: document.sha256 });
  });
  await auditLog({ organizationId: document.organization_id, contractorId: document.contractor_id, actorUserId: session.userId, actorType: document.actor_type, action: 'document.downloaded', entityType: 'document_object', entityId: document.id, afterHash: document.sha256 });
  const fallbackFilename = document.original_filename.replace(/[^ -~]/g, '_').replace(/["\\]/g, '_') || 'document';
  const encodedFilename = encodeURIComponent(document.original_filename).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return new NextResponse(Readable.toWeb(createDocumentObjectReadStream(document.storage_key)) as unknown as BodyInit, {
    headers: {
      'content-type': document.content_type,
      'content-disposition': `attachment; filename="${fallbackFilename}"; filename*=UTF-8''${encodedFilename}`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff',
      'x-request-id': requestId
    }
  });
}
