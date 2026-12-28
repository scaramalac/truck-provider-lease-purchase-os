# R2 Census: Enforcement-Refusal Conversion-Layer Escapes (Financial Paths)

Date: 2026-12-28 (OC-LP4, worktree w4, branch oc-lp4-conversion-escape-census)
Scope: read-only census. No product code changed. Sources read: `lib/actions/*.ts`,
`lib/auth/guard.ts`, `lib/actions/enforcement-errors.ts`, `app/(authenticated)/settlements/*`,
`app/(authenticated)/escrow-reserves/*`, `db/migrations/*` (grep). Evidence inputs:
`lane-evidence/cto/adjudication-reversal-enforcement-escape-and-selfpost-2026-12-27.md`,
`lane-evidence/pat/v5-conformance-delta551-2026-12-27.md`.

## Method / boundary (conservative)

- "Enforcement refusal" here = DB-raised `RAISE EXCEPTION` (surfaces as node-pg P0001,
  caught by `isDbEnforcementError` / `redirectOnEnforcementError` in
  `lib/actions/enforcement-errors.ts:4-39`) OR an app-level separation-of-duties /
  permission refusal. DB has 1805 `RAISE EXCEPTION` sites total (grep count); this census
  enumerates the permission/SoD-refusal subset and then classifies every server action on
  the money planes named in the card (settlements, escrow-reserves) plus money-adjacent
  posting/batch actions that call the posting engine.
- Conversion mechanism (only one in actions): `redirectOnEnforcementError(error, basePath)`
  -> redirects to `basePath?error=<encoded message>` for P0001 only; RE-THROWS non-P0001.
  Guard-level permission denials use `redirect('/forbidden')` (`lib/auth/guard.ts:17,31,38`)
  and are CONVERTED (graceful route redirect) but are a different species (pre-action gate).
- "ESCAPES" = a P0001 enforcement refusal thrown inside the action's execution path would
  propagate uncaught to the Next.js error boundary (crash / application error surface).
- "CONVERTED" = action catches and routes through `redirectOnEnforcementError` (or an
  equivalent explicit redirect) on the path that reaches the DB-enforcement throw.
- App-thrown `Error(...)` are NOT converted by `redirectOnEnforcementError` (it rethrows
  non-P0001). So an app-thrown SoD/permission refusal is an escape unless separately
  redirected. (Noted per row.)

## Refusal-origin sites (permission/SoD subset)

| Refusal site (file:line) | Message (exact) | Species |
|---|---|---|
| `db/migrations/0004_separation_of_duties.sql:13` | `separation of duties violation: preparer cannot approve the same posting batch` | DB P0001 SoD |
| `db/migrations/0004_separation_of_duties.sql:17` | `separation of duties violation: preparer cannot approve the same settlement` | DB P0001 SoD |
| `db/migrations/0004_separation_of_duties.sql:20` | `separation of duties violation: approver cannot post the same settlement` | DB P0001 SoD |
| `db/migrations/0009_multi_domain_launch_approvals.sql:51` | `separation of duties violation: evidence uploader cannot approve the same launch gate evidence` | DB P0001 SoD |
| `db/migrations/0018_approved_batch_posting_controls.sql:14` | `separation of duties violation: preparer cannot approve the same posting batch` | DB P0001 SoD |
| `db/migrations/0018_approved_batch_posting_controls.sql:19` | `separation of duties violation: preparer cannot approve the same settlement` | DB P0001 SoD |
| `db/migrations/0018_approved_batch_posting_controls.sql:22` | `separation of duties violation: approver cannot post the same settlement` | DB P0001 SoD |
| `db/migrations/0018_approved_batch_posting_controls.sql:74` | `separation of duties violation: preparer cannot post the same batch` | DB P0001 SoD |
| `db/migrations/0018_approved_batch_posting_controls.sql:77` | `separation of duties violation: approver cannot post the same batch` | DB P0001 SoD |
| `db/migrations/0023_ledger_actor_permissions.sql:29` | `posting batch preparer lacks ledger.prepare permission` | DB P0001 perm |
| `db/migrations/0023_ledger_actor_permissions.sql:32` | `posting batch approver lacks ledger.approve permission` | DB P0001 perm |
| `db/migrations/0023_ledger_actor_permissions.sql:72` | `journal poster lacks ledger.post permission` | DB P0001 perm |
| `db/migrations/0023_ledger_actor_permissions.sql:90` | `separation of duties violation: preparer cannot post the same batch` | DB P0001 SoD |
| `db/migrations/0023_ledger_actor_permissions.sql:93` | `separation of duties violation: approver cannot post the same batch` | DB P0001 SoD |
| `lib/auth/guard.ts:17,31,38` | redirect to `/forbidden` when required permission missing | app guard redirect (CONVERTED) |
| `lib/actions/escrow.ts:49` | redirect `/escrow-reserves?error=separation-of-duties` (postEscrowJournal self-check) | app redirect (CONVERTED) |
| `lib/actions/escrow.ts:109` | redirect `/escrow-reserves?error=separation-of-duties` (postEscrowReversalJournal) | app redirect (CONVERTED) |
| `lib/actions/performance.ts:297` | `policy creator cannot approve the same version` (throws Error) | app-thrown SoD (NOT P0001) |

