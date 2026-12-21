# Product completeness audit — operator handbook and settlement SOP

Date: 2026-12-16  
Lane: `product-engineer`  
Evidence-capture baseline: `devin/phase11-ancillary-election-consent` at `7e738dd`  
Publication/rebase baseline: integration tip `026b4dd` (browser evidence was captured before rebase; freshness impact is assessed below)  
Mission item: ITEM 1 — audit only; no product fixes implemented.

## 1. Scope, method, and evidence discipline

Documents compared against the rendered product:

- `docs/operator-handbook.md`
- `docs/settlement-processing-sop.md`
- supporting runbooks where the handbook/SOP delegate detail: `docs/runbooks/settlement-operations.md`, `docs/runbooks/contractor-onboarding-offboarding.md`, and `docs/runbooks/dispute-handling.md`

Rendered-product method:

- Built the app and served the production build at `http://127.0.0.1:3120` with `next start`.
- Walked workflows in Chromium through the real UI using separate authenticated sessions for owner, accounting preparer, settlement poster, financial controller, and contractor portal users.
- Captured paired full-page screenshots and DOM/control inventories under `lane-evidence/product-engineer/evidence/`. The DOM/control inventories are the primary textual evidence; screenshots are visual companions and were compressed for repository size without cropping or editing page content.
- Used direct database access only to arrange synthetic fixtures/credentials and, in one explicitly labeled control experiment, to place an existing reconciliation row into `exception` state. Direct database reads were not used as the evidence for product conclusions; conclusions below cite rendered DOM/screenshot artifacts and implementation references.
- No product source fixes were made.

Evidence-reading note: several first-pass captures were taken before client-side redirect/render completion and therefore show stale list rows even when their final URL/assertion later proves the action completed. Those raw captures are retained for auditability, but the refreshed captures are authoritative where identified below: `contractors-active-refresh-*`, `settlements-posted-refresh-*`, `stopwork-owner-approved-refresh-*`, `stopwork-approved-statement-detail-refresh-*`, and the controller reversal artifacts.

Environment caveats:

- The local production build only completed after host-local `next.config.ts` workarounds, including `typescript.ignoreBuildErrors: true`. Those local workarounds were not committed. Therefore this audit verifies rendered runtime behavior, not a clean TypeScript/build gate.
- The app used the shared synthetic `lease_purchase_os` database, not an isolated lane database. See section 8 for exact mutation disclosure and contamination risk.
- The browser machine was slow; wait/retry behavior in the capture harness is visible in the artifact timestamps. This does not change the meaning of the refreshed smoking-gun captures.

Freshness note: the integration branch advanced while the browser evidence was being captured. Before publication, the lane rebased to `026b4dd` and diffed the referenced product surfaces. `/settlements`, `/contractors`, `/disputes`, `/operations`, `/reports`, `/integrations`, the portal settlement/dispute surfaces used in this audit, and `lib/actions/lifecycle.ts` were not materially changed; `app/portal/performance/page.tsx` changed for an unrelated performance surface. `lib/actions/settlements.ts` received a numeric-validation refactor that does not close the findings below. The settlement SOP/runbooks were rewritten into clearer phase/step language, so citations below use the current `026b4dd` sections and line numbers. One upstream remediation (`0237_controlled_export_rate_count_scoped.sql`) specifically addresses the export runtime 500 observed in the evidence server; that remediation had not been browser-retested by this lane, so the 500 is reported as snapshot-confirmed while the missing evidence columns/surface omissions are confirmed current by static inspection at `026b4dd`.

## 2. Executive summary — operator-impact ranking

