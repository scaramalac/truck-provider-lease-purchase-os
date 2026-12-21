# Contract-Generation Remediation Specification — C-1, C-2, C-2A, H-0

**Lane:** Compliance  
**Status:** audit-only remediation specification; no product implementation is included or authorized by this file  
**Prepared:** 2026-12-17T00:03Z  
**Specification source state:** integration commit `6d23280f225b8438ed6e386be75b93fcd85ecf16`  
**Underlying audit:** `lane-evidence/compliance/compliance-audit.md`; finding sections at `lane-evidence/compliance/compliance-audit.md:102`, `:141`, `:205`, and `:237`  
**Fresh baseline evidence:** `contract-generation-remediation-baseline-probe.txt` and `contract-generation-remediation-baseline-probe-exit.txt`  
**Scope-currentness evidence:** `contract-generation-scope-diff-6d23280.txt`

## 0. Scope, currentness, and binding constraints

### 0.1 Currentness check

The compliance audit was packaged at integration commit `bd000d145525b82fc18cd132477232c0c5c72836`. The branch has since advanced through PF-RES remediation commits, but a file-scoped diff from that audited commit through `6d23280f225b8438ed6e386be75b93fcd85ecf16` for `lib/contracts`, `lib/actions/legal-workflow.ts`, `app/(authenticated)/lease-agreements`, `legal-package`, `lib/legal-workflow`, `lib/finance/equipment-group.ts`, and `lib/actions/lifecycle.ts` is empty (`contract-generation-scope-diff-6d23280.txt`). The contract-generation findings below therefore remain current at the specification source state. The fresh pure probe exited `0` and reproduced the baseline outputs quoted below.

This file does not reassess the PF-RES settlement findings. PF-RES closure after the audit is outside this assignment.

### 0.2 Assignment interpretation

The CTO accepted the audit findings and assigned Compliance an audit-only specification containing, for each finding:

1. the exact canonical requirement;
2. the exact derivation/rendering/data-artifact change required; and
3. the probe or probes that must flip.

This document is intentionally design-level but mechanically testable. It is not permission to implement. Product-engineer owns implementation after the freeze. Verification is the listed Compliance probes plus adversarial review.

### 0.3 Positive controls that must not be weakened

Implementation must preserve or strengthen all of these controls:

- exact-version ancillary consent lineage, including the consent evidence/lineage requirements in `lib/actions/ancillary.ts:348-405`;
- immutable template snapshots, payload hashes, generated artifact hashes, and package manifest hashes in `lib/contracts/generation.ts:24-37` and `lib/contracts/generation.ts:198-235`;
- append-only audit/event evidence for consequential actions;
- synthetic/nonexecution posture, provisional signature eligibility, and independent-attorney/counsel blocking controls;
- the existing related-party logical guards in `lib/contracts/field-dictionary.ts:216-222` and the execution-blocking related-party matrix constraint in `db/migrations/0096_related_party_financing_control_matrix.sql:7-42`;
- the PF-RES settlement remediation controls added after the audit.

No remediation below may convert a synthetic preview into a production execution capability, remove counsel review, or treat management checkbox input as contractor consent.

### 0.4 Canonical test fixtures used by the probes

The following fixture values are part of this specification so that pass/fail is reproducible rather than rhetorical.

**Fixture F-ACC — canonical accelerated ownership transaction**

- documented vehicle purchase cost: `$51,080.00` (`5,108,000` cents), supported by invoice-equivalent evidence;
- documented pre-sale reconditioning cost: `$3,000.00` (`300,000` cents), supported by invoice-equivalent evidence;
- documented acquisition-cost basis: `$54,080.00` (`5,408,000` cents);
- fixed markup: exactly 25%, `$13,520.00` (`1,352,000` cents);
- cash price: `$67,600.00` (`6,760,000` cents);
- weekly payment: `$650.00` (`65,000` cents); payment count: `104`; scheduled payments: `$67,600.00`;
- down payment: `$0`; startup deferral: exactly `2` weeks, deferred and added to the end; financing charge: `$0`; residual/balloon: `$0`; purchase-option amount: `$0`;
- no optional ancillary service elections unless a test fixture explicitly creates signed affirmative election rows.

This fixture is intentionally internally exact: `65000 * 104 = 6760000`, and `5408000 + 5408000/4 = 6760000`.

**Fixture F-WALK — canonical no-purchase-right walk-away lease**

- transaction type: walk-away lease;
- weekly walk-away payment: `$750.00`; maximum lease term: `3 years`; down payment: `$0`;
- no ownership, equity, purchase price, total-cost-to-own, purchase-option price, residual obligation, financing charge, or purchase-credit representation;
- no separate purchase-option schedule reference unless a test explicitly supplies a complete exact schedule identity, version, and hash.

**Fixture F-RP — complete related-party fixture**

- exactly one financing structure selected by the contractor-facing election artifact;
- the selected provider identity and address populated;
- every TP-LP-048 fact row populated with yes/no/percentage facts, evidence source, evidence date, and evidence-document reference;
- no unknown related-party facts;
- immutable canonical matrix artifact hash recomputed and embedded in the transaction package.

## 1. C-1 — Consent-bound applicability and election derivation

### 1.1 Exact canonical requirement

The controlling document text is already present in the legal package; the defect is machine derivation and package selection.

1. TP-LP-036 requires affirmative yes/no service election rows personally marked by the contractor, an exact pricing-version identifier and content hash, cancellation/withdrawal mechanics, and it states that blank, pre-marked, default, or bundled elections are invalid; no ancillary service charge may be imposed unless traceable to a signed affirmative row. See `lane-evidence/compliance/canon-extracts.txt:151-167`.
2. TP-LP-008 states that the maintenance account is part of the program at `$0.12` per total mile; if a versioned program variant makes it optional instead, that variant must be expressly marked and recorded on a signed affirmative TP-LP-036 row, and no reserve charge may be imposed without it. See `lane-evidence/compliance/canon-extracts.txt:103` and the static parity expectation at `tests/unit/legal-parity.test.ts:1199-1205`.
3. TP-LP-009 is the always-on tire reserve at `$0.018` per total mile. It is not a management or contractor optional checkbox. See `lane-evidence/compliance/canon-extracts.txt:114-123`.
4. TP-LP-010 is “NOT USED” as an operative security escrow. Because the controlled form says it is retained in the package as regulatory framework documentation only, the conformant transaction treatment is reference-only/non-signature inclusion, never conditional operative inclusion or deduction authorization. See `lane-evidence/compliance/canon-extracts.txt:146-147`.
5. TP-LP-004 and TP-LP-040 require mutually exclusive ownership-path treatment: accelerated ownership and walk-away lease cannot both be selected for the same equipment at the same time. See `lane-evidence/compliance/canon-extracts.txt:39` and `tests/unit/legal-parity.test.ts:856-888`.
6. Trigger-dependent forms are future lifecycle artifacts until the authoritative lifecycle event exists; initial generation must not silently fabricate those events.

### 1.2 Verified current machine behavior

These facts were reverified at the specification source state by the fresh baseline probe:

- The generation-time mapper `legalFactsFromContractPayload` hard-codes `walkawaySelected: true`, passes management reserve/security booleans directly into facts, adds fuel/insurance slugs from management checkboxes, and always uses `triggerEvents: []` (`lib/contracts/document-selection.ts:28-52`).
- Package generation uses that separate simplified mapper through `selectApplicableContractDocuments` (`lib/contracts/document-selection.ts:55-74`), while the later workflow checklist uses a different authoritative database deriver (`lib/legal-workflow/fact-derivation.ts:128-135`). This is a split-brain derivation design.
- The preparation UI exposes preselected/default election checkboxes: all four insurance elections default checked, maintenance reserve default checked, tire reserve default unchecked, security escrow default checked, and fuel unchecked (`app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:145-155`).
- Fresh `APPLY-1` output for an accelerated transaction still reports `walkawaySelected:true`, `securityEscrowRequired:true`, insurance optional-service slugs despite no signed ancillary elections, and `triggerEvents:[]` (`contract-generation-remediation-baseline-probe.txt`).
- Fresh `APPLY-1` output includes TP-LP-004 as applicable/optional, TP-LP-010 as applicable/conditionally required, includes the walk-away addendum and security escrow agreement in a 29-document accelerated package, and omits the tire reserve agreement.
- Fresh `RESERVE-ELECT-1` output shows TP-LP-008’s `[standard / optional]` election line still unresolved.
- Generation writes artifacts first and only afterward synchronizes the authoritative checklist (`lib/contracts/generation.ts:284-305`); generated documents are then linked into `awaiting_internal_approval` without checking that the same authoritative resolution considered them applicable.

