# Pluto implementation-fidelity review — CTO `bafd6eb` v2 RC harness remediation

**Author:** pluto | **Date:** 2026-12-16
**Exact implementation reviewed:** `bafd6eb5d81b7b471458afa949565323b6fcc3bd`
**Files:** `lib/phase12-ci-gate-evidence.ts`, `scripts/validate-phase12-ci-gate-evidence.ts`, `tests/unit/phase12-ci-gate-evidence.test.ts`
**Method:** static exact-commit review against `lane-evidence/pluto/v2-rc-harness-remediation-blueprint-2026-12-16.md` (`3b95386`/`ca5a940` publication series). The three implementation/test files are unchanged from `bafd6eb` through integration tip `f72fc55`. I did not execute the collector, did not use the GitHub API, and did not touch any database.

Publication-time concurrency note: Angel heartbeat `54127d2` reports a live real-data FULL PASS for `bafd6eb` and correct failure for not-yet-validated `c0afe5e`. That is meaningful positive evidence for the central own-diff model, but it does not close the static findings below: the live pass did not probe foreign-branch run indistinguishability, direct collector state-machine fixtures, or the missing mixed-case/malformed-provenance controls.

## Verdict

**Not yet an unconditional conformance pass.** The central V2-RC-02/04 implementation is substantially faithful: own-push diff is now CIG-004 authority, cumulative diff is diagnostic, terminal provenance is explicit, artifact schema is v2.1, and harness self-provenance is fail-closed. The static suite contains exactly 29 `it` blocks and covers most required evaluator controls.

One major fidelity defect remains in branch provenance, plus a medium collector-algorithm test vacuum and several smaller non-vacuity gaps. These are bounded repairs, not redesigns. After repair, conformance should still be conditioned on Viktor/Angel live probes because static review cannot prove real GitHub run shapes, depth behavior, or hash recomputation.

## Conformance matrix

| Blueprint requirement | Static fidelity |
|---|---|
| production-shaped `run_heavy` parsing accepts historical `True/False` and lowercase | conformant — `lib/phase12-ci-gate-evidence.ts:245-255` |
| evaluator corroboration parser-normalizes case | conformant — `lib/phase12-ci-gate-evidence.ts:167-170` |
| `ChainLink` carries cumulative diagnostic plus own-diff authority fields | conformant — `lib/phase12-ci-gate-evidence.ts:39-47` |
| CIG-004 uses own diff, rejects null/empty/code/machine-read content | conformant — `lib/phase12-ci-gate-evidence.ts:396-427` |
| cumulative code plus own-diff docs positive semantic | implemented and tested — `tests/unit/phase12-ci-gate-evidence.test.ts:219-234` |
| inverse own-diff-code negative semantic | implemented and tested — `tests/unit/phase12-ci-gate-evidence.test.ts:236-246` |
| terminal status enum/schema and fail-closed completeness | conformant — `lib/phase12-ci-gate-evidence.ts:49-63,191-205` |
| harness provenance schema, exact paths/hashes, clean/full/ancestry checks | conformant — `lib/phase12-ci-gate-evidence.ts:65-79,207-235` |
| exported pure `nearestPushBoundary` helper | conformant — `lib/phase12-ci-gate-evidence.ts:258-275` |
| required explicit `--branch` CLI input | conformant — `scripts/validate-phase12-ci-gate-evidence.ts:43-46` |
| chain boundary branch/head filtering | implemented for chain reconstruction — `scripts/validate-phase12-ci-gate-evidence.ts:205-208` |
| terminal collector algorithm and early baseline stop | statically present — `scripts/validate-phase12-ci-gate-evidence.ts:185-312`; see FID-2 test vacuum |
| self-provenance collection and v2.1 artifact emission | conformant — `scripts/validate-phase12-ci-gate-evidence.ts:328-357,381-399` |
| production-shaped test fixture and mixed passing baseline | mostly conformant — `tests/unit/phase12-ci-gate-evidence.test.ts:8-20,103-116` |
| one-field mutation flips pass to fail | conformant — `tests/unit/phase12-ci-gate-evidence.test.ts:413-420` |

