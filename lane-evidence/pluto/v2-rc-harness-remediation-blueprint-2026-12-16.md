# Pluto patch-level remediation blueprint — v2 RC harness V2-RC-01/02/04

**Author:** pluto | **Date:** 2026-12-16 | **Observed integration commit:** `96e1add839120ed00ceb6fdab15a9c7d96c13cb4`
**Scope:** exact minimal remediation design for `lib/phase12-ci-gate-evidence.ts`, `scripts/validate-phase12-ci-gate-evidence.ts`, and `tests/unit/phase12-ci-gate-evidence.test.ts` only. This is a blueprint, not implementation. No application/test/migration files were edited.
**Routing context:** CTO `13ffdfc` assigns implementation to Alva; Viktor primary and Angel corroboration re-probe only after heavy validation.

## Publication-time implementation-state refresh

This blueprint was drafted against `96e1add839120ed00ceb6fdab15a9c7d96c13cb4`; before publication the integration branch advanced through `cc411c52d5d6edc3bcf20c04265b714bd67c4849`. Relevant landed changes:

- Viktor's failover re-probe `5f91ecd` independently confirmed the capitalization blocker as F1, found the empty-chain/depth vacuity F2, and left broader chain semantics/provenance open.
- `bbce932` lowercases future gate log output; heavy validation was still in progress at publication time.
- `9c80d21` implements case-insensitive extraction and the non-empty-chain fail-closed invariant.
- `a1b6332` implements normalized workflow-log corroboration for historical capitalized lines and positive-integer `--chain-depth` validation. Its focused suite is reported 22/22, but heavy CI was still in progress at publication time.
- `f881eee` records Noe's live collector confirmation against green heavy run `49765830058`/`f60e60d`: historical capitalized extraction is now empirically closed (`changesGateRunHeavy=true`, workflow-log source, one matched line, hash binding present). The remaining live failure is chain completeness/semantics, exactly the open scope below.

Therefore sections 1A/1B and the parser/log controls below are now **verification targets for already-landed code**, not new implementation work. The remaining pre-freeze blueprint scope is principally V2-RC-02 own-push-diff chain semantics plus full termination provenance, and V2-RC-04 artifact self-provenance. Nothing in the landed F1/F2 fixes closes those broader items.

## Current-state correction

CTO direct commit `bbce932c6afd698e827ac2ba69e77cb06f76e903` already changed `scripts/ci-heavy-gate.py` to print lowercase `run_heavy=true/false`. At the observed commit, heavy CI for `bbce932` was still in progress, so closure is implementation-only until that run completes. That gate-side fix is necessary, but the collector should still normalize case because historical production logs contain Python-capitalized `run_heavy=True/False`, and the normalization cost is two lines with no semantic widening.

The minimal pre-freeze patch below therefore treats V2-RC-01 as **closeout hardening**, not a substitute for `bbce932`: production-forward runs should emit lowercase, while the extractor must correctly interpret both historical capitalized and current lowercase real log shapes.

## Required pre-freeze blast radius

Required now:

1. production-faithful `run_heavy` parsing and evaluator corroboration — **implemented by `9c80d21`/`a1b6332`, pending heavy validation and re-probe**;
2. own-push-diff evidence-only fast-path chain semantics — **open**;
3. explicit chain termination/completeness provenance sufficient to make depth exhaustion fail closed and non-vacuous — **partially implemented for empty/invalid depth; full terminal semantics open**;
4. collector/evaluator self-provenance in the generated artifact — **open**;
5. test fixtures and controls proving all four — **parser/depth controls partly landed; chain/provenance controls open**.

Explicitly deferred as nice-to-have:

- V2-RC-03 adaptive/deeper chain-walk optimization, API-call reduction, richer diagnostics, and depth tuning beyond explicit fail-closed completeness;
- V2-RC-05 immutable-tag dispatch procedure, workflow-definition/ref binding, and exact dispatch-input capture.