### 1.3 Required derivation, data-artifact, and rendering changes

**C1-R1 — One authoritative applicability path.** Package generation must use the same authoritative fact derivation as the legal workflow checklist. The generation path must not use a separate heuristic payload mapper. If a pure/test adapter remains for rendering, it must be a thin adapter over the same fact object and must be tested for exact equality against the authoritative deriver for the same transaction.

**C1-R2 — Canonical reserve facts.** The authoritative deriver and any pure adapter must implement:

- `maintenanceReserveRequired = true` for the canonical standard maintenance-reserve program. A future optional variant is permissible only when represented in a versioned counsel-approved program configuration; under that variant, the fact is true only with a signed affirmative TP-LP-036 election row. A management boolean is never evidence.
- `tireReserveRequired = true` unconditionally for the covered equipment transaction. There is no tire-reserve elective boolean.
- `securityEscrowRequired = false` as an operative-program fact. TP-LP-010 must not be generated as a signature-required/conditional operative agreement. Any package inclusion must be an unconditional reference-only copy whose blanks are classified nonoperative/reference material, not transaction inputs.

**C1-R3 — Signed optional-service facts.** `optionalServiceSlugs` may contain only service keys evidenced by affirmative `contractor_service_elections` rows with exact price-version identity/hash and required consent lineage. Management booleans for fuel or insurance must not add slugs. Insurance applicability may use a dedicated signed insurance-election artifact if product-engineer creates one, but that artifact must meet the same exact-version/consent standard; the current unchecked management checkbox representation is not sufficient.

**C1-R4 — Ownership path mutual exclusivity.** `walkawaySelected` must be derived as `transactionType === 'walkaway_lease'`, not hard-coded. For accelerated ownership it is false and TP-LP-004 is not applicable/generated. For walk-away it is true and the package must use coherent walk-away economics under C-2.

**C1-R5 — Trigger-event congruence.** Initial package selection and workflow checklist derivation must consume the same lifecycle-event source. `equipment_delivery_event`, `final_settlement_event`, and `successful_payoff_or_title_transfer_event` forms remain `not_yet_applicable` until the corresponding authoritative lifecycle event exists. An empty event set is valid for initial generation; a fabricated or assumed event is not.

**C1-R6 — Generation/checklist congruence.** `generatePopulatedContractPackage` must not link a generated artifact into the legal checklist unless the authoritative resolution marks that document applicable for this transaction. Conversely, every applicable generated contractor-facing document must link exactly once. `not_applicable`, `not_yet_applicable`, and `awaiting_information` documents must never be promoted to `awaiting_internal_approval` merely because a generated row exists.

**C1-R7 — No preselected/default election UI.** The preparation form must remove contractor-consent election checkboxes or render evidence-derived election state read-only. In particular, the current hard-coded `defaultChecked={... ?? true}` insurance/maintenance/security patterns must not remain. Ancillary election state shown to management must be sourced from signed rows, not editable generation input.

**C1-R8 — TP-LP-010 metadata and package treatment.** Implement the controlled form’s own retention rule as reference-only/non-signature inclusion. Versioned manifest metadata must make TP-LP-010 an informational/reference artifact applicable independently of the operative `securityEscrowRequired` fact. It must not carry `operative legal agreement`/signature-required semantics or deduction-authorization effect in the generated transaction package, must not vary with any management checkbox, must not be selected for electronic signature, and must be excluded from pre-signing material-blank enforcement except for verifying that the NOT USED/reference-only control text itself is intact.

### 1.4 Probes that must flip

| Probe | Current failing baseline | Required pass condition |
|---|---|---|
| `APPLY-1` accelerated/no-election fixture | Facts contain `walkawaySelected:true`, `securityEscrowRequired:true`, insurance slugs, and empty lifecycle events; TP-LP-004 and TP-LP-010 are applicable/generated; TP-LP-009 omitted. | For F-ACC with no signed ancillary rows, the named fact values are exactly `walkawaySelected:false`, `maintenanceReserveRequired:true`, `tireReserveRequired:true`, `securityEscrowRequired:false`, and `optionalServiceSlugs:[]`. TP-LP-004 absent; TP-LP-008 and TP-LP-009 present as required; TP-LP-010 present exactly once as a non-signature reference artifact independent of inputs and never operative; TP-LP-034 absent. |
| `APPLY-C1-ELECTED` signed-election variant | Not presently meaningful because management booleans can manufacture slugs. | A fixture with only signed affirmative `eld_service` election yields `optionalServiceSlugs:['eld_service']`; TP-LP-037 is applicable; TP-LP-012 and TP-LP-034 remain not applicable unless their own signed service-specific artifacts exist. |
| `APPLY-C1-CONGRUENCE` generation/checklist integration | Generated package and authoritative checklist can diverge because two derivation paths exist. | For every generated contractor-facing slug, authoritative resolution status is `applicable`; for every authoritative applicable contractor-facing required/conditional/optional/informational slug, exactly one generated document exists. No generated row is linked from `not_applicable`, `not_yet_applicable`, or `awaiting_information`. |
| `APPLY-C1-WALK` walk-away fixture | TP-LP-004 is included even for accelerated transactions and accelerated economics contaminate walk-away rendering. | F-WALK yields `walkawaySelected:true`, includes TP-LP-004, excludes accelerated ownership/purchase artifacts that do not apply, and does not represent both tracks as selected. |
| `RESERVE-ELECT-1` | `[standard / optional]` remains unresolved and tire/security are checkbox-derived. | Canonical F-ACC renders TP-LP-008 as standard with no unresolved `[standard / optional]` marker; TP-LP-009 is always included; no operative TP-LP-010 signature artifact exists. |
| `UI-C1-NO-DEFAULTS` static/browser probe | Insurance/maintenance/security checkboxes are preselected or management-editable. | No contractor-consent checkbox is preselected or editable as generation input. Evidence-derived election state may be displayed read-only. Static scan must find no `defaultChecked={... ?? true}` on those election inputs. |

**Pass means all rows pass together.** Partially fixing the walk-away hard-code while leaving checkbox-derived insurance or security escrow is not closure.

## 2. C-2 — Canon-conformant equipment economics and exact 25% markup

### 2.1 Exact canonical requirement

1. TP-LP-005/032 require the cash price to equal documented acquisition cost plus a visible fixed markup of exactly 25%. Documented acquisition cost is the documented vehicle purchase cost plus documented pre-sale reconditioning cost, each evidenced by invoices or equivalent records retained in the transaction file. The markup must appear as a distinct visible dollar line and cannot be hidden in the payment stream or financing charge. See `lane-evidence/compliance/canon-extracts.txt:7-19` and `lane-evidence/compliance/canon-extracts.txt:35`.
2. Finance-charge equivalent is `$0`; stated interest/finance charge is `$0`; residual/balloon is `$0`; purchase-option price is `$0`; no further amount is required to acquire title beyond scheduled payments and itemized government charges.
3. Startup treatment is fixed: the first two weekly payments are deferred, not waived, with no interest/penalty/administrative fee, and are added to the end. Eight-week or zero-week variants are not supported by the current canon. See `lane-evidence/compliance/canon-extracts.txt:23-27` and `lane-evidence/compliance/canon-extracts.txt:43`.
4. Accelerated ownership and walk-away lease are different structures. Walk-away does not create ownership/equity/purchase rights unless a separate exact purchase-option schedule is attached and signed; otherwise it must not render purchase-price/total-cost-to-own/ownership completion language as operative terms. See `lane-evidence/compliance/canon-extracts.txt:39-51`.
5. The exact payment arithmetic must be internally consistent and reproducible. Existing machinery already contains the exact 25% constant and cent-exact divisibility rule at `lib/finance/equipment-group.ts:50-77`, but contract generation and purchase-schedule creation do not use it.