Note: DB SoD/perm triggers above (0023) are the ones that fire on posting/batch write
paths (`post_journal_entry` / posting_batches). The 0004/0018 variants are earlier
definitions of the same genus; 0023 is the latest in chain (census cites all occurrences).

## Action-surface census (money planes named in card + posting/batch/financial adjacents)

### A. `lib/actions/settlements.ts` (11 actions) -> base `/settlements`

| Action (file:line) | Calls posting / DB-money path? | try+redirectOnEnforcementError? | Verdict | Notes |
|---|---|---|---|---|
| `createFreightTransactionAction` :42 | insert freight_transactions (DB triggers possible) | YES :54/:65 | CONVERTED | P0001 routed; non-P0001 rethrows. |
| `createSettlementDraftAction` :70 | inserts settlement + lines + reconciliation (money) | YES :79/:384 | CONVERTED | duplicate-key mapped, then redirectOnEnforcementError. |
| `approveSettlementAction` :389 | updates settlement status (approval) | YES :394/:456 + step-up catch :455 | CONVERTED | PrivilegedStepUp handled; P0001 routed. |
| `approveReconciliationExceptionAction` :461 | updates reconciliation record | YES :467/:482 + step-up :481 | CONVERTED | |
| `triageReconciliationOpenAction` :487 | updates reconciliation record | YES :491/:509 + step-up :508 | CONVERTED | |
| `advancePassThroughCorrectionApprovalAction` :590 | writes approval_events / evidence refs | NO (no try, no redirectOnEnforcementError) | ESCAPES | Any DB P0001 (approval-scope/permission trigger) or app throw surfaces as crash. Calls `withDbContext` at :607 with no catch. |
| `advanceAncillaryClassificationConfirmationAction` :676 | writes approval_events / evidence refs | NO | ESCAPES | Same pattern as :590; `withDbContext` at :683 no catch. |
| `reverseSettlementAction` :733 | posts reversal journal (`post_journal_entry`), inserts posting_batches, reverses escrow/floor - FULL posting path | NO | **ESCAPES (CONFIRMED - atlas finding)** | `withDbContext` at :739 no try/catch. DB SoD `0023_ledger_actor_permissions.sql:90/93` (and 0004/0018 genus) fires on post_journal_entry/posting batch -> P0001 propagates uncaught. This is the demonstrated crash. |
| `voidSettlementAction` :1102 | mutates settlement/floor-deferral/escrow-linked rows (money correction) | NO | ESCAPES | `withDbContext` at :1108 no catch. Any DB P0001 escapes. |
| `transitionFloorDeferralDisputeAction` :1203 | inserts dispute/deferral events (money) | NO | ESCAPES | `withDbContext` at :1215 no catch. |
| `postSettlementAction` :1263 | posts journal (`post_journal_entry`) - FULL posting path | YES outer :1267/:1569 + inner .catch :1563/:1565 + step-up :1568 | CONVERTED | P0001 routed (incl. SoD 0023:90/93). Non-P0001 rethrows (so a non-P0001 DB/internal error still crashes) - acceptable by current idiom but noted. |