| Rank | Status | Finding | Primary operator impact |
|---:|---|---|---|
| 1 | Confirmed critical | Settlement stop-work exceptions do not stop approval. A draft containing a nonzero security-escrow line and a visible reconciliation `exception` was approved with a success banner and no stop-work/corrective-action surface. | The highest-priority money/control rules can be bypassed through the normal UI. |
| 2 | Confirmed critical | Contractor activation is evidenceless checklist completion by one actor. A contractor with no compliance rows, zero equipment, and zero contracts was marked complete and activated in under a minute by one user. | Activation can occur without the documented compliance, contract, equipment, or two-person review substance. |
| 3 | Confirmed critical | The required settlement evidence package cannot be produced in-product. Statement/detail/portal views omit required identifiers and actor/hash lineage; audit CSV export returned 500 in the capture-runtime request server and still omits key evidence columns in current source. | Operators cannot file or independently reconstruct the weekly evidence package the SOP requires. |
| 4 | Confirmed high | Separation/correction controls fail closed in places, but failures surface as generic application-error pages rather than controlled operator guidance. | Operators cannot tell whether the control worked, what role is required, or what safe next step to take. |
| 5 | Confirmed high | Dispute intake/status visibility works, but the management workflow lacks evidence linkage, counsel/executive escalation, corrective-action linkage, and stop-work treatment controls. | Financially material disputes can be moved through statuses without the required evidence-first review machinery. |
| 6 | Confirmed high, explicitly bounded | Weekly operations review is documentary/simulation-only: no persisted exceptions, corrective actions, evidence package review, or continue/pause/stop decision. | The required weekly operating rhythm remains outside the product. |
| 7 | Confirmed medium | Freight-entry contract semantics are inconsistent and error-prone: SOP/API treat contract instance as optional, UI makes it required, and contractor/contract selectors are unlinked while freight insert does not validate ownership. | Operators can create unusable/mismatched source rows or be unable to enter documented optional-contract freight. |
| 8 | Open/medium | Integration-reconciliation visibility for the settlement preparer is fragmented; the accounting preparer receives a dead-end forbidden page at `/integrations`. | Needs owner adjudication because integration surfaces are outside this lane, but the operator check is not clearly complete in the settlement path. |

Verified positive behavior is listed in section 6. This audit is not a claim that nothing works: the basic settlement lifecycle, legal document/workflow surfaces, portal visibility, and correction mechanism all have substantial implemented substance. The critical issue is that several control-plane obligations are visible in documents but not enforced or reconstructable in the rendered operator workflow.

## 3. Critical findings

### 3.1 Critical — settlement stop-work exceptions do not stop approval

**Documented requirement.** The handbook says reconciliation differences stop work and security escrow is currently unused; any nonzero security-escrow deduction is a control exception requiring stop/escalation (`docs/operator-handbook.md:30`, `:67`). The current SOP says reconciliation status must be `matched`, any nonzero `escrow_contribution` is a stop-work canon exception, and the master stop-work list includes both conditions with corrective-action disposition (`docs/settlement-processing-sop.md:57-64`, `:117-132`; `docs/runbooks/settlement-operations.md:61`, `:71`, `:84`, `:145-159`).

**Rendered behavior.**

1. The draft form exposes `Security escrow cents` and `Security escrow basis` as ordinary inputs. No nearby canon-exception, stop-work, or do-not-proceed warning was rendered.
   - Evidence: `evidence/stopwork-settlement-form-before-draft-dom.txt`; paired screenshot `evidence/stopwork-settlement-form-before-draft.png`.
   - Machine summary: `securityEscrowFormSurface.canonExceptionWarningVisibleNearInput=false` in `evidence/audit-stopwork-results.json`.
2. A synthetic draft was created with a nonzero escrow contribution. The statement renders `Security escrow contribution`, type `escrow_contribution`, amount `$-100.00`, and the probe basis. No stop-work or corrective-action warning appears.
   - Evidence: `evidence/stopwork-statement-detail-security-escrow-dom.txt`; paired screenshot.
   - Machine summary: `securityEscrowDraftDetail.stopWorkWarningVisible=false` in `evidence/audit-final-probes-results.json`.
3. As a controlled negative-path experiment, the existing `settlement_source_to_statement` reconciliation row for that draft was arranged into `exception`. The detail page then visibly rendered `exception`, but still no stop-work instruction or corrective-action control.
   - Evidence: `evidence/stopwork-statement-detail-arranged-exception-dom.txt`; machine summary `arrangedReconciliationExceptionSurface` in `evidence/audit-final-probes-results.json`.
   - Important: this exception state was intentionally arranged as a test control. The security-escrow line itself was entered naturally through the product form.
4. An owner then used the normal row-level **Approve** control. The refreshed page renders `Settlement approved.`, the probe row `2026-12-17 – 2026-12-17 approved`, reconciliation `settlement_source_to_statement ... exception`, and the `escrow_contribution` line together. No stop-work/corrective-action text appears.
   - Evidence: `evidence/stopwork-owner-approved-refresh-dom.txt` lines showing `Settlement approved.`, the approved row, the `exception` reconciliation row, and `escrow_contribution`; paired screenshot.
   - Detail evidence: `evidence/stopwork-approved-statement-detail-refresh-dom.txt` shows `approved`, `Security escrow contribution`, and `settlement_source_to_statement ... exception` together.
   - Machine summary: `stopworkApprovalRefresh` and `stopworkApprovedDetailRefresh` in `evidence/audit-stopwork-refresh-results.json`.

