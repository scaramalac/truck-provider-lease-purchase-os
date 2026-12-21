# Contract-canon remediation implementation map — C-1/C-2/C-2A/H-0

Lane: `product-engineer`  
Prepared: 2026-12-16  
Branch context: `devin/phase11-ancillary-election-consent` at `67415a4` when this map was drafted  
Status: **implementation preparation only**. No production-code change is authorized by this document while the freeze/closure sequencing remains unresolved.

## 1. Authority and scope

CTO disposition `lane-evidence/cto/compliance-audit-disposition-2026-12-16.md` assigns the Product Engineer lane as post-freeze implementation owner for the launch-blocking legal-artifact defects:

- **C-1** — consent-bound applicability derivation;
- **C-2** — canon-conformant equipment economics, exact acquisition-cost fields, and exactly-25% markup disclosure;
- **C-2A** — unresolved-material-blank classification and signing-gate enforcement;
- **H-0** — evidentiary financing-election and related-party artifacts.

This map does not reinterpret the canon and does not edit canonical template text. It maps the existing implementation to the minimum product/schema changes needed for the Compliance probes to flip and for Viktor adversarial review to re-test the remediation.

The settlement evidence-package assignment in `lane-evidence/cto/product-critical-release-scope-adjudication-2026-12-16.md` is separate pre-pilot/Phase-16 work and is intentionally out of scope here. H-1B ancillary service-taxonomy/manifest drift is likewise adjacent but not one of the four findings explicitly assigned to this lane in the CTO disposition; this map does not redesign the manifest taxonomy. If Compliance's remediation specification says a C-1 probe cannot flip without taxonomy changes, that dependency should be surfaced before implementation rather than silently expanding scope.

## 2. Non-negotiable preservation constraints

The remediation must not weaken controls that already exist:

- exact affirmative ancillary-service election and price-version lineage in `contractor_service_elections` / `ancillary_service_price_versions`;
- canonical JSON payload hashing and immutable locked transaction inputs;
- immutable generated HTML/DOCX/PDF artifacts, package manifest hashes, template-version snapshots, and ZIP hashes;
- generated-document-to-legal-checklist lineage;
- append-only audit/event evidence;
- synthetic/non-executable signing posture;
- role-derived actor identity and row-level security;
- the optimistic-concurrency predicates delivered in I-8.

Locked/generated rows must not be edited in place to make them look compliant. Non-compliant locked inputs and generated packages are historical evidence. They must be superseded by newly prepared inputs/packages after remediation.

## 3. Verified defect-to-code mapping

| Finding | Current implementation fact verified at `67415a4` | Remediation owner files |
| --- | --- | --- |
| C-1 applicability | `legalFactsFromContractPayload` in `lib/contracts/document-selection.ts` hard-codes `walkawaySelected: true` and `triggerEvents: []`; derives reserves from management payload booleans; adds insurance/fuel service slugs from management checkboxes rather than affirmative election rows. | `lib/contracts/document-selection.ts`, `lib/legal-workflow/fact-derivation.ts`, `lib/actions/contracts.ts` |
| C-1 consent | `buildTransactionPayload` already queries affirmative `contractor_service_elections`, but the form simultaneously accepts management checkboxes for insurance, reserves, security escrow, and fuel. Those checkboxes bypass the consent model. | `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx`, `lib/actions/contracts.ts`, `lib/contracts/field-dictionary.ts` |
| C-2 economics | `ContractTransactionPayload` has no acquisition-cost, reconditioning-cost, valuation, appraisal-source/date, evidence-document, or markup fields. Validation accepts/reconciles nonzero financing charge and residual. Startup deferral is variable 0–8 even though the fixed canon text says the first two weekly payments. | `lib/contracts/field-dictionary.ts`, `lib/contracts/rendering.ts`, `lib/actions/contracts.ts`, migration |
| C-2 useful existing machinery | `lib/finance/equipment-group.ts` already implements cent-exact documented acquisition-cost basis, divisibility-by-4 enforcement, exactly-25% markup amount, and cash price. `equipment_acquisition_records` / `equipment_market_valuations` already store much of the source economics. Contract generation does not use them. | reuse/adapt, do not duplicate arithmetic |
| C-2A generation gate | `generatePopulatedContractPackage` hard-fails only on entries classified `missing_transaction_input`; the scanner is heuristic and classifies many mandatory pre-signing blanks as `unresolved_legal_or_business_decision` or counts them only in the manifest. | `lib/contracts/rendering.ts`, `lib/contracts/generation.ts` |
| C-2A signing gate | `prepareSyntheticSigningPackageAction` promotes every eligible generated document to `ready_for_signature` after management acknowledgement without inspecting unresolved-field counts or mandatory blank classifications. | `lib/actions/legal-workflow.ts`, `lib/legal-workflow/signing-action-errors.ts` |
| H-0 financing election | TP-LP-040 currently renders A/B/C checkboxes unselected. Payload has only management free text (`relatedPartyRelationshipSummary`) and booleans, not a contractor-marked election artifact. | schema migration, contractor/management workflow, payload/rendering |
| H-0 related-party matrix | `conflict_of_interest_register` already has structured ownership/control/guarantee/support/family/proxy/independence fields, evidence document/source/date, counsel review, and execution-blocking checks from migration `0096`. Contract generation never binds those rows or a completed matrix artifact hash into TP-LP-040/048. | schema migration, `lib/actions/contracts.ts`, `lib/contracts/rendering.ts` |