### B. `lib/actions/escrow.ts` (8 actions) -> base `/escrow-reserves`

| Action (file:line) | Calls posting / DB-money path? | try+redirectOnEnforcementError? | Verdict | Notes |
|---|---|---|---|---|
| `recordTreasuryRateAction` :139 | insert treasury_rate_records | YES :150/:161 | CONVERTED | |
| `calculateEscrowInterestAction` :166 | inserts period/txns + posts journal via `postEscrowJournal` | YES :179/:226 | CONVERTED | `postEscrowJournal` self-redirects on SoD (:49) before DB post; DB P0001 also caught. |
| `payEscrowInterestAction` :232 | inserts txn + posts journal | YES :247/:309 + step-up :298 | CONVERTED | Also maps 23505 idempotency conflict. |
| `reconcileEscrowAction` :315 | writes reconciliation_records + audit (money controls) | NO | ESCAPES | `withDbContext` at :322 no try/catch. Any DB P0001 (e.g. permission/trigger) escapes. |
| `closeEscrowAccountAction` :365 | creates final-accounting doc + updates account (money lifecycle) | NO (only inner try around retention :403-407 that rethrows) | ESCAPES | No outer redirectOnEnforcementError; DB P0001 or other DB enforcement escapes. |
| `processEscrowRefundAction` :426 | posts journal, inserts txn/doc, updates account | YES outer :437/:496 + step-up :495; inner retention try :478-483 rethrows to outer | CONVERTED | Outer catch routes P0001. |
| `processMaintenanceDisbursementAction` :502 | posts journal, inserts txn | YES :515/:568 + step-up :565 | CONVERTED | Also maps 23505. |
| `reverseEscrowTransactionAction` :574 | posts reversal journal via `postEscrowReversalJournal` (posting path) | NO | **ESCAPES** | `withDbContext` at :578 no try/catch. `postEscrowReversalJournal` self-redirects on app-side SoD (:109) and missing journal (:106/:108) but any DB P0001 raised during `post_journal_entry` / batch insert (0023:29/32/72/90/93, 0004/0018 genus) propagates uncaught -> crash. Money-plane posting reversal. |

### C. `lib/actions/legal-workflow.ts` (12 actions) -> base `/legal-workflows`

| Action (file:line) | Money/posting? | try+redirectOnEnforcementError? | Verdict | Notes |
|---|---|---|---|---|
| `recalculateLegalWorkflowAction` :30 | no (workflow sync) | NO | ESCAPES (non-money) | No catch; DB P0001 would escape. Lower money risk but same texture. |
| `grantElectronicConsentAction` :70 | no | NO | ESCAPES (non-money) | |
| `approveDocumentsForPresentationAction` :98 | no | YES via .catch :158/:161 | CONVERTED | |
| `prepareSyntheticSigningPackageAction` :168 | no | PARTIAL/UNCERTAIN | UNCERTAIN | Has nested try/catch blocks (:232-236 catches inner; later .catch at :268 maps controlled errors) but no final redirectOnEnforcementError visible in scanned range; needs exact tail confirmation. Conservative: UNCERTAIN. |
| `beginSyntheticSigningAction` :278 | no | NO | ESCAPES (non-money) | |
| `completeSyntheticSigningAction` :300 | no | PARTIAL (maps controlled error only :319-328) | ESCAPES for P0001 | Catches controlledContractorCompletionErrorCode only; rethrows others (incl. P0001). |
| `beginManagementCountersignAction` :329 | no | NO | ESCAPES (non-money) | |
| `completeManagementSyntheticSigningAction` :374 | no | NO | ESCAPES (non-money) | |
| `declineSyntheticSigningAction` :399 | no | NO | ESCAPES (non-money) | |
| `cancelSyntheticPackageAction` :418 | no | NO | ESCAPES (non-money) | |
| `submitManualExecutionAction` :438 | document/evidence write | YES :463-466 (redirectOnEnforcementError on retention-commit failure path) + validation redirects | PARTIAL | redirectOnEnforcementError used only in retention-commit catch (:465) and then continues to main withDbContext (:467) with NO outer catch; a DB P0001 from the main tx escapes. |
| `verifyManualExecutionAction` :497 | workflow/manual execution verify | NO (only PrivilegedStepUpRequiredError caught :515-518, rethrows others) | ESCAPES (P0001 escapes) | Step-up mapped; any P0001 rethrows out of IIFE and action. |

