# Live-silence remainder census — 2027-01-02

Lane: `devin/live-silence-remainder`. Scope: every mutation server action in `lib/actions/*.ts` except `settlements.ts` and `ancillary.ts` (closed through PR253), plus the minimum consumer bytes needed to decide whether destination state is genuine evidence. `enforcement-errors.ts` is a helper module with no exported mutation action and is outside the action census.

This census was taken before any remainder repair edit. “Byte-exact” below means the success-redirect source text is quoted exactly as it existed at census time, with the line number in the pinned pre-repair file.

## Classification legend

- **echoed** — the success redirect carries a success/echo parameter. Exact-id echoes are the strongest form; literal echoes such as `uploaded=1` are still counted as echoed under this lane taxonomy because the redirect is emitted only after the mutation path completes.
- **silent-but-benign** — the success redirect navigates to the mutated entity/ceremony surface where the mutated state itself is the evidence of occurrence.
- **silent-opaque** — the success redirect carries no occurrence echo and lands on a general list/surface, so the operator cannot reliably distinguish a completed mutation from silence or a no-op.
- **no success redirect** — mutation actions outside this redirect genus because they return state directly or perform no success navigation.

## Pinned pre-repair action-file bytes

| File | Bytes | Lines | SHA-256 |
|---|---:|---:|---|
| `admin-users.ts` | 15269 | 266 | `dbcfc98eea808739b3603620e94d0b97cb156c73e82fb3bf66757d332a30dc1e` |
| `auth.ts` | 6178 | 151 | `e8c8fd9c445611423b1d1e04a85091ab9fe9fa0fe48c63d88e36f3c293ba6fe6` |
| `contracts.ts` | 36202 | 464 | `f3560a4d10b640607c0dfbf373927ab74d63f690847b55af35e477a2ba2cc0e6` |
| `decisions.ts` | 3569 | 49 | `be99d9b485d2ded161203e50996568d7b0866e6c91b824ebd2ece57176ad4bf8` |
| `documents.ts` | 6308 | 105 | `e951336b0e5ef5030129be9028c69d8cdc8f55790089af3933d80b8e05354b8c` |
| `equipment-group.ts` | 11646 | 152 | `5a7c65d270026514cbcf88209208d4b4a90a5b8289dc29fb8509795bb39c45bd` |
| `escrow.ts` | 57804 | 664 | `40de748ba1d1c7be45eb8b03451b2729e092a24400146e042dc925c90204e255` |
| `financial-scenarios.ts` | 3916 | 54 | `be17be21314f9f00cc73f7033f8820fcdfef35d33395aa79b78549efa48a436b` |
| `financing-elections.ts` | 10728 | 165 | `1e2d7e0af1cf1081f57a1d2c9f77ff7117949f117aaf0d965219b9303f15e166` |
| `governance.ts` | 24311 | 279 | `664cd505927873a24049e262b6c0ada979482059d1068db93d19236bb0f276c9` |
| `integrations.ts` | 9472 | 131 | `9eedff7b91fbf22b3e6f553c32006830f9dc8d5b43b8712eaff632f057fbc64c` |
| `launch-gates.ts` | 6345 | 87 | `2ce7aa633ff7bc1370ec9bbd07faca1f1f253826c1f15e8d97de847fda5920c2` |
| `legal-documents.ts` | 2336 | 31 | `f3b84b1766dcd2f18543769851869cc49c4a54527a2b82dfad6934eab2cde749` |
| `legal-workflow.ts` | 40263 | 556 | `74aa530b0e6f5525e29206ebb8861c5cbe69c24c5bbbfc540ff95eba0eb606f6` |
| `lifecycle.ts` | 46766 | 522 | `5ff73ee082ff821354c369699ff5d8d6eb259efe657019f8f795ddd1d60ed762` |
| `master-data.ts` | 5808 | 103 | `37c879bacc1199c851d60f18a22c9993100c956d33cbff69fdb76198e42ba8e1` |
| `performance-analytics.ts` | 4354 | 63 | `070387d458db2b62d509f7f400f8ff2f623ab8df3405cc78932c4001fc0632b7` |
| `performance-operations.ts` | 16489 | 194 | `e7a7cac4c732d46452ce9456e35579505cea6717a008840c9e967de33f396dba` |
| `performance.ts` | 27580 | 313 | `a55c730089dce763da962b60eb291275a1cd78d88f504e8a70968ac4977369c5` |
| `step-up.ts` | 8464 | 136 | `0a7faa641d8599f57b2cdf3726293ef89a0faf547aa3c73924ff3f8e2b64feee` |
| `supplemental.ts` | 8524 | 102 | `507a018bff1670727f45e86b4d616f9b14e33207ec787e12c489411b5fcd1b51` |

