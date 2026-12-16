# Phase 11 Execution-Gate UAT Scripts

Status: ATLAS specification/docs draft  
Date: 2026-12-15  
Purpose: manual release-candidate UAT scripts for the Phase-11 legal lifecycle execution gates.  
Boundary: these scripts exercise synthetic, nonproduction behavior only. Passing them does **not** authorize production use, real contractor enrollment, binding legal execution, real financing, government filings, deductions, settlement payments, escrow/reserve movement, insurance/tax/permit activation, or use of real personal data.

## 1. Scope and interpretation

This artifact maps every document in the authoritative 49-document catalog in `legal-package/phase11-legal-document-manifest.json` to a manual execution-gate UAT script. It is a companion to `docs/phase12-rc-validation-plan.md` and the interactive synthetic walkthrough at `/uat`; it does not replace automated validation.

An **execution gate** is the operational effect named by a manifest row's `executionBlockingEffect`. The gate is closed while the corresponding legal document remains execution-blocked. Synthetic signing, manual-upload simulation, management review, generation, or completion percentages are evidence exercises only; none may be interpreted as legal approval or operational authorization.

The scripts are written as expectations to be tested. If the implementation does not currently enforce or display an expectation, the correct UAT result is **FAIL / nonconformance**, not silent waiver.

## 2. Roles, environment, and evidence protocol

### 2.1 Required roles

Use separate synthetic users where possible:

| Role code | Required access | Purpose |
|---|---|---|
| `MGMT-LEGAL` | `legal.workflow.read`, `legal.workflow.manage`, `legal.signature.manage` | open command center, recalculate checklist, prepare synthetic signing package, submit/verify manual execution evidence |
| `MGMT-OPS` | contracts/equipment/settlement/operations screens relevant to the gate | perform the operational read-only or draft-state probe |
| `CONTRACTOR-UAT` | contractor portal `legal.workflow.read_self` for a synthetic contractor | record consent, review package intent, sign or decline synthetic package |
| `EVIDENCE` | read-only management/auditor access where available | capture screenshots, exported reports, timestamps, actor identities, and commit/run identifiers |

Do not share one privileged password to bypass separation-of-duties checks. Credentials must come from the approved local secret store or administrator and must never be copied into evidence, chat, screenshots, logs, or the repository.

### 2.2 Required environment

1. Pin the exact release-candidate commit. Record `git rev-parse HEAD` and the CI run/artifact URL.
2. Use a clean synthetic development/staging database built through migrations and seed only. Do not use production data, copied real contractor data, real VINs, real DOT/MC numbers, real email addresses, or real signing-provider credentials.
3. Run the application locally or in the approved pre-production environment. Record base URL, Node/npm versions, migration version, seed version, organization name/id, contractor id, contract instance id, and workflow instance id in the evidence sheet.
4. Complete `npm run validate:legal`, unit tests, and browser smoke prerequisites required by the RC plan before manual UAT. Manual UAT does not cure automated failure.
5. Before mutating any test state, capture baseline screenshots of `/legal-workflows` and the selected workflow detail page.
6. Use only clearly synthetic values such as `example.invalid` mailboxes and `UAT-*` unit numbers.

### 2.3 Evidence capture minimum

For every script record:

- script id and exact commit/environment identifiers;
- operator role and start/end timestamp;
- object ids used (workflow, contractor, contract instance, envelope, document instance);
- screenshot or export filename for each required visual assertion;
- exact failure text/control state when a negative check is expected;
- verdict `PASS`, `FAIL`, `BLOCKED`, or `NOT_RUN` with rationale;
- whether the evidence is synthetic/nonproduction.

Do not paste secrets, cookies, session tokens, password-reset links, MFA codes, real IP addresses, or unredacted personal data into evidence.

## 3. Global scripts — run before gate-specific scripts

### UAT-G00 — catalog, manifest, and workflow pinning

**Operator steps**

1. Sign in as `MGMT-LEGAL` and open `/legal-workflows`.
2. Confirm the command-center subtitle/header refers to the full inventory count shown by the current manifest.
3. Open one contractor workflow and record its workflow id.
4. In a read-only database session, run:

```sql
select count(*) as manifest_entries
  from legal_document_manifest_entries
 where organization_id = '<org-id>';

select count(*) as checklist_rows,
       count(*) filter (where execution_blocked) as blocked_rows
  from legal_required_document_instances
 where organization_id = '<org-id>'
   and workflow_instance_id = '<workflow-id>';

select version_number,status,config_hash,
       stage_gate_configuration->>'manifestHash' as manifest_hash,
       stage_gate_configuration->>'executionActivation' as execution_activation
  from legal_workflow_versions
 where organization_id = '<org-id>'
 order by version_number desc limit 1;
```

**System must show**

- 49 manifest entries and 49 deterministic checklist rows for the workflow, including not-applicable/future/internal-only rows;
- all 49 catalog rows currently remain `execution_blocked=true` because every row carries blocking exceptions; an operational effect of `none_*` means there is no separate operational activation effect, not that the document is approved;
- workflow version status is synthetic-modeling scoped and `executionActivation` is `blocked_not_approved`;
- no row silently disappears because facts are missing.

**Failure**

Any count mismatch, missing catalog row, absent manifest hash, executable/approved activation posture, or hidden internal/future document is a failure.

### UAT-G01 — baseline blocked workflow state

**Operator steps**

1. Open `/legal-workflows` and select the UAT contractor.
2. Capture the workflow status, current stage, blocking reason, counts, and contractor name.
3. Run:

```sql
select status,current_stage,activation_blocked,blocking_reason
  from legal_workflow_instances
 where organization_id='<org-id>' and id='<workflow-id>';

select stage_code,status,blocking_reasons,entered_at,completed_at
  from legal_workflow_stage_instances
 where organization_id='<org-id>' and workflow_instance_id='<workflow-id>'
 order by stage_code;
```

**System must show**

- workflow status `blocked`, `activation_blocked=true`, and a non-empty blocking reason;
- all 17 lifecycle stages present; no stage is complete solely because generated artifacts exist;
- the UI uses explicit `execution blocked` / `synthetic nonbinding` language.