## Findings

### FID-1 — major: exact-head run branch identity is collected and then dropped

**Where:**

- `scripts/validate-phase12-ci-gate-evidence.ts:91-100` correctly includes `head_branch` in `RunRow`;
- chain reconstruction correctly filters on it at `scripts/validate-phase12-ci-gate-evidence.ts:205-208`;
- but exact-head `runEvidence` objects emitted at `scripts/validate-phase12-ci-gate-evidence.ts:168-179` omit branch entirely;
- `RcCiRun` at `lib/phase12-ci-gate-evidence.ts:21-37` has no branch/ref field, so the evaluator and downstream reviewer cannot distinguish a same-SHA run on the intended integration branch from a same-SHA run on another branch/ref.

**Why this matters:** the blueprint required exact-head evaluation to remain event/tree based only while making the intended ref explicit and preventing non-matching rows from becoming silently indistinguishable. The artifact does carry top-level `branch` (`scripts/validate-phase12-ci-gate-evidence.ts:387`), but that is the operator's input label, not per-run evidence. A same-SHA push or dispatch row from another branch would be byte-identical in `runEvidence` to an intended-branch row. Exact commit pinning still pins tree content, so this is not a critical tree-substitution hole; it is a release-ref provenance gap.

**Smallest repair:** add `headBranch: string | null` to `RcCiRun`, populate it in `collectRunsForSha`, schema-validate its shape, and either:

1. require push-event qualifying rows to have `headBranch === args.branch`, with non-matching rows diagnostic-only; or
2. if CTO intentionally keeps branch-agnostic exact-tree semantics, still emit the per-row branch and add an explicit evaluator check/report that at least one qualifying push row belongs to the declared integration branch.

Add one positive intended-branch test, one foreign-branch negative/diagnostic test, and one null-branch fail-closed or explicitly adjudicated test.

### FID-2 — medium: terminal collector state machine is implemented but not directly non-vacuously tested

**Where:** `collectChain` at `scripts/validate-phase12-ci-gate-evidence.ts:185-312` contains the real terminal algorithm; `tests/unit/phase12-ci-gate-evidence.test.ts:365-382` only feeds preconstructed `ChainTermination` objects into the pure evaluator.

**Coverage consequence:** the 29/29 suite proves the evaluator rejects bad termination objects, but does not prove the collector actually computes the right object for:

- immediate versus delayed heavy baseline;
- stopping without API calls beyond terminal baseline;
- untruncated repository root;
- depth exhaustion;
- API failure before baseline;
- API failure followed by later baseline discovery;
- branch-mismatched push rows excluded from `pushRunShas`;
- multi-commit push reconstruction through real ancestor/run ordering.

**Why this matters:** F1/F2 were both production-shape/test-shape mismatches. Repeating that pattern in the collector would leave the central new algorithm validated only by types and live manual probing.

**Smallest repair:** extract the chain-window/reduction logic into a pure function or dependency-inject the git/API interfaces, then add focused fixtures for the seven cases above. This does not require GitHub API access or collector execution in tests.

### FID-3 — medium/low: own-diff reconstruction is correct for ordinary multi-commit direct pushes but relies on an unrecorded linear-history assumption

**Where:** `nearestPushBoundary` at `lib/phase12-ci-gate-evidence.ts:263-275`; collector use at `scripts/validate-phase12-ci-gate-evidence.ts:296-305`.

**Assessment:** for the fleet's ordinary linear direct-push shape, the implementation is correct. If one push contains commits `A..D` and only head `D` receives a workflow run, the nearest older first-parent push-run head is the prior branch tip, so `boundary..D` reconstructs the whole push diff. The pure tests at `tests/unit/phase12-ci-gate-evidence.test.ts:353-363` cover immediate and batched boundaries plus absent-boundary cases.