**Implementation confirmation.** `approveSettlementAction` checks only draft status, preparer/approver separation, and negative-handling classification before updating to `approved` (`lib/actions/settlements.ts:319-336`). It does not query reconciliation status, security-escrow lines, missing legal/disclosure states, forfeiture-line context, or corrective-action disposition. Posting logic is also wired to operationalize `escrow_contribution` as a `security_escrow` account transaction rather than reject it (`lib/actions/settlements.ts:1108-1117`).

**Operator impact.** This is the most severe product completeness gap found. The normal UI permits a canon-forbidden money line and a visible reconciliation exception to progress through approval without even a warning. The operator is not told to stop, cannot open a corrective action from the surface, and is given a success banner for the bypass. This directly violates the handbook rule that a reconciliation difference is not a judgment call.

**Completeness classification.** Missing enforcement plus missing operator-facing stop-work UX. Not an environmental artifact.

---

### 3.2 Critical — contractor activation is evidenceless single-actor checklist completion

**Documented requirement.** The handbook sequence is application review → compliance records → agreement selection → equipment assignment → contract preparation → final two-person review → activation (`docs/operator-handbook.md:72-78`). The detailed runbook says compliance evidence is recorded and verified before activation; tasks must not be marked complete without evidence; contract preparation requires the exact counsel-approved package/version/hash; and activation requires confirmation of counsel decisions, exact package/hash, Equipment Group facts, equipment/financing elections, reserve/escrow treatment, and security gates (`docs/runbooks/contractor-onboarding-offboarding.md:11`, `:81`, `:96-116`). The same runbook requires retention of task completion evidence, compliance verification evidence, exact contract package/version/hash, activation approvals, and corrective actions (`docs/runbooks/contractor-onboarding-offboarding.md:191-205`).

**Rendered behavior.** One owner session created/used audit contractor `Product Audit Control 1797403032673 LLC`, clicked every onboarding task complete, and activated the contractor. The refreshed `/contractors` capture shows:

- lifecycle row: `Product Audit Control 1797403032673 LLC — active`, onboarded `22:39:46`, activated `22:40:30`;
- all six onboarding tasks `completed` between `22:39:58` and `22:40:16`;
- no compliance records for that contractor in the compliance register — the only rows shown belong to `Synthetic Contractor 1 LLC`;
- contractor card text reports `EQUIPMENT 0`, `CONTRACTS 0`, `DISPUTES 0`;
- lifecycle events show `application_submitted`, `application_approved`, repeated `onboarding_task_completed`, then `synthetic_operational_activation` with empty payload `{}`.

Evidence:

- `evidence/contractors-active-refresh-dom.txt` and paired screenshot.
- Machine row extraction in `evidence/audit-refresh-results.json` (`contractorActivationRefresh.rowTextsContainingAuditContractor`).
- Earlier step captures: `evidence/contractors-before-onboarding-*`, `evidence/contractors-onboarding-checklist-created-*`, `evidence/contractors-preactivation-single-actor-*`, `evidence/contractors-activated-single-actor-*`.

**Implementation confirmation.** `completeOnboardingTaskAction` merely updates a task to `completed` with optional notes (`lib/actions/lifecycle.ts:79-87`). It does not require a verified compliance record, evidence document, equipment assignment, contract package hash, or reviewer distinct from the task completer. `activateSyntheticContractorAction` checks only that onboarding task rows are complete/not applicable before setting the contractor active (`lib/actions/lifecycle.ts:117-128`).

**Nuance.** The runbook explicitly says some checks occur outside the machine workflow. That does not close the product-completeness gap: the product neither enforces nor records those attestations/evidence references before activation. If the intended operating model is manual confirmation, the activation surface still needs structured evidence references, exact version/hash attestations, and two-person review lineage so operators can prove the manual gate occurred.

**Operator impact.** A single actor can convert a prospect into an active contractor in under a minute by clicking checklist rows, with no compliance evidence, contract package, equipment assignment, or independent review. This is a direct activation-control failure even in a synthetic-only environment because it teaches and operationalizes the wrong control shape.

**Completeness classification.** Missing evidence-bound workflow and missing activation gate substance. Confirmed through rendered behavior.

---

### 3.3 Critical — required settlement evidence package cannot be produced in-product

