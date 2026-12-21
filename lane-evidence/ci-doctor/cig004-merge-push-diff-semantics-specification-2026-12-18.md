# CI Doctor — CIG-004 merge-push diff-semantics repair specification (2026-12-18)

Author: ci-doctor  
Assignment authority: CTO ruling `lane-evidence/cto/gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md` (commit `73076a6d` when first observed)  
Implementation owner per ruling: software-factory, post-freeze-release  
Probe owner per ruling: pluto  
Status: **specification for implementation; no product-code change authorized or proposed for landing during the freeze**

## 1. Assignment and acceptance target

The CTO adjudicated CIG-004 as a gate defect and assigned this exact acceptance criterion before implementation:

> For any push range containing merge commits, classification must use the same diff semantics the validator uses for retrospective reconstruction, with positive controls demonstrating heavy-classification of CSV-carrying merges and correct carve-out behavior on non-merge pushes.

This document is the required specification. It is deliberately implementation-oriented: the semantics below are normative, not a design survey.

## 2. Defect mechanism established at the pin history

The current gate evidence-only fast path in `scripts/ci-heavy-gate.py` classifies with:

```text
git diff --name-only GATE_BEFORE GATE_SHA
```

That is the pushed-range tree diff. It is correct for ordinary linear pushes, where `GATE_BEFORE` is the previous branch tip and also the nearest earlier push boundary. It is not correct for the merge-bubble fast-forward pattern used during the incident window.

The validator reconstructs a push's own diff differently. `lib/phase12-ci-gate-evidence.ts:nearestPushBoundary` walks the candidate's **first-parent ancestry** and selects the nearest older ancestor carrying any exact-head `ci` push run on the declared integration branch, regardless of that run's status or conclusion. The authoritative diff is then:

```text
git diff --name-only <nearest-first-parent-push-boundary> <candidate-sha>
```

For merge bubbles these are inverse-direction measurements:

- `integration-tip..merge` measures only the side-branch lane-evidence content newly added to integration;
- `first-parent-boundary..merge` measures what entered the first-parent chain since the last integration-branch push boundary, including integration content incorporated through the merge.

Machine verification against the four historical CIG-004 failing links:

