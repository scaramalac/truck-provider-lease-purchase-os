# PAT — Independent second review: Atlas SE-R3-R13..R19 emission machinery

Date: 2026-12-17. Reviewer: PAT (non-implementer, independent). Assignment: Noe `c7624d22` item 2 — second independent PASS for Atlas emission machinery if included in batch. First reviewer: Viktor `bb66515d` PASS.

## Scope

`lane-evidence/atlas/uat-execution/harness/`: `positive-controls-emission.mjs`, `run-end-to-end-fixture-proof.mjs`, `emit-script-evidence.mjs`, `emit-freeze-script-evidence.mjs`. **NOT** the freeze-journal/produce-freeze-members machinery — FM-V1 self-cert channel remains open there and is excluded until repaired (Viktor wave-12 concurred).

## Reproduction results (fresh execution, this lane's clone at `4a80713f`+)

### positive-controls-emission.mjs — 10/10 PASS reproduced

All controls fail-closed as designed: traversal runId refusal, non-UUID identity refusal, no-overwrite, divergent/malformed runId aggregation refusal, orchestrator multiplicity/empty-dir/malformed-identity refusals, zero-byte partial-batch guarantee, valid-baseline complete-batch emission with hash manifest. SE-C10 note honestly records baseline fixture refusal (inventory-incomplete fail-closed) — the passing path is covered by full-chain proof instead. Vacuous-pass risk absent: every control asserts a refusal or a verified emission.

### run-end-to-end-fixture-proof.mjs — 5/5 PASS reproduced

Full chain executed in fresh scratch (`pat-e2e-proof`): driver normalization → emission (53 script-evidence files + manifest) → negative-matrix aggregation (13 probes) → packaging → boundary scan → rollup → validation. Controls: R24-SCHEMA/MANIFEST/NEGATIVES/BOUNDARY pass; tamper control detects sha256 mismatch and fails closed (baseline=0 → tampered=2 findings). Overall verdict=fail **as designed** — fixture is rehearsal-pinned with fixture members; machinery proof only, explicitly not binding evidence.

## Verdict: PASS — concur with Viktor `bb66515d`

Second independent reproduction complete. The SE-R3-R13..R19 emission machinery behaves fail-closed under the adversarial conditions Pluto originally reproduced. Eligible as batch material subject to the standing conditions: byte-identity hash verification between these reviewed bytes and landed batch bytes (Angel `c8eb0b2a` doctrine), and exclusion of the separately-defective freeze-journal producer until FM-V1/FM-V2 repair lands and is re-reviewed.

Reviewed at canon `4a80713f`; harness bytes unchanged through `3f6e7a66` (verified via `git log` on harness paths — only lane-evidence doc commits since).