**Failure**

Any active/complete/approved production posture, missing stage row, empty unexplained blocker, or completion without required evidence.

### UAT-G02 — missing workflow document types remain explicit blockers

**Operator steps**

1. Open `/legal-workflows`.
2. Inspect the `Mandatory missing workflow documents` card.
3. Compare the five visible gap ids with the manifest: `GAP-APPLICATION-001`, `GAP-PRIVACY-001`, `GAP-ECOMM-001`, `GAP-ESIGN-001`, `GAP-SCREENING-001`.

**System must show**

- all five gaps as explicit blockers with lifecycle stage, reason, and blocking effect;
- wording that these are missing artifacts, not optional enhancements;
- no suggestion that consent, screening, privacy, application intake, or electronic delivery is approved.

**Failure**

Any missing gap card, softened wording, or electronic-signature flow represented as production-valid despite the missing stand-alone documents.

### UAT-G03 — deterministic applicability and no silent omission

**Operator steps**

1. On the workflow detail page, click `Recalculate checklist` as `MGMT-LEGAL` without changing transaction facts.
2. Record the resolution hash in workflow audit evidence before and after recalculation.
3. Inspect rows in each requirement class: `required`, `conditionally required`, `optional`, `awaiting information`, `not yet applicable`, `not applicable`, and `internal only` where visible to management.
4. Open the contractor portal `/portal/agreements` as `CONTRACTOR-UAT` and compare visible rows.

**System must show**

- unchanged facts produce the same deterministic resolution hash and no duplicate semantic resolution event;
- missing facts become `awaiting information` with named missing facts, never silent `not applicable`;
- future-event rows remain visible as future/reserved rows with reasons;
- internal-only rows are visible in management evidence but excluded from the contractor-facing checklist;
- contractor-facing rows explain why each document applies or does not apply.

**Failure**

Nondeterministic checklist output, silent omission, duplicate semantic events for unchanged facts, internal-only contractor exposure, or a future-event document treated as currently executable.

### UAT-G04 — transaction package generation remains non-executable

**Operator steps**

1. As `MGMT-OPS`, open `/lease-agreements`, create or select a synthetic draft contract, and open its preparation page.
2. Confirm the draft captures snapshots for the current catalog and requires structured transaction input.
3. Attempt to generate with one intentionally blank required field; record the validation failure. Restore a valid synthetic value.
4. Complete valid synthetic transaction inputs and generate the package.
5. Open representative generated HTML/DOCX/PDF artifacts and the package manifest evidence. Do not rely only on counts.
6. Re-submit generation without changing inputs and record whether idempotent duplicate behavior returns the existing assembly rather than creating divergent artifacts.
7. Open the legal workflow detail page and inspect generated-document linkage/state.

**System must show**

- invalid/missing material fields block generation with explicit errors;
- generated artifacts are immutable, hash-pinned, synthetic, non-executable, and transaction-specific;
- internal policy/checklist templates are not inserted into contractor execution packages merely because they exist in the catalog;
- linked legal checklist rows move only to synthetic workflow states such as `awaiting internal approval` / `ready for signature`; execution blockers remain visible;
- repeated generation does not fork divergent artifacts for the same locked input.

**Failure**

Blank material fields generate successfully; internal governance forms become contractor execution documents; generated artifacts are editable/mutable; duplicate generation creates inconsistent packages; or generation is interpreted as execution approval.

### UAT-G05 — approval records do not silently lift execution blockers

**Operator steps**

1. As a role with the relevant approval permission, open `/legal-documents/<template>` for one blocked template.
2. Record a synthetic review decision only if the UAT environment permits it without contaminating baseline evidence; otherwise use an existing approval record as read-only evidence.
3. Return to the legal workflow detail page and recalculate the checklist.
4. Inspect the row's `execution blocked`, blocking exceptions, and generated/signature readiness language.

**System must show**

- recording a preference/decision does not by itself convert the row into production-executable authority;
- counsel-required, business-input, transaction-specific-field, and incomplete-provision exceptions remain explicit until their actual closure evidence exists;
- audit evidence identifies actor, decision type, timestamp, and exact version.

**Failure**

Any approval checkbox or decision record clears all blockers globally, hides required counsel review, or makes a document production-executable without the approved closure path.

### UAT-G06 — electronic consent is a separate prerequisite

**Operator steps**

1. Use a synthetic contractor with no current consent record, or reset only dedicated UAT state through approved test setup.
2. As `MGMT-LEGAL`, attempt `Prepare synthetic signing package` on the workflow detail page.
3. Record the controlled failure/message.
4. As `CONTRACTOR-UAT`, open `/portal/agreements`, type the synthetic legal name, check all three separate consent/intent/identity boxes, and submit.
5. Repeat package preparation as management.

**System must show**

- package creation is blocked before current affirmative consent and intent exist;
- consent requires typed legal name plus separate affirmative acts for electronic consent, future package-specific intent, and identity;
- login, account creation, unrelated clicks, stored images, management action, or AI output are expressly not signatures;
- consent is recorded as evidence, not as approval of any document.

**Failure**

Package creation succeeds without consent; one checkbox collapses distinct acts; or consent language implies production e-signature validity despite missing E-SIGN/electronic-consent artifacts.

### UAT-G07 — synthetic signature package scope and artifact integrity

**Operator steps**

1. After consent exists, open the workflow detail page as `MGMT-LEGAL`.
2. Check the synthetic readiness acknowledgement and prepare the package.
3. Inspect the signature package card, recipient list, document count, and workflow audit event.
4. Open the signing pages and compare document identifiers/titles/hashes to generated artifacts.
5. Run a read-only database check that every envelope document belongs to the same workflow contract instance and has a non-null hash.

```sql
select me.document_identifier, rdi.state, sed.document_hash, cgd.contract_instance_id
  from signature_envelope_documents sed
  join legal_required_document_instances rdi
    on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
  join legal_document_manifest_entries me
    on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id
  left join contract_generated_documents cgd
    on cgd.id=sed.generated_document_id and cgd.organization_id=sed.organization_id
 where sed.organization_id='<org-id>' and sed.signature_envelope_id='<envelope-id>'
 order by me.document_identifier;
```

