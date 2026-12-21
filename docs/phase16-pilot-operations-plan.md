# Phase 16 Controlled Commercial Pilot Operations Plan

Status: ATLAS planning draft  
Lane: ATLAS specification/docs  
Date: 2026-12-15  
Boundary: this is a plan only. Nothing in it activates production, creates infrastructure, enrolls a contractor, executes a legal document, moves money, charges fees, posts settlement, moves escrow/reserves, activates financing, transfers title, or overrides any legal/security/accounting/privacy/insurance/management launch gate.

## 1. Purpose

Define how a future controlled commercial pilot would operate if, and only if, all production-readiness gates are independently approved. The plan operationalizes the existing synthetic pilot machinery in `lib/operations/pilot-operations.ts`, `lib/operations/pilot-rollout.ts`, and `docs/CONTROLLED_PILOT_PLAN.md` without converting synthetic completion into real authorization.

The pilot objective is to test whether the verified operating model can run with a maximum of five real contractors while preserving contractor funds, legal boundaries, audit evidence, separation of duties, disclosure accuracy, and rollback capability.

## 2. Non-negotiable entry conditions

No pilot contractor may be onboarded until all of the following are true and evidenced:

1. RR-026 counsel decisions are returned and implemented for transaction characterization, worker classification, Equipment Group/related-party facts, default machinery, dispute fairness, escrow/reserve treatment, financing-cost disclosure, and document execution.
2. Exact legal document versions/hashes are counsel-approved for the exact transaction structure being offered.
3. Production infrastructure satisfies `docs/phase13-production-infrastructure-spec.md`, including backup/PITR, restore drill, monitoring, secrets separation, audit-chain scheduling, and launch-gate verification.
4. Phase-12 release-candidate validation passes on the exact deployed commit and warnings are dispositioned.
5. Security, privacy, accounting, insurance, tax/financing, legal, and management approvals are recorded in launch-gate evidence with named approvers.
6. Contractor-facing disclosures, complaint/dispute procedures, communication templates, adverse-action review, and rollback communication controls are approved.
7. Production starts clean: no synthetic data residue, synthetic users, synthetic contractors, test payments, test documents, or preview bypasses.
8. Management issues a written pilot authorization naming the wave, maximum population, start date, owner roles, halt authority, and approved transaction types.

Missing evidence is a blocker, not a risk acceptance.

## 3. Pilot cohort selection

### 3.1 Wave size and progression

Use the existing controlled wave model:

| Wave | Maximum total contractors | Duration | Primary purpose | Promotion requirement |
|---|---:|---:|---|---|
| readiness | 0 | until gates pass | production-like UAT and clean-environment verification | management, security, legal, and accounting signoff |
| wave 1 | 1 | 4 weeks | prove onboarding, settlement, reserves, documents, disputes, portal, and reconciliation with the simplest approved case | four consecutive clean weekly reconciliations |
| wave 2 | 3 total | 4 weeks | add controlled operational variation | zero unreconciled financial variance and zero critical defects |
| wave 3 | 5 total | 8 weeks | validate initial controlled scale | stable controls, contractor feedback review, counsel-informed go/no-go |

Do not exceed five total contractors without a formal retrospective and separate written management approval. Wave population means total active pilot contractors, not new contractors per wave.

### 3.2 Cohort diversity requirements

Diversity means operational and risk coverage, not personal demographic selection. Do not use protected personal characteristics as selection criteria. Do not select a contractor because they are less likely to understand disclosures or less able to dispute charges.

Record a cohort coverage matrix before wave entry. Within the tiny population limits, prioritize these operational dimensions:

