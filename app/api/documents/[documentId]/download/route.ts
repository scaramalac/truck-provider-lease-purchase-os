import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { auditLog } from '@/lib/audit';
import { authorizeDocumentAccess } from '@/lib/documents/access';
import { readDocumentBytes } from '@/lib/storage';

export async function GET(_request: Request, { params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = await params;
  const session = await getSessionUser();
  if (!session) return new NextResponse('Unauthorized', { status: 401 });
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  const document = await authorizeDocumentAccess(documentId);
  if (!document) return new NextResponse('Forbidden', { status: 403 });
  const bytes = await readDocumentBytes(document.storage_key);
  if (createHash('sha256').update(bytes).digest('hex') !== document.sha256) {
    return new NextResponse('Document integrity verification failed', { status: 409 });
  }
  await auditLog({ organizationId: document.organization_id, contractorId: document.contractor_id, actorUserId: session.userId, actorType: context.roles.includes('contractor') ? 'contractor' : 'management', action: 'document.downloaded', entityType: 'document_object', entityId: document.id, afterHash: document.sha256 });
  const fallbackFilename = document.original_filename.replace(/[^ -~]/g, '_').replace(/["\\]/g, '_') || 'document';
  const encodedFilename = encodeURIComponent(document.original_filename).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'content-type': document.content_type,
      'content-disposition': `attachment; filename="${fallbackFilename}"; filename*=UTF-8''${encodedFilename}`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}