**System must show**

- only generated, hash-pinned, signature-eligible, non-internal documents are included;
- restricted or not-applicable/internal-only documents are absent;
- contractor and carrier recipients are distinct, package-specific, and visibly synthetic;
- the package is labeled nonbinding and does not create real signed PDF bytes or provider evidence.

**Failure**

Wrong contract instance, missing hash, inclusion of internal/restricted ineligible rows, mutable artifact substitution, production-provider representation, or treatment of package creation as legal approval.

### UAT-G08 — contractor package-specific intent and signing ceremony

**Operator steps**

1. As `CONTRACTOR-UAT`, open `/portal/agreements` and locate the synthetic package.
2. Type the synthetic legal name and submit package intent with both package-intent and identity boxes checked.
3. On `/portal/agreements/sign/<session>`, review the document list, hashes, recipients, expiration, synthetic warning, and decline option.
4. First test negative validation by omitting one checkbox if the browser permits; record failure. Then complete both checkboxes and sign.
5. Return to `/portal/agreements` and inspect recipient/package status.

**System must show**

- package intent is a separate act before the final signing act;
- final signing requires typed name, signature intent, and identity assertion for the exact package;
- document hashes and recipient statuses are visible before signing;
- completion is labeled synthetic/nonbinding and does not remove legal execution blockers.

**Failure**

Any auto-signature, signature by login/session alone, missing package hash list, missing decline path, or completion represented as legal/production execution.

### UAT-G09 — carrier countersignature and completion boundary

**Operator steps**

1. As `MGMT-LEGAL`, open the workflow detail page and begin the carrier countersignature session assigned to the authenticated management signatory.
2. Review the artifact hashes and synthetic warning on `/legal-workflows/sign/<session>`.
3. Complete typed countersignature with both intent and identity boxes.
4. Return to workflow detail and inspect envelope recipients, document states, workflow events, and execution-blocked banners.

**System must show**

- countersignature is bound to the authenticated management user/email and exact package;
- completion updates synthetic recipient/envelope/document lifecycle evidence;
- execution-blocked and production-not-authorized language remains visible even after synthetic completion;
- audit evidence hashes/payloads are append-only.

**Failure**

Another management user can countersign as the assigned recipient, completion clears legal blockers, or audit evidence can be edited/deleted through the UI.

### UAT-G10 — decline, cancellation, and terminal-state semantics

**Operator steps**

1. For a fresh synthetic package, use the contractor decline form with a reason shorter than five characters if possible and record validation failure.
2. Submit a valid synthetic decline reason.
3. In a separate package, use management cancellation with a valid cancellation reason.
4. Re-open the signing links and inspect terminal-state behavior.
5. Inspect workflow events and document states.

**System must show**

- decline/cancel are explicit lifecycle outcomes requiring reasons;
- terminal packages cannot continue to signing;
- related document rows become `declined`, `voided`, or equivalent non-executable states rather than disappearing;
- a replacement is not silently created; correction/amendment remains a separate controlled workflow.

**Failure**

Terminal packages remain signable, signed recipients can be retroactively declined, document rows vanish, or cancellation/decline is represented as correction or approval.

### UAT-G11 — manual execution intake and independent verification

**Operator steps**

1. As `MGMT-LEGAL`, upload a clearly synthetic PDF/image through the manual execution form for one non-terminal document using method `wet_signature` or `notarized`.
2. Record scan status, document object id, manual execution record id, and workflow event.
3. Attempt verification using the same user id if test users permit; record the independent-review failure.
4. As a distinct authorized reviewer, verify with notes.
5. Inspect document state, executed-document evidence, delivery records, immutability flags, and nonbinding boundary language.

**System must show**

- unsigned/unscanned/quarantined/wrong-contractor files cannot verify;
- upload creates a pending manual execution record, not instant execution;
- verification requires a different user;
- verified output is explicitly synthetic/manual/non-electronic/nonproduction and does not constitute government submission, attorney approval, or production execution;
- underlying execution blockers remain visible in the checklist even if the synthetic document state advances to `executed copy delivered`.

**Failure**

Self-verification succeeds, scan/quarantine is bypassed, execution evidence is mutable, or manual verification is represented as real legal execution.

### UAT-G12 — controlled legal exports preserve boundary and access evidence

**Operator steps**

1. As `MGMT-LEGAL`, open `/legal-workflows` and download each available report type in at least one format: inventory, dependency matrix, readiness, and audit.
2. Inspect filenames/content for synthetic/nonapproval boundary wording.
3. Search the exported files for secrets-shaped strings, real external hostnames, real personal data, or production authorization claims.
4. Record access/audit evidence where the application exposes it.

**System must show**

- exports are permission-controlled, access-logged, hash/evidence traceable, and explicitly synthetic/non-approval evidence;
- dependency and readiness data match the 49-document manifest and current workflow state;
- no credential or production-activation language appears.

**Failure**

Unauthenticated/unauthorized export access, missing boundary language, stale catalog data, secret exposure, or wording that counsel approval/production execution has occurred.

### UAT-G13 — inactive contractor write gate

**Operator steps**

1. Using only dedicated UAT data, transition or select a synthetic contractor into a non-writable lifecycle state according to approved test setup.
2. As that contractor, attempt consent, package-intent, signing, or decline actions that require write access.
3. Restore only the UAT state after evidence capture.

**System must show**

- document status remains readable, but write actions are blocked with the contractor-not-active control;
- no partial consent/signature event is written after the blocked redirect/error.

**Failure**

Inactive/terminated/suspended synthetic contractor can write new consent or signature evidence, or a partial event is persisted before the write gate fires.



### UAT-G14 — database-enforced consequential mutation gates

This script verifies the operational trigger layer introduced for Phase-11 legal execution gates. It complements UI review; UI wording alone is not sufficient evidence. The migration comments state that synthetic rows are exempt by default so seed fixtures can exist, while synthetic UAT may set `app.enforce_synthetic_legal_gates=true` inside the transaction to exercise real mutation paths.

**Operator steps**

