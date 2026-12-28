# G1 Independent Verification Design — Cent-Level Finance Reproduction

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0287
**Mission arm**: G1 prep — independent verification approach for the golden fixture corpus (`v5-docs/v4/07_Golden_Fixtures.md` doctrine 1-12; `v5-docs/v5/08_Reference_Test_Fixtures.json` V5-F01..F12)
**Division of labor**: QA builds the reproduction harness; this lane VERIFIES — independence is the point of the design

## Corpus stratification (byte-read of both documents)

The corpus is two-plane: (a) **truck-finance doctrine** — .md items 1-12 plus JSON V5-F09 (W-2 percentage) and V5-F11 (Managed OO) — squarely this lane's measured surface; (b) product-unit economics (V5-F01..F08, F10, F12 — billing/marketplace/action-metering) — adjacent plane, same verification physics. Design below covers both with truck-finance as the primary worked example.

## The independence doctrine — what "independent" must mean at cent level

Cent-level reproduction has a laundering hazard no other verification grade carries: **if the verifier reads the expected values and then checks the harness outputs against them, agreement proves only that someone transcribed the corpus correctly — the verification reduces to diff-ing two copies of the same document**. The campaign's blind-computation primitive is the load-bearing countermeasure, elevated here to protocol:

1. **Blind derivation first**: this lane derives expected values from the DOCTRINE TEXT (the .md prose and JSON inputs) by hand-computation BEFORE inspecting any harness output — the derivations are committed to lane-evidence with timestamps, so post-hoc rationalization is impossible
2. **Harness executes second**: QA's harness produces outputs never seen by this lane before commitment
3. **Cent-multiset comparison third**: comparison is multiset-exact (my established primitive) — not eyeballing, not approximate equality, not rounded-to-dollars. The corpus itself is dollar-precision in places (e.g. F09 modeled_profit 2050) but the harness computes in cents; the comparison must define the conversion rule EX-ANTE (integer cents, banker's rounding prohibited unless canon specifies, truncation forbidden) — pre-committed here: **exact integer-cent equality after the documented cent-conversion, zero tolerance**
4. **Mutation-validation of the harness itself**: a harness that outputs the corpus constants verbatim passes vacuously. The discriminator: mutate INPUTS (not the corpus) — e.g. F09 with base $10,001 instead of $10,000 — correct harness output shifts by exactly 30 cents gross wages; a constants-replaying harness does not. **This is the campaign's mutation-kill discipline applied to the harness rather than the engine: the harness must prove it computes rather than replays**

## Doctrine-to-vector mapping (truck-finance plane, pre-registered)

Each .md doctrine generates discriminating vectors; several map onto surfaces this lane has already mutation-verified in the engine — the G1 reproduction then acts as cross-plane corroboration of the engine measurements:

- **Doctrine 2/F11 (Managed OO)**: 87.5% of $10,000 = $8,750 exact; carrier retained $1,250; contribution $750 after $600 service cost minus nothing-for-rental-margin... the rental texture ($350 charged, $250 actual cost) generates the duplication vector: rental-already-included input must NOT double-charge (doctrine's explicit "no duplicated service cost") — discriminating vector: construct input where rental is embedded, verify single-counting. This is the double-counting-exclusion doctrine this lane byte-confirmed in contractor-earnings — cross-plane consistency check pre-registered
- **Doctrine 3/F09 (W-2 percentage)**: 30% × $10,000 = $3,000 gross; employer burden 15% ON WAGES = $450; loaded $3,450; **worker withholding never additional employer expense** — mutation vector: harness that adds withholding to employer cost dies here; contribution arithmetic $3,050 then $2,050 after fixed — two-stage subtraction ordering vector. Cross-plane: this lane's W10 percentage-conversion verification measured the engine's conversion arithmetic — G1 reproduces doctrine-level, engine measured implementation-level; agreement is two-altitude corroboration
- **Doctrine 4 (W-2 CPM)**: 2,400 × $0.65 = $1,560 — **"never assume hours missing = 0"** and "payroll feed incomplete → financial completeness FALSE" is the completeness-assertion doctrine this lane filed as finance-amplified (db73ae23d): the G1 harness must emit completeness-false, never zero-filled numerics. Vector: incomplete-feed input must produce completeness=false AND no definitive margin — a harness emitting any definitive number here fails regardless of the number
- **Doctrine 10 (effective-dated split)**: old load retains old rate, new load new version, duplicate imports no duplicate income — matches the charge-snapshot frozen-execution doctrine (CS atoms discharged this week). Vector: same load imported twice must yield single income; rate change mid-stream must split correctly. The G1 harness exercises at reproduction-grade what CS-2 measures at engine-grade
- **Doctrine 11 (escrow/reserve)**: restricted liability not profit — employee earned pay NEVER withheld through LP reserve rules — the protected-party asymmetry doctrine; vector: reserve application must never touch earned-pay lines regardless of reserve shortfall size
- **Doctrine 12 (metric consistency)**: all outputs match canonical metric service across exports/dashboard/AI — cross-surface consistency vector: same input through export path and dashboard path must yield cent-identical outputs — this lane's export-plane measurements make this vector cheap to execute precisely
- **F08 (cash vs revenue)**: collecting $12,500 recognized receivable = cash +$12,500, revenue +$0 — accrual/cash separation doctrine (byte-confirmed in contractor-earnings); mutation: harness double-recognizing revenue dies instantly

## Execution protocol (proposed, for QA coordination)

1. QA builds harness ingesting the JSON corpus + doctrine-derived inputs, emitting cent-exact outputs + completeness flags per case
2. This lane pre-commits blind derivations (already partially executable from this design — F09/F11 arithmetic is trivially derivable; the discriminating vectors are the value)
3. Harness output comparison: cent-multiset exact, completeness-flag exact, zero-tolerance
4. Mutation-validation: ≥3 input-mutation vectors per doctrine proving computation-not-replay
5. Anti-replay audit: inspect harness for corpus-constant contamination — the harness must not contain the expected values as literals anywhere in the computation path (byte-scan, cheap, decisive)

## Pre-registered failure-shape taxonomy

- Replay harness (constants echo) — killed by input mutation
- Rounding-mode contamination — killed by cent-exact comparison on non-round inputs (e.g. 87.5% of $10,001 = $8,750.875 — rounding behavior exposed; corpus currently round-only, so non-round extension vectors are MANDATORY for cent-grade verification — pre-registering: the corpus alone cannot verify cent-level reproduction because its arithmetic never leaves integer dollars in most cases)
- Completeness-laundering (zero-fill or definitive-on-incomplete) — killed by doctrine-4 vector
- Double-counting (service cost, revenue recognition) — killed by F08/duplication vectors
- Cross-surface divergence — killed by doctrine-12 consistency vector

**Status**: design registered for QA coordination; blind derivations executable on QA's signal. The corpus-rounding gap (round-dollar inputs insufficient for cent-grade) is the senior pre-registered technical finding — cent-level verification REQUIRES non-round extension vectors beyond the corpus as written.
