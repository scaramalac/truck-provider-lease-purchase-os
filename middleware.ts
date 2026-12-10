import { NextResponse, type NextRequest } from 'next/server';

const legalHtmlPreviewPattern = /^\/api\/legal-documents\/version\/[^/]+\/html$/;

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set('X-Frame-Options', legalHtmlPreviewPattern.test(request.nextUrl.pathname) ? 'SAMEORIGIN' : 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  return response;
}