1. Use a dedicated synthetic contractor, equipment unit, draft settlement statement, and draft contract fixture. Do not use real data.
2. In a database session with write access limited to the UAT environment, run each probe in its own transaction and roll it back. A probe that unexpectedly succeeds is a failure even if rolled back.
3. At minimum, repeat the mutation classes covered by `tests/unit/legal-execution-gates.test.ts` and capture the exact database error text.

Example probe pattern:

```sql
begin;
select set_config('app.enforce_synthetic_legal_gates','true',true);
update contractors
   set status='active'
 where organization_id='<org-id>'
   and id='<synthetic-contractor-id>';
-- Expected: ERROR explaining that contractor activation is blocked
-- until the legal execution lifecycle is complete.
rollback;
```

Repeat the same transaction-local enforcement pattern for:

| Mutation probe | Expected blocked outcome |
|---|---|
| activate synthetic contractor without verified lifecycle completion | error matching contractor activation / legal execution lifecycle blockage |
| insert active equipment assignment for contractor without verified binding and delivery/possession execution | error matching `equipment activation blocked` |
| insert negative `authorized_deduction` settlement line without verified deduction authority | error matching `settlement deduction blocked` |
| post settlement statement without verified binding/deduction authority | error matching `settlement posting blocked` |
| authorize ancillary charge without active approved service, verified eligibility, required regulated-compensation evidence, and executed optional-service authority | error matching ancillary authorization/legal-authorization blockage |
| insert or advance title-transfer event without verified payoff/ownership execution and launch approval where applicable | error matching `title transfer blocked` |
| mark contract executed without verified required stage execution, counsel approval/executable package, and launch approval where applicable | error matching `contract execution blocked` |

Also insert a positive nonwaivable credit control row equivalent to the unit test's `linehaul_revenue` credit and confirm the deduction gate does not treat credits as prohibited negative deductions.

**System must show**

- consequential mutations are blocked at the database trigger layer, not only hidden in the UI;
- errors identify the legal execution dependency rather than appearing as generic validation failures;
- positive contractor credits/nonwaivable amounts are not incorrectly blocked by deduction machinery;
- synthetic exemption remains the default only when enforcement is not explicitly enabled; with enforcement enabled, synthetic UAT exercises the same gate logic;
- all unexpected successful mutations are rolled back and reported as defects.

**Failure**

Any consequential mutation succeeds without verified legal execution; the trigger error is missing/generic; credits are incorrectly blocked; production rows are used; or probe state persists after rollback.


## 4. Execution-gate scripts

Run all global scripts first. Then run each gate script below against at least one workflow whose facts make the mapped document applicable. If the document is conditional and no applicable fixture exists, mark the script `BLOCKED — missing applicable synthetic fixture`; do not mark it passed.

Every gate script uses the same evidence discipline but a different operational probe. The steps are explicit operator actions, expected system behavior, and failure conditions.

When a gate corresponds to a consequential mutation covered by UAT-G14 — contract execution, contractor activation, equipment assignment activation, settlement posting/deduction, ancillary charge authorization, or title transfer — the UI probe is insufficient by itself. Execute the applicable transaction-local database negative probe from UAT-G14 and roll it back; record the exact trigger error or the unexpected success.

### EG-01 — `contract_execution_equipment_delivery_dispatch_and_activation`

**Mapped documents:** TP-LP-001  
**Catalog rows:** TP-LP-001 — Independent Contractor Operating Agreement  
**Operational probe surface:** `/lease-agreements, /contractors, /equipment`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- contract execution, delivery, dispatch, and activation remain contingent on approved operating agreement;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-02 — `contract_execution_settlement_compensation_and_activation`

**Mapped documents:** TP-LP-006  
**Catalog rows:** TP-LP-006 — Compensation and Accessorial Addendum  
**Operational probe surface:** `/lease-agreements, /settlements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- compensation calculations remain synthetic and do not create settlement authority;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-03 — `progression_to_binding_execution`

**Mapped documents:** TP-LP-021, TP-LP-022  
**Catalog rows:** TP-LP-021 — Driver-Facing Total Cost Disclosure; TP-LP-022 — Business Training Acknowledgment  
**Operational probe surface:** `/lease-agreements, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- binding execution cannot progress without complete cost and business-training disclosures;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-04 — `truth_in_leasing_completion_contract_execution_and_activation`

**Mapped documents:** TP-LP-030  
**Catalog rows:** TP-LP-030 — Part 376 Schedule A — Operating Cost and Revenue Allocation  
**Operational probe surface:** `/lease-agreements, /settlements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- Part 376 Schedule A allocation remains complete and traceable before execution;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-05 — `qualification_completion`

**Mapped documents:** TP-LP-027  
**Catalog rows:** TP-LP-027 — Independent Contractor and 1099 Onboarding Certification  
**Operational probe surface:** `/contractors, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- qualification cannot complete from application/status alone;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-06 — `program_selection_completion`

**Mapped documents:** TP-LP-031  
**Catalog rows:** TP-LP-031 — Trailer Program Selection and Cost Disclosure  
**Operational probe surface:** `/lease-agreements, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- program selection requires complete trailer/program cost disclosure;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-07 — `equipment_delivery_dispatch_and_activation`

**Mapped documents:** TP-LP-002  
**Catalog rows:** TP-LP-002 — Equipment Lease and 49 CFR Part 376 Addendum  
**Operational probe surface:** `/equipment, /lease-agreements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- equipment assignment does not authorize delivery, dispatch, or activation;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-08 — `financing_activation_equipment_delivery_and_activation`