**Residual:** the actual gate classifies the push using GitHub's `before..sha` (`scripts/ci-heavy-gate.py:78-91`). Reconstructing that diff from the nearest push-run head is exact only for non-force-pushed linear branch advancement with a workflow row for the prior push head. Force-push/nonlinear replacement or missing workflow-trigger rows can make the reconstructed diff differ from the real `before..sha`; missing data often fails closed, but the artifact does not record the linearity assumption or prove equivalence.

**Smallest repair:** do not redesign pre-freeze. Record an explicit artifact field such as `ownDiffReconstructionAssumption: 'linear_first_parent_direct_push_no_force'` and have the final reviewer confirm no force-push/branch rewrite occurred. Longer term, emit the gate's exact `before` SHA and/or classified file count into the CI log so post-hoc validation compares against the same input the gate used.

### FID-4 — low: collector usage comment is stale

**Where:** `scripts/validate-phase12-ci-gate-evidence.ts:10-12` still shows usage without required `--branch`, while the parser correctly requires it at lines 43-46.

**Smallest repair:** update the comment to the exact required invocation. No behavioral impact.

### FID-5 — low: several required schema branches lack direct positive/negative controls

The implementation appears correct, but the static 29-test matrix does not directly cover all blueprint acceptance edges:

- mixed-capitalization same-value lines (`run_heavy=True` plus `run_heavy=true`) do not conflict — P-LOG-4 is absent;
- malformed non-hex `ownDiffBaseSha` is not tested, only null base/diff — compare `lib/phase12-ci-gate-evidence.ts:186-188` with `tests/unit/phase12-ci-gate-evidence.test.ts:210-217`;
- no positive control where harness checkout SHA differs from RC SHA but `candidateAncestorOfCheckout=true`, even though the blueprint explicitly forbids requiring equality;
- empty branch label, malformed checkout SHA, negative `ancestorsInspected`, and zero/negative `depthRequested` schema branches are untested;
- terminal malformed-detail/non-integer-count branches are untested.

These are small additions to existing helpers, not architectural work.

### FID-6 — informational residual outside blueprint fidelity: duplicate `(runId, runAttempt)` uniqueness remains unchecked

Viktor's round-2 note identifies duplicate run/attempt rows as a minor hardening gap. `evidenceSchemaProblems` does not enforce uniqueness. This was not a required V2-RC-02/04 blueprint control, so it does not block implementation fidelity to `bafd6eb`; it should remain a bounded hardening item unless Security elevates it.

## 29/29 test-matrix assessment

Static count: exactly 29 `it` blocks in `tests/unit/phase12-ci-gate-evidence.test.ts`.

| Required control family | Coverage |
|---|---|
| skipped docs-only run rejected / no runs rejected | covered |
| three forcing mechanisms and retracted-rerun semantics | covered |
| failed/incomplete validate job rejected | covered |
| own-diff code/machine-read/empty/null negative controls | covered |
| cumulative-code versus own-docs positive fast-path control | covered |
| inverse own-code/cumulative-docs negative control | covered |
| production-shaped historical capitalization and lowercase output | mostly covered; mixed-case same-value control absent |
| contradictory recorded boolean versus log | covered |
| pull-request and non-tree-exact events rejected | covered |
| nearest push boundary immediate/batched/null/absent | pure-helper covered; collector integration untested |
| terminal provenance object acceptance/rejection | evaluator covered; collector computation untested |
| harness provenance missing/dirty/shallow/non-ancestor/wrong hash/wrong version/wrong path | covered |
| pass-to-fail single-field mutation | covered |
| machine-read prefix drift guard with negative control | covered |
| collector terminal algorithm/branch filtering integration | not covered |

## Bottom line

`bafd6eb` is a strong, narrow implementation of the blueprint's core model. I would not block it on redesign, but I would not yet issue an unconditional conformance pass because FID-1 violates explicit branch-provenance fidelity and FID-2 leaves the new collector state machine without direct non-vacuous coverage. Both repairs are small. Even after they land, final acceptance remains conditioned on Viktor/Angel live probes: real lowercase/historical log extraction, a real post-`42fe9e0` own-diff skip, tiny-depth termination failure, provenance hash recomputation, and mutation of own-diff content flipping the verdict to fail.
