# Runbook: Contractor Onboarding and Offboarding

Status: Phase-15 operations draft  
Scope: contractor application, onboarding tasks, compliance records, lifecycle transitions, equipment assignment end, purchase/title state, and portal writability in `lib/actions/lifecycle.ts` plus contractor UI pages  
Boundary: synthetic contractor lifecycle only. No real contractor enrollment, equipment financing, legal execution, deduction, default, repossession, or termination enforcement until the acceptance gates and RR-026 counsel decisions are satisfied.

## 1. Control objectives

- Every contractor begins as a synthetic prospect with explicit application review.
- Onboarding cannot complete while required tasks remain open.
- Compliance evidence is recorded and verified before activation.
- Contract and equipment state must match the exact approved legal package and transaction facts.
- Offboarding uses controlled lifecycle transitions, never silent deletion or informal status changes.
- Contractor portal becomes read-only when the contractor is no longer active.
- Equipment, settlement, reserve, purchase-credit, title, and dispute consequences are coordinated rather than handled as isolated status edits.

## 2. Implemented permissions

| Operation | Permission/context |
|---|---|
| Submit/review/manage application and onboarding | `contractor.onboarding.manage` |
| Create/verify compliance records | `contractor.onboarding.manage` |
| Activate synthetic contractor | `contractor.onboarding.manage` |
| Record lifecycle transition | `contractor.onboarding.manage` |
| Update equipment details | `equipment.write` |
| Add maintenance/history event | `equipment.maintenance.write` |
| End equipment assignment | `equipment.assign` |
| Create purchase schedule/payment | `purchase.manage` |
| Record title transfer event | `title.manage` |
| Contractor self-service dispute | contractor context + `dispute.create_self` |

## 3. Application intake

Use `submitContractorApplicationAction` from the contractors page.

Implemented validated inputs:

- legal name;
- optional email/phone;
- business entity type;
- DOT/MC numbers;
- years of experience;
- program interest `A_OWNER`, `B_STANDARD`, `C_NEWER`, or `D_INCLUSIVE`;
- disclosure notes.

Implemented behavior:

- creates contractor with status `prospect` and `synthetic=true`;
- creates application number `SYN-APP-####` with status `submitted`;
- stores agreement selection/financial disclosure payload;
- writes lifecycle event `application_submitted` and audit event `contractor.application_submitted`.

Do not enter real personal or business sensitive data in the synthetic environment.

## 4. Application review

Use `reviewContractorApplicationAction` with one of:

- `qualified`;
- `rejected`;
- `approved`;
- `onboarding`.

Implemented effects:

- application status becomes the selected decision;
- reviewer/timestamp/notes are recorded;
- contractor remains `prospect` for `qualified` or `rejected`;
- contractor moves to `onboarding` for `approved` or `onboarding`;
- lifecycle event `application_<decision>` and audit event are written.

When approved/onboarding begins, the system creates open tasks:

1. insurance — collect and verify insurance records;
2. registration — collect registration/authority records;
3. financial_disclosure — review financial disclosures;
4. agreement_selection — confirm agreement and program selection;
5. equipment_assignment — complete tractor/trailer assignment;
6. contract_preparation — prepare counsel-controlled contract package.

Do not mark tasks complete without evidence. In particular, `contract_preparation` is not complete merely because a draft exists; it requires the exact counsel-approved package/version/hash under the legal gates.

## 5. Compliance evidence and task completion

Use `upsertComplianceRecordAction` for record types:

- `insurance`;
- `registration`;
- `operating_authority`;
- `financial_disclosure`;
- `tax_form`;
- `safety_qualification`.

Dates must be valid ISO dates and expiration cannot precede effective date. New records enter `submitted` status. Use `verifyComplianceRecordAction` only after independent inspection; verification sets status `verified`, verifier, and timestamp.

Use `completeOnboardingTaskAction` when the task-specific evidence is complete. Completion sets status `completed`, completed_by, completed_at, optional notes, and lifecycle event `onboarding_task_completed`.

## 6. Activation gate

Use `activateSyntheticContractorAction` only after every onboarding task is `completed` or `not_applicable`.

Implemented behavior:

- throws when any onboarding task remains incomplete;
- sets contractor status `active` and `activated_at`;
- works only for synthetic contractors;
- writes lifecycle event `synthetic_operational_activation` and audit event `contractor.synthetic_activation`.

Before activation, confirm outside the machine workflow:

- RR-026 counsel matrix decisions applicable to the transaction are resolved;
- exact contract package/hash is approved;
- Equipment Group/independence facts are evidenced;
- equipment assignment and purchase/financing elections match signed disclosures;
- reserve/escrow accounting treatment is approved;
- security/infrastructure launch gates are satisfied for any non-synthetic use.

## 7. Equipment, financing, and title dependencies

Onboarding is not complete if equipment or financing state is inconsistent.

Operational checks:

- equipment assignment exists and is active only when delivery/condition evidence is complete;
- purchase schedule, if any, uses correct program, exact payment schedule, legal characterization status, financing disclosure status, and continuation election state;
- title transfer workflow starts only after final payment confirmation and follows recorded title events;
- title status becomes `transferred` only on completed title transfer event.

Do not use financing or title machinery as a workaround for missing contract approval.

## 8. Lifecycle transitions and offboarding

Use `recordContractorLifecycleTransitionAction` with notes of 5–2000 characters. Implemented transitions and allowed source states:

| Transition | Allowed from | Resulting status |
|---|---|---|
| `voluntary_termination` | `prospect`, `onboarding`, `active`, `suspended` | `terminated` |
| `default_review` | `active` | `suspended` |
| `default_cured` | `suspended` | `active` |
| `successful_completion` | `active` | `completed` |
| `post_title_retention` | `completed` | `post_title_retention` |

Additional implemented controls:

- invalid source state redirects as invalid transition;
- voluntary termination ends active equipment assignments;
- post-title retention requires at least one purchase schedule with `title_transfer_status='transferred'`;
- termination timestamp is set for `terminated`;
- lifecycle event includes `manualReviewRequired=true`;
- audit event `contractor.<transition>` records the transition payload.

## 9. Required offboarding sequence

### 9.1 Voluntary termination or default review

1. Preserve evidence: contract hash, settlement ledger, escrow/reserve balances, equipment condition, purchase-payment ledger, dispute history, and communications.
2. Record the lifecycle transition with detailed notes.
3. Confirm equipment assignment end when applicable; complete equipment return/condition evidence outside this action where required.
4. Prepare final settlement through settlement operations controls.
5. Start escrow/reserve closing and track internal/legal refund deadlines.
6. Calculate purchase-credit/payoff state without enforcing forfeiture until CDM-001 is decided.
7. Keep portal records visible; inactive status makes portal write actions unavailable while preserving read access.
8. Resolve or explicitly disposition open disputes before final closure.

### 9.2 Default cure

1. Verify the cure evidence and applicable notice/cure deadline under counsel-approved default machinery.
2. Record `default_cured` only from `suspended`.
3. Review whether any deductions, equipment restrictions, or settlement holds require reversal.
4. Document the manual review in lifecycle notes and corrective action if process failure occurred.

### 9.3 Successful completion and post-title retention

1. Verify all required payments and title prerequisites.
2. Record final payment/title events through the purchase/title workflows.
3. Record `successful_completion` from active status.
4. Record `post_title_retention` only after title transfer is completed.
5. Close reserve/escrow accounts and reconcile final balances.

## 10. Stop-work triggers

Stop onboarding/offboarding and escalate when:

- contract package version/hash does not match approved counsel version;
- Equipment Group independence facts are incomplete or contradicted;
- default/repossession/forfeiture is proposed before counsel approval;
- contractor-owned funds are missing or unreconciled;
- a termination or completion would strand open purchase credits, reserve balances, title obligations, or disputes;
- cross-contractor data exposure or protected-record security incident is suspected.

## 11. Evidence package per contractor

Retain:

- application and review decision;
- onboarding task records and completion evidence;
- compliance records and verification evidence;
- exact contract package/version/hash;
- equipment assignment and return/condition evidence;
- purchase schedule, payments, continuation elections, and title events;
- settlement/reconciliation history;
- escrow/reserve final accounting;
- dispute history and resolutions;
- lifecycle events and manual review notes;
- activation/offboarding approvals and corrective actions.
