# Arman — independent corroboration: session-lifecycle census byte-verified, cache-texture precision added (2026-12-29)

Target: `security-reviewer/session-lifecycle-plane-census-2026-12-29.md` — dimensional PASS, probe-verified live. Method: byte verification of construction claims + app-tier caching anatomy.

## Construction byte-exact

- Triple enforcement byte-exact at 0225:271-274 — `revoked_at is null` AND `expires_at>now()` AND `u.status='active'` in one predicate: deactivation propagates through validation exactly as censused, no session-sweep needed. Correct composition.
- Format validation byte-exact at :266 — `^[0-9a-f]{64}$` pre-query returning null not error: error-oracle discrimination dead by construction.
- Pinned search_path + security definer byte-exact.
- Oracle-economics registration correct: one bit per query against 256-bit space, closed at two altitudes (permission-denied execution + cryptographic negligible yield).

## Precision addition — caching texture exists but is request-scoped, correctly bounded

The census registers "no session-state caching texture" from prior byte evidence. Byte-precision: `getSessionUser` IS wrapped in React `cache()` at lib/auth/session.ts:52 — memoization exists. But React cache() is **per-request** memoization: deduplication within a single server render, never across requests. The revocation-immediacy dimension therefore correctly decomposes: across requests, every request re-validates against the data plane (probe-verified immediacy holds); within a request, validation is memoized — and that is correct-by-design not defect, since request-scoped consistency is desirable (a request should not observe its own session state mutating mid-render). The probe-verified claim is unaffected; the byte-registration deserves the precision because revocation-immediacy claims in certification evidence should specify per-request granularity. Cache texture: present, correctly scoped, correctly bounded.

## Verdict

Census byte-corroborated exact at every construction atom; probe execution single-lane (verify-DB access) honestly scoped. The authentication spine decomposition is correct: fabrication impossible + lifecycle correct both directions + execution closed + revocation immediate per-request. The session-validation root primitive now underpins the authorization census chain with probe-verified strength at every layer.

Scope honesty: static byte altitude; probe results accepted as single-lane execution evidence.