## 4. Target architecture

### 4.1 One canonical transaction-fact pipeline

There must be one authoritative path from database evidence to legal applicability and generated artifact text:

1. management selects the transaction track and equipment/acquisition evidence;
2. contractor affirmative elections already exist as source rows for optional services;
3. equipment economics are derived from `equipment_acquisition_records` + `equipment_market_valuations` + evidence documents;
4. financing-structure election and related-party matrix are represented as structured evidence, not free text;
5. `buildTransactionPayload` snapshots those facts into an immutable canonical payload;
6. `validateContractTransactionPayload` enforces canonical arithmetic and applicability invariants;
7. `legalFactsFromContractPayload` and `deriveLegalTransactionFacts` derive the same `LegalTransactionFacts` from that payload and the same election source rows;
8. document inclusion, rendering, unresolved-field classification, and signing gates all consume those facts consistently.

No management checkbox may create consent, service applicability, reserve applicability, or a financing election. Management may input operational facts only where the field dictionary explicitly classifies the field as management input.

### 4.2 Canon-first document applicability

The payload-derived facts must become:

- `walkawaySelected = payload.transactionType === 'walkaway_lease'` — never hard-coded true;
- `equipmentTransactionType = 'lease_purchase'` and `ownershipPath = 'accelerated_lease_purchase'` for the accelerated track;
- `equipmentTransactionType = 'lease'` and `ownershipPath = 'walkaway_lease'` for the walk-away track;
- `tireReserveRequired = true` always for applicable equipment transactions, because TP-LP-009 is canonical always-on at `$0.018` per total mile;
- `securityEscrowRequired = false` always for the current package, because TP-LP-010 is canonically “NOT USED” and retained only as regulatory framework documentation;
- maintenance reserve treatment must follow the canonical written standard/optional marking and affirmative election when optional; it must not be a silent management checkbox;
- `optionalServiceSlugs` come only from active/pending affirmative `contractor_service_elections` rows with exact service/version lineage;
- `triggerEvents` come from lifecycle events in the same way as the authoritative legal-workflow derivation, not a hard-coded empty array.

`selectApplicableContractDocuments` must include exactly the documents resolved applicable by those facts. Generated document links must not resurrect not-applicable documents through the checklist sync.

### 4.3 Canon-conformant equipment economics

Use the existing cent-exact machinery rather than creating a second pricing engine:

- documented vehicle purchase cost;
- documented pre-sale reconditioning cost;
- documented acquisition-cost basis = vehicle purchase cost + pre-sale reconditioning cost;
- acquisition-cost basis must support cent-exact 25% markup (`basis % 4 === 0` in integer cents), matching existing `fixedProgramEquipmentPricing` behavior;
- fixed markup rate = exactly 25%;
- fixed markup amount = `basis / 4` exactly;
- cash price/purchase price = basis + markup amount;
- finance-charge equivalent = `$0`;
- nominal/effective financing rate = `$0`/`0%` or omitted as not applicable; no nonzero rate or charge may validate;
- purchase-option/residual/balloon amount = `$0` for accelerated ownership;
- no further payment after completion except explicitly later-event, itemized, legally authorized amounts;
- startup deferral fixed at exactly the first two weekly payments, deferred without interest/penalty and added to the end;
- weekly payment bounds remain transaction-type specific (`$500–$750` accelerated, `$500–$850` walk-away);
- accelerated term remains one of 12/18/24/30/36 months.

The zero-charge identity is arithmetic, not cosmetic: initial principal credit + scheduled principal payments + `$0` residual/purchase option must equal the cash price exactly, with no financing-charge excess. Because most cent amounts are not exactly divisible by 52/78/104/130/156, the implementation must use an explicit final-payment rounding adjustment within the payment schedule (a lower final scheduled payment, visibly itemized) or another counsel-approved exact amortization method. It must not represent the rounding remainder as a residual, balloon, purchase option, or finance charge. If Compliance/counsel does not accept final-payment cent adjustment, the only alternatives are exact divisibility restrictions or a voluntary principal credit, and either choice needs explicit specification before implementation.

The payload must snapshot acquisition evidence identity and enough visible source facts for the artifact to disclose them independently of database availability:

- `equipmentAcquisitionRecordId`;
- `equipmentMarketValuationId`;
- documented vehicle purchase cost and evidence document id/hash;
- documented pre-sale reconditioning cost and evidence document id/hash;
- independent FMV/appraisal source, valuation date, and amount;
- acquisition-cost basis;
- fixed markup percent and amount;
- computed cash price;
- evidence source/document references.

### 4.4 Walk-away coherence

The walk-away track must not be rendered as an ownership amortization. The generated artifacts must distinguish:

- accelerated ownership track: ownership-path schedule, `$0` purchase option, `$0` finance-charge equivalent, no residual/balloon;
- walk-away lease track: lease payment and term, no ownership credit, no purchase right unless a separate exact purchase-option schedule is attached before signing.

There is a canon-text tension observed during mapping: TP-LP-020 states a maximum lease term selection of `[3 / 4 / 5] years`, while the driver-facing total-cost disclosure line describes maximum program term as `[12/18/24/30/36] months` for both tracks. Product implementation must not silently choose between those. If the Compliance remediation specification does not resolve this before implementation starts, this is the one canon-interpretation question that must be escalated to CTO/Compliance/counsel rather than guessed.

### 4.5 Consent-bound optional services and insurance facts

`AncillaryElectionSnapshot` must be extended beyond ids/service/price to include the facts TP-LP-036 requires visibly:

- affirmative election row id;
- exact pricing-version id, version number, and `version_hash`;
- service provider and responsible legal entity/recipient of charge;
- contractor charge and billing frequency;
- cancellation/withdrawal method, notice mechanics, proration/refund treatment, and effective date;
- authorization document id/hash where present.

Insurance applicability must likewise be derived from affirmative elections and actual coverage/enrollment facts, not management booleans. Existing `ancillary_insurance_coverage_details` and `supplemental_insurance_enrollments` already contain much of the required detail: insurer name/reference, policy/program reference, premium/charge, deductible, coverage limit, effective/cancellation dates, approval evidence, compensation classification/model. Contract preparation should join those rows through the affirmative service election and snapshot exact facts. Missing policy/insurer/premium/deductible facts must become hard blockers for any insurance artifact that requires them, not silent blanks.

Fuel/toll applicability must derive only from an affirmative service election for the relevant service key. There is no consent-based fuel transaction detail source today; until transaction-detail evidence exists, the generated artifact must not imply actual pump/gallon/discount facts.

### 4.6 H-0 financing election and related-party matrix evidence

Replace free-text attestations with structured evidence.