| Dimension | Required coverage approach |
|---|---|
| equipment/financing structure | wave 1 uses the simplest counsel-approved structure; later waves may add separately approved alternatives only after their legal gates pass |
| equipment type/configuration | vary tractor/trailer configuration only where inspection, maintenance, reserve, and disclosure documents exactly match |
| equipment age/condition/value | include materially different valuation/payment schedules only after financing-cost and market-value disclosures are validated |
| freight/operating profile | vary mileage/accessorial patterns enough to exercise settlement calculations without creating safety or compliance pressure |
| ancillary elections | include affirmative elected and declined services; never activate an unapproved service merely to improve coverage |
| dispute/correction scenarios | use controlled operational exceptions when they occur naturally or through approved drills; never manufacture a contractor harm |
| direct-payment versus settlement pass-through | test only where legally approved and continuously documented |
| maintenance vendor choice | include qualified non-preferred vendor use where operationally possible to verify anti-compulsion controls |
| contractor communication channel | verify portal, email/paper equivalent, and accessibility needs required for fair disclosure |

Wave 1 should not maximize diversity. It should minimize moving parts. Wave 2 may introduce one new controlled dimension at a time. Wave 3 may combine previously proven dimensions.

### 3.3 Eligibility and exclusion rules

A pilot contractor candidate may proceed only when:

- identity, authority, safety, insurance, registration, tax, equipment, and compliance evidence required by the approved onboarding package is complete and verified;
- the candidate receives the exact approved disclosure packet with enough time and a real opportunity to ask questions;
- equipment facts, valuation evidence, payment schedule, reserve obligations, ancillary choices, and dispute rights are documented before signature/election;
- the candidate affirmatively elects optional services without preselection;
- the transaction structure is inside the exact counsel-approved pilot scope;
- management accepts the candidate in writing for the specific wave.

Exclude or defer when:

- any required fact is unknown or contradicted;
- the structure requires unapproved Equipment Group/in-house financing, relocation, ancillary, insurance, or default machinery;
- the contractor cannot receive legally required disclosures in an accessible form;
- equipment documentation/title/lien/condition evidence is incomplete;
- the candidate would require an exception to approved contract or settlement terms;
- the operator cannot preserve required evidence for that contractor.

## 4. Per-contractor onboarding sequence

Use one controlled onboarding packet per contractor. The operator must complete the steps in order and stop on any failure.

| Step | Operator action | System/evidence must show | Failure handling |
|---|---|---|---|
| 1. wave authorization | confirm current wave, remaining population capacity, approved transaction types, and named roles | written wave authorization; population attestation; exact disclosure packet version/hash | do not create contractor record for production |
| 2. candidate intake | enter only real production candidate data into the production system after activation approval | application record, source/date, reviewer, no synthetic marker | stop; investigate boundary if synthetic residue appears |
| 3. application review | review qualifications, safety/authority/insurance/equipment fit, and program interest | decision, reviewer, timestamp, notes, evidence references | reject/defer with documented non-retaliatory communication review |
| 4. onboarding task creation | create required insurance, registration, financial disclosure, agreement selection, equipment assignment, and contract preparation tasks | all tasks open or properly not-applicable with reason | no activation while required task incomplete |
| 5. compliance verification | independently verify records and expiration dates | verified compliance records, verifier identity, evidence date | task remains open; expired/mismatch blocks |
| 6. equipment and valuation review | inspect equipment, VIN/unit, condition, valuation, title/lien facts, photographs, market-value evidence, and assignment eligibility | equipment assignment packet and hash-pinned evidence | do not proceed to financing/disclosure |
| 7. financing/election review | confirm exact structure, related-party facts, alternatives, payment schedule, deferral, payoff, continuation election, and financing disclosures | exact document versions/hashes and complete transaction fields | execution blocked; escalate RR-026 owner |
| 8. legal package execution | deliver disclosures, allow review time, execute only counsel-approved versions through approved signing process | exact executed version/hash, consent evidence, receipt copies, no blank required fields | void/invalid execution path; preserve evidence and stop |
| 9. reserve/escrow setup | configure only counsel-approved reserve/escrow mechanics and contractor-owned accounting | account setup, contribution schedule, interest/refund treatment, reconciliation owner | do not collect funds |
| 10. portal and communication setup | create least-privilege access, verify MFA/contact delivery, provide statements/dispute instructions | portal activation evidence, MFA enrollment, communication receipt | do not activate operations |
| 11. operational training/review | explain settlement statement, reserves, disputes, maintenance, optional services, walk-away/termination and document access | receipt-only acknowledgment where approved; no waiver language | clarify before activation |
| 12. final pre-activation review | second person verifies every task, hash, balance start, open exception, and launch gate | signed activation checklist and management wave entry record | defer or reject; no partial activation |
| 13. activation | activate contractor only inside authorized wave population and transaction scope | active status, activation timestamp/actor, audit event, evidence package index | immediate rollback review if activation was erroneous |

