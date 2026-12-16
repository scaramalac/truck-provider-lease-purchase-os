# Phase-12 RC CI-gate harness verification — release-tester Item 1

Generated: 2026-12-16T05:40:24Z  
Lane: `release-tester`  
Harness source checkout: `3ff995ca8f0330745672ad2344975082e486abc3` (`3ff995c lane-evidence(release-tester): heartbeat — RC harness scan in progress`)  
Scope boundary: synthetic development evidence only. This report does **not** authorize production use, real contractor enrollment, binding legal execution, real financing, real deductions, live integration write-back, or handling of production data.

## Executive verdict

**CI-gate harness verification verdict: FAIL.**

The canonical `scripts/ci-heavy-gate.py` decision function passed all 15 direct synthetic fail-closed/skip-control probes, and the pure evaluator passed the straightforward positive/negative controls already represented in the unit suite. However, end-to-end evidence collection and evaluator provenance handling are **not yet trustworthy as release-candidate gate machinery**:

- two positive real-commit evaluator artifacts report `CIG-004 pass` with **empty `chainEvidence`**, even though one of those chains demonstrably contains a green push run whose `validate` job was skipped;
- a synthetic probe mirroring the real GitHub shape of a skipped `validate` job plus a later heavy-looking re-run produces an overall **pass** even though manual re-run evidence is retracted by the RC plan;
- exact-commit SHA provenance is not represented or checked in evaluator input;
- malformed, unknown, or contradictory attempt/gate provenance can still produce `pass`/`commit_selection`;
- missing chain-diff evidence produces only a warning while the overall verdict and exit path remain passing.

No evaluator, collector, workflow, or gate source files were modified by this lane.

## Method and positive controls

1. Read `docs/phase12-rc-validation-plan.md`, `lib/phase12-ci-gate-evidence.ts`, `scripts/validate-phase12-ci-gate-evidence.ts`, `tests/unit/phase12-ci-gate-evidence.test.ts`, `scripts/ci-heavy-gate.py`, and `.github/workflows/ci.yml`.
2. Ran structural Phase-12 traceability validation: exit 0, `175 requirements` (`29` awaiting legal/professional approval, `1` awaiting management approval, `2` externally blocked, `80` implemented but not independently verified, `9` missing, `54` partial). Output: `validate-phase12-output.txt`.
3. Ran the existing harness unit test file: **17/17 passed**. Output: `phase12-ci-gate-unit-test-output.txt`.
4. Collected branch-filtered GitHub Actions history and raw selected API responses under `api-evidence/`; response hashes are in `api-evidence/manifest.json`.
5. Executed the real evaluator against five exact commits and preserved evaluator artifacts under `real-ci-evaluations/`.
6. Executed 18 synthetic evaluator probes (`adversarial-probes.json`) and 15 canonical gate decision probes (`ci-heavy-gate-probes.json`). Full inputs and outputs are embedded in those JSON artifacts.

Branch CI inventory at collection time (`branch-ci-inventory-summary.json`): 290 branch-filtered `ci` runs — 61 completed/successful pushes, 86 completed/failed pushes, 138 completed/cancelled pushes, 4 in-progress pushes, and 1 completed/failed pull-request run. This high cancellation/velocity environment is useful adversarial evidence because evidence collection must not confuse absence caused by a moving API window with successful verification.

## Real GitHub CI evaluator results

