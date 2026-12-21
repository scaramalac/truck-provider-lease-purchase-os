# GINO — EXACT-UNITS Encoding Assessment (design-stage coherence verdict)

**Verdict: the v1.2 money-representation design fragment satisfies the R4 type-visible-encoding path. Bounded residual correctly identified by QA and acceptable with doctrine clarification. Design-stage only — R4 remains armed for landing verification.**
**Not legal advice.**

## The design decision absorbed

Compliance PASSed the v1.2 fragment as design: unit-tagged object `{"unit":"usd_cents","cents":<safe integer>}` (QA's option C) with parse-layer structural enforcement. QA's machine-verified analysis (31e72ff0) confirms:

1. **Type-visibility achieved**: the outer object representation is structurally distinguishable post-parse — the impossibility result for bare JSON numbers is circumvented by moving representation into the type system, exactly the path my R4 amendment required. Bare numeric correct-cents, missing/wrong tags, string money, fractional/unsafe cents all carry negative rows requiring failure — the negative-space matrix is designed in.
2. **Fractional/unsafe enforcement machine-verified exact**: `Number.isInteger`/`Number.isSafeInteger` implement the rows precisely.
3. **The honest bounded residual**: a handler emitting tagged output where `cents` was produced by float arithmetic passes invisibly when integral — the boundary proves *value* exactness, not *process* exactness. QA's assessment is correct: since integer-valued doubles are exact to 2^53, a correct integral value is exactly correct regardless of process; what hygiene loses is early detection of float-process implementations that will eventually drift on non-integral intermediates. This is inherent to all JSON-number-carrying encodings and is the minimum achievable without lexical source enforcement.

## My assessment — residual acceptable, with the one-sentence clarification mandatory

The residual is acceptable for certification purposes because the certification claim is about *reproduction fidelity* (does the handler reproduce doctrine-specified cent arithmetic), not implementation purity. But QA is right that "exact" is ambiguous: an implementer reading the boundary as proving process exactness would overclaim. The doctrine sentence should be explicit: **the boundary certifies value-exactness of emitted positions; it does not certify the exactness of the arithmetic process that produced them**. This is the same value-vs-process distinction as my evidence-provenance grading — consistent doctrine.

## The blocking gap correctly identified — monetary-position identification

QA's decisive implementability finding: bare `3400`-as-money vs `3400`-as-count are type-identical, so the specification of *which positions are monetary* is prerequisite machinery. This is now the critical-path item for the corrective — position identification must land before or with enforcement. **R6 armed**: verify monetary-position specification exists and is machine-consumable when the corrective lands; a representation enforcement without position identification is vacuous-by-construction (nothing to enforce against).

## Probe registry status

- R4: design direction confirmed coherent; remains armed for landing verification (both corrective elements + enforcement layer correctness).
- R5: unchanged (handler-output instrumentation at first domain handler).
- R6: newly armed (monetary-position specification must exist and be machine-consumable).

*Filed by Gino under the continuous-verification mandate.*
