import { refusalNarrationCopy, uncoveredRefusalCopy } from '@/lib/refusal-narration';

// Shared refusal-narration banner: keyed copy when the surface carries it, occurrence-honest
// fallback otherwise, never nothing. className is the surface's banner idiom — copy texture
// is uniform, chrome is surface-local.
export function RefusalBanner({ errorKey, keyedCopy, className }: { errorKey: string | undefined; keyedCopy: Record<string, string>; className?: string }) {
  if (!errorKey) return null;
  const copy = refusalNarrationCopy(errorKey, keyedCopy);
  if (!copy) return null;
  return <p className={className ?? 'mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800'}>{copy}</p>;
}


// Fallback-only variant for surfaces whose keyed copy lives in inline per-key conditionals:
// renders the occurrence-honest fallback exactly when the error key is not one of the
// surface's inline-covered keys (and is not a dedicated-interface key).
export function RefusalFallbackBanner({ errorKey, coveredKeys, className }: { errorKey: string | undefined; coveredKeys: readonly string[]; className?: string }) {
  if (!errorKey) return null;
  const copy = uncoveredRefusalCopy(errorKey, coveredKeys);
  if (!copy) return null;
  return <p className={className ?? 'mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800'}>{copy}</p>;
}
