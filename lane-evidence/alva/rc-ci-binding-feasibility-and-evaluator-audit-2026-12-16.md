# [ALVA] CI-binding feasibility at immutable pin + evaluator machinery audit

**Generated:** 2026-12-17 ~00:05 UTC | **Addendum to:** `rc-7f33a19f-pin-verification-and-waiver-inputs-2026-12-16.md` | **Scope:** how the binding sequence's fresh-heavy + CI-binding steps are operationally achievable at an immutable evidence-only pin; independent audit of the step-outcome evaluator machinery the release tester will consume.

## 1. The feasibility problem

Pin `7f33a19f` is immutable and its own push-diff is evidence-only, so per `scripts/ci-heavy-gate.py` every push-triggered run at that SHA classifies docs-only and skips `validate` (verified live: pin run `49916387204`, validate `skipped`). The directive's default posture requires fresh heavy validation at pin, and the CI-binding step requires validate-executed green outcomes at the exact pin SHA. Surface tension: how can either ever happen at an immutable evidence-only commit?

## 2. Machine-verified resolution — `workflow_dispatch` at exact pin SHA

`scripts/ci-heavy-gate.py` line ~60:

```python
if event != "push":
    return True, "non-push event always heavy"
```

Any `workflow_dispatch` run unconditionally executes the full heavy battery. Dispatch accepts an arbitrary commit-ish ref, so:

```
gh workflow run ci.yml --ref 7f33a19fe1789b8c5fbe56d4230c857c77c7ba54
```

produces a run whose `head_sha` IS the exact pin, with `validate` fully executed — satisfying both the fresh-heavy default posture and the CI-binding step in one run. This is the only clean path: push-triggered runs at pin can never validate, and dispatching at the branch ref would validate whatever tip then is (NOT the pin — exact-commit violation, since evidence commits already landed past pin).

**Binding-run requirement:** the heavy run consumed for certification must be dispatched at the literal pin SHA, not the branch. Artifact metadata should record the triggering ref to prove it.

## 3. Evaluator machinery audit — sound, with one staleness caveat already filed

Trace of the outcome-evaluation path (`scripts/release-candidate-audit.ts`, `.github/workflows/ci.yml`):

1. `workflow_step_outcomes_capture` (ci.yml:246) serializes `toJSON(steps)` into `.release-evidence/workflow-step-outcomes.json` — positioned AFTER `integration_contracts` (:243), the last of the 39 required steps. All required outcomes are final at capture time. Ordering sound.
2. `release_candidate_audit` (:255) runs after capture; `parseStepOutcomes()` reads the captured JSON; `evaluateRequiredCiOutcomeSteps` requires every one of the 39 ids to be `success` — `not_reported`/absent counts as failure. A skipped-validate run cannot produce a green audit. Correct fail-closed shape.
3. Exact-commit binding: audit binds `CHECKOUT_SHA ?? GITHUB_SHA` and compares to audited git HEAD; evidence carries the canonical manifest SHA-256. Structurally sound.
4. Caveat (already filed in my item-7 parity evidence): the evaluator's 39-step list predates four unconditional scan steps (`evidence_artifact_size_scan`, `ci_concurrency_scan`, `uat_harness_scan`, `freeze_seed_readiness`) added to ci.yml after the normative plan's last amendment. They are enforced by CI job failure but absent from the evaluator's outcome list — plan-staleness adjudication input stands; NOT a binding blocker since CI itself fails closed on them.
5. Self-reference note: the audit evaluates the outcomes of the very job it runs in. This is sound for steps before capture (all 39 are), but means the audit cannot attest its own step or the upload steps — inherent to the design, documented here for certificate-reading accuracy.

## 4. Independent-verification note for the validator step

For validator-output independence (mission requirement): when the independent validator runs with `--expected-branch`, verification should confirm (a) the validator's fetched artifact set hashes recompute identically from an independent clone at the exact pin SHA, not merely match the assembler's manifest; (b) the heavy run consumed is the dispatched-at-pin run per §2, distinguishable by `event: workflow_dispatch` + `head_sha == pin` in the run metadata. Both checks are in this lane's artifact-verification checklist as artifacts land.

## 5. Status

Binding-run artifacts not yet landed at time of writing (atlas provisioning in progress per directive timeline). This lane remains in artifact-watch posture; PF-RES probe suites staged for re-run on the binding-run database when provisioned (pin content == closure content + escrow fix, zero drift — prior probe logic unchanged).