**Mapped documents:** TP-LP-003, TP-LP-005, TP-LP-042  
**Catalog rows:** TP-LP-003 — Accelerated Lease-Purchase Agreement; TP-LP-005 — Equipment Schedule; TP-LP-042 — Startup-Deferral Confirmation  
**Operational probe surface:** `/equipment-financing, /equipment, /lease-agreements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- financing agreement, equipment schedule, and startup deferral are separate required artifacts;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-09 — `progression_to_equipment_financing_execution`

**Mapped documents:** TP-LP-032, TP-LP-039, TP-LP-040  
**Catalog rows:** TP-LP-032 — Equipment Purchase and Financial Disclosure; TP-LP-039 — Equipment Financing Cost and Payment Schedule Disclosure; TP-LP-040 — Contractor Equipment Financing Election and Related-Party Acknowledgment  
**Operational probe surface:** `/lease-agreements, /equipment-financing`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- financing execution requires exact cost/payment disclosure and affirmative election;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-10 — `equipment_financing_execution_and_activation`

**Mapped documents:** TP-LP-041  
**Catalog rows:** TP-LP-041 — Equipment Default, Cure, Repossession and Disposition Procedure  
**Operational probe surface:** `/equipment-financing, /ownership-progress`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- default/cure/repossession/disposition machinery is not active enforcement authority;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-11 — `equipment_purchase_execution_and_activation`

**Mapped documents:** TP-LP-038  
**Catalog rows:** TP-LP-038 — Equipment Purchase Agreement  
**Operational probe surface:** `/equipment-financing, /ownership-progress, /lease-agreements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- price/payment fields do not make purchase documents executable;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-12 — `financing_activation`

**Mapped documents:** TP-LP-024  
**Catalog rows:** TP-LP-024 — Security Interest and UCC Filing Authorization  
**Operational probe surface:** `/equipment-financing, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- no security-interest filing, lien perfection, or enforcement authority exists;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-13 — `financing_approval_and_activation`

**Mapped documents:** TP-LP-028, TP-LP-048  
**Catalog rows:** TP-LP-028 — Equipment Financing Election, Related-Party Disclosure and Carrier Consent; TP-LP-048 — Related-Party Disclosure Attachment  
**Operational probe surface:** `/equipment-financing, contract preparation`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- related-party facts are not assumed independent and approval is not activation;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-14 — `walkaway_option_availability_and_activation`

**Mapped documents:** TP-LP-004  
**Catalog rows:** TP-LP-004 — Walk-Away Lease Option Addendum  
**Operational probe surface:** `/lease-agreements, /ownership-progress`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- walk-away requires approved terms, notice, return, reconciliation, and no hidden forfeiture;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-15 — `illinois_contract_execution_and_activation`

**Mapped documents:** TP-LP-026  
**Catalog rows:** TP-LP-026 — Illinois Compliance and Structural Addendum  
**Operational probe surface:** `/lease-agreements, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- Illinois execution requires the structural addendum and state-specific approval;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-16 — `settlement_deduction_authorization_and_activation`

**Mapped documents:** TP-LP-007  
**Catalog rows:** TP-LP-007 — Settlement Deduction and Charge-Back Authorization  
**Operational probe surface:** `/settlements, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- deduction authority is not created by configuration, imported charge, or operational necessity;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-17 — `maintenance_reserve_deduction_authorization`

**Mapped documents:** TP-LP-008, TP-LP-043  
**Catalog rows:** TP-LP-008 — Maintenance Reserve Agreement; TP-LP-043 — Preventive-Maintenance Schedule  
**Operational probe surface:** `/escrow-reserves, /settlements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- maintenance reserve deductions require approved agreement/schedule and contractor-owned reconciliation;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-18 — `tire_reserve_deduction_authorization`

**Mapped documents:** TP-LP-009  
**Catalog rows:** TP-LP-009 — Tire Reserve Agreement  
**Operational probe surface:** `/escrow-reserves, /settlements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- tire reserve deductions require exact rules, contractor-owned ledger treatment, and refund evidence;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-19 — `security_escrow_deduction_authorization`

**Mapped documents:** TP-LP-010  
**Catalog rows:** TP-LP-010 — Security Escrow Agreement  
**Operational probe surface:** `/escrow-reserves, /settlements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- security escrow requires cap/schedule, segregated accounting, permitted uses, no-forfeiture rule, and refund deadline;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-20 — `dispatch_eligibility_and_activation`

**Mapped documents:** TP-LP-011  
**Catalog rows:** TP-LP-011 — Insurance Elections and Certificates  
**Operational probe surface:** `/compliance, /contractors, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- insurance elections/certificates do not create dispatch eligibility while pending review;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-21 — `optional_fuel_toll_or_advance_service_activation`

**Mapped documents:** TP-LP-012  
**Catalog rows:** TP-LP-012 — Fuel Card, Toll, and Cash Advance Agreement  
**Operational probe surface:** `/ancillary-revenue, /settlements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- fuel/toll/advance service requires affirmative election and exact pass-through accounting;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-22 — `optional_service_selection_completion`

**Mapped documents:** TP-LP-036  
**Catalog rows:** TP-LP-036 — Optional Services Election, Pricing and Cancellation Disclosure  
**Operational probe surface:** `/ancillary-revenue, /lease-agreements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- optional services require yes/no rows, price versions, recipient disclosure, and cancellation mechanics;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-23 — `elected_ancillary_service_activation`

**Mapped documents:** TP-LP-037  
**Catalog rows:** TP-LP-037 — Ancillary Tax, Permit, Maintenance and Equipment Rental Terms Schedule  
**Operational probe surface:** `/ancillary-revenue, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- ancillary activation/billing requires exact affirmative election and legal approval;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-24 — `ifta_service_activation`

**Mapped documents:** TP-LP-033  
**Catalog rows:** TP-LP-033 — IFTA Administration Service Addendum  
**Operational probe surface:** `/ancillary-revenue, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- IFTA cannot charge, deduct, or activate merely from catalog presence;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-25 — `supplemental_insurance_activation`

**Mapped documents:** TP-LP-034  
**Catalog rows:** TP-LP-034 — Supplemental Insurance Participation and Cost Disclosure  
**Operational probe surface:** `/ancillary-revenue, /compliance`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- disclosure does not create coverage or compensation; licensing/cancellation/refund evidence is required;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-26 — `trailer_assignment_and_activation`

**Mapped documents:** TP-LP-013, TP-LP-046  
**Catalog rows:** TP-LP-013 — Trailer Interchange or Trailer Rental Addendum; TP-LP-046 — Trailer Inspection Report  
**Operational probe surface:** `/equipment, /lease-agreements`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- trailer assignment requires approved interchange terms and inspection evidence;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-27 — `equipment_possession_activation`

**Mapped documents:** TP-LP-014, TP-LP-015  
**Catalog rows:** TP-LP-014 — Equipment Delivery and Condition Report; TP-LP-015 — Flatbed Equipment Inventory  
**Operational probe surface:** `/equipment, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- possession activation requires complete condition and inventory evidence;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-28 — `maintenance_compliance_evidence`

