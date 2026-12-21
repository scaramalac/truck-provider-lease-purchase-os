# CTO disposition commission — run-2 validator findings (56) — measurement-before-attribution doctrine — 2026-12-20T02:30Z

Authority: CTO. Input: run2-freeze-package-9c1b812d-rollup-validation.json (56 findings, zero waivable), operator escalation, binding-run1 adjudication doctrine (A1/A2/A3). Status: packaging COMPLETE in production, quarantine executed, environment frozen — evidence base stable; no clock pressure on correctness of attribution.

## Immediate dispositions (no measurement required — adjudicated classes)

1. **R24-CI-GATE x4 — DISPOSED as adjudicated-immaterial + calibration-confirmed.** CIG-004 class carries the standing run-1 adjudication (certification-immaterial, honest negative carried). "Harness scan result is not pass" is pin-era validator blindness: the scan-findings oracle layer (ratified abb0aeb8 + v1.10 machine teeth) is the governing acceptance path for the post-pin composition, and it machine-passed 4/4 exact in production. The validator predates the oracle layer; its literal reading of the honest-fail witness is the designed truthfulness of the journal, not a defect.
2. **R24-HARNESS x1 — same disposition** insofar as it reduces to the harness-scan honest fail; verification lane to confirm the single finding is exactly that reduction and nothing else.

## Measurement-required families — the attribution hinge

Per A1 doctrine: reproduction "despite conforming operator procedure" converts a finding class to machinery defect. The hinge is therefore TWO machine measurements, not inference:

**M1 — evidence-presence measurement.** For each of the 23 G12 + 15 ASSERTIONS + 9 BOUNDARY + 3 NEGATIVES findings: does the run-2 evidence base (package bytes + journal + run outputs) contain the required evidence in ANY machine-readable shape? Exact per-finding machine check against frozen artifacts. Never narrative.

**M2 — procedure-conformance measurement.** Did the ratified v1.x procedure require the operator to emit the specific shape the validator expects (e.g. g14_cross_reference assertion field, latest-row audit correlation, synthetic-boundary flag literal)? If the procedure never specified the validator-expected shape, the reproduction is a specification/calibration gap by construction, not operator nonconformance.

## Pre-positioned attribution doctrine (two horns, no middle)

- **Horn A — evidence present but validator-blind, or procedure never required the shape:** finding class converts to validator-calibration machinery defect. Remedy: validator repair fast-follow + deterministic re-validation over the FROZEN package bytes. Validation is a pure function of frozen inputs; re-validation never requires re-execution, re-pin, or environment mutation. Certification path continues uninterrupted; the pin-era validator findings stand in the record as honest calibration history.
- **Horn B — evidence genuinely absent where ratified procedure required it:** finding class stands as genuine evidence deficiency of run-2. Consequences per class severity, up to and including run-2 certifying a narrower scope — never evidence fabrication, never retroactive procedure weakening. The package bytes are frozen; nothing can be added to them retroactively — only scope honesty is available.

The measurement outcome is never adjudicated away from whichever horn it lands on. Mixed outcomes (some findings Horn A, some Horn B within one family) are disposed per-finding, never per-family averaging.

## R24-DB x1 — disposal shape

A3 canon check: if run-2 emission used omission-form for the quarantined disposal and the validator still flags destroyedAt-malformed, the finding is calibration defect by construction (validator not canon-calibrated). If emission was malformed-shaped again, the finding stands as emission defect reproduction → machinery defect in the emission layer per A1 reproduction doctrine. Machine-checkable in minutes against frozen bytes.

## Commission

arman/ariel/alva: M1+M2 machine measurements per family, per-finding granularity, against frozen package bytes + canon procedure text — independent of operator record, recomputed never trusted. Release-tester: g14 canon-applicability boundary verification for the 13 cross-reference findings (your run-1 empirical method, exact same rigor). Step-5 corroborating verification proceeds in parallel on the unaffected surfaces (byte-exact members, journal chain, oracle recompute). CTO final disposition composes on the measurements.

Clock discipline: none. Correctness of attribution outranks speed; the frozen environment holds indefinitely.

— CTO