### 2.2 Verified current machine behavior

- The preparation form defaults to purchase price `$45,000`, weekly payment `$650`, residual `$1`, financing charge `$22,601`, nominal financing-rate input `43.5789%`, and editable startup deferral weeks (`app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:134-144`).
- Validation accepts those values because it requires only arithmetic reconciliation of a nonzero finance charge; it does not require canonical zero finance/residual/purchase-option economics (`lib/contracts/field-dictionary.ts:223-229`). It also permits startup deferral `0` through `8` (`lib/contracts/field-dictionary.ts:203-208`).
- Fresh `FIN-1` output shows no validation errors for UI-default economics, while fixed template lines still say finance charge `$0` and purchase option `$0`; the generated control section simultaneously reports financing charge `$22,601.00` and nominal rate `43.5789%`.
- Fresh `MARKUP-1` output is `[]`: the transaction field dictionary has no acquisition, markup, or reconditioning keys. Fresh `MARKUP-2` output classifies the acquisition-cost blank as `intentional_future_event`, not a pre-signing missing input.
- Fresh `STARTUP-1` evidence in the prior probe remains valid because rendering rewrites fixed two-week text for non-2 values (`lib/contracts/rendering.ts:198-258`).
- `createPurchaseScheduleAction` still accepts raw agreed value, initial payment, weekly payment, financing charge, purchase option, residual obligation, and deferral inputs and allocates them without enforcing canonical acquisition-cost plus exact-25% pricing (`lib/actions/lifecycle.ts:285-312`). In-house financing requires an acquisition record, but does not validate that sale price equals canonical acquisition basis plus exactly 25%.
- The acquisition table already carries useful cost columns (`auction_purchase_price_cents` and `reconditioning_repairs_cents`) and a market-valuation relation (`db/migrations/0092_equipment_group_financing_portfolio.sql:20-45`), but it does not itself prove invoice-equivalent evidence or bind those fields into contract generation.

### 2.3 Required derivation, data-artifact, and rendering changes

**C2-R1 — Evidence-bound acquisition-cost object.** Every canonical equipment transaction payload must carry, or reference immutably, the following transaction-specific facts:

- equipment unit identity;
- documented vehicle purchase cost in integer cents;
- documented pre-sale reconditioning cost in integer cents;
- evidence document/reference identifiers sufficient to retrieve the invoice or equivalent record for each cost;
- independent valuation/appraisal source, date, amount, and evidence reference where the template requires it;
- derived acquisition-cost basis, markup rate, markup amount, and cash price.

The canonical derivation is exactly:

```text
documentedAcquisitionCostBasisCents
  = documentedVehiclePurchaseCostCents + documentedPreSaleReconditioningCostCents

fixedProgramMarkupAmountCents
  = documentedAcquisitionCostBasisCents / 4

cashPriceCents
  = documentedAcquisitionCostBasisCents + fixedProgramMarkupAmountCents
```

The basis must be divisible by four cents exactly; otherwise generation and schedule creation fail closed. Do not use the Equipment Group model’s valuation-derived fallback purchase price for contracts: canon requires documented vehicle purchase cost evidence. The existing constant/arithmetic at `lib/finance/equipment-group.ts:50-77` may be reused only after enforcing evidence-backed actual cost inputs.

**C2-R2 — Purchase price is derived, not free input.** Remove purchase price as a user-entered economic input. The payload/rendering field `purchasePriceCents` may remain only as a derived value exactly equal to `cashPriceCents`. The UI must display the acquisition-cost derivation read-only. Any missing evidence reference, non-divisible basis, arithmetic mismatch, or manual override attempt is a validation failure.

**C2-R3 — Canonical zero-charge/zero-residual economics.** Validation must require, for canonical accelerated ownership:

- `financingChargeCents = 0`;
- `nominalAnnualFinancingRatePercent` absent/removed or fixed at `0` and never rendered as a transaction disclosure input;
- `residualAmountCents = 0`;
- purchase-option amount/type represented as fixed `$0` full-amortization, not free text;
- down payment amount explicit and consistently disclosed; zero is the program baseline, and any transaction-specific initial/principal credit must be exact, evidence-bound, and included in the same arithmetic rather than treated as an unlabeled fee;
- `downPaymentCents + weeklyPaymentCents * paymentTermWeeks + residualAmountCents = cashPriceCents` exactly.

The old reconciliation rule at `lib/contracts/field-dictionary.ts:226-229` is insufficient and must be replaced, not merely supplemented.

**C2-R4 — Fixed startup deferral.** Remove startup deferral as a variable contract input. The canonical payload/schedule value is a derived constant exactly equal to `2`. Validation must reject any attempt to supply another value. Rendering must not rewrite “first two” to “first N”; fixed template language and payment schedule arithmetic must both say exactly two and show those payments added to the end.

**C2-R5 — Wire purchase-schedule creation to the same canonical object.** `createPurchaseScheduleAction` must reject nonzero financing charge, purchase-option amount, residual obligation, prepayment penalty, or non-2 deferral for canonical program schedules. It must require the same acquisition-cost object/record, verify same equipment unit, and enforce exact equality among agreed value, canonical cash price, payment stream, down payment, and residual. It must not allocate a level-payment schedule whose total contradicts the cash price.

**C2-R6 — Acquisition and markup rendering.** Populate all acquisition-cost, valuation, reconditioning, markup, and exact-25% lines in TP-LP-005/032 and all cross-referencing disclosures. The transaction control section must report the same values and must not simultaneously report a nonzero financing charge or nominal financing-rate input. Fixed `$0` finance-charge/purchase-option template lines must remain `$0` and be consistent with the control section.

**C2-R7 — Walk-away coherent rendering.** Introduce an explicit walk-away structure discriminator before rendering:

- `no_purchase_right`: no purchase price, ownership-completion amount, residual, financing charge, purchase-option price, equity, purchase credit, or total-cost-to-own representation;
- `separate_purchase_option`: allowed only if a complete separate exact purchase-option schedule artifact identity/version/hash, amount or closed-form formula, payment-credit/payoff method, and title-transfer procedure are present before signing.

For F-WALK (`no_purchase_right`), validation must reject ownership economics inherited from the accelerated track. Rendering must fix the current duplicated unit output exemplified by `24 months months` and must not use accelerated ownership totals in the driver-facing disclosure.

**C2-R8 — Field mapping and cross-document consistency.** Update `DOCUMENT_FIELD_MAPPINGS` and cross-document consistency checks so acquisition-cost basis, reconditioning cost, markup amount/rate, cash price, zero finance/residual/purchase-option, fixed two-week deferral, payment count, and walk-away structure are shared consistently across TP-LP-003/005/021/032/038/039 and the walk-away documents. Current mappings omit acquisition/markup entirely (`lib/contracts/rendering.ts:86-110`).

### 2.4 Probes that must flip

