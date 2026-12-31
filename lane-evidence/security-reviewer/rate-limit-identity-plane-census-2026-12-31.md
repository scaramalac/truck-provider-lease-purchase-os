# Security Reviewer — Rate-Limit Identity Plane Census: trusted-forwarded-for (2026-12-31)

**Verdict: PASS with correct secure default — the spoofing question that bypasses most estates' throttles is correctly closed here by default-deny + centralization. Two degradation-shape registrations, both honest.**

## The primitive (`lib/trusted-forwarded-for.ts`)

- **Default-deny**: `x-forwarded-for` is honored ONLY when `TRUST_X_FORWARDED_FOR === 'true'` — the explicit opt-in shape. A deployment that never thought about the question gets the safe behavior: attacker-controlled headers never feed rate-limit keys or consent evidence. The naive-deployment hole (trusting XFF unconditionally → trivial rotation bypass of every throttle) does not exist here
- **Centralized with the correct doctrine in-comment**: "must never diverge between call sites: an inconsistent trust decision across webhook and legal-evidence paths is a spoofing gap" — the estate understands that trust decisions are only as strong as their weakest consumer; exactly two consumers exist, both using the shared primitive
- Leftmost-entry extraction (`split(',')[0]`) is correct given the documented deployment requirement (trusted proxy that STRIPS client-supplied forwarding headers) — the dependency is honestly documented in the docstring rather than assumed

## Consumer analysis

**1. Webhook rate limiting** — key `signature-webhook:<sha256(forwarded||'untrusted-client')>`:
- Trusted deployment: per-client-IP buckets, rotation-resistant (rotating XFF is stripped by the proxy; real client IP is what the proxy appends)
- Untrusted deployment: all clients share the constant `untrusted-client` bucket — **registration 1 (honest degradation)**: a single hostile client can exhaust the shared global budget, denying webhook intake for legitimate providers (availability concentration). The alternative interpretations cut both ways — throttling everyone is still strictly safer than trusting attacker input; the correct fix is deployment configuration, and the failure is loud (429s) rather than silent. Accepted-residual shape: correct-by-default, configuration-dependent for full function

**2. Consent-capture evidence** (`lib/actions/legal-workflow.ts:66`) — forwarded IP feeds legal-consent evidence records:
- Untrusted deployment: null propagates — **the evidence records absence rather than attacker-controlled values** (correct evidentiary hygiene: missing evidence is honest, forged evidence is worse than none)
- This is exactly the missing-vs-stale doctrine applied at the evidence plane: no trusted IP → the record says so, never laundering spoofed input into evidence-of-record

**Registration 2 (informational)**: consent evidence quality is deployment-dependent — a production deployment that forgets the proxy configuration loses IP evidence silently-but-honestly. Not a control weakening (the evidence was never load-bearing for validity — consent validity rides the ceremony, IP is corroboration), noted for deployment-checklist completeness.

## Bonus verification

The login-throttle plane does not consume XFF at all — login throttling keys per-user (email/identity), not per-IP: correct design since credential grinding targets specific accounts, and IP-keying login throttles is both ineffective (rotation) and harmful (shared-NAT lockout). The estate's throttle architecture keys each plane to its correct identity dimension.