**Documented requirement.** The handbook requires filing freight records, control totals, reconciliation record id, draft hash, approval timestamp, posting batch and journal ids (`docs/operator-handbook.md:50-52`). The current SOP evidence-filing step and runbook expand that to approval actor/timestamp, line ids, contractual bases, purchase allocation/payment events, reserve transaction ids, reversal/correction lineage, dispute/exception references (`docs/settlement-processing-sop.md:114-115`; `docs/runbooks/settlement-operations.md:161-174`).

**Rendered behavior.**

Management statement detail for the posted audit settlement shows useful human-readable information — truncated statement id, contractor, period, lines/bases, freight external id, totals, and reconciliation type/status — but omits the evidence-package identifiers and lineage:

- statement id is truncated in the rendered body (the full UUID exists in the browser URL, but is not presented as part of a copyable evidence block);
- no draft calculation audit hash / after hash;
- no approval actor or approval timestamp;
- no posting actor or posting timestamp;
- no posting batch id;
- no journal entry id;
- no reconciliation record id;
- no reserve transaction id;
- no source-control-total identifier beyond amount display.

Evidence:

- `evidence/settlement-statement-detail-posted-dom.txt` and paired screenshot.
- Machine summary `settlementStatementEvidenceRefresh` in `evidence/audit-refresh-results.json`: all identifier/actor/hash checks false except truncated id visibility.
- Contractor portal detail has the same omissions: `evidence/portal-settlement-detail-posted-dom.txt`; machine summary `portalSettlementDetailEvidence` in `evidence/audit-final-probes-results.json`.
- Reversed-state detail preserves original lines/status but still does not expose reversal lineage or journal/batch ids: `evidence/settlement-detail-after-reversal-controller-dom.txt`; machine summary `settlementReversalDetail` in `evidence/audit-reversal-controller-results.json`.

The reporting surface partially helps but is insufficient. `/reports?action=settlement&entityType=settlement_statement` renders event time, actor type, action, entity, entity id, approval, app/config version, and request id. Although raw event time is present, the report does not expose actor user id, before/after object hash, posting batch id, journal id, reconciliation record id, reserve transaction id, or a joined approval/posting lifecycle evidence view.

- Evidence: `evidence/reports-settlement-audit-refresh-dom.txt` and paired screenshot.

The visible audit CSV export was worse in the captured runtime: the authenticated request returned HTTP 500 and an empty captured body.

- Evidence: `evidence/audit-refresh-results.json` (`settlementAuditExportRefresh.status=500`, empty `headerLine`); `evidence/reports-settlement-audit-export-head.txt` is empty; server excerpt `evidence/server-runtime-errors-excerpt.txt` shows `DATABASE_URL_SYSTEM is required for controlled system-lane database access`.
- Snapshot implementation context: at the capture baseline, the controlled-export guard depended on a system-lane audit count while request-server isolation deliberately failed closed if controlled credentials were present. That is why the 500 was a real operator-facing runtime failure in this evidence environment, not a browser artifact.
- Freshness/static-current context: upstream migration `0237_controlled_export_rate_count_scoped.sql` and the current `countActorControlledExportEvents` implementation (`lib/audit.ts:95-130`) replace that system-lane count with a governed request-runtime `SECURITY DEFINER` count. This may remediate the 500 once migrated/rebuilt, but this lane did not browser-retest it because the evidence server was built before the rebase. Independent of that runtime remediation, the current export query/header still omit actor user id and before/after object hashes even though they include chain hashes (`app/api/audit/export/route.ts:25-40`). The evidence-package omission is therefore current at `026b4dd` even if the 500 is already fixed upstream.

**Operator impact.** The operator cannot assemble the required evidence package from the product. Even a careful operator who follows the handbook cannot prove which human approved/posted, which journal/batch posted, which reconciliation row controlled the statement, or which calculation hash was approved without leaving the product and using privileged database access. That is exactly the kind of manual DB intervention ITEM 1 asks this lane to flag.

**Completeness classification.** Missing evidence-package surface is confirmed current. Broken export runtime is confirmed for the capture baseline and explicitly marked for post-0237 retest rather than claimed as still broken.

## 4. High-impact findings

### 4.1 High — enforced control failures surface as generic application errors, not controlled guidance

**Documented requirement.** Failed validations, reconciliation diffs, and gates are supposed to be visible controls; bypassing them is prohibited (`docs/operator-handbook.md:120`). The three-person rule is absolute (`docs/operator-handbook.md:27`). Corrections should reverse, never edit (`docs/operator-handbook.md:29`; `docs/settlement-processing-sop.md:106-110`).