| skipped merge link | skip run | integration-parent (`^2`) pushed-range diff | validator boundary | first-parent depth | boundary diff | machine-read content in boundary diff |
|---|---:|---:|---|---:|---:|---|
| `2570521d65bf3ca836f61fba8e48be740790e774` | `50137705797` | 2 lane-evidence files | `a63de6be00e271971af6776d7e36884390a8eb0f` / run `50137438452` | 2 | 6 files | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` |
| `b6c812c6de8c94245336d7a6d7f9d6ad99303206` | `50128649582` | 2 lane-evidence files | `ed1dd866ebd132f65fb4efd34ca77eb871244402` / run `50123023413` | 2 | 63 files | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` |
| `b3293ea1afd118a28fb5d6e50431cfa7614ad551` | `50119087537` | 2 lane-evidence files | `eb6ae2ade651f654dfbf37963aa4bdedecccb2c2` / run `50115977753` | 3 | 39 files | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` |
| `eb6ae2ade651f654dfbf37963aa4bdedecccb2c2` | `50115977753` | 5 lane-evidence files | `eb164519f33d2514bc743be408259c68b75898a2` / run `50105136269` | 6 | 103 files | `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` |

Therefore all four skips were false negatives under the validator's own-push authority: the pushed-range diff was evidence-only, but the validator-aligned reconstruction contained the machine-read CSV. The repair must close that divergence rather than special-case the four historical commits.

## 3. Normative repaired semantics

### 3.1 Required additional input

The workflow must pass the pushed ref's branch name explicitly:

```yaml
GATE_REF_NAME: ${{ github.ref_name }}
```

For `push` events this is the branch whose push-boundary chain is being extended. Missing, empty, or malformed `GATE_REF_NAME` fails closed to heavy. The gate must not infer branch identity from detached `HEAD`.

This exactly matches validator provenance on the integration branch. For non-integration branch pushes, the same algorithm uses that pushed branch's own boundary chain; those runs remain outside release-candidate chain authority until the content reaches the declared integration branch.

### 3.2 Exact push-boundary reconstruction

For every `push` event, before any evidence-only light classification, the gate must:

1. compute the full first-parent ancestry of `GATE_SHA` with `git rev-list --first-parent GATE_SHA`;
2. begin after `GATE_SHA` itself;
3. walk ancestors newest-to-oldest;
4. for each candidate ancestor, collect exact-head workflow-run evidence from GitHub with complete pagination;
5. select the first ancestor having at least one run satisfying all of:
   - `name == "ci"`,
   - `event == "push"`,
   - `head_sha == candidate` exactly,
   - `head_branch == GATE_REF_NAME` exactly;
6. **not** filter that boundary run by `status` or `conclusion` — the validator counts any same-branch exact-head push run as a push boundary;
7. treat API failure, incomplete/ambiguous pagination, rev-list failure, absent branch input, foreign-branch-only runs, or absence of any boundary as heavy classification.

The exact-head endpoint shape used by the validator collector is:

```text
/actions/runs?head_sha=<candidate>&per_page=100&page=<n>
```

Implementations may optimize by maintaining a paginated branch/run index, but only if the index preserves exactly the same membership predicate and incomplete pagination fails closed. The prior unfiltered newest-30-runs query is not sufficient evidence for boundary reconstruction.

### 3.3 Authoritative own-push diff and light invariant

Let `BOUNDARY` be the SHA selected in section 3.2. The only diff that may authorize the evidence-only fast path is:

```text
git diff --name-only BOUNDARY GATE_SHA
```

The gate may emit `run_heavy=false` only when all of the following hold:

1. the diff command succeeds;
2. the resulting file list is nonempty after blank-line filtering;
3. every path satisfies the existing docsish predicate:
   - starts with `lane-evidence/`, or
   - starts with `docs/`, or
   - ends with `.md`;
4. no path satisfies any machine-read carve-out prefix in the canonical `MACHINE_READ_DOC_PREFIXES` tuple.

Every other push outcome is `run_heavy=true`: empty diff, diff failure, machine-read path, non-documentation path, missing boundary, ambiguous run provenance, branch mismatch, API failure, or malformed input.

`GATE_BEFORE` remains useful diagnostic provenance and input validation, but it is **not** diff authority for skip eligibility. No conditional merge-detection branch is required: using validator boundary semantics uniformly makes merge bubbles, multi-commit pushes, merge-not-at-head pushes, and linear pushes the same algorithm.

### 3.4 Legacy cumulative nearest-green logic must not override the invariant

The legacy cumulative nearest-green scan may be retained only as additional conservative/heavy-forcing diagnostic logic. It must never convert a push to light when the validator-aligned own-push diff is missing, empty, non-documentation-carrying, or machine-read-carrying.

Rationale: CIG-004 evaluates every skipped run against own-push evidence. A cumulative-diff override would preserve a permanent validator/gate semantics mismatch even in non-merge edge cases (for example, revert-to-baseline tree convergence). The cheapest correct architecture is therefore to make the validator-aligned own-push diff the sole light-classification authority for push events. If implementation retains the cumulative scan, its role is defense-in-depth only and must be documented as such.

The implementation patch must update the script docstring and `docs/phase12-rc-validation-plan.md` section 2.1 so operator-facing doctrine no longer describes the legacy cumulative scan as an independent light-producing authority if that behavior is removed or subordinated.

### 3.5 Normative pseudocode

```python
def decide_push():
    if missing_or_invalid_inputs():
        return heavy("missing or malformed push inputs")

    ancestors = git(["rev-list", "--first-parent", sha])  # full-depth checkout
    if ancestors_failed_or_empty_or_first_is_not(sha):
        return heavy("first-parent ancestry unavailable")

    boundary = None
    for candidate in ancestors[1:]:
        runs = exact_head_ci_push_runs(candidate, branch=ref_name)
        if api_failed_or_incomplete:
            return heavy("boundary api evidence unavailable")
        if exact_same_branch_push_run_exists(runs, candidate):
            boundary = candidate
            break

    if boundary is None:
        return heavy("no same-branch first-parent push boundary")

    files = git(["diff", "--name-only", boundary, sha])
    if diff_failed:
        return heavy("validator-aligned own-push diff failure")
    files = nonempty_lines(files)

    if not files:
        return heavy("empty validator-aligned own-push diff")
    if any(is_machine_read(path) for path in files):
        return heavy("machine-read input changed in validator-aligned own-push diff")
    if any(not is_docsish(path) for path in files):
        return heavy("non-documentation change in validator-aligned own-push diff")

    return light("evidence-only validator-aligned own-push diff")
