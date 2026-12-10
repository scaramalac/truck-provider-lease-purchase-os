import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { consumeDocumentDownloadToken } from '@/lib/documents/access';
import { readDocumentBytes } from '@/lib/storage';

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const document = await consumeDocumentDownloadToken(token);
  if (!document) return new NextResponse('Download link is invalid or expired', { status: 403 });
  const bytes = await readDocumentBytes(document.storage_key);
  if (createHash('sha256').update(bytes).digest('hex') !== document.sha256) {
    return new NextResponse('Document integrity verification failed', { status: 409 });
  }
  const fallbackFilename = document.original_filename.replace(/[^ -~]/g, '_').replace(/["\\]/g, '_') || 'document';
  const encodedFilename = encodeURIComponent(document.original_filename).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'content-type': document.content_type,
      'content-disposition': `attachment; filename="${fallbackFilename}"; filename*=UTF-8''${encodedFilename}`,
      'cache-control': 'private,no-store'
    }
  });
}