Do not expand the pre-freeze implementation into those deferred items.

## 1. `lib/phase12-ci-gate-evidence.ts` — exact minimal changes

**Freshness note:** the parser/corroboration changes in 1A/1B have already landed in substantively equivalent form in `9c80d21`/`a1b6332`. Treat those subsections as the acceptance oracle and do not churn the landed implementation merely to match this wording. The remaining new implementation in this file is 1C/1D/1E/1F/1G.

### 1A. Normalize real `run_heavy` capitalization

Replace the two lowercase-only regex uses in `extractRunHeavyOutput` with one shared case-insensitive regex and normalize before boolean conversion:

```ts
const RUN_HEAVY_OUTPUT = /run_heavy=(true|false)(?=\s|:|$)/i;

const matchedLines = text.split(/\r?\n/).filter((line) => RUN_HEAVY_OUTPUT.test(line));
const values = matchedLines.map((line) => RUN_HEAVY_OUTPUT.exec(line)?.[1]?.toLowerCase() === 'true');
```

Keep conflict behavior unchanged: conflicting boolean values still produce `{ value: null, conflicting: true }`; different capitalization of the same boolean does **not** conflict.

### 1B. Make evaluator corroboration use the same parser

Replace the case-sensitive `firstMatchedLine.includes(...)` check in `evidenceSchemaProblems` with parser-based corroboration:

```ts
const corroboratedValue = typeof gateEvidence.firstMatchedLine === 'string'
  ? extractRunHeavyOutput(gateEvidence.firstMatchedLine).value
  : null;
if (corroboratedValue !== run.changesGateRunHeavy) {
  problems.push(`${label} changes-gate log evidence does not corroborate the recorded output`);
}
```

This preserves the existing fail-closed schema behavior while accepting both `run_heavy=True` and `run_heavy=true` when they agree with the collected boolean.

### 1C. Extend chain links with own-push diff evidence while retaining cumulative diagnostics

Minimal compatible shape:

```ts
export interface ChainLink {
  sha: string;
  greenPushRunSkippedHeavy: boolean;
  // Diagnostic nearest-green cumulative reconstruction only. Not authority for CIG-004.
  cumulativeDiffFiles: string[] | null;
  // Authority for the evidence-only fast path: reconstructed push boundary and diff.
  ownDiffBaseSha: string | null;
  ownDiffFiles: string[] | null;
}
```

Schema validation should type-check both new fields but treat nulls as missing evidence for CIG-004 rather than malformed schema, exactly as `cumulativeDiffFiles === null` was handled before.

### 1D. Change CIG-004 authority from cumulative diff to own-push diff

In the CIG-004 loop, use `link.ownDiffFiles` and `link.ownDiffBaseSha` for skip validity:

- skipped link with null `ownDiffBaseSha` or null `ownDiffFiles` fails closed;
- empty `ownDiffFiles` fails because a correct skip cannot have an empty push diff under current gate behavior;
- any non-docsish file fails;
- any machine-read carve-out file fails;
- docs/evidence/Markdown-only files pass;
- `cumulativeDiffFiles` may be retained in the artifact for diagnostics but must not invalidate a skip when the own-push diff is genuinely evidence-only.

The key positive semantic control is: cumulative diagnostic contains `lib/` or migration files, while own-push diff contains only `lane-evidence/...` or `docs/...` => **pass**. This reproduces the legitimate post-`42fe9e0` fast-path case. The negative control is the inverse: own-push diff contains code even when cumulative diagnostic is docs-only => **fail**.

### 1E. Add explicit chain termination provenance

Minimal shape:

```ts
export type ChainTerminationStatus =
  | 'heavy_baseline_reached'
  | 'repository_root_reached'
  | 'depth_exhausted_before_heavy_baseline'
  | 'api_incomplete_before_heavy_baseline';

export interface ChainTermination {
  status: ChainTerminationStatus;
  complete: boolean;
  terminalSha: string | null;
  ancestorsInspected: number;
  depthRequested: number;
  detail: string;
}
```

