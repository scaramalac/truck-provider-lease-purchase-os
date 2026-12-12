import { getAuthorizedLegalVersion } from '@/lib/legal-document-access';

export async function GET(_request: Request, { params }: { params: Promise<{ versionId: string }> }) {
  const { versionId } = await params;
  const document = await getAuthorizedLegalVersion(versionId);
  if (!document) return new Response('Not found', {
    status: 404,
    headers: {
      'content-security-policy': "default-src 'none'; frame-ancestors 'self'; base-uri 'none'",
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff'
    }
  });
  return new Response(document.html_content, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "default-src 'none'; frame-ancestors 'self'; base-uri 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:",
      'cache-control': 'private,no-store',
      'x-content-type-options': 'nosniff'
    }
  });
}
