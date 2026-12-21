/**
 * Canonical x-forwarded-for trust decision.
 *
 * Centralizes the security-sensitive choice of whether to honor the
 * x-forwarded-for header: only when TRUST_X_FORWARDED_FOR is explicitly
 * 'true' (the deployment sits behind a trusted proxy that strips client-
 * supplied forwarding headers) may the header value feed rate-limit keys
 * or consent-capture evidence. Returns null when untrusted, absent, or
 * empty after trimming — callers must treat null as "no trusted client IP".
 *
 * This logic must never diverge between call sites: an inconsistent trust
 * decision across webhook and legal-evidence paths is a spoofing gap.
 */
export function trustedForwardedFor(headerSource: { get(name: string): string | null }): string | null {
  if (process.env.TRUST_X_FORWARDED_FOR !== 'true') return null;
  return headerSource.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
}
