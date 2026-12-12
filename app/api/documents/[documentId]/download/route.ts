import { NextResponse } from 'next/server';
import { Readable } from 'node:stream';
import { getSessionUser } from '@/lib/auth/session';
import { auditLog } from '@/lib/audit';
import { authorizeDocumentAccess } from '@/lib/documents/access';
import { createDocumentObjectReadStream, hashDocumentObject } from '@/lib/storage';

export async function GET(_request: Request, { params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = await params;
  const session = await getSessionUser();
  if (!session) return new NextResponse('Unauthorized', { status: 401 });
  const document = await authorizeDocumentAccess(documentId);
  if (!document) return new NextResponse('Forbidden', { status: 403 });
  if (await hashDocumentObject(document.storage_key) !== document.sha256) {
    return new NextResponse('Document integrity verification failed', { status: 409 });
  }
  await auditLog({ organizationId: document.organization_id, contractorId: document.contractor_id, actorUserId: session.userId, actorType: document.actor_type, action: 'document.downloaded', entityType: 'document_object', entityId: document.id, afterHash: document.sha256 });
  const fallbackFilename = document.original_filename.replace(/[^ -~]/g, '_').replace(/["\\]/g, '_') || 'document';
  const encodedFilename = encodeURIComponent(document.original_filename).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return new NextResponse(Readable.toWeb(createDocumentObjectReadStream(document.storage_key)) as unknown as BodyInit, {
    headers: {
      'content-type': document.content_type,
      'content-disposition': `attachment; filename="${fallbackFilename}"; filename*=UTF-8''${encodedFilename}`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}