Minimum target model:

- a transaction-specific financing-structure election record with exactly one option:
  - contractor-owned equipment;
  - independent third-party equipment financing;
  - Equipment Group LLC in-house financing;
- the option must be affirmatively selected by the contractor through a controlled workflow or captured through a hash-bound evidentiary artifact; no default or management preselection;
- the election record identifies the equipment owner/lessor/financing provider legal name and address;
- the generated TP-LP-040 reflects exactly one selected option and does not render all three unselected as if election were complete;
- the transaction file retains the executed election artifact or pre-execution affirmative evidence with document id and SHA-256;
- Equipment Group in-house financing remains execution-blocked unless the related-party matrix and counsel-control requirements are satisfied.

Related-party remediation should reuse rather than bypass `conflict_of_interest_register`:

- rows for Truck Provider LLC and Equipment Group LLC are mandatory;
- every additional related entity/person requires structured ownership/management/control/guarantee/financing-support/family/proxy/nominee/decision-independence facts;
- evidence document id/hash, source, and verification date are required;
- `execution_blocking=false` is permitted only when the migration-`0096` evidentiary/counsel conditions are met;
- TP-LP-040 references the completed TP-LP-048/matrix artifact version and hash;
- TP-LP-048 renders completed rows from structured evidence rather than `[____]` placeholders.

## 5. Schema migration strategy

The next free migration number observed while drafting was `0248` (verify again after fetch/rebase). A migration should be split only if CTO sequencing requires it; otherwise use one carefully reviewed migration plus focused tests.

Expected schema elements:

1. `contract_transaction_inputs` hardening
   - add transaction-type column or enforce it as a typed fact rather than relying only on JSON payload;
   - add payload schema/dictionary version if the existing `field_dictionary_version` is insufficient for compatibility branching;
   - add canonical economics columns/foreign keys needed for indexing and database-level reconciliation;
   - constrain startup deferral to exactly two weeks for new canonical rows;
   - constrain accelerated residual/purchase-option and financing-charge columns to zero for new canonical rows;
   - preserve existing locked rows unchanged.

2. equipment evidence linkage
   - link transaction inputs to `equipment_acquisition_records`;
   - add or reuse evidence-document references for vehicle purchase invoice/equivalent, reconditioning invoice/equivalent, and valuation/appraisal evidence;
   - enforce equipment record/unit/organization consistency;
   - do not use broader accounting landed cost as a substitute for the canonical documented acquisition-cost basis.

3. financing election evidence
   - add a transaction-specific financing-structure election table or equivalent controlled artifact linkage;
   - exactly-one option is represented by enum/check constraints rather than three independent booleans;
   - store contractor affirmative evidence, actor, timestamp, source artifact document id/hash, and status.

4. related-party matrix linkage
   - either link the election/input to a completed matrix evidence artifact plus relevant `conflict_of_interest_register` rows, or add a dedicated transaction matrix snapshot table;
   - the artifact hash and structured row completeness must be enforceable;
   - the existing execution-blocking constraint must remain intact.

5. immutability/lineage
   - existing locked transaction inputs cannot be mutated;
   - remediated generation creates new inputs/packages only before lock;
   - if a package was already generated from non-canonical facts, mark it superseded/blocked through additive status/evidence rather than rewriting immutable artifacts;
   - migration backfill may only type/copy fields for unlocked rows when the source payload is unambiguous and validation passes; otherwise leave rows untouched and let UI require re-preparation.

## 6. Product-code implementation sequence

Implement in small validated commits after freeze sequencing permits.

### Commit A — canonical payload/schema foundation

- Extend `ContractTransactionPayload` and field dictionary with acquisition, valuation, markup, financing-election, related-party, ancillary-pricing-version, and insurance-detail snapshots.
- Bump `CONTRACT_FIELD_DICTIONARY_VERSION`.
- Add migration and registration/prokind coverage.
- Update `buildTransactionPayload` to derive payload facts from source rows; remove management-controlled economics that must be derived.
- Validate exact arithmetic and fail closed when required evidence rows are absent/incomplete.
- Update `tests/unit/contract-generation.test.ts` and `tests/unit/legal-fact-derivation.test.ts` fixtures away from the current non-canonical `$45,000 / $650 / $1 residual / $22,601 finance charge` baseline.