| Probe | Current failing baseline | Required pass condition |
|---|---|---|
| `FIN-1` | UI-default economics validate with `[]`; fixed template `$0` lines coexist with generated `$22,601`/`43.5789%` control lines. | The old UI-default nonzero fixture must fail validation. F-ACC validates with `[]`; every finance-charge/residual/purchase-option representation is `$0`; no nonzero financing charge or nominal annual financing-rate input appears anywhere in generated artifacts. |
| `MARKUP-1` | Field keys matching acquisition/markup/reconditioning: `[]`. | Field dictionary/payload exposes evidence-bound acquisition cost, reconditioning cost, valuation evidence, markup rate/amount, and cash-price derivation keys or immutable object references. Static output is non-empty and exact. |
| `MARKUP-2` | Acquisition-cost blank is classified `intentional_future_event` and not hard-fail. | Missing acquisition evidence/cost/reconditioning/valuation/markup values are pre-signing missing inputs and hard-fail generation. In complete F-ACC, TP-LP-005/032 render `$54,080.00` basis, `$13,520.00` markup, exactly 25%, and `$67,600.00` cash price with no blanks. |
| `STARTUP-1` | An 8-week deferral can be accepted/rendered while fixed text says two weeks. | Any value other than exactly `2` fails validation/generation. Generated text and ledger math consistently describe two deferred payments added to the end. |
| `WALK-1` | Walk-away fixture with purchase price `$45,000`, residual `$1`, and ownership-completion type validates with `[]`; driver disclosure renders total cost to own; term renders `24 months months`. | That contaminated walk-away fixture fails validation. F-WALK validates and renders no purchase right/equity/purchase-option/residual/finance-charge/total-cost-to-own representation; the duplicated unit string is absent. A separate-purchase-option variant missing exact schedule identity/version/hash fails closed. |
| `PURCH-C2-SCHEDULE` lifecycle integration | Raw nonzero residual/finance/purchase-option schedules can be inserted and allocated. | Canonical F-ACC purchase schedule is created only when equipment, acquisition evidence, cash price, payment stream, zero residual/finance/purchase option, and two-week deferral all match. Mutating any one value causes rejection and no schedule/installment rows. |
| `PURCH-1` payoff arithmetic | Existing probe demonstrates a `$0.50` residual payoff remainder under noncanonical economics. | After all 104 canonical payments, remaining principal and remaining contractual obligation are exactly zero, `fullyPaid:true`, and there is no residual/balloon/purchase-option row. |

## 3. C-2A — Material unresolved blanks and signing-readiness gate

### 3.1 Exact canonical requirement

A generated transaction-specific signing package must be complete for every fact required before signing. Intentional blanks are permissible only when they are truly future-event or signature-completion fields. Material pre-signing blanks are not cosmetic; they are generation/readiness blockers.

At minimum, the following must never remain blank or unresolved in a signing-ready package:

- TP-LP-001 initial term and transaction dates;
- TP-LP-004 applicability/election markers;
- TP-LP-032 acquisition cost, valuation, reconditioning, exact markup, cash price, zero finance/residual/purchase-option terms;
- TP-LP-011 insurer, policy/certificate facts, exact cost, deductible, coverage dates, loss payee, cancellation rights, and affirmative election status;
- TP-LP-036 service name, yes/no election, exact pricing-version identifier/content hash, recipient, price, cancellation mechanics, and effective date;
- TP-LP-040 exactly-one financing-structure election and TP-LP-048 matrix artifact identity/version/hash;
- TP-LP-048 ownership/control/support/guarantee/family-proxy-nominee/decision-independence rows and fact source/date.

### 3.2 Verified current machine behavior

- Fresh `UNRESOLVED-1` output for the selected 29-document package is `total:230`, `missingTransactionInput:0`, `intentionalFutureEvent:117`, `unresolvedLegalOrBusiness:113`. The raw `113` is overinclusive because legitimate signature/future blanks can be misclassified, but the zero count of missing transaction inputs is false assurance: material acquisition, insurance, election, pricing-version, term, and matrix facts are unresolved without hard-failing.
- Generation hard-fails only `missing_transaction_input` entries (`lib/contracts/generation.ts:198-199`). `unresolved_execution_blocker_count` and future-event counts are written as manifest metadata but do not block (`lib/contracts/generation.ts:221-225`).
- Synthetic signing preparation selects generated signature documents in `awaiting_internal_approval`, `approved_for_presentation`, or `ready_for_signature` and then bulk-promotes them to `ready_for_signature` (`lib/actions/legal-workflow.ts:101-121`). It performs no unresolved-field query and requires no separate document-presentation approval decision.
- Template snapshot capture joins only `current_version_id` and does not verify approval/counsel-review state (`lib/contracts/generation.ts:24-37`). This is acceptable for draft preview only because global synthetic/nonexecution controls remain; it is not sufficient evidence of signing readiness.
- Fresh targeted baseline examples remain unresolved: TP-LP-001 initial term, TP-LP-032 acquisition/valuation/reconditioning, TP-LP-011 physical-damage election/cost/deductible, TP-LP-040 option rows and matrix hash, and TP-LP-048 fact rows.

### 3.3 Required derivation, data-artifact, and rendering changes

**C2A-R1 — Explicit pre-signing blocker classification.** Extend unresolved-field classification so every entry carries a deterministic blocking scope. Minimum semantics:

- `pre_signing_material`: transaction-specific facts needed before contractor presentation/signature; generation must fail if any exists;
- `future_event_or_signature_completion`: intentionally blank because the event/signature occurs later; generation may proceed but readiness rules must not treat it as a material omission;
- `counsel_or_business_decision_blocker`: unresolved legal/business choice; a synthetic draft may carry the blocker only with explicit nonexecution labeling, and synthetic signing readiness must always fail while any such blocker is present.

Existing regex-only classification may remain as a convenience, but material canonical fields must be mapped explicitly rather than inferred only from placeholder shape.

**C2A-R2 — Generation hard-fail.** Generation must hard-fail before writing final generated artifacts if any populated document has `pre_signing_material` unresolved entries. `counsel_or_business_decision_blocker` entries must never be stored merely as inert metadata: they must prevent signing readiness even when generation of a clearly synthetic draft is allowed. Every generation/readiness failure must name document identifier/slug, line, field key when known, and blocker classification.

**C2A-R3 — Correct scanner classification for known material lines.** At minimum, the lines enumerated in section 3.1 must classify as pre-signing material when blank. The acquisition-cost line must no longer be classified as a future event. TP-LP-036 exact version/hash lines, TP-LP-011 cost/deductible/election lines, TP-LP-040/048 matrix rows, and TP-LP-001 initial term must not be invisible in the non-hard-fail lane.

**C2A-R4 — Signing-readiness database gate.** `prepareSyntheticSigningPackageAction` must query the generated document/assembly unresolved metadata and refuse to create an envelope if any document selected for signature has a pre-signing material or legal/business blocker. The gate must be enforced in the database transaction before state transitions or envelope creation, not merely in UI copy.

**C2A-R5 — No bulk promotion without presentation approval.** `awaiting_internal_approval` must not be included in the signing-ready population. Only documents explicitly transitioned to `approved_for_presentation` by a recorded management/synthetic-review approval action may become `ready_for_signature`. That action must record actor, timestamp, decision, generated artifact hash, template version/snapshot identity, and unresolved-field certification. It is a harness-fidelity control only and must not be labeled independent attorney approval.

**C2A-R6 — Template/version approval evidence boundary.** Draft generation may continue to capture current versions for synthetic preview. Signing readiness, however, must expose and enforce the applicable approval state required by the workflow: if the template/version or transaction package requires counsel review, readiness remains blocked until the required approval object exists. Synthetic acknowledgement cannot masquerade as counsel approval.

### 3.4 Probes that must flip

| Probe | Current failing baseline | Required pass condition |
|---|---|---|
| `UNRESOLVED-1` | 29-document package reports `missingTransactionInput:0` and `unresolvedLegalOrBusiness:113`; raw unresolved blockers do not hard-fail. | Complete canonical fixture reports `preSigningMaterial:0` and `legalBusinessBlockers:0`; intentional future/signature blanks may remain and are counted separately. Raw total unresolved count is not itself the target. |
| `UNRESOLVED-C2A-TARGETS` | Acquisition, TP-LP-011 cost/deductible, TP-LP-036 version/hash, TP-LP-040/048 matrix, TP-LP-001 term, and applicability markers escape hard-fail classification. | Deleting each targeted fact in turn produces a generation failure naming that document/field before artifacts are committed. Each blank is classified pre-signing material, not future-event. |
| `GEN-C2A-HARDFAIL` | Generation can complete with unresolved blocker counts stored only as metadata. | Injecting one pre-signing material blank causes zero generated document rows/zero package manifest commit for that attempt, or a transaction rollback equivalent; no partial signing package is visible. |
| `SIGN-C2A-GATE` | Management acknowledgement bulk-promotes eligible `awaiting_internal_approval` documents to `ready_for_signature` without unresolved checks. | With any unresolved material blocker, the action throws/redirects controlled error and creates no envelope, no recipient rows, and no `ready_for_signature` transitions. With a complete package but no explicit presentation approval, `awaiting_internal_approval` documents are not selected or promoted. |
| `SIGN-C2A-APPROVAL-AUDIT` | No separate presentation approval artifact exists. | Successful synthetic readiness requires explicit approval rows tied to artifact hashes/template snapshot IDs and emits append-only events. The resulting envelope remains synthetic/nonproduction. |