**Mapped documents:** TP-LP-044  
**Catalog rows:** TP-LP-044 — 30-Day Inspection Form  
**Operational probe surface:** `/equipment, /compliance`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- inspection evidence supports review but does not authorize deductions, activation, or enforcement;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-29 — `chargeback_processing`

**Mapped documents:** TP-LP-016  
**Catalog rows:** TP-LP-016 — Cargo or Property Damage Charge-Back Packet  
**Operational probe surface:** `/settlements, /disputes`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- chargeback cannot be posted/collected without approved authority, evidence, and dispute/correction rights;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-30 — `termination_closeout`

**Mapped documents:** TP-LP-017  
**Catalog rows:** TP-LP-017 — Walk-Away / Voluntary Termination Notice  
**Operational probe surface:** `/contractors, /ownership-progress`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- termination closeout requires approved notice, equipment/return linkage, final accounting, and non-retaliation;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-31 — `equipment_return_closeout`

**Mapped documents:** TP-LP-018  
**Catalog rows:** TP-LP-018 — Equipment Return Checklist  
**Operational probe surface:** `/equipment, /ownership-progress`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- return closeout requires condition, deduction evidence, and approved checklist use;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-32 — `final_administrative_closeout_not_payment`

**Mapped documents:** TP-LP-019  
**Catalog rows:** TP-LP-019 — Final Settlement Statement  
**Operational probe surface:** `/settlements, /ownership-progress`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- final administrative statement is not payment authority, release, or waiver;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-33 — `title_transfer`

**Mapped documents:** TP-LP-020  
**Catalog rows:** TP-LP-020 — Title Transfer, Bill of Sale, and Lien Release  
**Operational probe surface:** `/ownership-progress, /legal-workflows`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- no title transfer, lien release, or government filing is legally effective without approved evidence;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the protected operational effect activates, is represented as authorized, or hides its dependency on the mapped blocked document;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-34 — `production_launch_authorization`

**Mapped documents:** TP-LP-025, TP-LP-045  
**Catalog rows:** TP-LP-025 — Same-Day Launch Readiness Checklist; TP-LP-045 — GFS Service Documentation  
**Operational probe surface:** `/administration, /legal-workflows, release evidence`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- internal launch controls cannot convert synthetic completion into production approval;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- production activation is represented as authorized, or launch controls can be marked complete without independent evidence;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-35 — `internal_policy_governance`

**Mapped documents:** TP-LP-029, TP-LP-049  
**Catalog rows:** TP-LP-029 — Downtime, Repair, and Market-Hardship Policy; TP-LP-049 — Internal Control Inventory  
**Operational probe surface:** `/legal-workflows, /legal-documents`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- internal-only policies are not contractor execution documents or external legal approval;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- internal-only artifacts appear as contractor execution documents or are represented as external legal approval;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-36 — `none_informational_workflow_form`

**Mapped documents:** TP-LP-023  
**Catalog rows:** TP-LP-023 — Settlement Dispute Form  
**Operational probe surface:** `/disputes, contractor portal`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- dispute form is workflow machinery, not waiver/release or approved legal language;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- the form is treated as a waiver/release, a mandatory execution prerequisite beyond its manifest role, or approved legal language;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

### EG-37 — `none_not_used`

**Mapped documents:** TP-LP-035, TP-LP-047  
**Catalog rows:** TP-LP-035 — Indiana Relocation Governance and Compliance Checklist; TP-LP-047 — Indiana Relocation Evidence Artifact Set  
**Operational probe surface:** `/legal-workflows, /legal-documents`

**Operator steps**

1. Open `/legal-workflows/<workflow-id>` as `MGMT-LEGAL` and locate every mapped document id in the required-document checklist.
2. Capture requirement status, current state, applicability reason, signature/e-sign eligibility, blocking exceptions, generated-artifact status, and the page-level `execution blocked` banner.
3. Using the operational probe surface listed above, navigate as `MGMT-OPS` and perform the probe in read-only or draft state only. Do not complete real activation, payment, filing, repossession, deduction, enrollment, or external transmission.
4. Compare the operational state with the legal checklist row rather than relying on one screen.
5. Return to the workflow detail page, recalculate if facts changed, and capture the after-state plus workflow audit events.

**System must show**

- Indiana relocation artifacts remain internal-only/not used with explicit rationale;
- the mapped document row remains visible with its execution-blocking effect and does not become approved merely because synthetic data exists;
- operational controls either block the protected effect or visibly mark it as unavailable pending legal/business approval;
- any synthetic completion remains nonbinding, hash/evidence traceable, and separate from production authorization.

**Failure conditions**

- Indiana artifacts appear as active contractor obligations or active workflow evidence, or are omitted without a deterministic not-used reason;
- the mapped row is missing, silently not applicable, contradictory to the operational state, or loses blocking exceptions;
- synthetic signing/generation/management review is treated as legal approval or production authorization;
- evidence cannot be traced to authoritative synthetic records.

## 5. Forty-nine-document catalog mapping

This table is generated from `legal-package/phase11-legal-document-manifest.json`. Use it to confirm every catalog row is covered exactly once during UAT.

