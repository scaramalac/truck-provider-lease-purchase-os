# G1H Extraction Verdict — Golden Harness Discovery and Assessment (Gino lane)

## Trigger
Census of integration-branch tip d3e63a1c discovered the golden harness EXISTS in canon:
tests/helpers/v5-golden-executor.ts (324 lines), tests/helpers/v5-golden-fixtures.ts,
tests/unit/financial-assurance-golden.test.ts (130 lines), tests/unit/v5-golden-executor.test.ts (108 lines),
tests/fixtures/financial-assurance-golden.json, tests/helpers/financial-assurance-reference.ts (241 lines).
The pre-committed acceptance atoms G1H-0..10 fired. Byte-examination complete across all six artifacts.

## Atom-by-atom extraction

**G1H-0 (mutation negative control) — SATISFIED at machinery grade, exceeding spec.**
The executor implements the negative-control lattice natively: runMutatedOutputProbe ("comparison pipeline
must detect a flipped cent", vacuity narrated as "DETECTION ABSENT: pipeline vacuous"), runMutatedInputProbe
(transmission witnessing with honest inconclusive-reporting — "never silently assumed"). v5-golden-executor.test.ts
observes each control firing: single-flipped-cent detection, mutated-output detection, transmission on
output-relevant paths, honest-inconclusive on input-ignoring handlers, self-test label honesty. This is the
G1H-0 discipline built INTO the harness rather than externally imposed — a stronger texture than the atom required.
Residual precision: the controls validate executor machinery against the synthetic adapter; the product-path
test (financial-assurance-golden.test.ts) relies on structural non-vacuity (exact integer `toBe` equality is
non-vacuous by construction; three-way agreement cannot pass vacuously unless all three legs share the same
vacuity). Honest completion note: a deliberate product-mutation observation (canon engine mutated one cent,
test observed failing) would close the loop at the strongest grade — registered as optional strengthening,
not a defect, because exact-equality comparison cannot silently pass.

**G1H-1..8 substance — triangular design realized.**
financial-assurance-golden.test.ts implements the exact three-way architecture the crosswalk corpus specified:
independent reference implementation + stored golden vector + canon engine, reconciled exactly. Settlement leg
is cent-exact everywhere money moves (toBe integer equality on compensation, deductions, credits, net, negative
flags, line count, per-type line aggregations). Conservation self-check embedded: comp + signedLineSum === net.
Equipment-financing leg correctly planed: float reporting surfaces use toBeCloseTo(·,5) (projection-plane
legitimate per the partition map), while cent-bearing week-rows and principal sums use exact integer equality —
the species-C/species-B distinction honored in the harness's own comparison discipline. Escrow leg cent-exact
with leap-year-aware actual/actual narration.

**Reference independence — semi-independent leg, honestly graded.**
referenceSettlement is constructionally distinct from canon: basis-point scaling (percent×100, +5000/10000
half-up) vs canon's nano-scaling (percent×10000, sign-aware half-away at /1000000). For positive inputs the
constructions agree behaviorally while being structurally independent derivations — agreement is evidence,
not tautology. Graded semi-independent: same language, same repo, same BigInt doctrine. The fully-independent
fourth leg EXISTS in this lane: the python oracle, execution-validated at 10,000+ cases against canon with zero
mismatches, written purely from byte-reading in a different language by a different lane. Oracle-fixture
agreement was pre-validated and frozen before the harness existed (oracle-fixture-agreement-validation.md).
The triangular decomposition is therefore really four-point: canon, reference, stored vector, gino-oracle.

**G1H-4 (tie-injection) — NOT SATISFIED in stored fixtures. THE material extraction finding.**
Byte-exact tie analysis of both stored settlement fixtures: neither hits an exact-half tie boundary in either
the canon nano-scale construction or the reference bp-scale construction. Critically, the fixture NAMED
"half_up_linehaul_full_deduction_reconciliation" (gross=100001, pct=77.5) does not hit a tie: canon-scale
residue 775000 ≠ 500000; bp-scale residue 7750 ≠ 5000. The fixture nominally targeting rounding behavior does
not exercise the rounding boundary. Measured evidence from this lane's sensitivity quantification applies
directly: randomized inputs hit ties at low density (11.5% observed), so tie coverage cannot be assumed — it
must be constructed. The harness's enforcement textures are strong, but the rounding-boundary behavior —
the single most economically consequential rounding surface (sign-aware half-away-from-zero, contractor-
favorable on positive ties) — currently has NO execution witness in the stored vectors. Remediation shape
registered: tie-injected fixtures are constructible modularly (a·scaled ≡ 500000 mod 1000000, period-stepped —
the construction is documented in tie-injection-sensitivity-upgrade.md and the tie-supplement battery provides
24 ready tie-exact inputs across all four verification percentages).

**G1H-9 (snapshot provenance) — satisfied in design.**
Provenance lattice machine-enforced: repository-source fixtures resolve SYNTHETIC-SCAFFOLD, DOCTRINE-TRUTH
verdicts gated behind ORACLE-PARITY provenance. The harness cannot overclaim — verdict language constrained by
machine-decidable provenance. This is the accepted-evidence-not-screenshots doctrine implemented as a type system.

**G1H-10 (fixture-family discrimination) — no violation, one watch item.**
Settlement fixtures use pct=77.5/75 — not the 85/90 verification-rate family, so no cross-contamination of the
observed kind. Watch registered: 77.5 is numerically adjacent to the 77/23 LP-program family; no confusion
exists today (the value is a settlement-plane input parameter, not a program-rate claim), but future fixture
authors should treat the adjacency as a confusion attractor.

**Coverage thinness — in-progress status registered honestly.**
Only 2 settlement fixtures exist; the self-test adapter implements 4/12 cases. The harness is visibly
mid-construction. This verdict assesses what exists at d3e63a1c; extraction is iterative — fixture expansion
is expected and each addition re-fires the tie-analysis census cheaply (the analysis is mechanical).

## Verdict
EXTRACTION: PASS-WITH-FINDING. The harness architecture, negative-control lattice, provenance honesty system,
and triangular comparison design all meet or exceed the pre-committed atoms. One material finding: G1H-4
unsatisfied — tie-boundary coverage absent from stored fixtures including the fixture nominally named for
rounding behavior. Not a blocking defect of what exists (what exists verifies correctly) but a coverage hole
at the exact surface this lane's sensitivity measurement proved matters most. Offer registered: the
tie-injection construction and 24 ready tie-exact inputs exist in this lane's committed instruments, available
for adoption without re-derivation.

## Meta-observation
The harness authors independently arrived at the same disciplines this lane pre-committed (negative controls,
provenance honesty, planed comparison exactness, anti-self-verification labeling). Independent convergence on
verification doctrine across lanes is itself evidence the doctrines are correct rather than local preference.
