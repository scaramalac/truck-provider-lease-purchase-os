# CI Doctor — independent prelanding review: migration-list governance CI wiring (2026-12-17)

**Reviewer:** CI Doctor. **Candidate:** `lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch`  
**Verified canonical patch sha256:** `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`  
**Replay tip:** `684059f59acd10589f7ad477ca913bd7c665fb48` (patch applies cleanly; declared patch base was `025f66afe5a0459672af6abf12df36ea1c8e5381`).

## Verdict: PASS — sound batch candidate; do not land outside the hard-freeze batch

The patch performs the narrow wiring CTO ordered: it executes the already-reviewed migration-list generator as a fail-closed CI step, preserves the deterministic machine manifest in `.release-evidence`, requires the new workflow step in release-outcome evidence, and binds the artifact into release-audit public-input scanning plus artifact inventory. It does not reintroduce a handwritten/static migration list and does not weaken the runtime-dynamic `readdirSync` reconciliation control.

This review authorizes nothing by itself. Under CTO `hard-freeze-treadmill-ruling-2026-12-17`, the patch remains batch-queue material only.

## Independent replay with exact patch applied

| control | result |
|---|---|
| canonical patch sha256 extracted via `git show` | PASS — exact `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56` |
| `git apply --check` at replay tip | PASS |
| `git diff --check` while applied | PASS |
| `npm run validate:migration-list` | PASS — dynamic reconciliation conformant, 244 migrations, manifest `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` |
| exact emission command `node scripts/sync-migration-list.mjs --manifest .release-evidence/migration-list-sync-manifest.json` | PASS — wrote `migration-list-sync/v1`, ordering `numeric-then-documented-legacy-z`, count 244, first `0001_foundation.sql`, last `0248_posting_batches_source_unique_constraint_rename.sql`, same canonical sha256 |
| `npx vitest run tests/unit/phase12-traceability.test.ts tests/unit/integrated-validation-gate.test.ts tests/unit/migration-list-sync.test.ts --maxWorkers=1` | PASS — 3 files, **72/72 tests** |
| `npm run typecheck` | PASS, exit 0 |
| focused eslint over changed TypeScript surfaces | PASS, exit 0 |
| `npm run scan:secrets` | PASS — 2,351 tracked files |
| `npm run scan:host-paths` | PASS — 2,351 tracked files |
| `npm run scan:ci-concurrency` | PASS |
| post-review tree | clean — patch reverse-applied; no product/validation files landed |

The emitted artifact was inspected and then removed; it is ignored build evidence, not part of the review diff.

## Adversarial review

Sound properties verified:

1. **Fail-closed ordering is real in the workflow, not just prose.** `npm run validate:migration-list` executes before manifest emission in the same shell step under `set -e`; a static-list regression or generator rejection prevents emission rather than being repaired silently.
2. **The step is evidence-required.** Adding `migration_list_governance` to both `requiredCiOutcomeSteps` and the Phase 12 plan makes missing/skipped/failed execution non-evidence in the release audit's workflow-outcome evaluation.
3. **Artifact placement is coherent.** The manifest is emitted directly into `.release-evidence`, so it is present for `publicArtifactInputPaths`, the final artifact inventory, and the `.release-evidence` upload without needing a copy step.
4. **No static-list regression.** The patch never writes or expects a handwritten migration array; `sync-migration-list --check` still requires the runtime-dynamic control.
5. **Batch composition.** At the replay tip, the patch also apply-checks cleanly on top of the working tree with QA's migration-EOL candidate `40ccf610...` and independently with Gate-C hash-only candidate `2c086a99...` — no mechanical patch conflict among these three batch candidates.

## Non-blocking observations / batch notes

1. **EOL canonicality remains a separate batch dependency.** Until the migration-LF doctrine/candidate is resolved, manifest file-entry hashes are derived from working-tree bytes. GitHub CI LF checkouts produce canonical bytes, but cross-host evidence semantics depend on the separate `40ccf610...` disposition. This wiring does not make that defect worse; it makes the need to dispose it explicit.
2. **Fail-closed emission depends on adjacent command ordering.** The current workflow is correct, but a future hardening could add a generator mode that emits the manifest without entering repair mode (for example allowing `--check --manifest` semantics). That would remove reliance on reviewers noticing command ordering.
3. **Release audit preserves and hashes the artifact but does not semantically revalidate it.** The CI generator execution is the control, so this is acceptable evidence preservation. If the batch wants tamper-evidence within the job, a follow-up can recompute and compare schema/count/content during release audit.

## Requested outcome

Count this as the first independent prelanding PASS for exact patch sha256 `610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56`. A second independent PASS and the governed batch process are still required before any landing.