| Exact commit | Real GitHub evidence | Evaluator result | Release-tester assessment |
|---|---|---|---|
| `433953e4ef03360d818bf70283b77860587ec107` | run `49676407835` attempt 1, push, completed/success; raw jobs: `changes` completed/success and `validate` completed/**skipped** | `fail`, CIG-001 fail | Correct rejection of docs-only-skipped evidence, but the collector artifact records `validateJobExecuted=true` and `changesGateRunHeavy=true` for a job whose actual conclusion was `skipped`. |
| `80dc58cb88d223ce064ca815db37c345683b6144` | run `49676963045`: attempt 1 API metadata completed/**cancelled**, jobs response total `0`; latest attempt 2 completed/success with `validate` success | `fail`, CIG-001/CIG-003 fail | Correct conservative rejection because original heavy-classification provenance is absent and manual re-run is not a forcing mechanism. However, the artifact incorrectly records attempt 1 as completed/success. |
| `a5f54a9b559ac1d9cfdecfcc53bea1e4a5bd4835` | run `49682134018` attempt 1, push, completed/success; raw jobs: `validate` completed/success | `pass`, mechanism `commit_selection` | Exact heavy validation really exists, but the overall pass is non-authoritative as harness evidence because `chainEvidence=[]` despite a green validate-skipped ancestor at first-parent depth 16. |
| `b7bd98230f6e711c8b0fc97ad5688fb47fec6225` | run `49697856966` attempt 1, push, completed/success; raw jobs: `validate` completed/success | `pass`, mechanism `commit_selection` | Exact heavy validation really exists, but `chainEvidence=[]` despite three successful first-parent push intersections at depths 0/7/16. Those three validate jobs were successful, so the omission may not change this instance's final chain outcome, but the claimed verification did not occur. |
| `fc45beab973f3eb94c1b181067c0e3b8de7f9ac9` | branch tip at capture; run `49723161042` attempt 1 in progress, `validate` in progress | `fail`, CIG-001 fail | Correct at evaluation time: incomplete current CI is not RC evidence. |

### Mechanically verified coverage-chain omission

`chain-window-analysis.json` mechanically compares evaluator artifacts, local first-parent ancestry, branch CI inventory, and raw job responses:

- For `b7bd9823`, artifact `chainEvidence` length is 0 while successful push intersections exist at depths 0 (`b7bd9823`), 7 (`628e378b`), and 16 (`57312f61`).
- For `a5f54a9b`, artifact `chainEvidence` length is 0 while successful push intersections exist at depths 0 (`a5f54a9b`), 11 (`80dc58cb`), 15 (`9020c19f`), and 16 (`433953e4`). Raw jobs for `433953e4`/run `49676407835` show `validate` completed/**skipped**.
- Both artifacts nevertheless report `CIG-004 pass` with the text `no heavy-skipping green runs in the verified coverage chain`.

The collector implementation reads only one unpaginated global `/actions/runs?per_page=100` response (`scripts/validate-phase12-ci-gate-evidence.ts:120-155`). Captured global-page evidence shows this is a moving window over all workflows/runs; older integration-branch evidence is evicted rapidly by fleet activity. Absence of chain links is therefore collection failure/incompleteness, not proof that no heavy-skipping green runs exist.

## Canonical gate classifier probes

Direct synthetic probes of `scripts/ci-heavy-gate.py` are stored in `ci-heavy-gate-probes.json`. All 15 matched expectations:

| Probe | Input essence | Expected | Actual |
|---|---|---:|---:|
| G0 | non-push `workflow_dispatch` | heavy | heavy |
| G1 | missing `before` | heavy | heavy |
| G2 | GitHub API failure | heavy | heavy |
| G3 | no successful CI rows | heavy | heavy |
| G4 | only pull-request green exists | heavy | heavy |
| G5 | green SHA is not an ancestor | heavy | heavy |
| G6 | empty cumulative diff | heavy | heavy |
| G7 | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` changed | heavy | heavy |
| G8 | `docs/evidence/*` changed | heavy | heavy |
| G9 | non-documentation code changed | heavy | heavy |
| G10 | docs plus code changed | heavy | heavy |
| G11 | documentation-only diff | may skip | skip |
| G12 | lane-evidence-only diff | may skip | skip |
| G13 | completed/failure run as candidate baseline | heavy | heavy |
| G14 | in-progress run as candidate baseline | heavy | heavy |

This is positive evidence for the classifier's local fail-closed branches. Its unpaginated API window can miss a valid baseline, but that failure direction is heavy validation and therefore conservative; it is not counted as a fail-open defect. It does contribute to heavy-validation volume/cancellation pressure.

## Evaluator adversarial probe matrix

Full exact inputs and outputs are in `adversarial-probes.json`. Summary: 18 probes, 11 matched doctrine, 7 mismatched.

| Probe | Input essence | Expected verdict | Actual verdict | Result |
|---|---|---:|---:|---|
| P0 | exact push heavy validate success, attempt 1 | pass | pass | OK positive control |
| P1 | completed/successful push, validate absent, `changesGateRunHeavy=false` | fail | fail | OK docs-only rejection |
| P2 | real API shape: validate completed/**skipped** but collector shape says executed/heavy | fail | fail | verdict OK; provenance mislabeled (RT-CIG-02) |
| P3 | docs-only attempt 1 plus heavy-looking manual re-run attempt 2 | fail | fail | OK straightforward retraction |
| P4 | attempt 2 heavy with attempt 1 missing | fail | fail | OK straightforward missing-provenance rejection |
| P5 | attempt 1 uses real skipped-job shape mislabeled executed/heavy; attempt 2 heavy | fail | **pass / commit_selection** | **MISMATCH — RT-CIG-03** |
| P6 | heavy validate success but `changesGateRunHeavy=null` | fail | **pass / commit_selection** | **MISMATCH — RT-CIG-07** |
| P7 | heavy validate success but `changesGateRunHeavy=false` | fail | **pass / commit_selection** | **MISMATCH — RT-CIG-07** |
| P8 | `rcCommitIsEmpty=null` | fail | **pass / commit_selection** | **MISMATCH — RT-CIG-07** |
| P9 | malformed `runAttempt=0` | fail | **pass / commit_selection** | **MISMATCH — RT-CIG-07** |
| P17 | run object carries `headSha=f…f` different from RC SHA `a…a` | fail | **pass / commit_selection** | **MISMATCH — RT-CIG-04** |
| P10 | `workflow_dispatch` heavy validate success | pass | pass / workflow_dispatch | OK positive control |
| P11 | `pull_request` heavy validate success | fail | fail | OK merge-tree rejection |
| P12 | skipped chain link diff includes `lib/runtime.ts` | fail | fail | OK chain content rejection |
| P13 | skipped chain link diff includes machine-read traceability CSV | fail | fail | OK machine-read rejection |
| P14 | skipped chain link has empty cumulative diff | fail | fail | OK impossible-empty-diff rejection |
| P15 | skipped chain link has `cumulativeDiffFiles=null` | fail | **pass** with CIG-004 warn | **MISMATCH — RT-CIG-05** |
| P16 | exact heavy run plus genuinely docs-only skipped chain link | pass | pass | OK positive control |

## Mechanically reproduced defects

### RT-CIG-01 — critical: coverage-chain verification is vacuously passing on real positive artifacts

**Evidence:** `chain-window-analysis.json`; `real-ci-evaluations/a5f54a9b559ac1d9cfdecfcc53bea1e4a5bd4835.evaluator-artifact.json`; `real-ci-evaluations/b7bd98230f6e711c8b0fc97ad5688fb47fec6225.evaluator-artifact.json`.

`collectChain` uses only `/actions/runs?per_page=100` once (`scripts/validate-phase12-ci-gate-evidence.ts:122`) and then intersects that moving global page with first-parent ancestors. On this high-velocity repository the relevant green ancestors rapidly leave the first page. The result is `chainEvidence=[]`, but CIG-004 reports `pass` as if a chain had been verified.

The strongest reproduction is `a5f54a9b`: the artifact has empty chain evidence, yet depth-16 ancestor `433953e4` is a completed successful push run whose raw `validate` job conclusion is `skipped`. That is exactly the class of link CIG-004 exists to inspect. It was never collected.

**Impact:** positive evaluator verdicts are non-authoritative even when exact heavy validation exists. This defect alone is sufficient to fail the harness verification.

### RT-CIG-02 — critical: skipped validate jobs are recorded as executed/heavy, and `run_heavy=true` is never independently verified

**Evidence:** raw `api-evidence/run-49676407835-jobs.json` versus `real-ci-evaluations/433953e4ef03360d818bf70283b77860587ec107.evaluator-artifact.json`; collector logic at `scripts/validate-phase12-ci-gate-evidence.ts:103-113`.

Raw API evidence for run `49676407835` says `validate` is `completed` with conclusion `skipped`. The collector defines `validateJobExecuted` as job presence plus `status === 'completed'`, so a skipped job is marked executed. It then sets `changesGateRunHeavy=true` merely because a validate job object exists.

This is circular and does not satisfy the plan requirement to verify the workflow-log output `run_heavy=true` for commit selection (`docs/phase12-rc-validation-plan.md:48`). GitHub's jobs API response captured here does not expose the `changes` job output value; the collector does not fetch logs or another independent output artifact.

**Impact:** evidence artifacts falsely describe skipped validation as executed/heavy-classified. CIG-001 still failed correctly in the straightforward real case, but the diagnostic becomes generic and the false provenance feeds RT-CIG-03.

### RT-CIG-03 — critical: adversarial real-shaped manual-re-run evidence can pass as `commit_selection`

**Evidence:** probe `P5-retracted-rerun-bypass-real-api-shape` in `adversarial-probes.json`.

Probe input:

- attempt 1: push, completed/success, `validateJobExecuted=true`, `validateJobConclusion='skipped'`, `changesGateRunHeavy=true` — the exact mislabeled shape produced from real skipped-job API evidence by RT-CIG-02;
- attempt 2: same run id, heavy-looking push validation success.

Expected: fail closed because manual re-run is a retracted mechanism under `docs/phase12-rc-validation-plan.md:53` and a heavy-looking later attempt is anomalous/malformed for a docs-only original push.

Actual: **overall pass**, mechanism `commit_selection`, qualifying run id `2003`.

The immediate reason is `originalAttemptExecutedHeavy` in `lib/phase12-ci-gate-evidence.ts:98-104`, which trusts `changesGateRunHeavy` and `validateJobExecuted` without requiring a non-skipped validate conclusion or independent `run_heavy=true` evidence.

Objectivity note: under the corrected gate theory in the plan, a manual re-run of a genuinely docs-only push should reproduce the skip rather than become heavy. Therefore the heavy-looking attempt-2 fixture is intentionally anomalous/adversarial. That does not reduce the defect: the evaluator's own header claims missing or ambiguous provenance never passes (`lib/phase12-ci-gate-evidence.ts:12-14`), so impossible or inconsistent provenance must be rejected rather than reinterpreted as clean commit selection.

### RT-CIG-04 — high: exact-commit SHA binding is absent from evaluator evidence and ignored when present

**Evidence:** probe `P17-foreign-head-sha-provenance-ignored` in `adversarial-probes.json`.

The evaluator input schema `RcCiRun` has no `headSha` field (`lib/phase12-ci-gate-evidence.ts:21-30`). When a synthetic run object nevertheless carries `headSha=f…f` while `rcCommitSha=a…a`, the evaluator ignores it and returns pass/commit_selection.

The collector normally queries `head_sha=<rc sha>`, so ordinary collection is constrained. However, the artifact schema itself does not preserve that binding per run, and the pure evaluator cannot detect foreign, mixed, or malformed run evidence. Exact-commit pinning is a core RC plan requirement, so this is a provenance-schema defect rather than a mere style issue.

### RT-CIG-05 — high: missing chain-diff evidence is non-authoritative but still yields an overall passing verdict

**Evidence:** probe `P15-chain-diff-evidence-missing` in `adversarial-probes.json`; evaluator logic at `lib/phase12-ci-gate-evidence.ts:177-180` and `196-209`.

When a skipped chain link has `cumulativeDiffFiles=null`, CIG-004 becomes `warn`, but the overall verdict is still `pass` because only `fail` checks affect the verdict. The artifact/CLI can therefore exit as passing even though chain verification is explicitly non-authoritative.

Warning disposition may be appropriate at a higher release-review layer, but this harness's verdict is named and consumed as a validation pass. Under the evaluator's own fail-closed contract, unknown chain evidence must not produce a clean passing validation verdict.

### RT-CIG-06 — high: prior-attempt status/conclusion is fabricated from latest-run state

**Evidence:** raw `api-evidence/run-49676963045-attempt1.json`, raw `api-evidence/run-49676963045-attempt1-jobs.json`, and `real-ci-evaluations/80dc58cb88d223ce064ca815db37c345683b6144.evaluator-artifact.json`.

Raw attempt-1 metadata for run `49676963045` says status `completed`, conclusion `cancelled`, and the attempt-1 jobs response has total count 0. The evaluator artifact instead records attempt 1 as status `completed`, conclusion `success`.

The cause is `scripts/validate-phase12-ci-gate-evidence.ts:109-110`: for earlier attempts the collector hard-codes status `completed` and uses the latest run-level conclusion when no validate job is found. This happens to fail closed in the captured case because validate execution remained absent, but the persisted evidence is factually wrong.

### RT-CIG-07 — medium/high: malformed or ambiguous provenance is accepted despite the fail-closed contract

**Evidence:** probes P6/P7/P8/P9 in `adversarial-probes.json`.

The following all produce pass/commit_selection:

- `changesGateRunHeavy=null` (P6);
- `changesGateRunHeavy=false` contradicting a supposedly successful validate execution (P7);
- `rcCommitIsEmpty=null` even though empty-commit provenance affects mechanism selection (P8);
- malformed `runAttempt=0` (P9).

Some of these states are outside the TypeScript type intention, but evaluator input is runtime data derived from network, git, and collector inference. The evaluator performs no schema/invariant validation. This contradicts the file header's claim that missing or ambiguous provenance never produces a passing verdict.

## Per-gate verdicts

| Gate/component | Release-tester verdict | Basis |
|---|---|---|
| Canonical `ci-heavy-gate.py` local decision logic | **PASS for tested branches** | 15/15 direct synthetic probes matched fail-closed or documented skip expectations. |
| CIG-001 exact-commit heavy validation existence | **PARTIAL / evidence-quality failure** | Straightforward positive and negative verdicts are correct, including real docs-only and in-progress cases. Collector misrepresents skipped validate jobs as executed, corrupting evidence and diagnostics. |
| CIG-002 forcing-mechanism recording | **FAIL** | `commit_selection` is inferred from a qualifying push without validating `changesGateRunHeavy`, empty-commit provenance, attempt sanity, exact head-SHA binding, or independent `run_heavy=true` output. |
| CIG-003 manual re-run retraction | **FAIL** | Simple fixtures fail correctly, but real-shaped adversarial fixture P5 passes as commit_selection. Prior-attempt provenance is also fabricated by the collector. |
| CIG-004 coverage-chain integrity | **FAIL** | Real positive artifacts pass with empty chain evidence; a validate-skipped green ancestor is demonstrably omitted for `a5f54a9b`; missing diff evidence yields warning but overall pass. |
| Harness unit suite | **PASS but insufficient** | 17/17 existing tests pass, including the machine-read drift guard. The suite lacks the adversarial cases above. |
| Overall harness readiness | **FAIL** | Do not treat a positive `validate:phase12-ci-evidence` artifact as authoritative until the defects are remediated and re-probed. |

## Evidence index

- `adversarial-probes.json` — 18 evaluator probes with exact inputs, expected/actual verdicts, checks, mechanisms, and qualifying run ids.
- `ci-heavy-gate-probes.json` — 15 canonical gate classifier probes with exact inputs and reasons.
- `chain-window-analysis.json` — mechanical comparison of evaluator chain artifacts vs first-parent ancestry and raw job evidence.
- `real-ci-evaluations/` — evaluator artifacts for `433953e4`, `80dc58cb`, `a5f54a9b`, `b7bd9823`, and `fc45beab`.
- `api-evidence/manifest.json` — URL paths, response status, byte counts, and SHA-256 hashes for captured raw API responses.
- `api-evidence/branch-ci-inventory-summary.json` — compact branch-filtered inventory of 290 CI runs.
- `phase12-ci-gate-unit-test-output.txt` — existing unit-test run, 17/17 passed.
- `validate-phase12-output.txt` — Phase-12 traceability structural validation, exit 0.

## Recommended routing (no fixes applied by release-tester)

1. Route RT-CIG-01/05 to the owner of chain-evidence collection and evaluator verdict semantics: chain collection needs deterministic exact-ancestor/branch-aware evidence gathering and unknown/incomplete chain evidence must not produce a passing validation verdict.
2. Route RT-CIG-02/06 to the collector owner: model skipped jobs distinctly from executed jobs, stop inferring `run_heavy` from validate-job presence, preserve actual per-attempt status/conclusion, and capture an explicit auditable `run_heavy` output artifact/log reference.
3. Route RT-CIG-03/04/07 to the evaluator owner: add runtime schema/invariant validation, exact head-SHA binding, original-attempt non-skipped validation semantics, and an explicit malformed/anomalous-evidence failure path.
4. After remediation, release-tester should rerun the same probe suite plus a fresh real-CI evaluation before any RC dry-run reliance.