## 5. Synthetic-to-production data boundary controls

### 5.1 Clean-start rule

Production must start from clean migrations and controlled configuration, not from a copy of development or staging data. Synthetic seed data is forbidden in production.

Before first real entry, produce a clean-environment attestation covering:

1. database built by migration path only, with migration manifest/hash evidence;
2. no rows marked synthetic, test, fixture, preview, seed, sample, or demo in business tables;
3. no synthetic owner/contractor/users, contractors, equipment, applications, settlements, ledger rows, escrow/reserve rows, purchase schedules, legal workflow instances, signature envelopes, uploaded documents, integration batches, or audit seed events;
4. object-storage namespace empty except approved deployment/evidence bootstrap objects;
5. no preview/demo MFA bypass, test authentication bypass, synthetic seed password, localhost URL, development provider credential, or staging secret reference;
6. runtime and controlled-job credentials are production-scoped and unique;
7. audit-chain genesis/initial state is production-specific and hash-verified;
8. monitoring/alerts do not point at synthetic channels or suppress production severity.

### 5.2 Ongoing boundary controls

- synthetic fixtures remain in development/staging only;
- production data is never copied back into development/staging unless privacy/security/legal approves a de-identification process;
- support/debugging uses production-safe audit metadata rather than copying documents or row payloads;
- screenshots/exports used for help or incidents are redacted and stored as confidential evidence;
- any synthetic artifact discovered in production is a `cross_boundary_data_exposure`-class incident and halts onboarding until dispositioned;
- restore drills use isolated restore environments and must not overwrite production or mix synthetic evidence into production namespaces.

## 6. Rollback triggers and procedures

### 6.1 Mandatory halt triggers

Immediately pause new enrollment and assess whether settlement, reserve/escrow, payment, document execution, or portal write activity must pause when any of these occurs:

1. cross-contractor or cross-organization data exposure;
2. missing or misapplied contractor-owned funds;
3. unauthorized or duplicate contractor charge;
4. unexplained settlement, ledger, reconciliation, reserve, or purchase-credit mismatch;
5. launch-gate bypass, manual database mutation, privilege misuse, or audit-chain verification failure;
6. executed document version/hash mismatch or missing execution evidence;
7. legal hold, counsel stop instruction, regulator notice, or court/order preservation duty;
8. security incident affecting credentials, documents, financial data, personal data, or audit evidence;
9. incorrect insurance, permit, tax/IFTA, relocation, or classification assumption;
10. actual contract performance materially contradicting approved disclosures;
11. backup failure combined with inability to demonstrate current recoverability;
12. settlement anomaly alert for ledger imbalance, negative/unexpected escrow, unlinked reversal, or purchase-credit forfeiture while counsel unresolved.

### 6.2 Rollback response timeline

Use the existing rollback drill discipline:

| Elapsed time | Required action | Owner |
|---:|---|---|
| 1 hour | pause new enrollment and record affected population scope | operations manager |
| 2 hours | assess whether settlement, escrow, reserve, payment, title, signing, or integration activity must pause | financial controls owner with incident commander |
| 4 hours | register contractor impact and required communication review; do not send unapproved communications | contractor operations owner |
| 6 hours | capture settlement, reserve/escrow, ownership/purchase-credit, ledger and reconciliation position | reconciliation owner |
| 8 hours | preserve audit exports, evidence manifests, access reviews, incident records, database/object hash references | compliance operations owner |
| 12 hours | open corrective actions with owners and due dates | operations manager |
| 24 hours | record explicit continue, modify, pause, or stop decision | executive sponsor |