## Census totals

- **100 mutation actions** inventoried.
- **89 mutation actions have a success redirect** and therefore belong to the redirect-based census proper.
- **47 echoed**, **26 silent-but-benign**, **16 silent-opaque**.
- **11 mutation actions have no success redirect** and are inventoried separately as outside this redirect genus.
- Repair scope selected from this census: the 16 silent-opaque actions only.

## Echoed success redirects — 47 actions

| Action | Byte-exact success redirect(s) |
|---|---|
| `contracts.ts` `saveContractTransactionInputAction` | L446 ``redirect(`/lease-agreements/${contractInstanceId}/prepare?saved=${encodeURIComponent(result.id)}`);`` |
| `contracts.ts` `assembleContractPackageAction` | L463 ``redirect(`/lease-agreements?assembled=${encodeURIComponent(result.assemblyId)}&documents=${result.documentCount}`);`` |
| `decisions.ts` `updateManagementDecisionAction` | L48 ``redirect(`/administration/decisions?updated=${encodeURIComponent(result.id)}`);`` |
| `documents.ts` `uploadDocumentAction` | L104 `redirect('/legal-documents?uploaded=1');` |
| `equipment-group.ts` `recordEquipmentAcquisitionAction` | L77 ``redirect(`/equipment-financing?acquisition=${encodeURIComponent(acquisitionId)}`);`` |
| `equipment-group.ts` `recordEquipmentFinancingDelinquencyAction` | L101 ``redirect(`/equipment-financing?delinquency=${encodeURIComponent(delinquencyRecordId)}`);`` |
| `equipment-group.ts` `recordEquipmentRecoveryAction` | L127 ``redirect(`/equipment-financing?recovery=${encodeURIComponent(recoveryRecordId)}`);`` |
| `equipment-group.ts` `recordEquipmentCreditLossAssessmentAction` | L151 ``redirect(`/equipment-financing?creditLoss=${encodeURIComponent(creditLossRecordId)}`);`` |
| `escrow.ts` `recordTreasuryRateAction` | L165 ``redirect(`/escrow-reserves?rate=${encodeURIComponent(rateId)}`);`` |
| `escrow.ts` `calculateEscrowInterestAction` | L235 ``redirect(`/escrow-reserves?interest=${encodeURIComponent(periodId)}`);`` |
| `escrow.ts` `payEscrowInterestAction` | L320 ``redirect(`/escrow-reserves?interest_payment=${encodeURIComponent(paymentId)}`);`` plus exact-retry echo at L312 ``redirect(exactRetry ? `/escrow-reserves?interest_payment=${encodeURIComponent(existingRow.id)}` : '/escrow-reserves?error=interest-payment-idempotency-conflict');`` |
| `escrow.ts` `reconcileEscrowAction` | L374 ``redirect(`/escrow-reserves?reconciliation=${encodeURIComponent(reconciliationId)}`);`` |
| `escrow.ts` `closeEscrowAccountAction` | L446 ``redirect(`/escrow-reserves?closing=${encodeURIComponent(accountId)}`);`` |
| `escrow.ts` `processEscrowRefundAction` | L532 ``redirect(`/escrow-reserves?refund=${encodeURIComponent(refundId)}`);`` |
| `escrow.ts` `processMaintenanceDisbursementAction` | L606 ``redirect(`/escrow-reserves?maintenance_disbursement=${encodeURIComponent(disbursementId)}`);`` |
| `escrow.ts` `reverseEscrowTransactionAction` | L663 ``redirect(`/escrow-reserves?reversal=${encodeURIComponent(reversalId)}`);`` plus pre-existing reversal echo L629 ``if (existing.rows[0]) redirect(`/escrow-reserves?reversal=${encodeURIComponent(existing.rows[0].id)}`);`` |
| `financing-elections.ts` `recordFinancingElectionAction` | L126 ``redirect(`/portal/agreements?election=${encodeURIComponent(savedId ?? '')}`);`` |
| `financing-elections.ts` `authorMatrixArtifactAction` | L164 ``redirect(`/compliance?matrix=authored&artifact=${artifactId}#related-party-controls`);`` |
| `governance.ts` `recalculateKpiSnapshotsAction` | L44 ``redirect(`/operating-kpis?recalculated=${encodeURIComponent(recalculatedId)}&periodStart=${periodStart}&periodEnd=${periodEnd}&reportingMode=${reportingMode}`);`` |
| `governance.ts` `acknowledgeKpiAlertAction` | L58 ``redirect(`/operating-kpis?acknowledged=${encodeURIComponent(alertId)}`);`` |
| `governance.ts` `updateGovernanceControlAction` | L94 ``redirect(`/compliance?governance=updated&controlId=${encodeURIComponent(controlId)}#governance-controls`);`` |
| `governance.ts` `createCorrectiveActionAction` | L118 ``redirect(`/compliance?governance=corrective-created&correctiveActionId=${encodeURIComponent(correctiveActionId)}#governance-controls`);`` |
| `governance.ts` `updateCorrectiveActionAction` | L147 ``redirect(`/compliance?governance=corrective-updated&correctiveActionId=${encodeURIComponent(actionId)}#governance-controls`);`` |
| `governance.ts` `createWorkflowInstanceAction` | L178 ``redirect(`/compliance?workflow=created&workflowInstanceId=${encodeURIComponent(workflowInstanceId)}#workflows`);`` |
| `governance.ts` `updateWorkflowInstanceAction` | L213 ``redirect(`/compliance?workflow=updated&workflowInstanceId=${encodeURIComponent(workflowId)}#workflows`);`` |
| `governance.ts` `markNotificationReadAction` | L225 `redirect('/dashboard?notification=read');` |
| `governance.ts` `updateRelatedPartyFinancingControlAction` | L278 ``redirect(`/compliance?governance=related-party-updated&conflictId=${encodeURIComponent(conflictId)}#related-party-controls`);`` |
| `integrations.ts` `uploadDatatruckCsvAction` | L38 ``redirect(`/integrations?batch=${result.batchReference}&duplicates=${result.duplicateCount}`);`` and exact duplicate replay echo L37 `if (result.status === 'duplicate') redirect('/integrations?replay=duplicate-file');` |
| `integrations.ts` `processDatatruckImportAction` | L54 ``redirect(`/integrations?processed=${encodeURIComponent(batchId)}`);`` |
| `integrations.ts` `reviewDatatruckImportAction` | L69 ``redirect(`/integrations?reviewed=${encodeURIComponent(batchId)}`);`` |
| `integrations.ts` `approveDatatruckImportAction` | L84 ``redirect(`/integrations?approved=${encodeURIComponent(batchId)}`);`` |
| `integrations.ts` `configureIntegrationConnectionAction` | L130 ``redirect(`/integrations?configured=${encodeURIComponent(configuredConnectionId)}`);`` |
| `launch-gates.ts` `submitLaunchGateApprovalAction` | L86 ``redirect(`/compliance?approval=${encodeURIComponent(outcome.approvalId)}`);`` |
| `legal-documents.ts` `recordLegalDocumentApprovalAction` | L30 ``redirect(`/legal-documents/${templateId}?approvalRecorded=1`);`` |
| `legal-workflow.ts` `withdrawElectronicConsentAction` | L122 `redirect('/portal/agreements?consent_withdrawn=1');` |
| `lifecycle.ts` `addEquipmentHistoryEventAction` | L257 ``redirect(`/equipment?event=${encodeURIComponent(equipmentEventId)}`);`` |
| `lifecycle.ts` `submitContractorDisputeAction` | L511 ``redirect(`/portal?dispute=${encodeURIComponent(disputeId)}`);`` |
| `performance-analytics.ts` `updatePerformanceAlertRuleAction` | L36 `redirect('/performance/analytics?alertRule=updated');` |
| `performance-analytics.ts` `updatePerformanceAlertEventAction` | L62 `redirect('/performance/analytics?alertEvent=updated');` |
| `performance-operations.ts` `recordPerformanceQualificationStatusAction` | L193 `redirect('/performance/screening?status=recorded');` |
| `performance.ts` `submitPerformanceDisputeAction` | L127 ``redirect(`/portal/performance?dispute=${encodeURIComponent(id)}`);`` |
| `performance.ts` `createPerformancePolicyDraftAction` | L268 `redirect('/performance/policy?draft=created');` |
| `performance.ts` `transitionPerformancePolicyVersionAction` | L312 `redirect('/performance/policy?policy=updated');` |
| `step-up.ts` `recordStepUpAction` | L135 ``redirect(`${returnPath}?step_up=recorded`);`` |
| `supplemental.ts` `recordIftaComplianceEventAction` | L56 ``redirect(`/compliance?supplemental=ifta-event&iftaEventId=${encodeURIComponent(iftaEventId)}`);`` |
| `supplemental.ts` `cancelSupplementalInsuranceAction` | L78 ``redirect(`/compliance?supplemental=insurance-cancelled&insuranceEnrollmentId=${encodeURIComponent(enrollmentId)}`);`` |
| `supplemental.ts` `updateRelocationTaskAction` | L101 ``redirect(`/compliance?supplemental=relocation-updated&relocationTaskId=${encodeURIComponent(taskId)}`);`` |

