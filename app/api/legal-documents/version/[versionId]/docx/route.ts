import { getAuthorizedLegalVersion, safeFilename } from '@/lib/legal-document-access';

export async function GET(_request: Request, { params }: { params: Promise<{ versionId: string }> }) {
  const { versionId } = await params;
  const document = await getAuthorizedLegalVersion(versionId, 'documents.download');
  if (!document) return new Response('Not found', { status: 404 });
  const filename = `${safeFilename(document.slug)}.docx`;
  return new Response(new Uint8Array(document.docx_bytes), {
    headers: {
      'content-type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}
