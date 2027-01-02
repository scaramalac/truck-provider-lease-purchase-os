// Permission-refusal occurrence honesty (mutation-plane repair).
// The key is deliberately generic: permission codes are machinery and must not
// become query-string or rendered-interface oracle bytes. The denial remains
// fail-closed in lib/auth/guard.ts; this module only determines where the
// already-denied occurrence is narrated.

export const PERMISSION_REFUSAL_KEY = 'permission-denied';
export const PERMISSION_REFUSAL_COPY = 'Your role does not include the authority required for this action. No record was written.';
export const PERMISSION_REFUSAL_PATH = `/forbidden?permission_error=${PERMISSION_REFUSAL_KEY}`;

export type PermissionRefusalRequestShape = {
  nextAction: string | null;
  contentType: string | null;
  referer: string | null;
};

// Server Actions are POSTs against the page that invoked them. Fetch-dispatched
// actions carry next-action; progressive-enhancement multipart posts may not, but
// this estate has no non-action multipart POST endpoints on pages. In either case
// the same-page referer is the occurrence surface. Query bytes are intentionally
// replaced rather than merged so a stale success/error outcome cannot co-render
// with this refusal and fabricate a mixed outcome. Dynamic-route identity remains
// in the pathname (for example /portal/settlements/[id]).
export function permissionRefusalPath(request: PermissionRefusalRequestShape): string {
  const isServerActionPost = Boolean(request.nextAction) || Boolean(request.contentType?.toLowerCase().startsWith('multipart/form-data'));
  if (!isServerActionPost || !request.referer) return PERMISSION_REFUSAL_PATH;
  try {
    const surface = new URL(request.referer);
    if (!surface.pathname.startsWith('/') || surface.pathname.startsWith('//')) return PERMISSION_REFUSAL_PATH;
    return `${surface.pathname}?permission_error=${PERMISSION_REFUSAL_KEY}`;
  } catch {
    return PERMISSION_REFUSAL_PATH;
  }
}
