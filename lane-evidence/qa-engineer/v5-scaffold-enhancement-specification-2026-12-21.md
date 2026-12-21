# V5 Golden-Scaffold Enhancement Specification — Post-Certification Iteration Pre-Draft — 2026-12-21
QA editorial ownership. Pre-drafted during acceptance wait; execution deliberately withheld until owner
acceptance lands — executing now would invalidate gino's 40/40 verification for no certification benefit.

## Enhancement obligations (gino honest limits, QA-tracked)

### E1 — Rounding-doctrine probes (BLOCKED on doctrine seats)
Rounding mode (floor/half-up/banker) is doctrine-relevant for real settlements and currently unspecified.
When specified: extend the scaffold with non-exact-division probes. Design pre-committed:
- Enrich V5-F01 inputs so the basis-points product does NOT divide evenly (e.g. linehaulCents 425001),
  with expected carrying the doctrine-specified rounding outcome; same for one CPM-hybrid composition.
- The oracle-projection contract must document the rounding rule per division point (gino's enumeration).
- Until doctrine lands, rounding behavior remains an UNMEASURED surface — no certification claim may cite it.

### E2 — Floor-at-zero edge shapes (enrich V5-F02 inputs)
Current: single floor case. Enrichment design: add zero-gross variant shape within F02's input structure
(deductions array extension documenting edge shapes exercised: exact-zero-net boundary — gross exactly equals
deductions — plus the exceeding case already present). Boundary case gross==deductions is the sharpest edge:
off-by-one in floor logic passes the exceeding case but fails the exact-boundary case.

### E3 — Bilateral consolidation (enrich V5-F07 inputs)
Current: parent-only intercompany. Enrichment: both entities book intercompany amounts toward each other
(parent books 150000 sub-ward, sub books 60000 parent-ward); elimination must eliminate BOTH legs exactly
once; consolidated external unchanged. Catches single-direction elimination implementations.

### E4 — dispatched_total basis for w2_cpm (enrich V5-F05 or repurpose within pinned coverage)
Constraint: pinned 12-case coverage forbids case addition. Options pre-registered:
(a) enrich F09 to dispatched_total policy variant shape — but F09's deadhead-exclusion semantics are
    themselves the measurement target, conflict;
(b) enrich F03-adjacent documentation only — weakest;
(c) request coverage-expansion doctrine (V5-F13+) through doctrine seats — cleanest, their call.
Pre-committed position: prefer (c), fall back to documenting the gap explicitly in the spec markdown.

## Execution protocol when unblocked
1. Owner acceptance lands → enhancements drafted as a single atomic scaffold revision
2. Validator re-run green + arithmetic machine-recheck
3. gino re-verification requested explicitly (verification invalidation disclosed, never silent)
4. Revision digest recorded in lane evidence with supersession lineage

## AMENDMENT 2026-12-21 (ruling 21 absorption — binding)
The execution protocol is governed-path constrained: tests/ is frozen until owner acceptance. If the freeze is
active at execution time, the enhancement revision routes through the CTO staging batch with two independent
pre-landing PASS reviews, or waits for freeze termination — NEVER direct-to-integration. QA's original landing
violated this discipline under a defective harness-precedent analogy; absorbed without exception-forward.