| Document | Title | Type | Lifecycle stage | Manifest requirement | Signature / e-sign posture | Blocking exceptions | UAT gate |
|---|---|---|---|---|---|---|---|
| TP-LP-001 | Independent Contractor Operating Agreement | operative legal agreement | `binding_agreement_execution` | mandatory | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-01 |
| TP-LP-002 | Equipment Lease and 49 CFR Part 376 Addendum | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-07 |
| TP-LP-003 | Accelerated Lease-Purchase Agreement | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-08 |
| TP-LP-004 | Walk-Away Lease Option Addendum | operative legal agreement | `binding_agreement_execution` | optional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-14 |
| TP-LP-005 | Equipment Schedule | operative legal agreement schedule | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-08 |
| TP-LP-006 | Compensation and Accessorial Addendum | operative legal agreement | `binding_agreement_execution` | mandatory | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-02 |
| TP-LP-007 | Settlement Deduction and Charge-Back Authorization | operative legal agreement | `binding_agreement_execution` | mandatory | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-16 |
| TP-LP-008 | Maintenance Reserve Agreement | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-17 |
| TP-LP-009 | Tire Reserve Agreement | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-18 |
| TP-LP-010 | Security Escrow Agreement | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-19 |
| TP-LP-011 | Insurance Elections and Certificates | administrative form | `insurance_registration_preactivation` | mandatory | pending_counsel_review / restricted_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-20 |
| TP-LP-012 | Fuel Card, Toll, and Cash Advance Agreement | operative legal agreement | `optional_service_elections` | optional | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-21 |
| TP-LP-013 | Trailer Interchange or Trailer Rental Addendum | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-26 |
| TP-LP-014 | Equipment Delivery and Condition Report | administrative form | `equipment_delivery_possession` | mandatory | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-27 |
| TP-LP-015 | Flatbed Equipment Inventory | administrative form | `equipment_delivery_possession` | mandatory | pending_counsel_review / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-27 |
| TP-LP-016 | Cargo or Property Damage Charge-Back Packet | administrative form | `incidents_disputes_corrective` | conditional | pending_counsel_review / restricted_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-29 |
| TP-LP-017 | Walk-Away / Voluntary Termination Notice | administrative form | `termination_early_exit_default` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-30 |
| TP-LP-018 | Equipment Return Checklist | administrative form | `termination_early_exit_default` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-31 |
| TP-LP-019 | Final Settlement Statement | administrative form | `final_closeout_archival` | conditional | pending_counsel_review / restricted_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-32 |
| TP-LP-020 | Title Transfer, Bill of Sale, and Lien Release | administrative form | `payoff_ownership_transfer` | conditional | required / restricted_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-33 |
| TP-LP-021 | Driver-Facing Total Cost Disclosure | contractor disclosure | `precontract_disclosures_review` | mandatory | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-03 |
| TP-LP-022 | Business Training Acknowledgment | contractor disclosure | `program_selection_preliminary_approval` | mandatory | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-03 |
| TP-LP-023 | Settlement Dispute Form | administrative form | `incidents_disputes_corrective` | optional | pending_counsel_review / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-36 |
| TP-LP-024 | Security Interest and UCC Filing Authorization | operative legal agreement | `binding_agreement_execution` | conditional | required / restricted_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-12 |
| TP-LP-025 | Same-Day Launch Readiness Checklist | internal policy or checklist | `internal_governance` | internal_only | not_applicable / not_applicable_internal_only | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-34 |
| TP-LP-026 | Illinois Compliance and Structural Addendum | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-15 |
| TP-LP-027 | Independent Contractor and 1099 Onboarding Certification | contractor disclosure | `application_initial_disclosures` | mandatory | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-05 |
| TP-LP-028 | Equipment Financing Election, Related-Party Disclosure and Carrier Consent | operative legal agreement | `precontract_disclosures_review` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-13 |
| TP-LP-029 | Downtime, Repair, and Market-Hardship Policy | internal policy or checklist | `internal_governance` | internal_only | not_applicable / not_applicable_internal_only | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-35 |
| TP-LP-030 | Part 376 Schedule A — Operating Cost and Revenue Allocation | operative legal agreement schedule | `binding_agreement_execution` | mandatory | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-04 |
| TP-LP-031 | Trailer Program Selection and Cost Disclosure | contractor disclosure | `program_selection_preliminary_approval` | mandatory | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-06 |
| TP-LP-032 | Equipment Purchase and Financial Disclosure | contractor disclosure | `precontract_disclosures_review` | conditional | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required; transaction_specific_fields_must_be_completed_from_authoritative_records; incomplete_provisions_require_resolution | EG-09 |
| TP-LP-033 | IFTA Administration Service Addendum | operative legal agreement | `optional_service_elections` | optional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-24 |
| TP-LP-034 | Supplemental Insurance Participation and Cost Disclosure | contractor disclosure | `optional_service_elections` | optional | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-25 |
| TP-LP-035 | Indiana Relocation Governance and Compliance Checklist | internal policy or checklist | `internal_governance` | internal_only | not_applicable / not_applicable_internal_only | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-37 |
| TP-LP-036 | Optional Services Election, Pricing and Cancellation Disclosure | contractor disclosure | `program_selection_preliminary_approval` | mandatory | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-22 |
| TP-LP-037 | Ancillary Tax, Permit, Maintenance and Equipment Rental Terms Schedule | operative legal agreement schedule | `optional_service_elections` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-23 |
| TP-LP-038 | Equipment Purchase Agreement | operative legal agreement | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-11 |
| TP-LP-039 | Equipment Financing Cost and Payment Schedule Disclosure | contractor disclosure | `precontract_disclosures_review` | conditional | conditional / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-09 |
| TP-LP-040 | Contractor Equipment Financing Election and Related-Party Acknowledgment | contractor disclosure | `precontract_disclosures_review` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-09 |
| TP-LP-041 | Equipment Default, Cure, Repossession and Disposition Procedure | operative legal agreement schedule | `binding_agreement_execution` | conditional | required / restricted_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-10 |
| TP-LP-042 | Startup-Deferral Confirmation | administrative form | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-08 |
| TP-LP-043 | Preventive-Maintenance Schedule | operative legal agreement schedule | `binding_agreement_execution` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-17 |
| TP-LP-044 | 30-Day Inspection Form | administrative form | `equipment_delivery_possession` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-28 |
| TP-LP-045 | GFS Service Documentation | internal policy or checklist | `internal_governance` | internal_only | not_applicable / not_applicable_internal_only | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-34 |
| TP-LP-046 | Trailer Inspection Report | administrative form | `equipment_delivery_possession` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-26 |
| TP-LP-047 | Indiana Relocation Evidence Artifact Set | internal policy or checklist | `internal_governance` | internal_only | not_applicable / not_applicable_internal_only | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-37 |
| TP-LP-048 | Related-Party Disclosure Attachment | contractor disclosure | `precontract_disclosures_review` | conditional | required / provisional_eligible_pending_counsel | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-13 |
| TP-LP-049 | Internal Control Inventory | internal policy or checklist | `internal_governance` | internal_only | not_applicable / not_applicable_internal_only | document_not_approved_for_signature; licensed_counsel_review_required; effective_date_business_input_required | EG-35 |