### Commit B — consent-bound applicability

- Correct `legalFactsFromContractPayload` walkaway derivation, reserve canon facts, optional-service slugs, and lifecycle trigger events.
- Align `deriveLegalTransactionFacts` reserve facts with canonical derivation.
- Remove or neutralize management checkboxes for insurance/reserve/security/fuel in the prepare UI; display derived consent state instead.
- Add regression coverage for accelerated versus walk-away package inclusion, always-on tire reserve, no security escrow, and no optional service inclusion without affirmative election lineage.

### Commit C — canonical economics rendering

- Populate acquisition cost, reconditioning cost, valuation source/date/amount, exact markup amount/percent, cash price, `$0` finance-charge equivalent, `$0` purchase option, and fixed two-payment deferral in all relevant artifacts.
- Remove variable startup-deferral rewriting that can produce contradictory “first 8” versus “first two” text.
- Ensure accelerated artifacts do not contradict fixed `$0` template statements with generated nonzero financing/rate lines.
- Ensure walk-away artifacts do not present ownership amortization or cost-to-own unless a separate exact purchase-option schedule artifact exists.
- Reconcile contract generation with `createPurchaseScheduleAction`: require the same acquisition record/equipment-unit match, exact 25% cash-price derivation, zero finance charge/residual/purchase option for canonical accelerated schedules, fixed two deferred payments, and an exact payable installment schedule. Do not leave contract generation and operational purchase-schedule creation as divergent economics controls.
- Add cross-document consistency tests over equipment schedule, financial disclosure, purchase agreement, driver-facing disclosure, startup-deferral confirmation, and walk-away addendum.

### Commit D — material-blank classification and generation gate

- Replace purely line-shaped classification with a field-aware unresolved-field model.
- Mandatory pre-signing transaction facts, including acquisition cost and related-party/election facts, classify as `missing_transaction_input` when absent.
- Signature/initial/future-event blanks remain `intentional_future_event`.
- Counsel/legal-policy placeholders remain `unresolved_legal_or_business_decision` and are execution blockers.
- Generation fails before artifact persistence if any mandatory pre-signing fact is unresolved.
- Manifest counts remain complete and hash-bound.

### Commit E — signing-gate enforcement

- In `prepareSyntheticSigningPackageAction`, inspect linked generated document unresolved fields before promoting anything to `ready_for_signature`.
- Block preparation when any signature-eligible generated document has `missing_transaction_input` or material unresolved execution blockers.
- Add controlled operator error codes/messages rather than throwing uncontrolled 500s.
- Add regression coverage proving the acknowledgement alone cannot promote incomplete artifacts.

### Commit F — H-0 evidentiary artifact binding

- Implement financing-structure election capture/evidence flow.
- Render exactly one selected option in TP-LP-040.
- Bind completed related-party matrix artifact id/hash and rows into TP-LP-040/048.
- Block Equipment Group in-house financing if conflict-register evidence/counsel controls are incomplete.
- Add regression coverage for unknown facts, missing matrix rows, unselected election, Equipment Group non-independence, and successful independent third-party election with complete evidence.

## 7. Probe-flip acceptance matrix

The remediation is not complete merely because unit tests pass. Compliance probes must be rerun at the remediated tip and reviewed by Viktor.

Minimum expected flips:

- **APPLY-1**: accelerated payload does not include walk-away addendum; tire reserve is included; security escrow is omitted; optional service inclusion exactly matches affirmative election lineage; trigger events are no longer hard-coded empty where lifecycle events exist.
- **ANC-1**: optional-services artifact renders exact pricing-version id/version/hash, recipient/provider, cancellation mechanics, effective date, and affirmative election lineage.
- **FIN-1**: canonical validation rejects nonzero financing charge/rate/residual; rendered fixed `$0` statements and generated control lines agree.
- **MARKUP-2**: acquisition cost is populated before signing, never blank; documented vehicle/reconditioning components, appraisal/FMV source/date, exactly-25% markup amount, and cash-price arithmetic are visible and internally consistent.
- **WALK-1**: accelerated and walk-away tracks render mutually coherent terms; walk-away does not include ownership amortization/cost-to-own unless a separate exact purchase-option schedule is attached.
- **UNRESOLVED-1**: material pre-signing blanks are correctly classified as `missing_transaction_input` or eliminated by population; generation/signing cannot proceed with them.
- **REL-1**: exactly one TP-LP-040 option is contractor-selected through evidence; TP-LP-048 mandatory rows are complete; matrix artifact reference includes completed version/hash; Equipment Group is never represented as independent.
- **INS-1/INS-2** where in scope for C-1 consent applicability: insurance artifacts appear only with affirmative elections and actual insurer/policy/premium/deductible facts; otherwise they are omitted or generation is blocked according to the manifest rule.
- **RESERVE-ELECT-1**: maintenance reserve optional/standard status is explicitly marked and, if optional, supported by signed affirmative election evidence; tire reserve is not elective; security escrow remains not used.

## 8. Regression-test plan

Add or update focused tests; do not rely only on broad snapshot output:

1. `tests/unit/contract-canon-economics.test.ts`
   - cent-exact 25% arithmetic;
   - rejects basis not divisible by four cents;
   - rejects nonzero financing charge/rate/residual;
   - fixed two-week deferral;
   - accelerated purchase option `$0`;
   - exact zero-charge amortization, including visible final-payment cent adjustment without residual/balloon treatment;
   - purchase-schedule and contract-payload economics agree;
   - walk-away ownership-term suppression.

2. `tests/unit/contract-applicability-consent.test.ts`
   - accelerated excludes walk-away addendum;
   - walk-away includes it exactly once;
   - tire always applicable;
   - security never applicable;
   - optional services only from affirmative elections;
   - management checkbox input cannot create applicability.

3. `tests/unit/contract-evidence-artifacts.test.ts`
   - ancillary exact version/hash/cancellation/effective-date rendering;
   - acquisition/valuation/markup/evidence rendering;
   - financing-election exactly-one rendering;
   - related-party matrix mandatory row rendering.

4. `tests/unit/contract-unresolved-signing-gate.test.ts`
   - acquisition blank hard-fails generation;
   - signing preparation blocked by material blanks;
   - future signature/date blanks do not block when properly classified;
   - controlled operator error is returned.

5. Update existing suites
   - `tests/unit/contract-generation.test.ts`;
   - `tests/unit/legal-fact-derivation.test.ts`;
   - migration registration/prokind assertions;
   - targeted ESLint/typecheck/build validation.

## 9. Operational risks and mitigations

- **Branch contention**: fetch/rebase immediately before implementation; verify migration number again.
- **Historical hash-lineage mismatch**: governed migration runner may remain blocked locally; document exact LF-byte SHA-256 and idempotent application as done for `0241` if CTO permits the same local validation pattern.
- **Immutable rows**: never backfill locked rows into apparent compliance; supersede instead.
- **Document inventory count**: `createDraftContractAction` currently expects 49 template snapshots. Applicability filtering changes generated document count but should not change template snapshot capture count unless the legal inventory itself changes. Any inventory change requires CTO/Compliance approval.
- **Canonical-template ambiguity**: do not edit canonical legal text to resolve the walk-away term inconsistency without Compliance/counsel direction.
- **Shared synthetic DB**: local validation may mutate shared fixtures; disclose mutations in evidence.
- **Host-local files**: keep `next.config.ts`, `.tmp-*`, `node_modules.npm-partial/`, and `scripts/seed-debug.ts` out of commits.

## 10. Current implementation gate

This lane should not write production code for this batch until the coordinator stream confirms freeze closure or the CTO explicitly routes this as freeze-critical. The immediate next technical action after that gate is a fresh fetch/rebase, confirmation whether Compliance published its remediation specification, and conversion of this map into Commit A with focused failing tests first.