### D. Other server actions with money/authority touch (no redirectOnEnforcementError anywhere in file)

| File (funcs / try / redirectOnEnf) | Verdict | Notes |
|---|---:|---|
| `lib/actions/launch-gates.ts` (1 / 0 / 0) | ESCAPES | `submitLaunchGateApprovalAction` :25 throws `Invalid approval domain` (app, non-P0001) and performs DB writes; DB P0001 (incl. SoD `0009...:51` evidence-uploader-cannot-approve) would escape. Money-adjacent control plane. |
| `lib/actions/integrations.ts` (5 / 3 / 0) | UNCERTAIN | Has try blocks but no redirectOnEnforcementError; whether catches convert P0001 not verified line-by-line. |
| `lib/actions/equipment-group.ts` (4 / 0 / 0) | ESCAPES (by texture) | Money-adjacent; no conversion. Not line-verified for P0001 reach. |
| `lib/actions/financial-scenarios.ts` (4 / 0 / 0) | ESCAPES (by texture) | Financial; no conversion. |
| `lib/actions/financing-elections.ts` (2 / 3 / 0) | UNCERTAIN | Try blocks present, no redirectOnEnforcementError. |
| `lib/actions/performance.ts` (6 / 0 / 0) | ESCAPES (confirmed app-SoD) | `transitionPerformancePolicyVersionAction` :297 throws `policy creator cannot approve the same version` (app SoD) with no catch -> crash. DB P0001 also uncaught. |
| `lib/actions/performance-operations.ts` (6 / 0 / 0) | ESCAPES (by texture) | No conversion. |
| `lib/actions/ancillary.ts` (18 / 10 / 0) | UNCERTAIN | Many try blocks, no redirectOnEnforcementError; mixed handling. |
| `lib/actions/governance.ts` (9 / 4 / 0) | UNCERTAIN | |
| `lib/actions/lifecycle.ts` (15 / 4 / 0) | UNCERTAIN | |
| `lib/actions/contracts.ts` (3 / 0 / 0) | ESCAPES (by texture) | |
| `lib/actions/documents.ts` (1 / 2 / 0) | UNCERTAIN | Has try blocks, no redirectOnEnforcementError. |
| `lib/actions/admin-users.ts` (8 / 8 / 0) | UNCERTAIN | Try blocks present, no redirectOnEnforcementError. |

(UNCERTAIN = has try/catch but no redirectOnEnforcementError; conversion of P0001 depends
on catch body not read fully. ESCAPES (by texture) = no try/catch and no redirectOnEnforcementError.)

## Summary counts

- Refusal-origin sites enumerated (permission/SoD focus): 18 (14 DB trigger sites across
  0004/0009/0018/0023 + 2 app guard redirects + 2 app-side SoD redirects in escrow helpers
  + 1 app-thrown SoD in performance). DB-wide RAISE EXCEPTION total = 1805 (not all permission/SoD).
- Money-plane actions enumerated (settlements + escrow): 19 actions.
  - CONVERTED: 11 (settlements: createFreight, createSettlementDraft, approveSettlement,
    approveReconciliationException, triageReconciliationOpen, postSettlement; escrow:
    recordTreasuryRate, calculateEscrowInterest, payEscrowInterest, processEscrowRefund,
    processMaintenanceDisbursement).
  - ESCAPES: 8 (settlements: advancePassThroughCorrectionApproval,
    advanceAncillaryClassificationConfirmation, **reverseSettlement (confirmed atlas)**,
    voidSettlement, transitionFloorDeferralDispute; escrow: reconcileEscrowAction,
    closeEscrowAccountAction, **reverseEscrowTransactionAction**).
  - UNCERTAIN: 0 in these two files.