Add `chainTermination: ChainTermination | null` to `CiGateEvidenceInput`. Schema validation must fail closed when it is missing, malformed, has negative counts, has an invalid terminal SHA, or has `complete !== true` / a non-terminal status. `chainEvidenceComplete` remains the separate evidence-collection predicate: termination says the walk reached a declared endpoint; evidence completeness says every required API/git/boundary/diff item inside that walk was collected.

Required semantics:

- preferred terminal condition: nearest older first-parent green push run whose `validate` job succeeded, excluding the RC run itself;
- if the untruncated first-parent walk reaches repository root before such a run, terminal status may be `repository_root_reached`;
- depth exhaustion before either endpoint is never complete;
- API incompleteness before either endpoint is never complete;
- missing push-boundary reconstruction does not change termination status, but sets `chainEvidenceComplete=false`.

### 1F. Add harness self-provenance input schema

Minimal shape:

```ts
export interface HarnessProvenance {
  schemaVersion: 'phase12-ci-gate-evidence/v2.1';
  evaluator: { path: 'lib/phase12-ci-gate-evidence.ts'; sha256: string };
  collector: { path: 'scripts/validate-phase12-ci-gate-evidence.ts'; sha256: string };
  gate: { path: 'scripts/ci-heavy-gate.py'; sha256: string };
  workflow: { path: '.github/workflows/ci.yml'; sha256: string };
  checkout: {
    sha: string;
    clean: boolean;
    shallowRepository: boolean;
    branch: string;
    candidateAncestorOfCheckout: boolean;
  };
}
```

Add `harnessProvenance: HarnessProvenance | null` to `CiGateEvidenceInput`. Schema validation must require:

- exact schema version `phase12-ci-gate-evidence/v2.1`;
- exact expected relative paths;
- lowercase 64-hex SHA-256 values;
- lowercase 40-hex checkout SHA;
- `checkout.clean === true`;
- `checkout.shallowRepository === false`;
- non-empty branch/ref label;
- `checkout.candidateAncestorOfCheckout === true`.

Do **not** require `checkout.sha === rcCommitSha`. Requiring equality would make it impossible to re-probe historical commits with a remediated harness. The correct invariant is independent pinning: candidate SHA and harness checkout SHA are both recorded, and candidate ancestry/clean/full-history facts fail closed.

### 1G. Export a pure push-boundary helper for non-vacuous collector tests

```ts
export function nearestPushBoundary(
  ancestors: string[],
  pushRunShas: ReadonlySet<string>,
  sha: string
): string | null {
  const start = ancestors.indexOf(sha);
  if (start < 0) return null;
  for (let index = start + 1; index < ancestors.length; index += 1) {
    const candidate = ancestors[index]!;
    if (pushRunShas.has(candidate)) return candidate;
  }
  return null;
}
```

Rationale: for linear direct-push history, the nearest older first-parent ancestor with any CI push run is the previous push boundary. If several intermediate commits have no run because they arrived in the same push, the diff from that boundary to the candidate exactly reconstructs the multi-commit push diff. If runs are missing for another reason, the diff is over-inclusive or null; both outcomes fail closed rather than inventing coverage.

## 2. `scripts/validate-phase12-ci-gate-evidence.ts` — exact minimal changes

### 2A. CLI provenance input

Add required `--branch <ref-label>` to usage. Final RC evidence must not infer branch ambiguously from detached `HEAD`. Example final invocation:

```bash
npm run validate:phase12-ci-evidence -- \
  --sha <RC_SHA> \
  --repo scaramalac/truck-provider-lease-purchase-os \
  --branch devin/phase11-ancillary-election-consent \
  --chain-depth <explicitly justified depth>
```

### 2B. Extend API row shape