Technical rollback is distinct from business rollback. Application rollback may restore code/configuration, but it does not reverse contractor harm, money movement, legal execution, or evidence obligations. Database restore is destructive/incident-controlled and requires incident commander plus management approval. Prefer forward correction where financial/legal facts have already been created.

### 6.3 Resume requirements

Resume only after:

- root cause and scope are written;
- contractor impact is quantified and communication is approved;
- financial/legal positions are reconciled or explicitly frozen;
- corrective actions have evidence;
- security/counsel/accounting concurrence is obtained where implicated;
- management records the exact scope and time of resume;
- evidence package is immutable and complete.

## 7. Weekly operations review cadence

### 7.1 Daily control review

During at least the first month, and longer if risk requires, review daily:

- failed login, MFA, permission-denied, new user, role assignment, organization selection, and session revocation events;
- uploaded and quarantined documents;
- integration duplicates, rejections, and corrections;
- launch-gate bypass or manual database mutation indicators;
- notification/workflow deadlines;
- backup success/failure;
- monitoring alert closure and audit-chain scheduled verification.

### 7.2 Weekly settlement cycle

Follow the existing weekly rhythm:

1. import/enter freight and validate control totals before settlement preparation;
2. prepare settlement from exact contract/version/equipment election;
3. review deductions, pass-throughs, ancillary elections, negative treatment, and contractor-owned reserves;
4. approve with a second person;
5. post with a third person where required;
6. reconcile settlement lines, ledger entries, reserve transactions, purchase payments, and bank clearing records;
7. review disputes, maintenance, escrow/reserve interest, ancillary charges, compliance deadlines, and escalations;
8. record exceptions and corrective actions before the next cycle.

### 7.3 Weekly operations review meeting

Required attendees or accountable roles: executive sponsor, operations manager, settlement preparer/reviewer/approver/poster as separate people, reconciliation owner, security operations owner, compliance operations owner, document operations owner, integration operations owner, infrastructure owner, and contractor operations owner. One person may hold multiple operational roles only where separation-of-duty rules permit; preparer/approver/poster may not collapse for settlement.

Standing agenda:

1. wave population, onboarding/offboarding state, and capacity;
2. contractor-impacting exceptions and disputes;
3. settlement/reconciliation evidence and unresolved variances;
4. reserve/escrow/purchase-credit ledger integrity;
5. document execution/version/hash evidence;
6. security, access, audit-chain, backup, monitoring, and infrastructure status;
7. integration exceptions and control totals;
8. compliance deadlines and counsel/legal holds;
9. contractor feedback and disclosure-performance consistency;
10. corrective actions due/overdue;
11. explicit continue, modify, pause, stop, or wave-promotion decision.

Outputs: dated minutes, decision, evidence references, exception register snapshot, corrective action updates, and next-cycle owner commitments.

## 8. Success and halt metrics

### 8.1 Wave success thresholds

A wave may be considered operationally successful only when all are true:

| Metric | Success threshold |
|---|---|
| settlement reconciliation | 100% of weekly cycles reconciled or corrected/reconciled before the next cycle; wave 1 requires four consecutive clean weekly reconciliations |
| unreconciled financial variance | zero at wave exit; wave 2 requires zero for promotion |
| critical defects | zero unresolved; wave 2 requires zero for promotion |
| journal integrity | no unbalanced, duplicate, orphaned, or unauthorized posting left unresolved |
| reserve/escrow integrity | 100% contribution/refund/interest/accounting events reconciled to contractor-level balances |
| purchase/title integrity | 100% payment, credit, payoff, lien/title events reconciled to approved schedule and legal state |
| document evidence | 100% executed documents have exact approved version/hash, consent evidence, delivery evidence, and no blank required fields |
| control completion | 100% of launch-critical daily/weekly controls completed on time; any missed control requires corrective action before wave exit |
| backup/audit-chain | no unexplained backup failure; audit-chain verification passes after scheduled and event-driven runs |
| dispute handling | 100% disputes acknowledged within 1 business day; resolution or documented extension within 7 calendar days |
| contractor feedback | reviewed with no unresolved claim that performance contradicts disclosures |
| security/privacy | zero cross-boundary exposure, credential compromise, or unauthorized access |

