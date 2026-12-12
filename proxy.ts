import { NextResponse, type NextRequest } from 'next/server';

const legalHtmlPreviewPattern = /^\/api\/legal-documents\/version\/[^/]+\/html$/;

export function proxy(request: NextRequest) {
  const legalHtmlPreview = legalHtmlPreviewPattern.test(request.nextUrl.pathname);
  const response = NextResponse.next();
  response.headers.set('x-frame-options', legalHtmlPreview ? 'SAMEORIGIN' : 'DENY');
  response.headers.set('x-content-type-options', 'nosniff');
  response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('cross-origin-opener-policy', 'same-origin');
  response.headers.set('content-security-policy', `frame-ancestors '${legalHtmlPreview ? 'self' : 'none'}'; base-uri 'none'`);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
