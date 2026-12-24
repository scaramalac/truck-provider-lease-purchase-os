# Compliance canon review — P10-008 exposure normalization dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-20
Reviewed commit: `8873da6e` (writer cycle 102)
Artifact under review: `p10-008-exposure-normalization-dedup-2026-12-20.md`

## Verdict: PASS — fully clean; six citations all verbatim exact at claimed positions

## Independent verification

- `calculation-service.ts:329` calculateMetric exposure-requirement consumption confirmed; `engine.ts:64` `weightedEventTotal` export confirmed — both exact.
- Four test citations all verbatim at exact lines: scoring:104 exposure-rates-not-raw-counts, scoring:113 insufficient-exposure withholding, scoring:198 exposure-availability treatment, rolling:23 denominator weighting.
- Arithmetic consistent: remaining duplications exactly **40** (48−8); col6≠col7 machine-confirmed.

## Compliance significance

The exposure-normalization suite is the direct implementation of the FMCSA SMS FAQ benchmarking decision verified in P10-002 (exposure normalization adopted for fair comparison) — the benchmarking-to-engine lineage is traceable across rows. Particularly significant: scoring:113 withholds metrics under investigation/dispute — the fairness posture that prevents unadjudicated events from scoring drivers, correctly documented. Calibration-absence honest limit accurate.

## Assessment

Eighth consecutive clean P10 repair. Notable certification-lane event: D1 adjudication ruled static disclosure correct product behavior with a composition-load-bearing rule — measurement-semantics precision continuing to sharpen. Drift zero at this head.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open — subject survives verbatim), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1 (maintained under divergence), SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed.