## Silent-but-benign success redirects — 26 actions

These are not repair targets. The destination is the mutated entity/ceremony surface, and the post-mutation state visible there is the evidence.

| Action | Byte-exact success redirect and evidence reason |
|---|---|
| `auth.ts` `loginAction` | L88 `if (login.mfa_required && !login.mfa_enabled && !previewMfaBypass) redirect('/mfa-setup');` and L90 `redirect(landingPathForAccess(access.roles, access.permissions));` — authenticated session/MFA-enrollment state is the destination state. |
| `auth.ts` `selectOrganizationAction` | L99 `redirect(landingPathForAccess(access.roles, access.permissions));` — organization selection is embodied by the authorized landing surface. |
| `auth.ts` `logoutAction` | L104 `redirect('/login');` — unauthenticated login surface is the evidence. |
| `auth.ts` `confirmMfaAction` | L122 `redirect(landingPathForAccess(access.roles, access.permissions));` — successful MFA confirmation permits the authenticated landing surface. |
| `auth.ts` `rotateMfaSecretAction` | L150 `redirect('/mfa-setup');` — the setup surface renders the newly unconfirmed enrollment/setup material state. |
| `contracts.ts` `createDraftContractAction` | L405 ``redirect(`/lease-agreements/${result.id}/prepare`);`` — navigates to the newly created contract draft preparation entity. |
| `legal-workflow.ts` `recalculateLegalWorkflowAction` | L56 `redirect(safeReturnPath(formData.get('returnPath')));` — caller-supplied legal-workflow detail surface shows recalculated checklist state. |
| `legal-workflow.ts` `grantElectronicConsentAction` | L90 `redirect('/portal/agreements');` — portal agreements surface shows current consent state. |
| `legal-workflow.ts` `approveDocumentsForPresentationAction` | L197 `redirect(workflowPath);` — workflow detail shows document presentation state. |
| `legal-workflow.ts` `prepareSyntheticSigningPackageAction` | L308 ``redirect(`/legal-workflows/${parsed.workflowInstanceId}`);`` — workflow detail shows newly ready envelope/documents. |
| `legal-workflow.ts` `beginSyntheticSigningAction` | L330 `redirect(session.syntheticPath);` — destination is the created embedded signing session itself. |
| `legal-workflow.ts` `completeSyntheticSigningAction` | L358 `redirect('/portal/agreements');` — portal agreements surface shows signed package state. |
| `legal-workflow.ts` `beginManagementCountersignAction` | L404 ``redirect(`/legal-workflows/sign/${session.embeddedSigningSessionId}`);`` — destination is the created management signing session itself. |
| `legal-workflow.ts` `completeManagementSyntheticSigningAction` | L428 ``redirect(`/legal-workflows/${parsed.workflowInstanceId}`);`` — workflow detail shows countersignature state. |
| `legal-workflow.ts` `declineSyntheticSigningAction` | L448 `redirect('/portal/agreements');` — portal agreements surface shows declined/removed signing state. |
| `legal-workflow.ts` `cancelSyntheticPackageAction` | L466 ``redirect(`/legal-workflows/${parsed.workflowInstanceId}`);`` — workflow detail shows cancellation state. |
| `legal-workflow.ts` `submitManualExecutionAction` | L527 ``redirect(`/legal-workflows/${parsed.workflowInstanceId}`);`` — workflow detail shows submitted manual execution evidence. |
| `legal-workflow.ts` `verifyManualExecutionAction` | L555 ``redirect(`/legal-workflows/${parsed.workflowInstanceId}`);`` — workflow detail shows verification state. |
| `performance-operations.ts` `updatePerformanceViolationAction` | L52 `redirect(performancePath(formData.get('returnPath')));` — returns to the operations table/anchor where the row disposition is rendered. |
| `performance-operations.ts` `updatePerformanceEquipmentIncidentAction` | L80 `redirect(performancePath(formData.get('returnPath')));` — same row-state evidence. |
| `performance-operations.ts` `updatePerformanceComplaintAction` | L106 `redirect(performancePath(formData.get('returnPath')));` — same row-state evidence. |
| `performance-operations.ts` `updatePerformanceLoadOutcomeAction` | L133 `redirect(performancePath(formData.get('returnPath')));` — same row-state evidence. |
| `performance-operations.ts` `updatePerformanceComplianceRecordAction` | L158 `redirect(performancePath(formData.get('returnPath')));` — same row-state evidence. |
| `performance.ts` `createPerformanceCoachingPlanAction` | L68 `redirect(safeReturnPath(formData.get('returnPath')));` — snapshot detail renders the new coaching plan. |
| `performance.ts` `updatePerformanceCoachingPlanAction` | L92 `redirect(safeReturnPath(formData.get('returnPath')));` — snapshot detail renders updated plan status/evidence. |
| `performance.ts` `reviewPerformanceDisputeAction` | L155 `redirect(safeReturnPath(formData.get('returnPath')));` — snapshot detail renders dispute review state. |

