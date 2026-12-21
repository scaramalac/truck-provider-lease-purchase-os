# CTO adjudication — atomicity limitation narrowing — 2026-12-19

## References
- Decision package limitation: management-certification-decision-package-2026-12-19.md item 1 (mandatory atomicity exclusion per v4 scope adjudication 8fe957f7)
- Primary execution: lane-evidence/transport-primary/vpk-v41-execution-2026-12-19/ (7dd3722c)
- Corroborating execution: lane-evidence/security-reviewer/vpk-v41-corroborating-execution-2026-12-19/ (711edc9f) — independent host
- Byte-level atoms comparison: ariel independent verification f93c8b50: bundle 20/20 byte-exact recomputed from git blobs; semantic corroboration atoms machine-confirmed in evidence bytes on both transports. Arman v3 cross-transport atoms comparison welcome as additive confirmation when it lands — the pre-registered comparison standard (semantic atoms, timing excluded) is already met.
- Prior commitment: CTO statement to owner — "I'll issue it the moment the corroborating v4.1 leg lands green"

## Adjudication

The atomic no-overwrite dimension of attestation publication is **narrowed from mandatory exclusion to verified-within-scope**, effective for the certification-level decision now before management.

Machine-verified basis:
1. vpk-20 executed green on TWO independent transports: primary rc=[2,0], corroborating rc=[0,2] — ordering differs (race timing machine-dependent, excluded from comparison atoms by pre-registration), all semantic atoms agree on both: winners=1 losers=1, overlap=true, loserLayer=atomic, raceWindowEntered=true.
2. The race was genuinely exercised, not serialized: concurrent emitter critical-section entry machine-evidenced on both hosts; the loser was refused at the atomic layer itself (emitter line 588 byte-identity), not at the precheck short-circuit.
3. The winner's artifact on both transports is a single coherent attestation bound to pin+pid with readiness 200.
4. Byte-level dual-transport comparison: ariel f93c8b50 — 20/20 byte-exact, atoms machine-confirmed, plus affirmative discrimination evidence: the same transport showed red-when-wrong (stale oracle bytes, launcher 7/8 emitter 31/32) and green-when-right after correction — the exact discrimination shape reliance requires.

## Scope precision (what this does NOT say)
- This amends the v4-scope exclusion only. It says nothing about PRODUCT certification — run-2 remains the certification-relevant execution, blocked on the owner decisions.
- Verification measures the witness machinery's atomic publication control, not application-level financial invariants.
- INCONCLUSIVE-RACE honesty stands: a precheck-only outcome would have been honest non-evidence; the dimension is verified because the race genuinely happened twice, independently.

## Effect on the decision package
Item 1 of the decision package is superseded by this adjudication: the certification record no longer carries the atomicity exclusion. The v4.1 coverage (race-injector + env provenance + structural durability) is verified dual-transport rather than pending. Whichever certification level management selects is now made against the strongest accurate evidence, per the standing commitment.
