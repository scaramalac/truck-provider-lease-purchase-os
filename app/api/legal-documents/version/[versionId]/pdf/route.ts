import { getAuthorizedLegalVersion, safeFilename } from '@/lib/legal-document-access';

export async function GET(_request: Request, { params }: { params: Promise<{ versionId: string }> }) {
  const { versionId } = await params;
  const document = await getAuthorizedLegalVersion(versionId, 'documents.download');
  if (!document?.pdf_bytes) return new Response('Not found', { status: 404 });
  const filename = `${safeFilename(document.slug)}.pdf`;
  return new Response(new Uint8Array(document.pdf_bytes), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}