## Silent-opaque success redirects — 16 repair targets

These success paths land on a generic list with no occurrence parameter. The exact pre-repair bytes are:

| # | Action | Byte-exact silent success redirect | Opacity mechanism |
|---:|---|---|---|
| 1 | `master-data.ts` `createContractorAction` | L39 `redirect('/contractors');` | new contractor id is created inside the callback and discarded before a bare list redirect |
| 2 | `master-data.ts` `createEquipmentAction` | L66 `redirect('/equipment');` | new equipment id is created inside the callback and discarded before a bare list redirect |
| 3 | `master-data.ts` `assignEquipmentAction` | L102 `redirect('/equipment');` | new assignment id is available in `result.rows[0]!.id` but discarded before a bare list redirect |
| 4 | `lifecycle.ts` `submitContractorApplicationAction` | L77 `redirect(outcome.kind === 'duplicate' ? '/contractors?duplicate=application' : '/contractors');` | duplicate retry is echoed, but the created branch is bare |
| 5 | `lifecycle.ts` `reviewContractorApplicationAction` | L128 `redirect('/contractors');` | application review mutation has no occurrence/id echo |
| 6 | `lifecycle.ts` `completeOnboardingTaskAction` | L139 `redirect('/contractors');` | completed task id is not echoed |
| 7 | `lifecycle.ts` `upsertComplianceRecordAction` | L156 `redirect('/contractors');` | inserted compliance-record id is not echoed |
| 8 | `lifecycle.ts` `verifyComplianceRecordAction` | L166 `redirect('/contractors');` | verified record id/state is not echoed |
| 9 | `lifecycle.ts` `activateSyntheticContractorAction` | L179 `redirect('/contractors');` | activated contractor id/state is not echoed |
| 10 | `lifecycle.ts` `recordContractorLifecycleTransitionAction` | L230 `redirect('/contractors');` | transition event/state has no occurrence echo |
| 11 | `lifecycle.ts` `updateEquipmentDetailsAction` | L241 `redirect('/equipment');` | update plus inserted history event have no occurrence echo |
| 12 | `lifecycle.ts` `endEquipmentAssignmentAction` | L270 `redirect('/equipment');` | ended assignment id/state is not echoed |
| 13 | `lifecycle.ts` `createPurchaseScheduleAction` | L351 `redirect('/ownership-progress');` | `result` already carries the new schedule id but the redirect discards it |
| 14 | `lifecycle.ts` `recordPurchasePaymentAction` | L400 `redirect('/ownership-progress');` | `outcome.paymentId` is available for created payments but the redirect discards it |
| 15 | `lifecycle.ts` `recordTitleTransferEventAction` | L499 `redirect(outcome.kind === 'duplicate' ? '/ownership-progress?duplicate=title-event' : '/ownership-progress');` | duplicate retry is echoed, but the created branch is bare despite `outcome.titleEventId` |
| 16 | `lifecycle.ts` `updateDisputeStatusAction` | L521 `redirect('/disputes');` | dispute id/state is not echoed |