Add `head_branch: string | null` to `RunRow`. For chain reconstruction, count a boundary only when:

```ts
run.name === 'ci'
&& run.event === 'push'
&& run.head_sha === ancestor
&& run.head_branch === args.branch
```

Non-matching runs must not be used as integration-branch chain boundaries. Exact-head RC run evaluation may remain event/tree based, but the artifact branch label must make the intended ref explicit; if the implementer retains non-matching rows for diagnostics, they must carry their `head_branch` value rather than being silently indistinguishable.

### 2C. Rewrite `collectChain` around own-push boundaries and explicit termination

Exact required algorithm:

1. Compute the full first-parent list before slicing so root-versus-depth truncation is known:

   ```ts
   const allAncestors = git(['rev-list', '--first-parent', sha]).split('\n').filter(Boolean);
   const truncatedByDepth = allAncestors.length > depth + 1;
   const ancestors = allAncestors.slice(0, depth + 1);
   ```

2. Walk bounded ancestors newest-to-oldest and collect exact-head CI runs. Stop once the terminal green-heavy baseline is reached; do not spend API calls beyond it. Record:
   - whether at least one matching integration-branch push run exists (`pushRunShas`);
   - whether a completed successful push run exists (`greenPush`);
   - whether that green run has a successful `validate` job (`greenHeavy`).
   API failure marks termination `api_incomplete_before_heavy_baseline` unless a terminal baseline was already reached; it also makes evidence incomplete.

3. Find the terminal baseline as the first index greater than zero whose ancestor is a green heavy push run. If none:
   - use `repository_root_reached` only when `truncatedByDepth === false`;
   - otherwise use `depth_exhausted_before_heavy_baseline` and `complete=false`.

4. For every green push run in the inspected window, compute two independent diffs:
   - legacy/diagnostic `cumulativeDiffFiles`: nearest older green baseline as current code already does;
   - authoritative `ownDiffFiles`: nearest older first-parent ancestor in `pushRunShas`, using `nearestPushBoundary`; this correctly reconstructs multi-commit pushes because intermediate non-push-head commits have no CI push run.

5. For every skipped green link, missing `ownDiffBaseSha`, git diff failure, or null diff sets `chainEvidenceComplete=false`; never substitute cumulative diff as authority.

6. Return `{ chain, complete, termination }`, where `termination` contains status, terminal SHA, inspected ancestor count, requested depth, and a short detail string. The artifact must include both `chainEvidenceComplete` and `chainTermination`.

This is the minimal semantic correction. Do not pre-freeze optimize the API fan-out or add adaptive depth unless required by measured rate-limit failure; those are V2-RC-03 nice-to-haves.

### 2D. Compute and emit self-provenance

Import `readFileSync` in addition to existing `mkdirSync`/`writeFileSync`, reuse `createHash`, and add:

```ts
function fileSha256(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}
```

Before evaluation, collect:

- `git rev-parse HEAD`;
- `git status --porcelain` empty/nonempty;
- `git rev-parse --is-shallow-repository`;
- `git merge-base --is-ancestor <RC_SHA> HEAD` or equality, represented as `candidateAncestorOfCheckout`;
- SHA-256 of the evaluator, collector, gate, and workflow files;
- the explicit `--branch` value.

Pass this object into `evaluatePhase12CiGateEvidence` and emit it in the artifact. The evaluator, not operator discipline, must fail malformed/dirty/shallow/non-ancestor provenance.

### 2E. Version the artifact

Change the emitted schema string to:

```ts
schema: 'phase12-ci-gate-evidence/v2.1'
```

A versioned erratum is preferable to silently redefining `v2` because chain-link semantics and required provenance fields change. If CTO insists on retaining the exact `v2` string because no consumer has relied on it, that is a naming decision only; it must not reduce the required fields or fail-closed validation.

## 3. `tests/unit/phase12-ci-gate-evidence.test.ts` — exact minimal changes

### 3A. Production-shaped fixture helper

