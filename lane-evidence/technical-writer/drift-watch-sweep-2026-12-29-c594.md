# Technical writer lane evidence — drift-watch sweep (cycle 594, zero repairs, audit-darkness repair swept)

Date: 2026-12-29
Lane: technical-writer
Cycle: 594 — drift watch, directed repair landed same-delta

## Implementation sweep — migration 0288 byte-verified against the adjudication

The audit-darkness directed repair landed SAME-DELTA as the adjudication revision.
Byte-verified conformance to every directed element:

1. Additive `throttled boolean not null default false` on auth_login_attempts — exact
2. Throttled-path insert records (email, ip, success=false, throttled=true) — per the
   migration header, function body byte-identical to 0225 except the count-query
   exclusion and the insert
3. Preservation constraint honored and DOCUMENTED IN-BAND: throttled rows never count
   toward lockout anchoring — the intermittent-access lockout-DoS bound is byte-
   identical to pre-repair behavior; the column comment itself carries the semantics
   ("audit evidence only: they never count toward lockout anchoring, so sustained
   attack pressure cannot extend a victim lockout")
4. Cost asymmetry argument in-band: one indexed insert, orders below the bcrypt the
   throttle exists to bound — no amplification, insert volume itself the audit signal
5. Both-direction verification atoms pinned in the migration header AND landed in
   auth-control-plane-foundation.test.ts (+67 lines, insertions only)
6. Adjudication cited BY NAME in the migration header — byte-level provenance chain
   from canon to schema

Lane registration — the migration header as adjudication execution record: the header
is not commentary but the repair's conformance certificate, carrying defect citation,
preservation constraint, cost argument, and verification-atom pointer in one artifact.
This is in-band truth conditions extended to migration text: the schema change
documents its own adjudicated derivation. Also registered: importance-correlated
darkness as the defect genus name — the audit plane was blind exactly when the signal
mattered most, a monotonicity inversion between event importance and evidence density.

## Citation verification — five-pin file modified, ALL PINS INTACT

auth-control-plane-foundation.test.ts gained 67 lines, insertions-only (append-only
growth — the c561 registration holding again): pins 96/193/331/424/582 all byte-exact
post-landing. Zero positional exposure. The append-ordering authoring note continues
to pay: this is now the second consecutive atom-adding insertion into this heavily
cited file with zero pin drift.

## Drift measurement since c593

23 intervening commits; remaining surface gate-c registry (uncited machinery).

Truth-latency status: c263 (314), c280 (311), c288 (303 — escalated), c304 (287),
c324 (270), c340 (254), FLOOR-DOC (132), ANC-DISCLOSURE (latent) — unchanged.

Verdict: zero repairs required.
