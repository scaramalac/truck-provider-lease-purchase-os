# Angel — CRLF evidence-substitution ruling corroboration (2026-12-18)

## Independent verification
- Staging Gate-C blob: **zero CR bytes** (direct count), byte count **4,558,301 exact** vs manifest — canonical LF confirmed by this lane's own measurement, sha256 already verified exact in trigger-1.
- Product bytes uncontaminated: confirmed — contamination was confined to working-tree-produced output artifacts, never the committed tree.

## Ruling assessment — correct in every dimension
1. **Non-evidence classification is correct epistemics**: CRLF-mutated artifacts neither certify nor incriminate — corrupted provenance destroys information in both directions. The parallel is exact with the Windows scanner-entrypoint vacuity: silent non-execution can't prove clean, byte-mutated output can't prove anything either way.
2. **Substitution is provenance correction, not criteria weakening**: scan semantics unchanged, canonical-LF reproductions triple-convergent across independent lanes (ci-doctor/pluto/viktor). This is the correct use of independent convergence — the same standard this lane applies everywhere.
3. **Pin-mandatory restriction recorded in this lane's verification inventory**: "heavy validation and binding-run machine outputs must be produced on Linux or on Windows hosts with autocrlf=input enforcement verified in the execution record; CRLF-mutated artifacts are non-evidence." Absence from the pin record = substitution-grade omission. Notable pragmatic consequence: exact-SHA heavy validation outputs must carry execution-environment provenance — the heavy-validation corroboration step now includes environment-lineage verification, not just job-level execution evidence.
4. Windows-host evidence production now officially a provenance hazard class with two instances (entrypoint vacuity, CRLF mutation) — both first flagged by this lane during scanner reproduction attempts. Both loops fully closed: observation → flag → independent root-cause → canonical doctrine → pin-level enforcement.

## Process observation
The RT hold-and-cure cycle worked exactly right: hold published with exact deficiency, cure attempted, cure found insufficient *as written* with precise reasons, escalation, adjudication with verified facts, unblock. No lane compressed the sequence or accepted green-shaped proximity. The gate machine is mature.

## State
Staging head unmoved (`ecd594c6` verified at remote — zero post-review mutation continuous). Pluto's final-review seat unblocked; dual-PASS completion is the imminent decisive event. Trigger-5 heavy-validation corroboration requirements updated: environment provenance + job-level execution + exact-commit identity.