Change `workflowLogEvidence` to emit a real GitHub Actions-shaped line, parameterized by casing:

```ts
function workflowLogEvidence(runHeavy: boolean, casing: 'lower' | 'python' = 'python') {
  const token = casing === 'python'
    ? (runHeavy ? 'True' : 'False')
    : (runHeavy ? 'true' : 'false');
  return {
    source: 'workflow_log' as const,
    matchedLineCount: 1,
    firstMatchedLine: `2026-12-16T08:56:49.5497616Z run_heavy=${token}: non-documentation changes since baseline 84312d84: scripts/gate-c-evidence-registry.ts (+0 more)`,
    logSha256: '0'.repeat(64)
  };
}
```

Defaulting to Python casing is deliberate: it is the historical production shape that exposed the vacuity. Add one explicit lowercase test reflecting post-`bbce932` production-forward output.

### 3B. Default passing provenance helpers

Add compact helpers used by the existing `input()` wrapper:

```ts
function passingTermination(overrides: Partial<ChainTermination> = {}): ChainTermination { ... }
function passingHarnessProvenance(overrides: Partial<HarnessProvenance> = {}): HarnessProvenance { ... }
```

The defaults should be valid so existing behavioral tests remain focused. Malformed provenance tests override one field at a time.

### 3C. Update existing chain fixtures

Every synthetic `ChainLink` gains `ownDiffBaseSha` and `ownDiffFiles`. For existing negative tests that currently put non-documentation content only in `cumulativeDiffFiles`, move that content into `ownDiffFiles` when the intended behavior is failure. Keep at least one cumulative-code/own-docs pass fixture to prove fast-path semantics.

The legacy Release Tester probe modernization shim may map old `cumulativeDiffFiles` into `ownDiffFiles` with a synthetic base SHA solely to preserve the old probe classes as regression inputs. That remains regression evidence, not independent re-probe evidence.

### 3D. Required pure tests

Add or update tests so the suite contains these exact controls:

