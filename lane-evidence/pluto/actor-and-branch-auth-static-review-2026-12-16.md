# Pluto static review — `3a85610` equipment/compliance repair and `7cad329` BRANCH-AUTH-2

**Author:** pluto | **Date:** 2026-12-16 | **Reviewed exact commits:** `3a85610`, `7cad329` at integration tip `13be182`
**Scope control:** evidence-only static review. No app edits, no database access, no driver/collector execution, no Atlas final re-review.

## Verdict

**PASS WITH NON-BLOCKING CAVEATS. No release-blocking residual found.**

`3a85610` correctly restores the canonical equipment actor semantics and aligns the compliance UI/E2E surface with the not-applicable relocation doctrine without weakening server-side controls. `7cad329` implements the required external branch comparison in a fail-closed, non-vacuous way at the validator level. The remaining BRANCH-AUTH-2 concern is procedural provenance: an `--expected-branch` CLI value is external to the package but not self-authenticating, so the freeze-validation ceremony must preserve who supplied it and under what CTO doctrine.

## 1. Equipment actor separation — `3a85610`

**Conclusion: correct restoration.**

The withdrawn `403d23f` hypothesis excluded the initiating caller from approval as well as preparation/posting. `3a85610` restores:

- preparation excludes the initiating caller;
- approval excludes only the preparer;
- posting excludes preparer and approver.

That matches the canonical cutover test `tests/unit/equipment-accounting-actor-cutover.test.ts`, whose positive shape intentionally expects the financial-controller initiator to be selected as approver while a distinct accounting user prepares and a distinct posting-capable user posts. The separation invariant is among the three ledger roles, not a blanket exclusion of the business-action initiator from every surrogate role. Because the rows are explicitly marked synthetic surrogate assignments and not human accounting approval, this does not convert the initiator into a real accounting approver.

The QA fixture correction is also coherent: changing the initiating caller from `company_owner` to `equipment_management` gives the caller no ledger role, so `tests/unit/equipment-group-actions.test.ts` now tests deterministic independent surrogate selection rather than accidentally depending on caller permissions. The canonical cutover test remains the positive control for caller-as-approver semantics; the QA fixture is not hiding that behavior.

No release-blocking equipment residual found.

## 2. Compliance/E2E relocation and cancellation doctrine — `3a85610`

**Conclusion: faithful implementation, no product-control weakening.**

The UI now mirrors terminal/actionable server state exactly:

- supplemental insurance cancellation options are limited to the same statuses accepted by `cancelSupplementalInsuranceAction`: `draft`, `insurer_counsel_licensing_review_required`, `approved_for_modeling`, `active_synthetic`;
- relocation tasks already `not_applicable` are omitted from the actionable selector;
- when no actionable rows exist, the corresponding button is disabled and explanatory text appears.

This does not weaken controls because the server actions already fail closed on terminal/missing rows and remain the authority. Direct crafted posts are still rejected by the same SQL/status guards. Positive terminality and race behavior remain covered in `tests/unit/admin-optimistic-concurrency.test.ts`; reactivation/evidence-population fail-closed controls remain covered in `tests/unit/rob-validation-guards-2.test.ts`.

The E2E change is justified by canonical seed doctrine: all current relocation tasks are already `not_applicable`, so a positive relocation-update browser flow would require mutating fixture state and would no longer represent the product's canonical starting state. The updated E2E instead asserts the truthful no-action-available state. The insurance cancellation positive browser control remains exercised.

The repeated owner sign-in arrangement is test-only fixture arrangement, not product weakening: the first test still explicitly exercises MFA enrollment through the UI, while later unrelated tests may arrange confirmed MFA directly.

No release-blocking compliance residual found.

## 3. BRANCH-AUTH-2 — `7cad329`

**Conclusion: core implementation closes the machine-validation hole.**

Observed behavior:

- `--expected-branch` is required by the CLI; absent input exits malformed at CLI level and fails closed in library evaluation.
- `freeze.integrationBranch` must exactly equal the externally supplied expected branch.
- the embedded CI-gate artifact branch must exactly equal the expected branch when parseable;
- qualifying run `headBranch` must match both the artifact branch and the expected branch;
- mismatch never produces a passing verdict;
- control 23 proves a wrong external ref fails and absent external ref fails, while control 1 is a positive matching-ref pass.

This is not circular within the validator input model: the value being checked no longer comes solely from the package or assembler output. It also is not vacuous: there is a positive matching-ref pass plus negative wrong-ref/absent-ref controls.

### Caveat BA2-C1 — authority is procedural, not self-authenticating

`--expected-branch` is external to the rollup package, but the machine cannot know whether the person invoking the validator supplied the actual CTO release-doctrine ref. The assembler still accepts its own `--branch`, and the same operator could theoretically supply matching incorrect values to both tools. That does **not** invalidate the implementation: it is the minimum enforceable machine shape unless CTO creates a signed/hash-pinned doctrine artifact. It does mean freeze acceptance must preserve an independent invocation record: who supplied `--expected-branch`, what CTO doctrine/commit established it, when validation ran, and the exact command/output package hashes.

Classification: **pre-freeze ceremony requirement; post-freeze hardening candidate** to record `expectedBranch` or a hash-pinned doctrine reference inside `rollup-validation.json`. Not a release-blocking code defect.

### Caveat BA2-C2 — branch negative matrix is broad but not fully isolated

Control 23 proves wrong external input and absent input, and static code inspection confirms freeze/artifact/qualifying-run comparisons exist. However the test does not independently mutate only the embedded CI-gate artifact branch or only a qualifying run branch, so removal of one individual defense-in-depth comparison could theoretically remain green if the freeze comparison stayed intact. This is a test-depth gap, not a behavioral defect in the committed implementation.

Classification: **post-freeze hardening** unless CTO wants maximal pre-freeze scanner/test rigor. Not release-blocking.

### Caveat BA2-C3 — harness checkout branch remains unexamined

The validator requires a harness checkout branch label but does not compare it to `--expected-branch`. Under exact-tree semantics, exact SHA equality is the correctness control; branch mismatch there is provenance noise rather than a tree-substitution hole. Freeze `integrationBranch` and CI artifact branch are the operative release-ref comparisons.

Classification: **post-freeze provenance hardening**, consistent with the prior FID-1 adjudication. Not release-blocking.

### Cosmetic

The top-of-file operator usage comment in `scripts/validate-rc-g24-uat-rollup.ts` still omits required `--expected-branch`, although the actual usage error string is correct. Cosmetic documentation drift only.

## Bottom line

No commit needs rollback or further pre-freeze implementation based on this static review. `3a85610` is a correct repair of the actor/compliance regression. `7cad329` closes the BRANCH-AUTH-2 machine-comparison defect, conditioned on the freeze-validation ceremony treating `--expected-branch` as an independently documented CTO-doctrine input rather than just another assembler-controlled string.