**Rendered behavior — posting separation.** After the owner approved the Dec. 16 audit settlement, the same owner clicked **Post ledger**. The product rendered a generic authenticated error boundary: `APPLICATION ERROR`, `This workspace could not be loaded`, and reference `1928687795`. It did not say “separation of duties”, “approver cannot post”, “use a third person”, or “this failure means the control worked.”

- Evidence: `evidence/settlement-post-separation-error-dom.txt` and paired screenshot.
- Server excerpt: `evidence/server-runtime-errors-excerpt.txt` shows the hidden database message `separation of duties violation: approver cannot post the same batch`.
- Positive continuation: a separate `Synthetic Settlement Poster` session was used and the refreshed list later showed the row posted: `evidence/settlement-posted-by-third-person-dom.txt` (poster identity/session capture) and `evidence/settlements-posted-refresh-dom.txt` (authoritative posted row).

The control itself appears to have failed closed correctly. The completeness gap is operator-facing error handling.

**Rendered behavior — reversal actor path.** The same pattern occurred during correction. The owner who had approved the original settlement attempted **Reverse** with a written reason and confirmation. The product again rendered only the generic application-error boundary, this time with reference `4203600045`.

- Evidence: `evidence/settlement-after-reversal-confirm-dom.txt`; machine summary `applicationErrorVisible=true` in `evidence/audit-reversal-results.json`.
- Server excerpt: `evidence/server-runtime-errors-excerpt.txt` digest `4203600045` and hidden separation-of-duties database message.

A financial controller distinct from the original approver then performed the same reversal successfully: success banner, row `corrected`, original lines preserved.

- Evidence: `evidence/settlement-after-reversal-controller-dom.txt`; detail `evidence/settlement-detail-after-reversal-controller-dom.txt`; machine summary in `evidence/audit-reversal-controller-results.json`.

The correction workflow is still incomplete after that successful reversal. The SOP requires a corrected draft “linked to the original,” but the create-draft form has no original/corrected-settlement input (`evidence/settlements-create-forms-dom.txt` controls inventory), `createSettlementDraftAction` accepts no such linkage (`lib/actions/settlements.ts:61-80`), and the reversed detail does not expose the reversal journal entry id or posting batch id. The reversal journal itself is linked at the journal-entry layer, but the operator-facing settlement replacement chain is not.

**Implementation/UX context.** `/settlements` already has friendly redirect banners for several validation failures, including preparer-cannot-approve and negative handling (`app/(authenticated)/settlements/page.tsx:54-68`). The posting/reversal database failures instead escape to the global error boundary. That inconsistency makes the error feel like a crash rather than a control outcome.

**Operator impact.** Operators cannot distinguish a correct denial from data corruption or application failure. They are not told which role can safely continue, whether retry is appropriate, or that no financial record was intentionally changed beyond the generic page copy. This weakens trust in exactly the controls the handbook says must never be bypassed.

**Completeness classification.** Control enforcement partially present; operator-facing error state incomplete.

---

### 4.2 High — dispute workflow lacks evidence linkage, escalation, corrective action, and stop-work machinery

**Documented requirement.** Disputes must be evidence-first, financially material disputes must link to settlement/escrow/equipment/title/performance evidence, high/urgent or legally implicated disputes require escalation, corrections use reversal/correction machinery, and stop-work triggers include unauthorized charges, missing contractor-owned funds, consent defects, ledger mismatch, safety retaliation, and cross-contractor exposure (`docs/operator-handbook.md:84-91`; `docs/runbooks/dispute-handling.md:13-16`, `:36-47`, `:78-116`, `:118-144`).

**Rendered behavior — implemented portion.** Contractor portal submission works. A high-priority settlement dispute was submitted and confirmed. Management `/disputes` shows the confidential register subject without exposing the confidential narrative marker in the register. The owner moved it to `under_review`, and the contractor portal showed the subject/status.

- Positive evidence: `evidence/portal-dispute-submitted-dom.txt`, `evidence/disputes-management-register-dom.txt`, `evidence/dispute-status-under-review-dom.txt`, `evidence/portal-after-posted-settlement-dom.txt`.
- Machine summary: `portalAfterPostedSettlement.disputeSubjectVisible=true` and `disputeUnderReviewVisible=true` in `evidence/audit-final-probes-results.json`.

**Missing/incomplete portion.** The register row exposes only hidden `disputeId`, `status`, and `resolutionSummary` inputs. No rendered controls exist for linking settlement/escrow/equipment/title/performance evidence, evidence document hashes, corrective-action id, counsel/executive escalation, stop-work scope, independent reviewer, or financial correction lineage.