```

## 4. Required positive-control suite

The implementation must include deterministic positive controls executed in CI. They must construct temporary git repositories and inject a fake run-index/boundary lookup seam; they must not depend on live GitHub API state. Failure of any control must fail the validating CI job.

Minimum required controls:

| id | fixture geometry | expected |
|---|---|---|
| MPG-01 | linear non-merge push; previous tip is boundary; only `lane-evidence/*.md` or ordinary docs changed | `run_heavy=false` |
| MPG-02 | same linear geometry but `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` changed | `run_heavy=true` |
| MPG-03 | same linear geometry but a non-documentation path such as `scripts/example.ts` changed | `run_heavy=true` |
| MPG-04 | multi-commit linear push; intermediate commit has no push run; nearest boundary is the prior pushed tip; all files evidence-only | `run_heavy=false` |
| MPG-05 | merge-bubble fixture: integration-parent/pushed-range diff is evidence-only, while first-parent validator boundary diff includes `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `run_heavy=true` |
| MPG-06 | same merge-bubble topology, but inverse first-parent content is ordinary documentation outside all machine-read carve-outs | `run_heavy=false` |
| MPG-07 | same merge-bubble topology, but inverse first-parent content includes a non-documentation file | `run_heavy=true` |
| MPG-08 | merge commit is inside the pushed range but is not the push head; boundary reconstruction from the push head still traverses the merge-bearing first-parent chain and sees the CSV | `run_heavy=true` |
| MPG-09 | no same-branch exact-head push boundary exists in first-parent ancestry | `run_heavy=true` |
| MPG-10 | boundary-run API lookup fails or pagination is incomplete/ambiguous | `run_heavy=true` |
| MPG-11 | exact-head runs exist only with a different `head_branch` | `run_heavy=true` |
| MPG-12 | boundary reconstruction succeeds but `boundary..sha` diff is empty | `run_heavy=true` |
| MPG-13 | parameterized carve-out matrix: every canonical machine-read prefix forces heavy in both linear and merge-bubble fixtures | `run_heavy=true` for every prefix |
| MPG-14 | legacy cumulative-override regression: nearest-green cumulative tree diff is empty/documentation-only, but validator-aligned own-push diff contains a non-documentation or machine-read file | `run_heavy=true` |
| MPG-15 | missing/empty `GATE_REF_NAME` on a push | `run_heavy=true` |

MPG-05 is the direct CTO-required CSV-carrying merge control. MPG-01/MPG-04 are the direct CTO-required non-merge carve-out controls. MPG-08 is required because the acceptance text says “push range containing merge commits,” not merely “push whose head is a merge commit.” MPG-14 prevents reintroduction of cumulative nearest-green logic as a light-producing override.

Positive-control output must be non-vacuous: print or record each control id, expected value, actual value, boundary SHA, diff authority SHA pair, and matched machine-read/non-docs path where applicable. A zero-control or all-control-skipped run is failure.

## 5. Implementation constraints and non-goals

1. Do not weaken, reorder, duplicate, or broaden `MACHINE_READ_DOC_PREFIXES`. The existing drift guard in `tests/unit/phase12-ci-gate-evidence.test.ts` must continue to prove exact equality with the validator mirror.
2. Do not change validator semantics to fit the gate. The validator's retrospective reconstruction is the authority per CTO ruling.
3. Do not use pull-request runs as boundary evidence.
4. Do not count foreign-branch same-SHA runs as boundary evidence.
5. Do not treat a boundary run's success/failure/cancellation as membership criteria; any same-branch exact-head push run is a boundary. Validation coverage remains a separate concern.
6. Do not silently truncate the first-parent walk or API pagination. Operational bounds are permissible only when exhaustion returns heavy.
7. Preserve fail-closed behavior for non-push events, malformed/zero `before`, missing repository/token inputs, rev-list failure, diff failure, and empty diffs.
8. Keep reason strings truthful. Light output must identify the validator-aligned boundary, for example `evidence-only validator-aligned push diff (N files, boundary <short-sha>)`; heavy output must identify whether the decisive evidence was machine-read, non-documentation, missing boundary, API failure, or empty diff.
9. The repair must not rewrite or erase the historical CIG-004 FAIL record. It is forward-looking gate repair only.
10. This specification does not authorize implementation during the product-code freeze and does not authorize resumption of the merge-bubble side-branch integration pattern. Devin-coach process flash 12's discontinuation guidance stands independently.

## 6. Acceptance evidence required from software-factory

The implementation batch is acceptable only when all of the following are published as lane evidence:

1. patch/patch-series identity, base SHA, file SHA-256 inventory, and exact validation tree lineage;
2. the positive-control matrix above, all passing, including MPG-05/MPG-08 CSV-merge controls and MPG-01/MPG-04 non-merge carve-out controls;
3. focused lint/typecheck or language-appropriate static checks for touched files;
4. a real or faithfully simulated gate-output transcript demonstrating lowercase `run_heavy=true/false` output exactly once per execution;
5. confirmation that `.github/workflows/ci.yml` supplies `GATE_REF_NAME` for the gate step;
6. confirmation that `docs/phase12-rc-validation-plan.md` section 2.1 and the gate docstring match the implemented authority model;
7. a pluto probe report independently replaying at least MPG-05, MPG-08, MPG-13, and MPG-14 against the landed candidate bytes;
8. no regression in the existing validator unit suite, especially `nearestPushBoundary`, machine-prefix drift guard, and workflow-log extraction tests.

## 7. Verdict

Specification complete and ready for software-factory implementation after freeze release. The central rule is small but strict: **a push may be light only when the validator-aligned first-parent push-boundary diff is nonempty evidence-only with no machine-read carve-out.** `GATE_BEFORE` remains diagnostic input, never skip authority.