## Mutation actions with no success redirect — outside this redirect genus

These 11 mutation actions are counted in the 100-action census but not classified as redirect-silent because they do not emit a success redirect. They are not repair targets in this lane’s narrowly defined genus.

- `admin-users.ts`: `inviteUserAction`, `revokeUserSessionsAction`, `acceptInvitationAction`, `assignUserRoleAction`, `revokeUserRoleAction`, `requestPasswordResetAction`, `confirmPasswordResetAction`.
- `financial-scenarios.ts`: `saveFinancialScenarioAction`, `approveFinancialScenarioAction`, `archiveFinancialScenarioAction`, `deleteFinancialScenarioAction`.
- `admin-users.ts` `requestPublicPasswordResetAction` is excluded from the mutation count because its bytes explicitly perform no token mutation.

## Repair doctrine selected

Only the 16 silent-opaque actions above are in scope. The repair must follow PR253’s occurrence-honest shape: return/capture the exact created or mutated entity/event id, put it in the success redirect, and make the destination surface verify the exact organization-scoped row/state before rendering success copy. Bare navigation-to-entity paths in the benign class must not receive echo-barf.

## Post-repair addendum — 2027-01-02

All 16 selected silent-opaque redirects were repaired; the 26 silent-but-benign entity-navigation paths were deliberately left unchanged. No new error keys were introduced, so exact-keyspace refusal-copy instruments did not require keyspace expansion or weakening.

