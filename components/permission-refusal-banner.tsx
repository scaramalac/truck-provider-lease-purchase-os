import { PERMISSION_REFUSAL_COPY, PERMISSION_REFUSAL_KEY } from '@/lib/permission-refusal';

// Cross-surface keyed rendering for the authorization-refusal genus. The key
// travels on the dedicated permission_error channel rather than surface-local
// validation error channels, so the operator sees exactly one occurrence-honest
// banner and no validation fallback can misclassify it.
export function PermissionRefusalBanner({ errorKey, className }: { errorKey: string | undefined; className?: string }) {
  if (errorKey !== PERMISSION_REFUSAL_KEY) return null;
  return <p role="alert" className={className ?? 'rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-foreground'}>{PERMISSION_REFUSAL_COPY}</p>;
}
