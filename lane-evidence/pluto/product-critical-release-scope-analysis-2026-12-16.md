# Pluto analysis — Product critical findings vs RC-G24 freeze scope

**Author:** pluto | **Date:** 2026-12-16 | **Status:** release-scope adjudication support only
**Inputs reviewed:** `lane-evidence/product-engineer/product-completeness-audit.md`, `lane-evidence/cto/settlement-approval-enforcement-adjudication-2026-12-16.md`, `lane-evidence/cto/v2-harness-remediation-routing-2026-12-16.md`, `docs/phase11-execution-gate-uat-scripts.md`, `docs/phase12-rc-validation-plan.md`, `lane-evidence/atlas/uat-execution/harness/eg-meta.json`, `exec-eg-all-v2.mjs`.
**Scope control:** static/evidence-only. No code, DB, drivers, app execution, migration/test edits. This is not a product implementation assignment.

## Verdict

None of the three Product critical findings is fully covered by the current RC-G24/UAT freeze evidence scope. Only settlement stop-work approval enforcement has an explicit CTO post-freeze adjudication. Contractor activation substance and settlement evidence-package completeness remain formally unresolved release-scope decisions. They are not automatically freeze blockers under the **narrow existing RC-G24 execution-gate doctrine**, but they are existing operator/control obligations rather than newly invented scope. If CTO/Security do not disposition them before freeze, the freeze package will silently omit known critical operator-control defects.

## 1. Product critical finding disposition matrix

| Product finding | Current adjudication state | Implementation state | Freeze-scope consequence |
|---|---|---|---|
| Settlement stop-work exceptions do not stop approval | **Explicitly adjudicated post-freeze.** CTO `settlement-approval-enforcement-adjudication-2026-12-16.md` defines the required hard-block/approved-exception shape. CTO `v2-harness-remediation-routing-2026-12-16.md` explicitly says settlement-approval implementation is post-freeze work while harness remediation is pre-freeze binding. | Unresolved until Alva/owner implements and validates the ruled enforcement shape. | Not a freeze blocker under the current explicit CTO sequencing, provided the post-freeze deferral is carried into release-scope evidence as a known critical defect. |
| Contractor activation is evidenceless single-actor checklist completion | **No equivalent CTO/Security adjudication found.** Noe relayed it as needing prioritization after the RC critical path and warned activation-gate shape should be reviewed against Security/launch-gate doctrine, but that is not a formal post-freeze waiver or scope ruling. | Unresolved. | Not automatically blocking under the narrow RC-G24 script text, but cannot be silently omitted. CTO/Security must decide whether synthetic lifecycle activation is deliberately outside production-control scope or whether evidence-bound activation is pre-freeze/pre-pilot mandatory. |
| Settlement evidence package cannot be produced in-product | **No equivalent CTO/Security adjudication found.** Noe relayed it as needing prioritization after RC critical path; the export-runtime 500 was separately corrected as stale after SECDEF/current-tip remediation, but the evidence-package omission remains current by Product's static inspection. | Unresolved. | Not covered by RC-G24. Needs explicit scope decision: pre-freeze product evidence surface, post-freeze operator-completeness defect, or accepted limitation of the synthetic RC claim. |

## 2. Coverage by current RC-G24/UAT scope

### 2.1 Contractor activation — partial overlap, not coverage

Current UAT overlap:

- `EG-01` probes whether contract execution, equipment delivery, dispatch, and activation remain contingent on the approved operating agreement.
- `UAT-G14` requires a transaction-local negative probe proving synthetic contractor activation is blocked at the database trigger layer when legal lifecycle completion is absent and enforcement is enabled.
- EG probes are read-only/draft-state legal execution-gate comparisons, not positive operator workflow validation.

What they do **not** prove:

- that onboarding tasks require evidence references;
- that compliance evidence exists before activation;
- that exact contract package/version/hash is recorded;
- that equipment/financing elections are verified;
- that activation requires independent/two-person review;
- that activation lineage can later prove who attested what.

The Product finding is therefore not covered. It is also not explicitly excluded. The key doctrine ambiguity is whether `activateSyntheticContractorAction` is merely a synthetic lifecycle simulation convenience or an operator-control surface that must model the production activation gate. That is a CTO/Security scope question, not something verification can infer.

### 2.2 Settlement evidence-package omission — excluded by omission, not covered

Current UAT overlap is essentially none:

- `UAT-G12` covers controlled **legal-workflow** exports: inventory, dependency matrix, readiness, and audit exports for the 49-document legal catalog. It tests permissioning, synthetic/nonapproval language, content hygiene, and access evidence.
- RC-G24 evidence-completeness requirements concern evidence for the 52 UAT scripts themselves: script id, actor, time, commit, environment, object ids, verdicts, artifacts.
- Neither validates the operator-facing settlement evidence package required by the handbook/SOP.

