import { NextResponse, type NextRequest } from 'next/server';
import { evaluateStagingAccess, extractClientIp, stagingEnvironmentActive, STAGING_NOINDEX_HEADER } from './lib/staging-access';

const legalHtmlPreviewPattern = /^\/api\/legal-documents\/version\/[^/]+\/html$/;

export function proxy(request: NextRequest) {
  const access = evaluateStagingAccess({
    appEnv: process.env.APP_ENV,
    allowlistRaw: process.env.STAGING_ACCESS_ALLOWLIST,
    path: request.nextUrl.pathname,
    clientIp: extractClientIp(request.headers.get('x-forwarded-for')),
  });
  if (access.outcome === 'deny') {
    return new NextResponse(null, { status: 403, headers: { 'cache-control': 'no-store' } });
  }
  const legalHtmlPreview = legalHtmlPreviewPattern.test(request.nextUrl.pathname);
  const response = NextResponse.next();
  response.headers.set('x-frame-options', legalHtmlPreview ? 'SAMEORIGIN' : 'DENY');
  response.headers.set('x-content-type-options', 'nosniff');
  response.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  response.headers.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('cross-origin-opener-policy', 'same-origin');
  if (!legalHtmlPreview) response.headers.set('content-security-policy', "frame-ancestors 'none'; base-uri 'none'");
  // Noindex is environment-bound, not configuration-dependent: exactly staging emits it,
  // production can never carry it no matter what an operator sets.
  if (stagingEnvironmentActive(process.env.APP_ENV)) {
    response.headers.set('x-robots-tag', STAGING_NOINDEX_HEADER);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)']
};