| ID | Control | Expected |
|---|---|---|
| P-LOG-1 | real-shaped line with `run_heavy=True` | extracts `true`, one match, no conflict |
| P-LOG-2 | real-shaped line with `run_heavy=False` | extracts `false`, one match, no conflict |
| P-LOG-3 | post-`bbce932` lowercase line | still extracts correct boolean |
| P-LOG-4 | `True` plus lowercase `true` in separate lines | same normalized value, no conflict |
| N-LOG-1 | `run_heavy=True` plus `run_heavy=false` | conflict, value null |
| N-LOG-2 | no output line | value null, zero matches |
| N-LOG-3 | recorded boolean true but log line false | CIG-000/schema fail |
| P-CHAIN-1 | own diff docs-only, cumulative diagnostic contains code/migration | CIG-004 passes |
| N-CHAIN-1 | own diff contains `lib/` file | CIG-004 fails |
| N-CHAIN-2 | own diff contains `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | CIG-004 fails |
| N-CHAIN-3 | own diff empty | CIG-004 fails |
| N-CHAIN-4 | own diff null or base SHA null/malformed | fail closed |
| P-CHAIN-2 | heavy green link with null diffs | not scrutinized; chain can pass |
| P-BOUND-1 | immediate parent has push run | boundary is immediate parent |
| P-BOUND-2 | intermediate batched commits lack runs | boundary is nearest older push-run head |
| N-BOUND-1 | no older push-run head | boundary null |
| N-BOUND-2 | candidate absent from ancestor list | boundary null |
| P-TERM-1 | heavy baseline reached | complete termination accepted |
| P-TERM-2 | untruncated repository root reached | complete termination accepted |
| N-TERM-1 | depth exhausted | fail even if individual links look valid |
| N-TERM-2 | API incomplete | fail even if individual links look valid |
| P-PROV-1 | well-formed v2.1 provenance | accepted |
| N-PROV-1 | missing provenance | CIG-000 fail |
| N-PROV-2 | dirty checkout | fail |
| N-PROV-3 | shallow checkout | fail |
| N-PROV-4 | candidate not ancestor of checkout | fail |
| N-PROV-5 | malformed file hash or wrong schema version | fail |

### 3E. Non-vacuity requirement

At least one test must intentionally mutate a passing input in exactly one field and assert the verdict flips from pass to fail. The suite must not consist only of independent fail fixtures whose pass path is never demonstrated. Existing mechanism-positive tests already satisfy part of this, but the new chain/provenance controls must each have a passing baseline.

## 4. Viktor/Angel post-implementation live re-probe controls

After Alva implements and heavy CI validates the remediation, the failover re-probe should include these live-data controls in addition to the pure suite:

1. **Current production lowercase control:** run the collector against the first green heavy commit containing the remediation. Required: `changesGateEvidence.source='workflow_log'`, `matchedLineCount>=1`, exact candidate `headSha`, successful validate evidence, and artifact schema `phase12-ci-gate-evidence/v2.1`.
2. **Historical capitalization control:** evaluate a collected/log-fixture line from run `49758395066` containing `run_heavy=True`; extraction must produce true. This may be a unit/fixture control rather than a claim that the historical commit is RC-valid.
3. **Fast-path semantic control:** inspect a real post-`42fe9e0` evidence-only skip whose own diff is lane-evidence-only while cumulative diagnostic contains older code. Required: CIG-004 does not mark that link a misclassification.
4. **Negative live/mutation control:** mutate that link's `ownDiffFiles` to append `lib/phase12-ci-gate-evidence.ts`; verdict must flip to fail.
5. **Termination control:** run with deliberately tiny `--chain-depth 1` on a candidate whose baseline is farther back. Required: explicit `depth_exhausted_before_heavy_baseline` and fail, never silent pass.
6. **Provenance control:** artifact must name exact evaluator/collector/gate/workflow hashes, checkout SHA, branch, clean/full-history state, and candidate ancestry. Viktor/Angel must recompute at least the evaluator/collector hashes from the claimed checkout rather than treating self-reported hashes as self-verifying. Dirty-tree mutation must fail if they can test in a disposable clone without touching shared state.
7. **RT-CIG closure mapping:** map each original RT-CIG-01..07 item to a fresh probe outcome; do not count the embedded old expected-verdict fixture alone as independent closure.

## 5. Explicit deferrals

### V2-RC-03 nice-to-have, not pre-freeze required

Once correctness is fixed, chain collection cost/depth can be improved by caching exact-head run queries, adaptively deepening only until baseline, or recording richer per-ancestor diagnostics. Those are operational improvements. The required pre-freeze property is only that truncation is explicit and fail-closed.

### V2-RC-05 nice-to-have, not pre-freeze required

The exact workflow-dispatch procedure should be CTO-adjudicated separately. The safe direction is an immutable tag at the RC SHA or a frozen branch plus exact run/ref/workflow-definition verification. Do not block the V2-RC-01/02/04 patch on this design because empty-commit forcing or heavy commit selection is sufficient for the first freeze.

## 6. Implementation acceptance summary

Alva's patch is acceptable only if all are true:

- pure evaluator suite remains green with the new production-shaped fixtures;
- extraction handles both historical Python capitalization and post-`bbce932` lowercase output;
- CIG-004 validates own-push diffs, not nearest-green cumulative diffs;
- chain termination is explicit and depth/API incompleteness never passes;
- artifact schema/version and harness provenance are present and malformed provenance fails closed;
- heavy CI validates the exact implementation commit;
- Viktor and Angel then independently re-probe and close RT-CIG-01..07.

**Bottom line:** keep the patch narrow. Do not redesign the release-evidence system. The minimum safe change is parser normalization, own-push-diff authority, explicit termination, and provenance pinning with focused non-vacuous tests.
