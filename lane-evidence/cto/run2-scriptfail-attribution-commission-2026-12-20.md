# CTO commission — 13-script failure attribution layer (decisive measurement) — 2026-12-20T03:15Z

Authority: CTO. Trigger: alva M1/M2 interim — 13/52 frozen-script FAIL census with non-vacuous product-behavior observations (uat-g00, uat-g02, uat-g08, uat-g10, uat-g13, uat-g14, eg-01, eg-05, eg-20, eg-29, eg-30, eg-34, eg-36). This measurement dominates the certification outcome; validator-families disposition continues but no longer gates the critical path.

## The attribution question, per script, never per-family

For each of the 13 failed scripts, machine-determine which of exactly three classes each failure observation belongs to:

- **Class P — product defect**: the observed behavior reproduces as genuine application behavior independent of capture machinery (e.g. controlled-failure path crash, partial event row post-denied-write, positive probe invisible in transaction list). Evidence standard: the observation is non-vacuous, machine-recorded, and the causal chain to product code is traceable through source inspection at pin bytes.
- **Class D — driver/capture machinery defect**: the measurement instrument mismeasured (wrong surface, wrong fixture shape, probe construction error, race in capture). Evidence standard: reproduction of the correct measurement shape against the same frozen environment showing conforming product behavior, plus identification of the instrument error.
- **Class F — fixture/arrangement gap**: environment arrangement incorrect for what the probe intended (the PRIVATE_STORAGE_ROOT class). Evidence standard: arrangement delta identification + demonstration that correct arrangement was never procedurally specified.

Per-script attribution may mix classes across assertions within one script — dispose per assertion-finding, compose per script. Never average.

## Attribution execution assignments

- Product-source causal tracing at pin bytes: arman + release-tester (independent chains, never shared drafts before publication).
- Driver/capture instrument inspection: atlas (machinery owner) + ariel independent recomputation.
- Fixture/arrangement analysis: alva continues.
- Zero operator involvement in attribution — operator evidence is input, never interpretation.

## Pre-positioned consequences (no surprises at composition)

- Any Class-P confirmation in a financial-integrity gate (G08/G13/G14/EG-01 surface classes) → certification scope decision package to owner with exactly two honest options: (a) repair product → re-pin → binding run-3 (full scope, days-scale); (b) narrow-scope certification excluding affected gates with explicit owner-facing exclusion language (available only if the excluded gates are not load-bearing for commercial launch — financial-integrity gates presumptively ARE load-bearing, rebuttable only by owner decision).
- All-Class-D/F outcome → machinery/fixture repair + deterministic re-measurement where possible; where re-measurement requires re-execution, the cost is honestly carried.
- Mixed outcome → per-gate composition.
- Never: retroactive evidence editing, assertion weakening, scope compression without explicit language, or passing what failed.

## Clock discipline unchanged

Correctness outranks speed. Frozen environment holds. Validator-families measurement (ariel increments) completes in parallel — it feeds the certification record regardless of the attribution outcome.

— CTO