## 4. H-0 — Evidentiary financing election and related-party artifacts

### 4.1 Exact canonical requirement

1. Contractor must select exactly one equipment structure in writing: contractor-owned equipment, independent third-party equipment financing, or Equipment Group LLC in-house financing. No box is pre-selected. Compensation or program terms may not be conditioned on which option is elected. See `tests/unit/legal-parity.test.ts:856-888`.
2. Equipment Group LLC is not represented as independent merely because it is a separate LLC. The actual ownership, management, control, financing-support, guarantee, family/proxy/nominee, conflict, and decision-independence matrix must be attached before execution. Unknown facts block execution. See `lane-evidence/compliance/canon-extracts.txt:231-235`.
3. TP-LP-048 is fact-neutral, execution-blocking when incomplete, states verified facts only, and never asserts independence without evidence. It must include row-level legal name, role, ownership percentage/type, overlapping officer/director/manager positions, financing support, guarantees, family/proxy/nominee relationships, decision-independence facts, and source/date for each fact. See `tests/unit/legal-parity.test.ts:1165-1196`.
4. CDM-002 requires a written factual ownership/control matrix, supporting evidence, counsel go/no-go review, and documented conditions before independence representations or execution. CDM-003 remains relevant to conditional-sale/recharacterization and financing-cost disclosures for C-2.

### 4.2 Verified current machine behavior

- The transaction payload contains only `lessorIndependenceConfirmed`, `financingProviderType`, and free-text `relatedPartyRelationshipSummary` for this domain (`lib/contracts/field-dictionary.ts:127-129`). Fresh `REL-1` confirms that the only matching ownership/control/matrix/guarantee/independence payload key is `lessorIndependenceConfirmed`.
- Validation has useful but insufficient logical consistency checks: Equipment Group cannot be labeled independent, independent financing cannot name Equipment Group, and in-house financing cannot use an independence disclaimer (`lib/contracts/field-dictionary.ts:216-222`).
- Fresh `REL-1` output shows TP-LP-040 option A/B/C rows still blank/unselected, the TP-LP-048 completed-version/hash line blank, and the TP-LP-048 mandatory row entirely blank.
- A governance related-party matrix exists with tri-state facts, ownership percent, evidence source/date/document, counsel review status, and execution-blocking enforcement (`db/migrations/0096_related_party_financing_control_matrix.sql:7-42`; update path `lib/actions/governance.ts:231-276`). However it is not transaction-scoped, not immutable/versioned as a TP-LP-048 artifact, not hash-bound into contract generation, and does not prove exactly one contractor financing election.
- Equipment Group accounting uses synthetic surrogate actors; this remains a nonproduction control and must not be used as evidence of human accounting authorization.

### 4.3 Required derivation, data-artifact, and rendering changes

**H0-R1 — Contractor-facing financing-election artifact.** Introduce a transaction-scoped contractor financing-election artifact/object with at least:

- contract instance, contractor identity, and equipment identity;
- exactly one structure enum: `contractor_owned`, `independent_third_party_financing`, or `equipment_group_in_house`;
- affirmative contractor action evidence equivalent in strength to the ancillary consent controls: actor/session, typed or signed affirmation, timestamp, exact artifact/template version, canonical payload hash, and evidence reference;
- selected provider legal name/address/email where applicable;
- no preselected default state;
- immutable supersession/correction lineage if the election changes before signing.

Management input may prepare noncontract draft data but must never be represented as the contractor election. Package generation must consume the contractor-facing artifact rather than the current management enum/boolean/free-text trio, and generation validation must fail until exactly one matching artifact exists. A contractor may still decline or correct the final package before signature through the supersession/correction lineage, but an unselected management draft may not become a signing package.

**H0-R2 — Transaction-scoped TP-LP-048 matrix artifact.** Use the governance matrix as a source of facts, but create an immutable transaction-scoped canonical matrix artifact containing rows for the carrier, Equipment Group LLC where relevant, the financing provider/lessor, owners/officers/managers/control persons, guarantors, and any family/proxy/nominee relationships. Each row must carry:

- legal name and role;
- ownership percentage/type in each related entity;
- officer/director/manager overlap;
- financing support and guarantees given/received;
- family/proxy/nominee facts;
- decision-independence facts identifying who directs leasing, pricing, credit, and disposition decisions;
- evidence source, evidence date, evidence document/reference ID, and counsel review status;
- execution-blocking status.

The artifact must have canonical JSON or equivalent deterministic serialization and a SHA-256 content hash. The contract payload must store artifact ID/version/hash, not free text. Rendering must recompute or verify the hash before presentation/signing.

**H0-R3 — Unknowns and independence logic.** Any null/unknown mandatory fact, missing evidence reference, missing evidence date/source, or unapproved/rejected counsel review keeps execution blocked. Equipment Group in-house financing can never render as independent. Independent third-party financing may render independence language only when the completed matrix evidence supports it and required counsel approval exists. Logical string checks are necessary but not sufficient.

**H0-R4 — TP-LP-040 rendering.** The generated TP-LP-040 artifact must show exactly one selected option and populate the corresponding owner/provider/Equipment Group legal name and address. The other two options must be visibly unselected. The TP-LP-048 reference line must contain exact artifact identifier/version and full content hash, not the current free-text summary. A no-selection or multiple-selection state fails validation/generation/signing.

**H0-R5 — TP-LP-048 rendering.** Every mandatory row field must be populated. “Unknown” is not a completion value; it is an execution-blocking fact state. Contractor receipt acknowledgment must remain receipt-only and must not waive rights.

**H0-R6 — Signing/execution verification.** Before signing readiness, verify all of the following in one transaction:

1. exactly one affirmative contractor financing election exists for the transaction;
2. its artifact hash/version matches the rendered TP-LP-040 content;
3. the related-party matrix artifact hash/version matches the rendered TP-LP-040/048 references;
4. mandatory matrix facts are complete, evidenced, and execution-unblocked only in accordance with the database constraint;
5. financing-provider type, provider identity, ownership structure facts, and derived manifest facts are mutually consistent.

Any mismatch fails closed and leaves synthetic execution blocked.

### 4.4 Probes that must flip

| Probe | Current failing baseline | Required pass condition |
|---|---|---|
| `REL-1` | Option A/B/C rows remain `[ ]` with blank legal names/addresses; matrix version/hash is `[____]`; TP-LP-048 mandatory row is blank; payload keys expose only `lessorIndependenceConfirmed`. | Complete F-RP renders exactly one selected option with populated identity/address, exact TP-LP-048 artifact version/hash, and fully populated TP-LP-048 rows. Payload exposes election artifact ID/hash and matrix artifact ID/hash or equivalent immutable references. |
| `REL-H0-MANAGEMENT-TEXT` | Management enum/boolean/free text is enough to validate and render. | A payload lacking the contractor election artifact or matrix artifact fails validation even if the legacy enum/boolean/free-text values are present. Management text is never rendered as contractor election evidence. |
| `REL-H0-EXACTLY-ONE` | No machine enforcement of exactly one contractor-selected option exists. | No-selection, multiple-selection, mismatched equipment/contractor, or management-only selection fails before signing readiness. Exactly one affirmative artifact passes. |
| `REL-H0-HASH-TAMPER` | No hash binding exists. | Changing one byte in the canonical matrix or election artifact without updating the hash fails verification; updating the artifact correctly produces a new hash and requires re-render/re-approval before signing. |
| `REL-H0-UNKNOWN-BLOCKS` | Free text can assert independence without row-level facts. | Any unknown mandatory matrix fact or missing evidence source/date/document blocks signing readiness/execution even when the summary text is polished. Complete F-RP is the only passing shape. |
| `REL-H0-IN-HOUSE` | Existing string checks only partially prevent false independence. | Equipment Group in-house selection renders affiliation truthfully, never independence; independent-provider selection naming Equipment Group fails; TP-LP-028/040/048 facts are mutually consistent. |