The Product finding concerns a different artifact family: statement id, calculation/audit hashes, approval/posting actor and timestamp, posting batch/journal ids, reconciliation record id, reserve transaction ids, reversal/correction lineage, and independently reconstructable operator evidence. Current RC-G24 does not require those product surfaces or export columns.

### 2.3 Settlement stop-work enforcement — partial thematic overlap, not coverage

Current UAT overlap:

- `EG-02` and related settlement gate scripts test legal/document authority boundaries around compensation, settlement, and deductions.
- `UAT-G14` tests database-enforced settlement posting/deduction blocks when legal execution authority is absent.

What they do **not** test:

- approval behavior when reconciliation rows are `open` or `exception`;
- the `approved_exception` human-disposition release valve;
- nonzero `escrow_contribution` stop-work handling;
- operator-facing corrective-action/stop-work UX.

CTO has already ruled the approval/reconciliation enforcement gap is a defect and prescribed hard-block semantics. Because CTO later explicitly classified settlement-approval implementation as post-freeze relative to harness critical path, this is not a freeze blocker under current sequencing. It remains a known post-freeze critical implementation obligation, not a waived non-issue.

## 3. Minimum CTO/Security decisions needed before freeze

To avoid silent waiver, the freeze package or CTO release-scope decision record must explicitly disposition each item before UAT execution begins:

1. **Settlement stop-work approval enforcement**
   - Ratify the existing post-freeze deferral by reference to the two CTO artifacts above.
   - Record owner, required enforcement shape, and production/pre-pilot deadline.
   - State that RC-G24 pass does not attest settlement reconciliation stop-work completeness.

2. **Contractor activation substance**
   - Choose exactly one:
     - **A. pre-freeze blocker:** implement evidence-bound activation requirements and validate rendered positive/negative workflow evidence before freeze;
     - **B. explicit post-freeze defect:** defer with named authority, rationale, owner, expiry, compensating manual control, and clear non-authorization wording; or
     - **C. deliberate synthetic-only exclusion:** declare synthetic activation a non-production simulation convenience outside RC scope, while still prohibiting it from being used as production-activation evidence.
   - Security must decide whether the current single-actor activation shape creates launch-gate or control-training risk even if synthetic-only.

3. **Settlement evidence-package surface**
   - Choose exactly one:
     - **A. pre-freeze blocker:** implement/copyable in-product evidence package or governed export before freeze and validate it;
     - **B. explicit post-freeze operator-completeness defect:** defer with named authority, owner, expiry, and interim privileged/manual evidence procedure clearly marked non-authorizing; or
     - **C. scope narrowing:** state that the RC validates execution gates only and does not claim SOP-operable settlement evidence filing.
   - If exports are part of the answer, Product/CTO must separately decide the controlled-export delivery architecture rather than treating legal-export closure as settlement-export coverage.

4. **Freeze-verdict scope wording**
   - The RC-G24 rollup/verdict must not imply complete operator workflow correctness. It should either name these three omissions as explicitly deferred/out-of-scope decisions or include newly added evidence closing them.
   - Any `conditional_disposition` must cite these decision records; a clean `pass` is misleading if critical omissions are merely absent from the script inventory.

## 4. Are any freeze blockers under existing doctrine?

**Narrow answer:** none is automatically a freeze blocker under the currently explicit RC-G24 execution-gate doctrine as written, provided CTO/Security formally dispositions them before the freeze.

Reasoning:

- The RC-G24 gate is defined as execution evidence for `UAT-G00..G14 + EG-01..EG-37`. Those scripts focus on legal execution-gate lifecycle controls, synthetic boundary preservation, controlled legal exports, and database-enforced consequential mutation gates.
- The three Product findings are operator-workflow/control-completeness defects documented in the handbook/SOP. They are existing obligations, but they are not fully instantiated as current UAT script pass/fail criteria.
- Settlement stop-work already has an explicit post-freeze sequencing decision, so it would contradict current CTO doctrine to reclassify it unilaterally as a freeze blocker here.

**Important qualification:** they are still release-critical existing doctrine gaps, not optional new scope. If the freeze verdict or RC package is used as evidence of broader operator workflow completeness, then activation evidence and settlement evidence-package omissions become blockers to that broader claim. CTO can keep the freeze narrow, but cannot let the narrow evidence be consumed as broad product completeness proof.

## Bottom line

The freeze can proceed under existing narrow doctrine only if these decisions are explicit: stop-work is post-freeze per CTO; activation and settlement evidence-package scope must be formally dispositioned rather than absent. Without those records, the freeze is not necessarily invalid for RC-G24, but it is incomplete as release-scope governance and creates exactly the silent-waiver risk Noe asked to avoid.
