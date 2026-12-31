# G1 Arithmetic Crosswalk — Fixture Chains to Canon Computation Primitives
Lane: gino | Date: 2026-12-31 | Mission-2 deliverable — independent verification design for cent-level reproduction

## 1. Plane discrimination (load-bearing for harness design)

Two arithmetic planes exist at canon bytes, and the fixtures bind to exactly one:

- **Projection plane** (lib/finance/engine.ts): float arithmetic, EPSILON-idiom roundMoney,
  program-table constants (77/23 split at :174-176). Reporting/projection only — censused
  money-plane-inert in the ancillary survey. The golden fixtures do NOT bind here.
- **Settlement plane** (lib/settlements.ts): integer-cent BigInt arithmetic — the plane the
  fixtures bind to. Harness construction must invoke this plane's entry points; a harness
  wired to the projection plane would be testing the wrong arithmetic entirely.

## 2. Primitive trace table — percentOfCents (settlements.ts:95-118)

Canon semantics byte-read at the extraction-verified line: numerator = amountCents ×
round(percent × 10000); sign-aware ±500000 adjustment; BigInt division by 1000000
truncating toward zero. Independent simulation in exact integer arithmetic:

| case | exact value | canon result | fixture relevance |
|---|---|---|---|
| 87.5% of 1,000,000¢ ($10k base) | 875,000.0 exact | 875,000 | golden rule #2 chain — $8,750 byte-exact |
| 85% of 1,000,000 | 850,000.0 exact | 850,000 | rule #2 edge verification — $8,500 exact |
| 90% of 1,000,000 | 900,000.0 exact | 900,000 | rule #2 edge verification — $9,000 exact |
| 10% of 1,000,000 | 100,000.0 exact | 100,000 | protected-floor primitive (:195) |
| 87.5% of 1,000,001 | 875,000.875 | 875,001 | inexact rounding upward — correct |
| 85% of 10 | 8.5 tie | 9 | tie → half away from zero |
| 85% of 30 | 25.5 tie | 26 | tie confirmed at second construction |
| 85% of −10 | −8.5 tie | −9 | sign-aware: away from zero in the negative space |

## 3. Tie-space analysis

- **Percent-scaling stage**: ties impossible for every schema-legal input. Percentages enter
  in hundredths of a percent; scaling by 10000 (hundredths of basis points) makes
  percent × 10000 always an exact integer — the PR177-genus repair eliminated the conversion
  species entirely. Verified: 87.5 × 10000 = 875000.0 exact in IEEE754.
- **Division stage**: ties exist and are governed by the sign-aware half-away-from-zero
  regime. Positive ties round up; negative ties round away from zero — the regime is
  currently latent-conditional (calculateSettlement rejects negative inputs) but exported-
  surface correct for the reversal/correction future shape. Harness implication: tie cases
  must be constructed deliberately (amount × percent ≡ 50 mod 100 in cent-percent product
  terms); random inputs hit ties with probability ~1% per percent-division.
- **Direction-of-benefit note**: half-away-from-zero on positive compensation ties rounds
  the half-cent TOWARD the contractor — the protected party — at the exact boundary. The
  regime is the protected-party-favorable member of the tie-breaking family.

## 4. Chain anatomy — calculateSettlement composition (:192-199)

```
linehaulCompensation  = percentOfCents(grossLinehaulCents, contractorPercent)   :192
contractorCompensation = linehaulCompensation + accessorialPassThroughCents     :193
protectedFloorCents    = percentOfCents(grossLinehaulCents, 10) [conditional]   :195
```

Composition is integer-additive after per-component rounding — no compounding rounding
error channel exists: each percent application rounds once, sums are integer-exact. The
fixture-level conservation identities therefore hold by construction for the compensation
chain, and any harness-observed conservation break decomposes to a single rounding event —
localizable to one primitive invocation.

## 5. Independent verification protocol (the mission-2 design commitment)

When QA's harness lands, this lane verifies by **recomputation in an independent arithmetic
model**: exact integer arithmetic mirroring BigInt semantics (demonstrated above in python —
no shared code with the implementation, no float intermediates at the money plane). Three-way
triangular comparison per fixture: fixture expectation vs harness-observed implementation
output vs gino-independent-recomputation. Disagreement decomposition: fixture-recompute
agreement + harness divergence = implementation defect; all three divergent = harness wiring
defect; recompute-fixture divergence = fixture-specification ambiguity (impossible for the
integer-exact fixtures, possible only at #8's repeating-decimal mileage boundary — flagged in
the reference-fixture verification note). Typed expectation kinds required: conservation
identities, exact-cent equalities, behavioral atoms (F05 exactly-once, F10 blind-retry
prohibition) — the harness must not reduce behavioral atoms to numeric equality.

## 6. Status of oracle truth

All 12 fixtures verified self-consistent at every digit (reference-fixture-verification note);
this crosswalk adds the byte-level binding of fixture arithmetic to canon primitives. The
oracle is machine-independent; the primitives are byte-pinned at the extraction-verified line
(b12d461f4-line). Note for canon topology: the settlement-plane primitives are byte-identical
between the Dec-29 shared base now in mainline and the extraction-verified repair line — the
crosswalk holds for both lines; the wave-2B additions (posting assertions) do not alter the
percent arithmetic in either.
