import { NextResponse } from 'next/server';
import { getSessionUser, getUserContext } from '@/lib/auth/session';
import { authorizeDocumentAccess, issueDocumentDownloadToken } from '@/lib/documents/access';

export async function GET(request: Request, { params }: { params: Promise<{ documentId: string }> }) {
  const { documentId } = await params;
  const session = await getSessionUser();
  if (!session) return new NextResponse('Unauthorized', { status: 401 });
  const context = await getUserContext(session.userId, session.selectedOrganizationId);
  const document = await authorizeDocumentAccess(documentId);
  if (!document) return new NextResponse('Forbidden', { status: 403 });
  const contractorId = context.roles.includes('contractor') && document.contractor_id ? document.contractor_id : null;
  const token = await issueDocumentDownloadToken(document, session.userId, contractorId);
  const url = new URL(`/api/documents/token/${token}`, request.url);
  return NextResponse.redirect(url, 303);
}