Repaired echo coordinates:

1. `contractor=<created contractor id>` on `/contractors`.
2. `equipment=<created equipment id>` on `/equipment`.
3. `assignment=<created assignment id>` on `/equipment`.
4. `application=<created application id>` on `/contractors` (duplicate retry remains `duplicate=application`).
5. `applicationReviewed=<application id>&decision=<decision>` on `/contractors`.
6. `taskCompleted=<task id>` on `/contractors`.
7. `complianceRecord=<record id>` on `/contractors`.
8. `complianceVerified=<record id>` on `/contractors`.
9. `contractorActivated=<contractor id>` on `/contractors`.
10. `lifecycleEvent=<inserted lifecycle event id>` on `/contractors`.
11. `event=<inserted equipment history event id>` on `/equipment` (reusing the pre-existing exact-event verification surface).
12. `assignmentEnded=<assignment id>` on `/equipment`.
13. `schedule=<created purchase schedule id>` on `/ownership-progress`.
14. `payment=<created payment event id>` on `/ownership-progress` (duplicate/conflict paths unchanged).
15. `titleEvent=<created title-transfer event id>` on `/ownership-progress` (duplicate/conflict paths unchanged).
16. `dispute=<dispute id>&status=<target status>` on `/disputes`.

Destination surfaces now uuid-gate echo parameters, verify exact organization-scoped rows or exact target states before rendering success copy, and render no success copy for missing/crafted/nonmatching echoes. `tests/unit/live-silence-remainder-repair.test.ts` pins these emission and verification atoms.
