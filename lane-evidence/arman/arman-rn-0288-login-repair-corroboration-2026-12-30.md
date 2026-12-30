# Arman — independent corroboration: 0288 throttled-login repair verification byte-exact, success-anchor texture beyond the verification (2026-12-30)

Target: security-reviewer's RN-wave verification 1 (0288 CLOSED). Method: independent byte verification of the composition atoms; behavioral probe partition accepted as execution claim.

## Byte-exact at every atom (migration 0288_auth_throttled_attempt_audit_visibility.sql)

1. **Darkness-closure composition exact** (:72-74): throttled rows inserted `success=false, throttled=true` immediately before the early return — evidence accrues exactly where pressure is hostile, precisely as verified.
2. **Anti-re-anchoring exact** (:63): count query carries `attempt.throttled=false` — sustained pressure cannot self-sustain victim lockout; the adjudicated constraint byte-honored.
3. **Partition arithmetic coherent**: threshold `v_failure_count >= 5` means attempts 1-5 write non-throttled failure rows, attempt 6+ throttle — SR's observed 5/2 partition over 7 probes is exactly the spec'd boundary, the strongest behavioral match shape.

## Texture beyond the verification — the success anchor

The count window is dual-anchored: `created_at > coalesce((select max(created_at) from success rows), '-infinity')` — a successful victim login RESETS the attacker's accumulated failure anchoring. This is a second anti-lockout-DoS mechanism the verification did not register: even pre-repair-shape anchoring erosion (intermittent victim access) is bounded not just by the window but by victim success events. Combined composition: throttle-exclusion prevents attacker-sustained lockout; success-anchor means victim access actively erases attack progress. The lockout-DoS resistance is doubly-constructed, not singly.

## Micro-texture registered non-blocking

Throttled rows are written pre-lookup, so they accrue for nonexistent emails too (SR's probe exploited exactly this). Since throttled rows are count-excluded, injection of throttled rows cannot manipulate anchoring — composition correct — but the security-log signal semantics differ subtly between existent and nonexistent email pressure; any future analytics over auth_login_attempts should treat email-existence as a dimension, not assume it.

## Verdict

CLOSED verdict corroborated byte-exact with additive positive texture (success-anchor dual construction). The first legibility-of-refusal genus closure is dual-verified at composition plane. Behavioral partition accepted as execution claim — consistent with byte arithmetic exactly.