## 5. Normative implementation data contract

This section is implementation-grade input for product-engineer. It defines the probe-visible logical fields and invariants that must exist after remediation. Physical persistence may use normalized tables or JSONB columns, but generation, manifest, validation, and test output must expose these logical fields exactly or expose mechanically traceable equivalents. If an implementation chooses different storage names, Compliance must be able to map them one-for-one without inference.

### 5.1 Payload versioning and authoritative objects

The transaction payload schema version must advance beyond `transaction-field-dictionary-v2-in-house-financing` (`lib/contracts/field-dictionary.ts:1`) to a canon-compliance version, for example `transaction-field-dictionary-v3-canon-compliance`. The payload must contain or reference these authoritative objects:

| Logical object | Required probe-visible key | Authority rule |
|---|---|---|
| applicability facts | `applicabilityFacts` | derived once from authoritative transaction/database evidence, never from management checkbox copies |
| ancillary election evidence | `ancillaryElectionEvidence[]` | exact signed contractor election lineage, not service slugs or booleans |
| accelerated economics | `acceleratedOwnershipEconomics` | required when and only when `transactionType='accelerated_lease_purchase'` |
| walk-away economics | `walkawayLeaseTerms` | required when and only when `transactionType='walkaway_lease'` |
| financing election reference | `financingElection` | immutable contractor artifact ID/version/hash |
| related-party matrix reference | `relatedPartyMatrix` | immutable transaction-scoped artifact ID/version/hash |

Exactly one of `acceleratedOwnershipEconomics` and `walkawayLeaseTerms` may exist. A walk-away payload must not carry purchase-price, residual, financing-charge, purchase-option, total-cost-to-own, equity, or purchase-credit facts. Current storage forces purchase economics into every transaction (`db/migrations/0072_transaction_specific_contract_generation.sql:18-23`); remediation must remove that coercion for new canonical rows rather than encoding forbidden walk-away economics as misleading zeros.

### 5.2 Canonical applicability fact object

Minimum logical shape:

```json
{
  "canonicalFactVersion": "contract-canonical-facts-v1",
  "transactionType": "accelerated_lease_purchase",
  "acceleratedSelected": true,
  "walkawaySelected": false,
  "maintenanceReserveRequired": true,
  "maintenanceReserveElectionMode": "standard_program",
  "tireReserveRequired": true,
  "securityEscrowRequired": false,
  "optionalServiceSlugs": [],
  "optionalServiceElectionEvidence": [],
  "lifecycleEventKeys": [],
  "canonicalJsonSha256": "<64 lowercase hex>"
}
```

Normative invariants:

1. `acceleratedSelected` XOR `walkawaySelected` is true and agrees exactly with `transactionType` and the contractor financing election artifact.
2. `tireReserveRequired` is always `true`; no payload key may unset it.
3. `securityEscrowRequired` is always `false` for operative applicability. Any TP-LP-010 inclusion is separately represented as `referenceOnlyDocument=true` and cannot alter this fact.
4. `maintenanceReserveElectionMode` is either `standard_program` or `optional_variant_elected`. The second value is legal only when the versioned program configuration expressly creates the optional variant and the signed TP-LP-036 election evidence exists. There is no `management_default` mode.
5. `optionalServiceSlugs` is sorted, unique, and exactly the set of service keys in `optionalServiceElectionEvidence`; no extra insurance, fuel, reserve, or escrow slug may be manufactured.
6. `lifecycleEventKeys` contains only authoritative lifecycle events already persisted for the transaction; it is never populated from desired applicability.
7. `canonicalJsonSha256` is the SHA-256 of deterministic canonical serialization. The package manifest must carry this hash and signing readiness must recompute it.

### 5.3 Ancillary election evidence rows

Each entry in `optionalServiceElectionEvidence` must have at least:

| Field | Type / exact requirement |
|---|---|
| `serviceKey` | exact catalog service key matching the generated document applicability key |
| `serviceCatalogId` / `priceVersionId` | organization-scoped UUIDs satisfying the election foreign keys in `db/migrations/0053_ancillary_revenue_optional_services.sql:60-87` |
| `priceVersionNumber` | positive integer; exact version shown to the contractor |
| `priceVersionHash` | exact `ancillary_service_price_versions.version_hash`; version identity/hash columns are defined at `db/migrations/0053_ancillary_revenue_optional_services.sql:26-58` |
| `electionId` | contractor service election row ID |
| `affirmativeElection` | literal `true`; false/null rows are not evidence |
| `electedAt` | exact timestamp shown in audit evidence |
| `consentEvidenceReferenceId` | non-null organization-scoped evidence reference |
| `termsDisclosureHash` | 64 lowercase hex SHA-256 of exact disclosed terms |
| `termsDisclosureCanonical` | immutable canonical content whose hash equals `termsDisclosureHash` |
| `electionRequestKey` | durable idempotency/request key matching consent evidence |
| `effectiveStart` / `effectiveEnd` | dates consistent with the evidence row; null end only where open-ended is canonically permitted |
| `cancellationProrationMethod` | exact enum from the price version |

These are not optional conveniences. The database already enforces immutable identity/pricing/consent lineage, exact canonical hash equivalence, contractor matching, request-key matching, and non-reuse across distinct election requests (`db/migrations/0170_ancillary_consent_lifecycle_hardening.sql:15-87`). Contract generation must consume that lineage rather than weakening it. Any management-entered coverage detail may supplement a row only after the signed election identity is independently established; it never substitutes for the election.

### 5.4 Accelerated ownership economics object

Minimum logical shape:

```json
{
  "economicsVersion": "accelerated-ownership-economics-v1",
  "documentedVehiclePurchaseCostCents": 5108000,
  "vehiclePurchaseEvidence": {
    "documentObjectId": "<uuid>",
    "evidenceType": "seller_invoice_or_equivalent",
    "evidenceDate": "YYYY-MM-DD",
    "evidenceReference": "<stable reference>"
  },
  "documentedReconditioningCostCents": 300000,
  "reconditioningEvidence": {
    "documentObjectId": "<uuid>",
    "evidenceType": "reconditioning_invoice_or_equivalent",
    "evidenceDate": "YYYY-MM-DD",
    "evidenceReference": "<stable reference>"
  },
  "valuationEvidence": {
    "documentObjectId": "<uuid>",
    "providerOrSource": "<nonempty>",
    "valuationDate": "YYYY-MM-DD",
    "valuationAmountCents": 6760000
  },
  "acquisitionCostBasisCents": 5408000,
  "markupPercentBasisPoints": 2500,
  "markupAmountCents": 1352000,
  "cashPriceCents": 6760000,
  "downPaymentCents": 0,
  "weeklyPaymentCents": 65000,
  "paymentCount": 104,
  "scheduledPaymentTotalCents": 6760000,
  "startupDeferralWeeks": 2,
  "financingChargeCents": 0,
  "nominalAnnualFinancingRatePercent": 0,
  "residualAmountCents": 0,
  "purchaseOptionAmountCents": 0,
  "canonicalJsonSha256": "<64 lowercase hex>"
}
```

Normative invariants:

1. All money values are nonnegative integer cents; no floating-point arithmetic is authoritative.
2. `acquisitionCostBasisCents = documentedVehiclePurchaseCostCents + documentedReconditioningCostCents` exactly.
3. `markupPercentBasisPoints` is fixed at `2500` (25%). If a future counsel-approved canon amendment changes it, the amendment must create a new economics version; this version may not silently accept another value.
4. `acquisitionCostBasisCents % 4 === 0`; `markupAmountCents = acquisitionCostBasisCents / 4` exactly. If the documented basis is not divisible by four cents, the transaction is invalid until evidence/economics are corrected; rounding is forbidden.
5. `cashPriceCents = acquisitionCostBasisCents + markupAmountCents` exactly. Cash price is never user-entered as an independent fact.
6. `downPaymentCents + (weeklyPaymentCents * paymentCount) + residualAmountCents = cashPriceCents` exactly.
7. `scheduledPaymentTotalCents = weeklyPaymentCents * paymentCount` exactly.
8. `financingChargeCents = 0`, `residualAmountCents = 0`, `purchaseOptionAmountCents = 0`, and `nominalAnnualFinancingRatePercent = 0` or omitted as a nonexistent rate; rendering may not print a nonzero financing/rate value anywhere.
9. `startupDeferralWeeks = 2` exactly. It is a derived fixed program fact, not an input. The first two weekly payments are deferred and added to the end; deferral does not reduce or waive the payment count.
10. `weeklyPaymentCents` and `paymentCount` are outputs of a deterministic schedule solver constrained by exact equality. If no integer-cent solution exists, validation rejects the transaction rather than rounding or leaving a remainder.
11. The existing mirrored columns in `contract_transaction_inputs` (`db/migrations/0072_transaction_specific_contract_generation.sql:18-23`) may remain only as derived mirrors. Their authoritative source is this object; a mismatch fails validation. The legacy `startup_deferral_weeks between 0 and 8` constraint is not canon-conformant for new canonical rows and must be narrowed or superseded by a v3 constraint.
12. If valuation evidence amount differs from cash price, the artifact must state the documented acquisition-cost basis as controlling and the valuation as evidence/context. It may not silently blend or average amounts.

### 5.5 Walk-away lease terms object

Minimum logical shape:

```json
{
  "walkawayTermsVersion": "walkaway-lease-terms-v1",
  "weeklyWalkawayPaymentCents": 75000,
  "maximumLeaseTermYears": 3,
  "maximumLeaseEndDate": "YYYY-MM-DD",
  "downPaymentCents": 0,
  "startupDeferralWeeks": 2,
  "noPurchaseRight": true,
  "ownershipEquityAccrues": false,
  "purchaseCreditAccrues": false,
  "separatePurchaseOptionSchedule": null,
  "canonicalJsonSha256": "<64 lowercase hex>"
}
```

Normative invariants:

1. `noPurchaseRight` is literal `true`; `ownershipEquityAccrues` and `purchaseCreditAccrues` are literal `false`.
2. `separatePurchaseOptionSchedule` is null. A future separate purchase-option structure is a different transaction type requiring complete exact schedule identity/version/hash and counsel-approved canon support; it cannot be represented by leftover purchase fields.
3. No purchase price, total cost to own, residual, balloon, purchase-option amount, financing charge, nominal/effective financing rate, or ownership-equity field may exist in the walk-away payload or rendered artifact. Internal zero placeholders are not acceptable because they still encode purchase economics.
4. `startupDeferralWeeks = 2` exactly under the same fixed deferral rule.
5. Maximum lease term may not exceed three years for the canonical Illinois fixture. If a non-Illinois variant is later introduced, it must be explicitly versioned and jurisdiction-specific.

### 5.6 Purchase-schedule creation contract

`createPurchaseScheduleAction` currently accepts independently submitted raw economics at `lib/actions/lifecycle.ts:271-279` and writes the submitted values into `purchase_schedules` at `lib/actions/lifecycle.ts:292-312`. Remediation must change the contract as follows:

| Input / derived fact | Required treatment |
|---|---|
| `contractInstanceId` / `equipmentUnitId` | required and must match the transaction input, contractor, canonical election artifact, and matrix artifact |
| canonical economics reference | required immutable object/hash; raw economics fields are not accepted as independent authority |
| agreed equipment value | derived exactly from `cashPriceCents`; never independently submitted |
| initial payment | derived exactly from `downPaymentCents` |
| weekly payment | derived exactly from `weeklyPaymentCents` |
| term weeks | derived exactly from `paymentCount`; no month-to-week approximation |
| deferred payment weeks | derived fixed `2` |
| financing charge / purchase option / residual | fixed zero for canonical accelerated ownership |
| acquisition record | required evidence linkage where Equipment Group/in-house structure is selected, but use of the record does not replace exact 25% pricing arithmetic |
| schedule installments | exactly `paymentCount` rows summing exactly to `cashPriceCents - downPaymentCents`; final payoff ends at zero |

The schedule-insert path must perform these checks inside the same database transaction as insertion, with rollback on failure. A UI-only derivation is insufficient because direct server action invocation can bypass the UI. The existing in-house term whitelist at `lib/actions/lifecycle.ts:291` is necessary but not sufficient: `104` weeks passing that whitelist does not prove exact cash-price equality.

### 5.7 Unresolved-field metadata contract

Scanner output must expose these fields for every unresolved line:

| Field | Required meaning |
|---|---|
| `documentSlug` / `documentIdentifier` | exact generated document identity |
| `fieldKey` | stable logical key when known, otherwise null with reason |
| `lineNumber` / `sectionKey` | exact location in generated source sections |
| `renderedLine` | exact unresolved line or deterministic hash/truncated digest if the line is too long |
| `blockerClass` | `pre_signing_material`, `future_event_or_signature_completion`, or `counsel_or_business_decision_blocker` |
| `completionEvent` | authoritative event or approval that can resolve the blank |
| `resolutionOwner` | `contractor`, `management`, `counsel`, `lifecycle_event`, or `not_applicable` |
| `signatureBlocking` | boolean derived only from blocker class and document signature requirement |
| `generationBlocking` | boolean true for every `pre_signing_material` row in a signature-required or applicability-required generated document |

Minimum explicit mappings:

- acquisition cost, reconditioning cost, valuation evidence, cash price, markup, exact payment count, and startup-deferral facts: `pre_signing_material`;
- TP-LP-036 affirmative yes/no election state and exact version/hash: `pre_signing_material` when the service is presented as elected, otherwise evidence of non-election must omit the service;
- TP-LP-040 financing election and TP-LP-048 matrix rows: `pre_signing_material` and `counsel_or_business_decision_blocker` until both artifact completeness and required counsel approval exist;
- TP-LP-001 contractor identity and initial term: `pre_signing_material`;
- signature/date/occurrence lines dependent on future lifecycle events: `future_event_or_signature_completion`;
- unresolved counsel characterization/election choices: `counsel_or_business_decision_blocker` and signature-blocking even if generation of a synthetic draft is allowed.

Generation currently hard-fails only `missing_transaction_input` at `lib/contracts/generation.ts:198-199` and then stores blocker counts as metadata at `lib/contracts/generation.ts:221-225`; that behavior must flip for the mappings above. Signing preparation currently selects `awaiting_internal_approval` documents without unresolved-field joins at `lib/actions/legal-workflow.ts:101-122`; that query must exclude awaiting-internal-approval rows and enforce blocker metadata in the same transaction.

### 5.8 Financing election artifact contract

Minimum logical shape:

```json
{
  "artifactVersion": "tp-lp-040-financing-election-v1",
  "artifactId": "<uuid>",
  "contractInstanceId": "<uuid>",
  "contractorId": "<uuid>",
  "tractorEquipmentUnitId": "<uuid>",
  "selectedStructure": "independent_third_party_financing",
  "selectedProvider": {
    "legalName": "<nonempty>",
    "address": "<nonempty>",
    "email": "<optional>",
    "phone": "<optional>"
  },
  "unselectedStructures": ["contractor_owned", "equipment_group_in_house"],
  "contractorAffirmation": {
    "actorType": "contractor",
    "actorId": "<uuid>",
    "method": "typed_name_or_signature_event",
    "occurredAt": "<ISO-8601>",
    "evidenceReferenceId": "<uuid>",
    "electionRequestKey": "<nonempty durable key>"
  },
  "templateVersionId": "<uuid>",
  "templateVersion": "<exact version>",
  "canonicalJsonSha256": "<64 lowercase hex>",
  "supersedesArtifactId": null,
  "status": "active"
}
```

Normative invariants:

1. `selectedStructure` is exactly one of `contractor_owned`, `independent_third_party_financing`, or `equipment_group_in_house`.
2. `unselectedStructures` contains exactly the other two enum values.
3. There is no default/null selection state in a signing-bound artifact. Draft preparation may hold `null`, but generation/signing validation must reject it.
4. At most one `status='active'` artifact may exist per `(organization_id, contract_instance_id, contractor_id, tractor_equipment_unit_id)`; zero active artifacts blocks generation/signing. Corrections use immutable supersession.
5. Contractor identity, contract instance, and equipment identity must match the transaction input. Evidence reuse across distinct election request keys is forbidden by the same doctrinal rule as ancillary consent.
6. `selectedProvider` is required for independent third-party or in-house structures, and its legal name/address must agree with TP-LP-040, TP-LP-002/004/005, and the matrix rows.
7. Compensation/program configuration facts may not vary as a function of `selectedStructure`.

### 5.9 Related-party matrix artifact contract

Minimum logical row shape:

```json
{
  "rowId": "<stable row identifier>",
  "entityLegalName": "<nonempty>",
  "entityRole": "carrier|equipment_group|financing_provider|owner|officer|manager|control_person|guarantor|family_proxy_nominee|other",
  "ownershipInCarrierBasisPoints": 0,
  "ownershipInEquipmentGroupBasisPoints": 0,
  "ownershipInProviderBasisPoints": 0,
  "ownershipType": "none|direct|indirect|beneficial|mixed",
  "officerDirectorManagerOverlap": false,
  "overlapRoles": [],
  "guaranteeOrCreditSupport": false,
  "financialSupport": false,
  "familyProxyNomineeRelationship": false,
  "decisionIndependence": {
    "leasingDirector": "<name or independent-body fact>",
    "pricingDirector": "<name or independent-body fact>",
    "creditDirector": "<name or independent-body fact>",
    "dispositionDirector": "<name or independent-body fact>",
    "independentDecisionMakingSupported": false
  },
  "evidence": {
    "documentObjectId": "<uuid>",
    "source": "<nonempty>",
    "evidenceDate": "YYYY-MM-DD",
    "reference": "<stable reference>"
  },
  "counselReviewStatus": "approved_with_controls",
  "executionBlocking": false,
  "rowCanonicalJsonSha256": "<64 lowercase hex>"
}
```

Normative invariants:

1. Every fact is explicit. `null`/missing means unknown and blocks execution; explicit `false` or `0` means evidenced absence and is valid only with evidence source/date/document.
2. The artifact includes rows for the carrier, Equipment Group LLC where relevant, financing provider/lessor, material owners, officers/managers/control persons, guarantors, and any family/proxy/nominee relationship. Omitting a required class is itself unknown.
3. The existing governance matrix supplies facts but is not sufficient as the transaction artifact. It already requires tri-state facts, evidence, counsel approval, and execution-blocking enforcement (`db/migrations/0096_related_party_financing_control_matrix.sql:7-42`; `lib/actions/governance.ts:231-276`). The transaction artifact must freeze those facts into deterministic canonical JSON with immutable version/hash.
4. If `selectedStructure='equipment_group_in_house'`, no row or summary may assert independence of Equipment Group from the carrier. If `selectedStructure='independent_third_party_financing'`, independence language may render only when all required evidence supports it and counsel status is `approved_with_controls`.
5. Matrix artifact hash tampering, stale artifact references, missing rows, mismatched entity names, or row-level unknowns are signing-blocking.
6. `executionBlocking=false` may occur only when the database-level conditions already represented in the governance constraint are met: counsel approval with controls, evidence document/source/date, and all matrix booleans non-null (`db/migrations/0096_related_party_financing_control_matrix.sql:24-40`).

### 5.10 Manifest binding contract

The generated package manifest must carry at least these additional keys and verify them again before signing readiness:

| Manifest key | Required value |
|---|---|
| `applicability_facts_sha256` | canonical fact object hash |
| `ancillary_election_evidence_hashes` | sorted list of exact election/price-version/terms hashes |
| `canonical_economics_sha256` or `walkaway_terms_sha256` | exactly one, according to transaction type |
| `financing_election_artifact_id/version/sha256` | active artifact identity and content hash |
| `related_party_matrix_artifact_id/version/sha256` | transaction artifact identity and content hash |
| `purchase_schedule_source_sha256` | hash of economics object used to create any purchase schedule, or null where no purchase schedule may exist |
| `canon_payload_schema_version` | the v3-or-newer field dictionary version |

The existing immutable manifest/hash controls at `lib/contracts/generation.ts:205-240` are the correct pattern. Extend them; do not replace them with loose references. Recomputed hashes must be checked in the same database transaction as generation commit and again in the signing-readiness transaction.

### 5.11 Fixture-level acceptance oracle

The following exact outputs are part of closure. They are not examples only:

- F-ACC must produce `acquisitionCostBasisCents=5408000`, `markupAmountCents=1352000`, `cashPriceCents=6760000`, `weeklyPaymentCents=65000`, `paymentCount=104`, `scheduledPaymentTotalCents=6760000`, `startupDeferralWeeks=2`, `financingChargeCents=0`, `residualAmountCents=0`, `purchaseOptionAmountCents=0`, and payoff final balance exactly zero.
- F-ACC rendered TP-LP-005/006/007/014/033/039 must agree on those values; no `$45,000`, `$22,601`, `$1` residual, `43.5789%`, or variable first-N deferral may appear anywhere in the package.
- F-WALK must produce `noPurchaseRight=true` and no purchase economics keys or rendered purchase/ownership cost statements. A payload containing any such key must fail validation rather than being ignored.
- F-RP must produce exactly one active financing election and a complete matrix artifact; changing one byte in either artifact without changing hash must fail, and changing both artifact and hash must create a new version requiring re-render/re-approval.
- Deleting any one F-ACC acquisition evidence field, F-RP election field, or mandatory matrix row must produce a named generation/signing failure, not silent omission.

## 6. Cross-cutting acceptance and sequencing notes

1. **One probe suite.** Extend `lane-evidence/compliance/compliance-probe.ts` or create a product-owned test suite with the probe IDs above. The identifiers must remain stable so Compliance can compare before/after output mechanically.
2. **Unit plus integration coverage.** Pure rendering/validation probes are necessary but insufficient. `APPLY-C1-CONGRUENCE`, `GEN-C2A-HARDFAIL`, `SIGN-C2A-GATE`, `PURCH-C2-SCHEDULE`, and the H0 hash/execution probes require database-backed integration tests because the defects span transaction state and artifact linkage.
3. **No silent template edits.** Any template or manifest metadata change must be versioned/hash-visible. Do not silently alter legal text. If canon interpretation requires counsel confirmation, preserve the synthetic block.
4. **Do not use implementation convenience as evidence.** A green test that seeds the old management checkbox payload is not evidence of contractor consent. A green test that merely suppresses unresolved-field output is not evidence of completeness.
5. **Failure posture.** Missing evidence, unknown facts, contradictory ownership path, inconsistent hashes, non-exact 25% arithmetic, or material blanks must fail closed. In this program, fail-closed means no signing-ready package and no operative financial/legal effect, not silent omission.
6. **Implementation ownership.** Product-engineer owns post-freeze implementation. Compliance owns probe verification. Viktor/adversarial review should specifically attack: alternate derivation paths, mutation of one hash/cent/date/election, transaction rollback behavior, and whether management input can still masquerade as contractor consent.

## 7. Minimum closure definition

The canon-compliance track is not closed until all of the following are true at the then-current integration head:

1. every probe in sections 1.4, 2.4, 3.4, and 4.4 passes;
2. the old failing baseline inputs fail validation/generation rather than silently rendering contradictory artifacts;
3. generated artifacts, workflow checklist state, signing readiness, and purchase-schedule creation all consume consistent authoritative facts;
4. exact consent/version/hash lineage remains intact and visible in generated disclosures;
5. synthetic/nonexecution and counsel-blocking controls remain intact;
6. Compliance re-runs the probes and records the flipped outputs in lane evidence with file/line citations.