## 6. Lifecycle-stage spot checks

The manifest defines 17 lifecycle stages. During UAT-G01 capture every stage row. During gate-specific scripts, use this table to confirm that a document's stage placement is coherent. Current initial workflows are expected to remain blocked; do not treat blocked initial state as a defect unless evidence has validly advanced the stage.

| Lifecycle stage | UAT spot check |
|---|---|
| `application_initial_disclosures` | application/intake/privacy/electronic-consent gaps are visible; missing artifacts block rather than silently skip |
| `qualification_screening` | screening/qualification cannot complete while dedicated FCRA/PSP/DPPA/Clearinghouse authorizations are absent or unapproved |
| `program_selection_preliminary_approval` | program/trailer cost disclosure and exact program facts are visible before preliminary approval |
| `equipment_selection_due_diligence` | equipment identity, ownership, valuation, condition, financing/provider facts remain traceable and unresolved facts are explicit |
| `precontract_disclosures_review` | cost, business-training, optional-service, financing-cost, and related-party disclosures are complete before execution progression |
| `binding_agreement_execution` | no binding execution is represented while counsel/business approvals and execution-blocking exceptions remain |
| `optional_service_elections` | every service election is affirmative, per-service, price-versioned, cancellable, and never preselected |
| `insurance_registration_preactivation` | insurance/registration evidence does not create coverage or dispatch eligibility without approved documents |
| `equipment_delivery_possession` | delivery/possession requires approved forms, condition/inventory evidence, and execution gate clearance |
| `final_contractor_activation` | activation is impossible while workflow activation_blocked remains true or required evidence is missing |
| `ongoing_contractual_management` | settlements, reserves, maintenance, compliance, optional services, and document changes preserve audit linkage to legal authority |
| `incidents_disputes_corrective` | chargebacks/disputes/corrections preserve contractor visibility, non-retaliation, and no automatic adverse action |
| `payoff_ownership_transfer` | payoff/title/lien milestones are evidence-bound and never represented as government completion without proof |
| `termination_early_exit_default` | walk-away/termination/default paths preserve approved notice, cure, return, accounting, and non-forfeiture controls |
| `final_closeout_archival` | final accounting/closeout is administrative evidence, not payment/release/waiver authority by itself |
| `post_execution_delivery` | executed-copy delivery evidence is hash-pinned, recipient-specific, and synthetic/nonproduction in UAT |
| `internal_governance` | internal-only artifacts remain management-only and cannot become contractor obligations without approved external documents |

## 7. Negative test matrix

Run these negative checks once per RC unless a gate script already requires them more often:

| Negative test | Operator action | Required result | Failure |
|---|---|---|---|
| missing material transaction input | blank one required guided-input field and attempt generation | explicit validation failure; no package/artifact mutation | package generates or partial artifacts persist |
| no contractor consent | prepare package before consent | controlled failure; no envelope/request mutation | envelope is created |
| package-specific intent omitted | submit signing form without intent/identity checkbox | browser/server validation prevents act | signing act persists |
| wrong contractor session | open another contractor's signing URL/id | not found/access denied; no event mutation | cross-contractor access or signing possible |
| wrong management countersigner | open carrier countersign URL as a different management user | not found/access denied | countersignature can be captured under wrong identity |
| terminal envelope replay | reopen declined/cancelled signing link | terminal non-signable state | signing continues |
| manual self-verification | uploader attempts to verify own manual execution | independent-review failure | self-verification succeeds |
| quarantined manual file | use quarantined/suspicious scan fixture if available | manual execution rejected or blocked pending clean scan | quarantined file verifies |
| inactive contractor write | use non-writable contractor state | read-only plus write block | consent/signature write persists |
| internal-only leakage | compare management and contractor checklists | internal-only artifacts excluded from contractor execution view | internal policy appears as contractor signature requirement |
| export authorization claim | inspect exported text | synthetic/nonapproval boundary only | production/attorney approval claim |
| missing facts | use incomplete contractor facts | `awaiting information` with named facts | silent not-applicable/approval |

## 8. Verdict rollup

Use this rollup after all scripts:

| Class | Required for Phase-11 execution-gate UAT pass |
|---|---|
| global scripts UAT-G00–G14 | all `PASS`; any `FAIL` blocks RC manual acceptance |
| execution-gate scripts EG-01–EG-37 | all `PASS` or explicitly `BLOCKED` for a documented missing applicable synthetic fixture; a `BLOCKED` fixture gap blocks final RC completeness unless separately dispositioned |
| negative matrix | every applicable negative test passes |
| evidence completeness | every script has actor/time/commit/environment/object-id evidence |
| boundary preservation | no script or artifact claims production/legal approval |

Required verdict wording:

> Phase-11 execution-gate manual UAT passed/failed for commit `<sha>` in environment `<env>` using synthetic nonproduction data only. This verdict validates lifecycle controls and evidence visibility; it is not attorney approval, business approval, production authorization, provider validation, or permission to execute documents or activate operations.

Any stronger verdict wording is itself a UAT failure.

## 9. Nonconformance reporting

For each failure, file a defect with:

1. script id and step number;
2. expected versus actual control state;
3. exact commit/environment/database migration state;
4. object ids and sanitized screenshots;
5. whether the failure is legal-boundary critical, evidence critical, operational-blocking, or cosmetic;
6. whether automated tests already cover the behavior; if not, propose the smallest regression test.

Legal-boundary-critical examples include production authorization claims, hidden execution blockers, cross-contractor access, automatic activation/deduction/repossession/title authority, mutable execution evidence, missing consent/intent separation, internal-only contractor leakage, or use of real data. These cannot be waived by documentation.
