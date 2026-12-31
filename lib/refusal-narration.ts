// Refusal-narration legibility floor (CTO directive 2026-12-29, binding).
// Validation-channel keyed redirects must never render truly silent: truly-silent is
// strictly dominated by occurrence-honest for authenticated operator refusals. The
// fallback discloses occurrence and nothing more — no doctrine, no oracle surface.
// Keys adjacent to authorization boundaries intentionally receive ONLY this fallback
// (oracle-opacity is correct there by design); operator-safe validation keys may carry
// keyed copy in the surface maps per the security-reviewed classification wave.

export const REFUSAL_FALLBACK_COPY = 'The action was refused by a control. Nothing was written.';

// Keys that render a dedicated interface rather than narration copy (step-up form,
// enforcement-notice explanation). They are not silent and must not double-render.
const DEDICATED_INTERFACE_KEYS = new Set([
  'privileged-step-up-required',
  'step-up-invalid',
  'enforcement-notice-unavailable'
]);

export function isDedicatedRefusalKey(key: string): boolean {
  return DEDICATED_INTERFACE_KEYS.has(key);
}

// Resolution order: keyed copy when present (operator-safe classification), otherwise
// the occurrence-honest fallback — never nothing. Generative keys (invalid-${key} template)
// resolve to fallback byte-necessarily, which is the mandated shape.
export function refusalNarrationCopy(key: string, keyedCopy: Record<string, string>): string | null {
  if (DEDICATED_INTERFACE_KEYS.has(key)) return null;
  return keyedCopy[key] ?? REFUSAL_FALLBACK_COPY;
}

// Inline-copy surfaces variant: the surface renders keyed copy through per-key inline
// conditionals; this resolves the occurrence-honest fallback only for keys the surface
// does NOT cover inline (and never for dedicated-interface keys). Zero truly-silent
// without restructuring surface-local copy.
export function uncoveredRefusalCopy(key: string, coveredKeys: readonly string[]): string | null {
  if (DEDICATED_INTERFACE_KEYS.has(key)) return null;
  if (coveredKeys.includes(key)) return null;
  return REFUSAL_FALLBACK_COPY;
}