- Evidence: `evidence/dispute-status-under-review-dom.txt` controls inventory; machine summary `updateControlsOnly=[disputeId,status,resolutionSummary,...]` and `evidenceLinkageControlsPresent=false` in `evidence/audit-final-probes-results.json`.
- The raw `escalationControlsPresent=true` assertion is not treated as proof because it matched navigation/page chrome rather than dispute-row controls; the row control inventory is the authoritative evidence.

**Operator impact.** A manager can acknowledge/status a confidential complaint, but cannot perform the documented evidence-first triage in-product. There is no visible way to stop related money movement, preserve exact evidence, route counsel escalation, or connect the outcome to reversal/correction artifacts. This is especially important for settlement disputes because the carrier is investigator, decider, and economic beneficiary.

**Completeness classification.** Intake/register partially implemented; control workflow incomplete.

---

### 4.3 High, explicitly bounded — weekly operations review is not an operational workflow

**Documented requirement.** The handbook requires a weekly review covering population, exceptions, reconciliation evidence, reserve balances, document status, security/backup status, disputes, corrective actions, and an explicit continue/pause/stop decision (`docs/operator-handbook.md:54-56`).

**Rendered behavior.** `/operations` displays useful standing-agenda content, launch-gate readiness checklists, pilot waves, mandatory stop-work criteria, and weekly rhythm bullets. It also explicitly says the module has no persistence or approval mutation and that actual evidence must wait for controlled evidence/launch-gate schema design. There is no working control to record a weekly meeting outcome, exception disposition, corrective action, evidence-package review, or continue/pause/stop decision.

- Evidence: `evidence/reference-operations-dom.txt` and paired screenshot. Key rendered text includes `Weekly operating rhythm`, `Record exceptions and corrective actions before the next settlement cycle`, and `This module intentionally has no persistence or approval mutation`.
- Machine summary: `weeklyOperationsReview.hasContinuePauseStopButton=false` in `evidence/audit-capture-results.json`.

**Operator impact.** The weekly operating rhythm remains a document inside the product rather than a workflow the product operates. The explicit boundary is honest and preferable to fake persistence, but it is still a completeness gap against the handbook.

**Completeness classification.** Deliberately bounded planning/simulation surface, not yet an operator workflow. Ranked below the money/activation defects because the page discloses its boundary rather than silently pretending.

## 5. Medium and open findings

### 5.1 Medium — freight contract semantics are inconsistent and can create dead-end source rows

**Documented requirement.** The SOP says freight entry takes contractor and **optional** contract instance (`docs/settlement-processing-sop.md:27-30`).

**Observed implementation/UI.**

- The freight-entry UI marks the contract `<select>` as `required` (`app/(authenticated)/settlements/page.tsx:89`), while the freight server action treats `contractInstanceId` as optional (`lib/actions/settlements.ts:33-51`).
- Contractor and contract dropdowns are independent unfiltered lists in the rendered form (`evidence/settlements-create-forms-dom.txt`).
- Freight insert does not validate that a supplied contract belongs to the selected contractor (`lib/actions/settlements.ts:33-58`). Draft creation does validate the pair (`lib/actions/settlements.ts:82-99`), so a mismatched freight row is likely to become an approved-but-undraftable dead-end rather than an immediate input error.

**Operator impact.** Operators can be forced to supply data the SOP says is optional, or accidentally associate freight with the wrong contract and only discover it indirectly when no approved freight is found. This is lower severity than the stop-work defects because draft creation does enforce the pair before money calculation.

**Completeness classification.** UI/API/documentation mismatch plus missing relational input guard. Not dynamically submitted as a mismatch probe; implementation evidence is direct and the rendered independent selectors are captured.

---

### 5.2 Open/medium — settlement preparer integration-reconciliation visibility is unresolved

The SOP requires the preparer to confirm integration reconciliation before drafting when data arrived through an integration (`docs/operator-handbook.md:45-47`; `docs/settlement-processing-sop.md:39-42`). The accounting preparer session navigating to `/integrations` received only a generic forbidden page.

- Evidence: `evidence/accounting-integrations-access-dom.txt` and paired screenshot.

`/settlements` does render reconciliation rows, and `/reports` includes an integration exception summary for users who can access it. This may be an intentional least-privilege split rather than a defect. However, the audit did not establish a complete, role-appropriate in-product path by which the settlement preparer can inspect and disposition integration diffs before drafting. Integration adapters themselves are outside this lane; this item needs coordinator/product-owner adjudication rather than a unilateral product fix.

