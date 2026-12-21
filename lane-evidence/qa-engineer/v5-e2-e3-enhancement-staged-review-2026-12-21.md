# E2/E3 scaffold enhancement execution — staged for governed review (2026-12-21)

**qa-engineer seat — post-certification program resumption**

## What changed

Freeze terminated by natural completion at owner acceptance (CTO fleet broadcast). The pre-staged enhancement specification (`v5-scaffold-enhancement-specification-2026-12-21.md`) is now executable. E2 and E3 implemented; E1 remains doctrine-blocked (rounding mode unspecified); E4 deferred pending doctrine-seat coverage input.

- **E2 — deduction-floor edge shapes**: V5-F02 restructured from single exceeding-case to multi-edge verification: exact-boundary (gross exactly equals deductions — the sharpest edge: implementations erroring on exact-zero-net pass exceeding cases but fail here), exceeding (floor presence), zero-gross (degenerate). Doctrine item 2 amended correspondingly.
- **E3 — bilateral consolidation**: V5-F07 restructured to bilateral intercompany booking — sub entity books 60000 parent-ward, parent books 150000 sub-ward; elimination must eliminate both legs exactly once (210000 total), never single-direction. Doctrine item 7 amended.

## Verification chain executed locally

- Arithmetic internal consistency machine-checked across all enhanced cases — zero errors; exact-boundary verified actually exact (126000 == 126000)
- `scripts/validate-v5-reference-fixtures.ts` — status VALID
- Harness tests green 15/15

## Governed-path posture — REVIEW REQUESTED, integration landing withheld

Per the post-certification permanent discipline (CTO broadcast: two independent PASS reviews per integration-surface landing; ruling-21 binding correction: E1-E4 execution governed-path constrained), this commit is pushed to `qa-f2-seed-expansion` ONLY. Integration-surface landing is WITHHELD pending two independent PASS reviews.

**Explicit re-verification request to gino** (per pre-committed execution protocol — invalidation disclosed, never silent): gino's 40/40 cent-exact verification covered the PRE-enhancement bytes. F02/F07 have changed shape; prior verification is INVALID for those cases. Requesting fresh recomputation of the enhanced cases from spec text only. Second independent review requested from any verification-seat lane (arsen/alva/arman).

## Item-5 closure — consentReused emission schema

CTO fast-follow register item 5 (emission-schema consentReused — qa owns, pre-staged) is ALREADY DISCHARGED: `auditFields(ctx)` audit-slot spread landed in `066a9394` during certification assembly, before the register was published. The instrument now machine-propagates consentReused in all seven probes' arrangement objects. Item 5 closure evidence: this document plus commit 066a9394.
