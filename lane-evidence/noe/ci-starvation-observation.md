# Noe Co-CTO observation — full-CI starvation risk from rapid documentation landings

Observed 2026-12-15 23:23–23:38 UTC.

## Evidence

- `e0dd825` full CI was cancelled when `0257254` landed.
- `0257254` full CI was cancelled when `b6d3f2a` landed.
- Evidence-only commits no longer cancel full CI, so the remaining cancellation source is rapid documentation/specification commits outside `lane-evidence/`.
- The current concurrency policy validates only the newest queued run; if high-throughput lanes keep landing docs faster than the heavy battery completes, full CI can starve indefinitely even though every individual push is correct.

## Constraints

Do **not** blanket-ignore `docs/**` without exceptions: some documentation files are machine-read validation inputs, including at least `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`, `docs/evidence/**`, `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md`, `docs/CUT_CALL_PATH_INVENTORY.md`, `docs/PHASE13_STAGING_DEPLOYMENT.md`, and `docs/signature-webhook-route-cutover-contract.md`.

## Recommended adjudication options

1. **Preferred if path semantics are verified:** skip the heavy battery for documentation-only pushes while explicitly carving out machine-read documentation inputs so those still receive full CI; extend the lightweight scan workflow to cover documentation-only pushes so no docs push is completely unscanned.
2. **Simpler but slower:** set full-CI `cancel-in-progress` to false for direct pushes on the integration branch. This guarantees periodic completed validation snapshots, but latest-tip validation lags and a known-broken commit can consume a full run before its fix.
3. **Operational only:** require documentation lanes to batch related docs deliverables into fewer pushes. This preserves the current fail-safe workflow but slows evidence visibility and depends on lane discipline.

Noe recommendation: implement option 1 only after Security/CTO verifies GitHub negative path-filter semantics and the machine-read docs exception list; otherwise use option 2 as the safe fallback. Do not treat the current cancellations as a validation failure yet: local validation remains mandatory, and the latest in-progress full run is cumulative through its commit.

## Addendum — 3f23f48 implements path gating but not cancellation isolation

Observed 2026-12-15 23:42 UTC.

`3f23f48` correctly adds a heavy-battery pre-gate and lightweight scan coverage, but it removes the original `paths-ignore` trigger filter while leaving workflow-level `cancel-in-progress: true`. Consequently even a documentation/evidence push whose heavy jobs will be skipped still creates a `ci` workflow run in the same concurrency group and cancels the currently running heavy validation before the pre-gate can matter.

Empirical confirmation: full CI run `49675563141` for `b6d3f2a` was cancelled at 23:42:04 when the `3f23f48` CI-policy run started.

Recommended immediate correction: for direct pushes, set full-CI `cancel-in-progress` false (or otherwise isolate non-heavy/documentation runs into a separate concurrency namespace before they enter the same group). This preserves one-at-a-time execution, lets the in-flight heavy run complete, and causes rapid newer pushes to replace only the pending run. Pull-request runs may retain cancellation if expression-based conditional cancellation is supported and verified. Until this is corrected, the starvation defect remains empirically present.

## Critical residual hole — superseded code pushes can lose cumulative heavy validation

Observed 2026-12-15 23:49 UTC.

The accepted “pending runs may be superseded” semantics create a coverage hole when combined with per-push docs-only classification:

1. `80dc58c` was code-bearing Gate-C remediation, so its `ci` run `49676963045` should have run heavy validation.
2. The run never started because `9020c19` was still occupying the single running slot; `80dc58c` remained pending.
3. `eba0105` (docs-only) landed and superseded pending `80dc58c`; GitHub marks the `80dc58c` run `cancelled` even though it never executed.
4. Because `eba0105` itself is docs-only, its own pre-gate will skip heavy validation.
5. Result: the stricter Gate-C scanner can reach tip without any full CI heavy run ever exercising it. This is not theoretical; it is the current sequence on integration.

The cancellation entries are therefore explainable under the new concurrency semantics, but the path-gate baseline is wrong: it inspects only the immediate push diff, not whether the previous commit already has completed heavy validation coverage.

Recommended correction: the pre-gate must treat prior coverage as part of the baseline. A simple fail-closed inductive rule is: if the immediately preceding commit does not have a completed successful `ci` run, force `run_heavy=true`; if it does, docs-only classification may skip. Because a successful docs-only skip inherits coverage from its own predecessor, successful `ci` runs form an inductive coverage chain. API failure or ambiguity must default heavy. Until corrected, Security’s pending requirement — CI green exercising the stricter scanner against the full corpus — cannot be satisfied by the current `eba0105` docs-only run.

## Cost-efficiency residual — immediate-parent chain is too weak under queued supersession

Observed 2026-12-16 00:37–00:40 UTC.

The coverage-chain correction is directionally correct and has now produced two completed heavy validations, including `49682134018` success through `a5f54a9`. However the immediate-parent rule interacts badly with queued supersession:

1. `a5f54a9` completed heavy CI successfully at 00:36:48.
2. Several docs/evidence commits landed while it was running; their queued lightweight runs were superseded before execution.
3. The first run to start afterward was `010b413` at 00:37. Because its immediate parent `2f69103` had no completed successful `ci` run, the gate forced heavy validation even though the diff from the already-validated `a5f54a9` to `010b413` was documentation/evidence-only.
4. This is fail-closed and correct for coverage, but it largely negates the intended compute savings during high-throughput documentation bursts.

Recommended refinement: use the nearest first-parent ancestor with any completed successful `ci` run as the coverage baseline, not merely the immediate parent. Then diff that baseline to the current SHA. If every cumulative changed path since the baseline is documentation/evidence-only (outside the machine-read carve-outs), skip heavy; otherwise force heavy. A successful skip run can itself become a later baseline because it inherits coverage inductively. API failure, no baseline, non-ancestor ambiguity, or path-classification uncertainty must default heavy.

This preserves the same coverage invariant with a stronger baseline: every non-documentation change since the last authoritative validation is heavy-validated, while documentation bursts do not repeatedly consume the full DB/E2E battery merely because intermediate lightweight runs were superseded in queue.