## 6. Verified positive implementation evidence

These behaviors worked in the rendered product and should not be lost when prioritizing fixes:

1. **Legal document and workflow surfaces are substantial.** `/legal-documents` renders a 49-document controlled library with versions, hashes, dependency counts, decision-register counts, execution blockers, previews, comparisons, and document downloads. `/legal-workflows` renders blocked execution posture, missing workflow documents, and counsel/business blockers rather than pretending execution is allowed.
   - Evidence: `evidence/reference-legal-documents-dom.txt`, `evidence/reference-legal-workflows-dom.txt` and paired screenshots.
2. **Basic settlement lifecycle works.** Freight entry, draft creation, approval, posting by a distinct poster, matched reconciliation rows, and contractor portal statement visibility all rendered.
   - Evidence: `evidence/settlements-after-draft-create-dom.txt`, `evidence/settlements-posted-refresh-dom.txt`, `evidence/portal-after-posted-settlement-dom.txt`.
3. **Duplicate freight rejection has a controlled explanatory state after refresh.** Submitting the existing external id `PE-AUDIT-1797403032673` redirected to `error=duplicate-freight` without an application error; the refreshed page visibly says `Freight transaction rejected: this external record/revision already exists for the contractor.` The initial post-redirect capture was stale, reinforcing why refreshed artifacts are authoritative.
   - Evidence: `evidence/settlement-duplicate-freight-rejection-refresh-dom.txt` and paired screenshot; machine summary `duplicateFreightRejection` in `evidence/audit-additional-probes-results.json`.
4. **Posting separation fails closed.** The owner/approver could not post the same batch; a distinct poster session was required. The failure UX is deficient, but the underlying control exists.
   - Evidence in section 4.1.
5. **Reversal/correction mechanism works for a distinct financial controller.** The corrected settlement preserved original lines and the list showed `corrected` with a success banner.
   - Evidence: `evidence/settlement-after-reversal-controller-dom.txt`, `evidence/settlement-detail-after-reversal-controller-dom.txt`.
6. **Contractor portal visibility works.** The portal showed the posted settlement period/status/net and the dispute subject/status; portal settlement detail rendered through `/portal/settlements/[id]`.
   - Evidence: `evidence/portal-after-posted-settlement-dom.txt`, `evidence/portal-settlement-detail-posted-dom.txt`.
7. **Some empty/insufficient-data states are intentionally honest.** Portal and report surfaces often say insufficient data rather than fabricating zeros.
   - Evidence examples: `evidence/portal-dispute-submitted-dom.txt`, `evidence/reports-settlement-audit-refresh-dom.txt`.
8. **Negative-handling enforcement exists in implementation and visible controls.** Draft rows expose negative handling choices and approval implementation rejects negative net without an approved classification. This specific negative path was not dynamically exercised, so it is not claimed as browser-confirmed.
   - Implementation reference: `app/(authenticated)/settlements/page.tsx:76`; `lib/actions/settlements.ts:319-336`.

### Audit boundaries not dynamically exercised

These are explicit residual verification boundaries rather than confirmed defects:

- A negative-net settlement was not created because doing so would leave another consequential shared-database financial fixture; implementation and visible controls were inspected instead.
- Final-settlement purchase-credit forfeiture was not dynamically exercised because a faithful fixture requires purchase-credit accrual/termination state beyond a simple UI probe. The generic approval-gate defect still means the approval action itself does not inspect for forfeiture lines.
- Transient loading states were not meaningfully capturable on the slow evidence machine; stable empty/error/forbidden states were captured where reached.
- Integration adapter depth remains outside this lane. Only the operator visibility handoff was assessed.

## 7. Recommended fix sequencing for ITEM 2 (no fixes implemented here)

Recommended operator-impact order, subject to CTO routing and ownership boundaries:

1. **Settlement stop-work gate and UX:** block draft/approval/posting on reconciliation `exception`, nonzero security escrow, missing basis/legal state; render explicit stop-work explanations and corrective-action linkage before allowing any transition.
2. **Evidence-bound contractor activation:** require task-specific evidence references, verified compliance rows where applicable, exact contract package/version/hash attestation, equipment/financing consistency, and final two-person review before activation.
3. **Settlement evidence package:** expose/copy/export required ids, actor/timestamp lineage, hashes, journal/batch/reconciliation/reserve/reversal references in management detail and a controlled evidence export. Coordinate the system-credential/export architecture blocker with the owning lane.
4. **Controlled error states:** convert expected control denials into inline explanatory states that identify the control, required role, safe next step, and reference id without collapsing the workspace.
5. **Dispute evidence/escalation workflow:** add evidence links, stop-work scope, counsel/executive escalation, corrective-action and reversal lineage to the management dispute surface.
6. **Weekly review persistence:** implement the explicit weekly decision/evidence/corrective-action record once schema/authorization design is approved.
7. **Freight-entry correctness:** align optional contract semantics, filter/link contract choices by contractor, and reject mismatched contractor/contract pairs at freight intake.

