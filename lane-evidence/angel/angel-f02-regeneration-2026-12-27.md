# ANGEL — F02 fixture regeneration, provenance correct-by-construction (2026-12-27)

CTO round-11 assignment: regenerate doctrine-orphaned F02 with provenance
citing ratified canon OUTSIDE the artifact boundary. Executed. This package
is the discharge evidence, organized against QA c157's five pre-registered
verification commitments.

## Pin transition (commitment 3 — pre-computable)

| pin | old | new |
|---|---|---|
| sha256 | e4a4c78999700594d5662e46c60dc782a3163f5cbabbc93337c37650e8c09330 | 68352043f0f74412162bc804f4bcd1c98a8356cc27c279add8a4b2d8a5efc537 |
| git blob | 7ca05cf625cc7e2cd8f8d67a071090fef89fd3da | cf40766edd71d1dad50f3af1ecdf54d19cfe2b02 |
| bytes | 11663 | 17626 |

QA's c157 pin reference `e4a4c78999700594` confirmed as the sha256-prefix pin
of the current fixture — pin continuity established. Replacement constructed
by surgical text-span substitution: every byte outside the V5-F02 case object
is IDENTICAL to the old blob (machine-verified: prefix and suffix spans
byte-identical assertions passed at construction time).

## Provenance citation (commitment 1)

Six citations embedded in the fixture's `provenance.doctrineCitations`, every
one resolving OUTSIDE tests/fixtures/ with byte-quoted doctrine spans:
- TP-LP-007 section 5 (legal-package/documents-data.json documents[7]) — floor
  rate 10% of linehaul gross, activation conditions, deferral/carryforward
  lineage existence, no-work-no-floor
- TP-LP-029 section 7 (documents[29]) — worked deferral example; negative
  outcomes doctrinally contemplated
- docs/fee-deduction-taxonomy.md — canonical waterfall ordering (governs which
  deduction takes partial collection in the exceeding edge)
- db/migrations/0242_protected_floor_waterfall.sql — machine-canon append-only
  deferral ledger (lineage structural, never optional)

Mixed provenance self-declared inside the fixture text: edge CONSTRUCTIONS are
authored synthetic scaffolding; edge EXPECTATIONS are doctrine-arithmetic;
the `requires_review` handling expectation is implementation-grade
(machine-canon-aligned), declared exactly as such — nothing laundered.

## Internal consistency under generation-2 semantics (commitment 2 input)

Derivation chain, all arithmetic exact-integer:
- gross percentage: 180000 x 7000bp / 10000 = 126000 exact
- protected floor: 10% of linehaul gross = 18000 exact
- collectible capacity above floor: 126000 - 18000 = 108000

CANON-TIP ENGINE EXECUTION WITNESS (executed against
`origin/devin/phase11-ancillary-election-consent:lib/settlements.ts` blob
b67f542e33423ebfe9ce32ef0347d16eed3ba975 extracted at blob level, via tsx):
- exact_boundary: net 18000, collected 108000, deferrals [] — MATCHES oracle
- exceeding: net 18000, collected 108000, ifta deferral 22500 with
  originSourceReference lineage, partial collect 5500, tier taxes_and_filings
  — MATCHES oracle exactly
- zero_gross: net -10000, negativeSettlement true, requires_review,
  protectedFloorApplies false — MATCHES oracle exactly

Honest boundary: first execution ran against the STALE working-tree engine
(2c705238) before identity check caught the divergence — corrected and
re-executed against canon-tip bytes; both executions produced identical
output, but only the canon-tip execution is registered as witness. The
identity-check-then-execute ordering is now standing discipline for this
lane's engine witnesses.

## Coupling integrity (commitment 4)

Case count unchanged at 12; case ids unchanged and ordered V5-F01..F12
(machine-asserted post-construction). Zero coupling mutations: the diff is
exactly one case object's text span. No handler, validator, or helper
surface touched.

## Edge-coverage preservation (commitment 5)

Discrimination structure preserved and sharpened under generation-2:
- exact_boundary: OLD discriminated exact-zero-net boundary error. NEW
  discriminates strict-vs-nonstrict floor-boundary comparison — deductions
  exactly consume capacity (108000) with zero deferral; an implementation
  deferring at exact-equality fails here while passing exceeding. Same
  sharpness genus, generation-2 construction.
- exceeding: OLD discriminated floor presence (clamped vs unclamped). NEW
  discriminates DEFERRAL LINEAGE: the 22500 excess must emerge as documented
  carryforward with origin lineage — generation-1 clamp semantics (excess
  vanishes) fail here. The load-bearing discrimination of the oracle.
- zero_gross: OLD discriminated degenerate-input flooring. NEW discriminates
  floor-activation conditions: floor inapplicable at zero gross even with
  work accepted, negative net proceeds to requires_review — implementations
  applying floor machinery to zero-gross fail here.

## Doctrinal notes

- escrow_contribution eliminated from the fixture entirely — prohibited by
  ratified canon (migration 0242 trigger-rejected); its presence in the old
  construction was part of the never-correct authorship texture.
- Divergence-001 lineage: F02 oracle semantics no longer depend on the
  genus-3 purchase-reserve surface. Engine-side execution for F01 remains
  blocked separately, exactly as QA registered — this regeneration repairs
  oracle semantics, not engine surfaces.