- Legal-workflow actions: 12 actions -> 1 CONVERTED, 1 PARTIAL (P0001 escapes main tx),
  1 UNCERTAIN, 9 ESCAPE P0001 (non-money / mixed).
- Other action files scanned (texture): 10 files / 57 actions -> 0 use redirectOnEnforcementError;
  1 confirmed app-SoD escape (performance.ts:297), remainder ESCAPES-by-texture or UNCERTAIN
  where try blocks exist but P0001 handling unverified.

## Priority escape sites on money planes (highest first)

1. **`lib/actions/settlements.ts:733 reverseSettlementAction` -> ESCAPES (CONFIRMED).**
   Calls `post_journal_entry` / posting batch path; DB SoD P0001
   (`db/migrations/0023_ledger_actor_permissions.sql:90,93` and 0004/0018 genus) fires on
   preparer/approver/poster collisions. No try/catch, no redirectOnEnforcementError. This
   is the atlas-demonstrated crash (delta-551 / CTO adjudication). Reaches full posting
   + escrow/floor reversal side effects before/around post.
2. **`lib/actions/escrow.ts:574 reverseEscrowTransactionAction` -> ESCAPES.**
   Calls `postEscrowReversalJournal` which posts via `post_journal_entry` (batch insert +
   post_journal_entry at :111-135). App-side SoD is redirected (:109) but DB P0001 from
   posting/SoD triggers (0023:29/32/72/90/93) is uncaught. Money-plane reversal posting.
3. **`lib/actions/settlements.ts:1263 postSettlementAction` -> CONVERTED for P0001, but
   note:** rethrows non-P0001 (by design of redirectOnEnforcementError); app-thrown errors
   inside tx (e.g. :1547 control-mismatch throw) also escape as crash, not as graceful
   refusal. Not an SoD-escape, but a money-plane crash texture worth awareness.
4. **`lib/actions/settlements.ts:590 advancePassThroughCorrectionApprovalAction` -> ESCAPES.**
   Financial approval-event write; DB approval-scope/permission P0001 (e.g. 0205/0207/0211/
   0214 approval-scope-permission triggers) would escape. No catch at all.
5. **`lib/actions/settlements.ts:676 advanceAncillaryClassificationConfirmationAction` -> ESCAPES.**
   Same as (4).
6. **`lib/actions/settlements.ts:1102 voidSettlementAction` -> ESCAPES.** Money correction;
   no catch.
7. **`lib/actions/settlements.ts:1203 transitionFloorDeferralDisputeAction` -> ESCAPES.**
   Money-state transition; no catch.
8. **`lib/actions/escrow.ts:315 reconcileEscrowAction` -> ESCAPES.** Reconciliation writes;
   no catch.
9. **`lib/actions/escrow.ts:365 closeEscrowAccountAction` -> ESCAPES.** Account closure /
   final accounting; inner retention try rethrows, no outer P0001 conversion.
10. **`lib/actions/launch-gates.ts:25 submitLaunchGateApprovalAction` -> ESCAPES.**
    DB SoD `0009_multi_domain_launch_approvals.sql:51` (evidence uploader cannot approve
    same launch gate evidence) would surface as P0001 crash (no catch). Control-plane/money-
    adjacent gate.

## Conservative notes / limits

- Did not execute code or run DB; classification is static (grep + read). Runtime behavior
  assumed consistent with `redirectOnEnforcementError` semantics read at
  `lib/actions/enforcement-errors.ts:4-39`.
- "UNCERTAIN" used where try blocks exist but P0001-to-redirect conversion not confirmed.
- The 1805 DB `RAISE EXCEPTION` sites were not individually traced to callers; only the
  permission/SoD-named subset was traced. Any DB P0001 reaching an unwrapped action escapes.
- App-thrown `Error` (non-P0001) is never converted by `redirectOnEnforcementError` by
  design; this means app-level SoD/validation throws also crash unless redirected/handled.
- No files outside this report were modified.