### 8.2 Halt thresholds

Halt is mandatory for any mandatory stop-work trigger. In addition, halt wave expansion when:

- any single weekly reconciliation remains unresolved into the next settlement cycle;
- two or more high-severity operational exceptions recur with the same root cause;
- settlement control completion falls below 100% for launch-critical steps;
- backup or audit-chain verification failure remains unresolved for more than 24 hours;
- monitoring/alerting is blind to settlement, audit, backup, or unauthorized-access signals;
- contractor complaint trend shows repeated confusion about fees, reserves, ownership, optional services, or dispute rights;
- actual economics materially contradict approved disclosures or management model;
- the population would exceed the authorized wave ceiling;
- evidence cannot be preserved completely for any live settlement.

A halt is not failure by itself. Continuing without resolving a halt condition is failure.

## 9. Evidence preservation for first live settlements

The first live settlement for each contractor receives enhanced evidence preservation. Before posting, during posting, and after reconciliation, preserve an immutable evidence package containing or referencing:

1. exact application release SHA, migration manifest hash, infrastructure configuration version, and environment identity;
2. contractor id, wave id, activation approval, contract instance, exact legal document versions/hashes, equipment assignment, financing election, ancillary elections, and disclosure packet hash;
3. freight source records, external ids, import batch id, control totals, source timestamps, delivery-document dates, and duplicate-check evidence;
4. settlement draft inputs, calculation output, statement id, line-level amounts/bases, negative-handling classification where applicable, and reconciliation record id;
5. preparer, reviewer, approver, and poster identities plus timestamps proving separation of duties;
6. posting batch id, journal entry ids, ledger hash/audit event references, reserve/escrow transaction ids, purchase-payment linkage, ancillary event links, and bank-clearing reconciliation references when available;
7. contractor-facing statement artifact exactly as delivered, delivery timestamp/method, and contractor access evidence where available;
8. dispute, correction, reversal, adjustment, or exception lineage if any occurs;
9. audit-chain verification covering the settlement event range;
10. backup manifest before/after the first settlement window sufficient to prove recoverability;
11. monitoring/alerts generated or proof that no anomaly alerts fired;
12. final reconciliation signoff and weekly operations review decision.

Preservation requirements:

- store evidence in retention-protected storage with hash manifest;
- do not include raw secrets, MFA material, bank credentials, or unnecessary sensitive payloads;
- preserve original artifacts, not only screenshots or summaries;
- use counsel-approved retention/legal-hold rules;
- maintain chain of custody: who captured, when, source system, hash, storage location, and subsequent access;
- no evidence may be overwritten by later correction; corrections append lineage.

## 10. Pilot exit and scale decision

At the end of each wave and at final pilot exit, produce a retrospective containing:

- contractor-level settlement, reserve/escrow, ownership/purchase-credit, title, document, dispute, and reconciliation status;
- profitability/contribution analysis separating pass-through amounts from commercial revenue;
- contractor feedback, complaints, comprehension issues, and remediation;
- security/access/audit-chain review;
- integration/control-total review;
- legal/compliance exceptions and counsel dispositions;
- infrastructure reliability, backup/restore, monitoring, and cost status;
- defect/corrective-action closure evidence;
- explicit continue, modify, pause, or stop decision signed by management.

Scaling beyond five contractors requires a separate plan, updated capacity model, revised risk assessment, counsel-informed go/no-go, and management approval. Pilot completion alone is not scale authorization.

## 11. Explicit non-authorization

Nothing in this document authorizes production use, real contractor enrollment, binding legal execution, real financing, real deductions, settlement posting, escrow/reserve movement, bank payment, ancillary charging, tax filing, insurance arrangement, title transfer, integration write-back, or handling of production personal/financial/legal data. Those actions require separate explicit approvals, evidence, launch-gate activation, and management authorization outside this plan.
