# Pluto rolling delta review — Atlas post-contract commits `c712040`, `3afcead`, `b1ddb15`

**Author:** pluto | **Date:** 2026-12-16 | **Basis:** remediation contract `199b481`
**Scope control:** preliminary/non-final rolling static delta review only. No DB, no drivers, no app edits, no Atlas acceptance review or final completion re-review.

## Verdict

These commits provide narrow reproducibility/correctness improvements, but **none of R1-R7 is materially closed**. No commit is a valid completion signal for the contract. `b1ddb15` improves canon path resolution but its “runnable from any cwd” signal is incomplete because git/build metadata commands still execute in the process cwd. `3afcead` is directionally honest about append-only audit immutability, but hardcodes `appendOnlyEnforcementConfirmed: true` without a machine probe in the same run, so that field is a false completion signal.

## R1-R7 delta matrix

| Contract item | Delta assessment |
|---|---|
| R1 run-unique hash-bound artifact isolation | **Unclosed / essentially untouched.** `b1ddb15` improves repository-root resolution for canon paths, migration files, `.next/BUILD_ID`, and attestation defaults, but screenshots and outputs still use fixed names and `scratch/uat` fallback remains for non-mutating/no-output-dir cases. No output artifact hash-binding contract was added. |
| R2 executable G14 driver | **Unclosed / untouched.** No executable G14 driver appears in these commits. |
| R3 real G13 `try/finally` restoration | **Unclosed / untouched.** These commits do not change `exec-g13.mjs` or implement live restoration semantics. |
| R4 G11 quarantined/suspicious negative probe | **Unclosed / untouched.** `b1ddb15` makes the G11 canon PDF path absolute, but adds no quarantine/suspicious negative-control workflow probe. |
| R5 G12 request identity + negative-response exactness | **Unclosed / only incidentally touched.** `3afcead` changes rate-fixture cleanup doctrine for append-only audit immutability, but does not add exact request-id/purpose identity binding or exact negative-response artifact classification. It also introduces an unverified hardcoded positive field; see below. |
| R6 emitter/result machine contract | **Unclosed / untouched.** No emitter schema, authoritative lane derivation, disposition contract, or machine-consumable result closure work appears. |
| R7 scanner ratchet extension | **Unclosed / untouched.** No UH scanner scope expansion or non-vacuity ratchet appears. |

## Commit-specific findings

### `c712040` — preflight alternative absence-proof path

**Advances:** supporting preflight portability/completeness, not a numbered R item.

The change correctly recognizes the attestation artifact's documented Windows/non-Linux path: when `/proc/<pid>/environ` readback is unavailable, `procEnvironmentPresence` values may be `null` if the artifact explicitly records `absenceProofPath === 'spawn-env-construction-plus-readiness-guard'`. The attestation script itself fails before writing the artifact unless the spawn environment excludes controlled keys, readiness succeeds, and startup-guard evidence exists. Therefore the shape is coherent.

**Residual validation-depth caveat:** the harness does not independently require `readinessWouldHaveFailedClosedIfPresent === true` when accepting the alternative proof path; it trusts the artifact generator's own pre-write enforcement plus exact artifact type/schema/source hashes. This is not a regression and not release-blocking in controlled synthetic evidence, but it should be hardened in the final machine contract.

### `3afcead` — G12 append-only fixture doctrine

**Advances:** truthful correction of an impossible cleanup assumption, not closure of R5.

Deleting the arrangement rows was incompatible with append-only audit enforcement. Leaving them in a disposable database and documenting expiry/quarantine doctrine is the correct direction.

**Regression/false-completion concern:** output now sets `appendOnlyEnforcementConfirmed = true` unconditionally. No delete/update negative probe is attempted and observed in the same driver run, and no artifact hash or diagnostic output proves enforcement. As written this field is ceremony, not evidence. It should either be removed/renamed as doctrine text or made a real positive control that attempts a forbidden mutation and records the exact rejection.

**Operational consequence:** the 60 inserted controlled-export audit rows genuinely saturate the actor's one-hour export window in that disposable database. G12 therefore must run after all other export-probing drivers in the same database, or use a fresh actor/database. That ordering must be explicit in the freeze sequence; the commit comment documents the dependency but does not machine-enforce it.

### `b1ddb15` — repository-root and canon path resolution

**Advances:** operational reproducibility, and partial supporting evidence for canon-input portability.

Positive changes: `REPO_ROOT` is exported, migration manifest hashing uses absolute canon paths, `.next/BUILD_ID` lookup is repo-root anchored, the default attestation path is repo-root anchored, EG metadata and G11 synthetic PDF paths are absolute, and output-dir containment compares against `REPO_ROOT` rather than cwd.

**False-completion/incomplete-cwd signal:** the “drivers runnable from any cwd” claim is not yet true in full. `measureEnvironment()` still runs `git rev-parse HEAD`, `git status --porcelain`, and `git rev-parse --abbrev-ref HEAD` in the caller's cwd rather than with `git -C <REPO_ROOT>`. Outside a git worktree those fields become empty and preflight fails; inside a different repository/worktree they can describe the wrong checkout. `node_modules/playwright/package.json` also remains cwd-relative. This is not a security regression, but it means the commit must not be represented as completing portable execution.

**R1 caveat:** portable path resolution does not solve output identity. `shot()` still writes fixed filenames such as `eg-shared-workflow-detail.png`; write outputs and screenshots are not systematically run-unique and hash-bound; `scratch/uat` fallback remains.

## Regression assessment

No commit weakens the synthetic-only preflight, reopens the v1 trapdoor, introduces credentials, or removes an existing control. The main new risk is evidentiary overstatement:

1. `3afcead` hardcodes append-only enforcement as confirmed rather than proving it in-run.
2. `b1ddb15` overstates cwd portability while git provenance commands remain cwd-dependent.
3. The freeze sequence now has a real ordering constraint from G12 rate saturation that is documented but not machine-enforced.

## Bottom line

Atlas is moving in useful directions, but the remediation contract remains materially open. These commits should be treated as incremental hardening only. R1-R7 still require implementation or freeze-time proof exactly as stated in `199b481`; no final acceptance inference is justified.
