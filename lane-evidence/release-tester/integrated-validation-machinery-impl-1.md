# Release Tester — integrated exact-commit validation machinery, implementation increment 1 (2026-12-17)

## Mandate

CTO `afc6fc4` migration-chain-repair + merge-train validation gating addendum (2026-12-17): Release Tester owns
the exact machinery shape of the integrated-validation semantic-drift pre-certification gate. Noe's threat model
(`integrated-validation-threat-model-2026-12-17.md`) + 31-probe matrix + completeness pass are binding inputs.
Matrix remains design input until machine implementation + exact-candidate execution (open input #5 = this lane).

## This increment — machine manifest + fail-closed pack evaluator

Delivered (product tree, this branch):

- `lib/integrated-validation-manifest.ts` — canonical machine registry: all 31 probes with class/required/
  negative-control-requirement/artifactKey/existingCoverage; machine-recorded non-goals with exact canonical
  wording (green certifies ONLY integrated engineering composition + control execution at the exact candidate;
  explicitly does NOT certify legal/canon compliance, production readiness, provider compatibility, or
  customer-data readiness); non-vacuity required-field list; known-machinery-defect registry seeded with
  RT-G24V-01 (fail-closed until machine-readable disposition).
- `lib/integrated-validation-gate.ts` — independent pack evaluator, pure + injectable artifact-hash probe.
  Check families: IV-SCHEMA, IV-IDENTITY (exact candidate SHA + exact git tree hash, per-probe equality with
  pack — partial-candidate evidence is the semantic-drift forgery this gate rejects), IV-COMPLETENESS
  (inventory reconciliation: unknown IDs rejected, missing required IDs fail, duplicates fail),
  IV-CONTROLS (positive control required for every probe; pass verdict with failed positive control fails —
  reachability unproven), IV-NONVACUITY (negative controls require the full evidence pack: control-pairing ID,
  pre/post state evidence, positive-control witness, allowlisted observed reason code, isolation/rollback
  semantics, artifact refs — a refusal caused by an absent route/table/actor/fixture is non-evidence),
  IV-ARTIFACTS (every probe carries hash-bound artifact refs; independent recomputation via injected probe —
  mismatch or unreadable artifact fails closed), IV-WAIVERS (machine-checkable scope/expiry/owner/applicability,
  exact probe IDs only, expiry evaluated at validation time, decision artifact hash-verified,
  productionInferenceForbidden required, waiver-of-passing-probe fails as accounting drift),
  IV-NONGOALS (exact canonical wording enforced — green scope containment),
  IV-PROVENANCE (generator/collector versions, environment fingerprint, command inventory, timestamps),
  IV-KNOWNDEFECTS (RT-G24V-01 requires explicit machine-readable disposition with resolution/authority/artifact).
- Verdict composition recomputed by the evaluator: `fail` if any fail-severity finding OR any probe failed
  without lawful waiver; `conditional` if clean but lawfully waived failures exist; `pass` otherwise.
  Pack-carried verdict fields are never trusted.

## Non-vacuous verification — 18/18 tests pass

`tests/unit/integrated-validation-gate.test.ts`, run at this branch tip (vitest 5.1.2, direct
`node node_modules/vitest/vitest.mjs` invocation — `.bin` shims absent in this Windows clone):

- POSITIVE: fully valid 31-probe pack → `pass`, zero findings, 31 passed.
- POSITIVE (lawful conditional): unexpired machine-complete waiver over a genuinely failed probe →
  `conditional`, lawfullyWaivedCount 1. Non-vacuous lawful path proven.
- NEGATIVE matrix (each single-mutation, each must fail closed — all do):
  wrong-SHA probe (semantic drift forgery), tree-hash disagreement, missing required probe, unknown probe ID
  (coverage inflation), vacuous negative control, unallowlisted reason code, pass-with-failed-positive-control,
  artifact hash mismatch, unreadable artifact, expired waiver, waiver-of-passing-probe, non-goals deviation,
  missing RT-G24V-01 disposition, wrong schema, probe without artifact refs, empty command inventory.

## Not yet delivered (subsequent increments)

1. Collector/executor — runs the 31 probes at exact SHA (DB-backed scratch fixtures, live-catalog queries,
   upgrade-path replay harness) and emits the pack artifact. Many probes have existingCoverage suites to
   ingest; cross-domain negative fixtures are the long tail.
2. CLI wrapper with exit-code semantics + CI binding (workflow_dispatch-at-pin per alva's method).
3. RC-G24 spine integration — integrated pack as mandatory pre-certification gate input to the binding run.
4. Exact-candidate execution — blocked on merge-train completion + arsen 0248 repair + migration steward
   adjudications + CTO upgrade-replay baseline designation.

## Honest limitations of this increment

- Evaluator verifies pack STRUCTURE and hash-binding; it cannot itself detect a collector that fabricates
  probe outcomes with internally consistent artifacts — that control is CI-binding + independent re-execution
  at certification time (stage D of the certification protocol).
- requiresNegativeControl classification is my machine derivation from matrix negativeControl semantics;
  CTO/noe may reclassify individual probes — registry is data, amendment is cheap.
- Artifact hash probe is injectable by design; production wiring must recompute over real bytes (echoing
  would be RT-G24V-01-class dead control — noted in module docs).