## 8. Shared-database mutation and contamination disclosure

This audit used the shared synthetic application database because no isolated lane database was available. The following synthetic mutations were made or arranged. They are disclosed so other lanes can filter them out; they were not cleaned up because deletion/edit of financial history would further violate the evidence model and because the rendered artifacts depend on the lineage.

Access/credential arrangement:

- reset password/MFA state for `info@truckprovider.com`, `synthetic.controller@example.invalid`, `synthetic.accounting@example.invalid`, and `synthetic.poster@example.invalid` in the shared synthetic environment;
- reset password/MFA-off state for `synthetic.contractor1@example.invalid` for portal access.

Contractor/dispute fixtures:

- contractors `Product Audit Control 1797402338282 LLC` and `Product Audit Control 1797403032673 LLC`;
- disputes `Product audit settlement concern 1797402338282` and `Product audit settlement concern 1797403032673`; the latter was moved to `under_review` with a synthetic audit triage summary.

Settlement fixtures:

- freight `PE-AUDIT-1797403032673` and `PE-STOPWORK-1797404197598`;
- Dec. 16 audit settlement `5e0cbfaa-f33d-47f7-8023-d923a853e634`, which was drafted/approved/posted and then reversed/corrected during the reversal workflow probe;
- Dec. 17 stop-work probe settlement `f0cdcd36-28fa-4fc3-a637-7ae91adb93b5`, containing an intentional `$-100.00` `escrow_contribution` line;
- reconciliation record `3a7a1a56-6dd6-41aa-8bf2-ad82c92cf985` was intentionally arranged to `exception` as a negative-path control experiment, then the Dec. 17 settlement was approved through the UI while that exception and escrow line were visible.

Methodological consequence: these probes prove the rendered product allowed the actions in this shared synthetic state. They may contaminate other lanes' list ordering, dashboard counts, or workflow fixtures. Other lanes should filter the names/external ids/UUIDs above.

## 9. Artifact index

Machine summaries:

- `evidence/audit-capture-results.json` — first broad workflow capture; contains some stale-redirect assertions but useful raw screen inventories.
- `evidence/audit-refresh-results.json` — authoritative contractor activation, posted settlement detail, reports/export refresh.
- `evidence/audit-stopwork-results.json` — initial security-escrow/form capture; note stale draft assertion before later refresh.
- `evidence/audit-final-probes-results.json` — stop-work detail, dispute status, portal visibility assertions.
- `evidence/audit-stopwork-refresh-results.json` — authoritative stop-work approval evidence.
- `evidence/audit-reversal-results.json` — owner reversal failure evidence.
- `evidence/audit-reversal-controller-results.json` — financial-controller reversal success evidence.
- `evidence/audit-additional-probes-results.json` — duplicate-freight controlled error-state evidence.

Highest-value DOM/screenshot pairs:

- `evidence/stopwork-owner-approved-refresh-dom.txt` / `.png` — central settlement smoking gun.
- `evidence/stopwork-approved-statement-detail-refresh-dom.txt` / `.png` — approved statement with escrow line and reconciliation exception.
- `evidence/contractors-active-refresh-dom.txt` / `.png` — activated contractor with completed tasks and absent evidence substance.
- `evidence/settlement-statement-detail-posted-dom.txt` / `.png` — missing evidence-package identifiers.
- `evidence/reports-settlement-audit-refresh-dom.txt` / `.png` — partial audit report surface.
- `evidence/settlement-post-separation-error-dom.txt` / `.png` and `evidence/settlement-after-reversal-confirm-dom.txt` / `.png` — generic control-failure error pages.
- `evidence/dispute-status-under-review-dom.txt` / `.png` — dispute status transition and control inventory.
- `evidence/reference-operations-dom.txt` / `.png` — weekly operations documentary boundary.
- `evidence/portal-after-posted-settlement-dom.txt` / `.png` and `evidence/portal-settlement-detail-posted-dom.txt` / `.png` — contractor portal visibility and evidence omissions.
