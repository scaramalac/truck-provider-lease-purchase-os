# G1 design — operating-model domain dimension on the contract-generation machinery

**Lane:** software-factory / domain architecture
**Date:** 2026-12-28 UTC
**Status:** v0.1 design for CTO review — authorizes no implementation, no migration, no manifest change, no activation
**Mission source:** CTO standing queue item 1 — design the contract amendments needed for lease-purchase / managed-owner-operator / company-fleet / W-2 / observed-1099 operating models as a versioned domain dimension on the existing contract-generation machinery; additive, never mutating existing LP canon
**Controlling authorities:** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` (ratified dimension canon v0.1), `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md` (PR-sequence doctrine), `lane-evidence/compliance/contract-generation-remediation-spec-2026-12-16.md` (C-1/C-2/C-2A/H-0 contract-generation canon)

---

## 0. Binding posture and scope reconciliation

The domain contract lists "no contract generation or signature activation" among G1 non-goals. This design does not contradict that posture: it designs the **dimension-awareness of the machinery** — the type discipline, validation matrix, fact-derivation integration, and document-family registration shape — so that when activation is separately approved for a given family, the machinery is already correct-by-construction rather than retrofitted. Nothing herein activates generation for any non-LP population, and the observed-1099 company-truck family is designed as an explicit **generation-refusing** posture, not a document family at all.

Every mechanism below is additive. No existing LP payload, validation rule, document rule, template snapshot, or generated artifact semantics changes. The test of additivity is mechanical and is specified in section 9.

## 1. Machinery census — the six integration points (byte-exact current state)

| # | Integration point | Current state | Dimension gap |
|---|---|---|---|
| 1 | `ContractTransactionPayload` (lib/contracts/field-dictionary.ts) | LP-shaped throughout: purchase economics keys, escrow/reserve elections, cost-allocation elections, PM intervals, equipment facts. `transactionType: 'accelerated_lease_purchase' \| 'walkaway_lease'` is the only discriminator — both LP financing structures | No operating-model fact exists; non-LP arrangements are unrepresentable |
| 2 | `validateContractTransactionPayload` | Single validation pass; per-track discipline exists only for the walkaway/accelerated split (required-present/required-absent purchase keys, weekly-payment bounds) | No per-family key discipline beyond the LP-internal split |
| 3 | `scanWalkawayPayloadForbiddenFields` (canonical-artifacts.ts) | C-2 discipline: 12 purchase-economics keys forbidden on walkaway — including zero placeholders | The forbidden-keys pattern exists but is not generalized to families |
| 4 | `legalFactsFromContractPayload` (document-selection.ts) | `contractorType: 'independent_contractor'` **hard-coded** | Dimension never reaches document applicability |
| 5 | `deriveLegalTransactionFacts` (lib/legal-workflow/fact-derivation.ts) | Same hard-coding, with honest provenance: "current program population is limited to independent-contractor transactions; company-driver population remains a separate unimplemented document family" | Authoritative derivation has no dimension source to read |
| 6 | `contract_instances.transaction_type` + `captureTemplateSnapshots` | transaction_type written from payload at generation; template snapshots frozen per instance; payload hash chains reproducibility | No dimension snapshot capture exists in the generation record |

Two further load-bearing facts: the rules-engine already supports `contractorType?: 'independent_contractor' | 'company_driver'` and per-rule `contractorTypes` populations (the manifest vocabulary is two-valued and LP-serving); and the type union already anticipates a second family without naming it correctly — the domain contract's three-family plus evidence-state vocabulary supersedes it.

## 2. Core design decision — the dimension enters as a *binding*, never as raw input facts

The payload is a frozen generation input. The operating-model dimension is arrangement-level truth whose authority lives in the dimension plane (`OperatingArrangement`, `WorkerEngagement`, `AssetArrangement`, `ProgramEnrollment` per the domain contract). The correct composition mirrors exactly how the machinery already treats templates: **capture at generation time, freeze by hash, never re-derive at render**.

Therefore:

- The payload does **not** carry management-typed operating-model fields. A management checkbox manufacturing an operating model is the same laundering genus as management checkboxes manufacturing ancillary elections (C1-R3) — prohibited by composition of existing canon.
- The payload carries an `operatingModelDimension` **binding block**: arrangement reference + frozen dimension snapshot reference + snapshot hash + the four rendered dimension facts needed for validation branching and document applicability.
- Generation performs `captureDimensionSnapshot` (mirroring `captureTemplateSnapshots`): the dimension-plane resolution at generation time is frozen into a generation-scoped immutable record; the payload binding's hash chains it. Render-time consumers read the frozen snapshot, never the live dimension plane — reproducibility is byte-exact per the existing payload-hash discipline.

```ts
// Additive payload block (v4 dictionary). Optional in the type for v3-backward compatibility;
// REQUIRED-present by validation for any arrangement row that carries dimension lineage,
// and required-absent for legacy rows exactly as v3 forbids walkaway purchase keys.
type OperatingModelDimensionBinding = {
  operatingArrangementId: string;          // dimension-plane arrangement identity
  dimensionSnapshotId: string;             // frozen generation-scoped snapshot identity
  dimensionSnapshotHash: string;           // sha256 of the canonical frozen snapshot
  operatingModel: 'lease_purchase' | 'managed_owner_operator' | 'company_fleet';
  observedWorkerRelationship: 'w2' | 'observed_1099' | 'unknown' | 'not_applicable';
  classificationReviewStatus: 'unreviewed' | 'pending_review' | 'approved_within_scope' | 'rejected' | 'expired' | 'not_applicable';
  compensationChannel: 'contractor_settlement' | 'payroll' | 'external_or_other' | 'mixed_unresolved' | 'not_applicable' | 'unknown';
};
```

The four rendered facts inside the binding are a **denormalized copy** of the frozen snapshot — present so validation and applicability can branch without a dimension-plane round-trip, and pinned equal to the snapshot content by the hash chain. Any drift between binding facts and frozen snapshot is a generation-time hard failure, never a silent re-read.

### 2.1 Legacy-row posture

Existing LP contract instances have no dimension-plane arrangement rows. The binding is **required-absent** for them (exactly the C-2 forbidden-keys texture: absence is the correct legacy shape, not a deficiency). Legacy rows continue to generate under v3 rules byte-identically. No blanket backfill manufactures dimension lineage for historical rows — domain canon rule 2 applied to the contract plane. New LP arrangements born after the dimension plane exists may carry binding with `operatingModel='lease_purchase'`; their validation must produce byte-identical documents to the equivalent legacy shape — the additivity probe of section 9.

## 3. Discriminator architecture — operating model is the outer family key, transactionType the LP-internal structure key

`transactionType` is a financing-structure discriminator *within the LP family*. The operating model is the arrangement family — an outer, orthogonal key. Composite discipline:

| operatingModel | transactionType | meaning |
|---|---|---|
| `lease_purchase` | `accelerated_lease_purchase` / `walkaway_lease` | exactly today's two LP tracks — unchanged |
| `managed_owner_operator` | forbidden-absent | no LP financing structure exists; carrying one is a shape violation |
| `company_fleet` | forbidden-absent | same |
| (legacy, no binding) | `accelerated_lease_purchase` / `walkaway_lease` | legacy LP rows — unchanged |

This mirrors the C-2 discipline one level up: just as purchase-economics keys exist only on the accelerated track, `transactionType` itself exists only inside the LP family. The alternative (extending the transactionType enum with new values like `managed_owner_operator`) was rejected: it would collapse family and structure into one axis — precisely the dimension-collusion defect the domain contract exists to prevent — and would force every existing `transactionType` consumer (settlement linkage, portal presentation, validation bounds) to re-adjudicate semantics. Outer-key composition leaves every LP-internal consumer untouched.

## 4. Per-family key-discipline matrix — the C-2 pattern generalized

Validation becomes a two-pass structure: shared shape validation (unchanged), then family-specific key discipline selected by the binding's `operatingModel` (or legacy-LP default when binding is absent). The matrix is design-level here; implementation registers it as data, not scattered conditionals.

### 4.1 `lease_purchase` family (bound or legacy)

Exactly current v3 validation. No key added, no key removed, no bound changed. The dimension binding adds only the refusal of inconsistent combinations (e.g. `compensationChannel='payroll'` inside an LP arrangement — channel/model contradiction is a hard validation error per domain rule: contractor-settlement channel is forbidden for W-2 wage payment, and conversely payroll channel is forbidden for contractor settlement postings).

### 4.2 `managed_owner_operator` family

- **Forbidden** — every purchase-economics key (the existing 12 walkaway-forbidden keys, reused verbatim: the forbidden-key list is promoted from walkaway-specific constant to shared vocabulary), plus escrow/reserve election keys, LP cost-allocation election keys, PM-interval/schedule keys that are LP-program-service facts, and startup-deferral/payment-term-weeks LP program constants. Rationale: these are LP-program machinery facts; a managed owner-operator arrangement has no canonical meaning for them, and zero-placeholders are the laundering texture C-2 already prohibits.
- **Required new** — arrangement evidence references: the documented equipment/carrier arrangement artifact lineage (artifact id + hash + version, same evidentiary shape as financing-election lineage); versioned terms reference (`VersionedTermsRef` per domain contract) with approval status; equipment arrangement identity binding the asset dimension.
- **Required-absent** — `compensationProgramCode` LP program keys (A_OWNER/B_STANDARD/C_NEWER/D_INCLUSIVE). LP program enrollment is forbidden outside the LP family; managed-OO terms resolve through `ProgramEnrollment` with `programFamily='managed_owner_operator_terms'`, never through `program_options`.
- **Channel pin** — `compensationChannel` must be `contractor_settlement` or `external_or_other` as documented; `payroll` here means the arrangement was misdimensioned and is a hard error.

### 4.3 `company_fleet` family

- **Forbidden** — everything forbidden for managed-OO, **plus the entire contractor-settlement cost-allocation and deduction surface** (`salesUseTaxAllocation` through `ferriesScalesCostAllocation`, `equipmentPaymentMethodElection`, insurance election/coverage fact blocks as contractor-pass-through elections). W-2 wages never calculate, post, label, or deduct through contractor settlement machinery (domain canon rule 3) — so the settlement-cost-allocation vocabulary has no legitimate presence in a W-2 payload at all. This is the strongest forbidden surface in the matrix and is the machine encoding of the wage/settlement separation doctrine.
- **Required new** — worker-engagement binding facts: engaging-party legal identity, pay-method (`CompensationMethod` per domain contract) with versioned pay-terms reference, work-jurisdiction facts, payer legal entity. Pay facts are **documentation facts** — method and terms-version lineage — never settlement-program keys, never calculated amounts entering settlement machinery.
- **Classification gate** — generation requires `classificationReviewStatus='approved_within_scope'` with unexpired review artifact lineage, or `not_applicable` where qualified review has determined none is required. `unreviewed`/`pending_review`/`expired`/`rejected` fail closed. This is the machine encoding of domain canon rule 5 in the generation path.
- **Channel pin** — `compensationChannel='payroll'` required for observed-W-2; anything else is contradiction.

### 4.4 observed-1099 company-truck — generation REFUSES (no family)

There is no document family and no valid payload shape for company-truck observed-1099 arrangements. Validation does not merely fail key discipline — generation is blocked at the applicability boundary with a machine-legible reason (`operating-model-activation-blocked: company-truck observed-1099 pending qualified review`), reusing activation-block vocabulary per implementation-plan decision gate 4. This is deliberate design, not an omission: the domain contract's activation posture (read-only analysis allowed, new activation blocked) lands in the contract plane as a hard generation refusal. When and if qualified review ever ratifies a document family for this population, it registers additively then — the refusal is the correct posture until that artifact exists.

Independently observed-1099 facts inside *other* families (e.g. a managed owner-operator's own observed engagements) are dimension facts for analytics, not generation blockers — the refusal keys on the company-truck high-risk composition exactly as the domain decision table specifies.

## 5. Fact-derivation integration — dimension-awareness through authoritative lineage only

`deriveLegalTransactionFacts` currently hard-codes `contractorType='independent_contractor'` with honest provenance. The additive evolution:

1. **Legacy rows (no dimension binding)**: derivation is byte-identical to today — same fact, same provenance text. This is not a wart but the correct legacy truth: those rows ARE the independent-contractor LP population.
2. **Bound rows**: derivation reads the frozen dimension snapshot (never the live plane) and emits dimension-derived facts with full provenance — `operatingModel`, `observedWorkerRelationship`, review status, channel — each carrying source table/snapshot id/hash lineage in the existing provenance structure.
3. `LegalTransactionFacts` gains additive optional fields (`operatingModel`, `observedWorkerRelationship`, `compensationChannel`) rather than overloading `contractorType`. The existing `contractorType` union is **not** extended with operating-model values — that would re-collapse the dimensions the canon separates (a `company_driver` is not an operating model). `contractorType` continues to mean the worker-relationship evidence shape for document rules that genuinely key on it; operating-model applicability keys on the new fields.
4. The pure payload adapter `legalFactsFromContractPayload` derives the same fields from the binding block — same-shaped facts, preview/test only, exactly its current posture.

## 6. Document-family registration — additive manifest populations

The manifest's applicability rules key on `contractorTypes` populations today. Additive registration shape:

- LP document rules are **never edited**. They continue to resolve for the LP population exactly as now — and because LP arrangements genuinely are independent-contractor businesses, dimension-aware resolution produces identical applicability for every LP row. Additivity here is not just non-mutation but *resolution-equivalence*, mechanically probeable.
- New document families (managed-OO carrier/equipment arrangement package; company-fleet employment/pay-plan documentation package) register as **new manifest entries** whose applicability rules key on the new dimension fact fields. Where the rules-engine's rule shape cannot yet express dimension-keyed applicability, the rule shape is extended additively (new optional rule keys), never by re-purposing `contractorTypes`.
- `awaiting_information` semantics generalize: a dimension fact that is `unknown` yields awaiting/blocked resolution, never default-applicable — the fail-closed texture the manifest already carries.
- Document template families for non-LP populations are **designed but not authored here**. Template authorship is legal/content work product belonging to counsel-reviewed channels; this design specifies only the registration mechanics and the key disciplines the generated packages must satisfy.

## 7. Versioning discipline

- `CONTRACT_FIELD_DICTIONARY_VERSION` advances to a new additive version (`transaction-field-dictionary-v4-operating-model-dimension`). v3 payloads remain v3-valid forever; validation selects discipline by payload's declared version, never reinterpretation. Mixed-version estates are the normal case, exactly as template versions already coexist.
- The dimension snapshot capture is a new generation-scoped artifact table (migration steward assigns numbering post-freeze — this design intentionally names none), mirroring `contract_template_version_snapshots` shape: organization-scoped, contract-instance-scoped, immutable, hash-chained, captured-by lineage.
- Payload hash composition is unchanged (canonical JSON over the payload including the binding block when present) — reproducibility discipline preserved by construction.
- Existing positive controls (spec 0.3) are all preserved by the additivity construction; the design adds no pathway by which management input manufactures elections, classifications, or dimension facts.

## 8. Relationship to the implementation plan's PR sequence

The implementation plan sequences domain-plane PRs (G1-DOM-00 signoff, G1-DOM-01 pure contract types, …). This design is the contract-generation slice — proposed as a parallel **G1-CG series** that depends on G1-DOM-01's types and the dimension-plane arrangement registry but not on any settlement/payroll execution surface:

- **G1-CG-01** — pure key-discipline matrix + validation branching types (no DB): the per-family forbidden/required matrix as data, discriminator composition rules, legacy-vs-bound posture. Unit-testable pure.
- **G1-CG-02** — dimension snapshot capture + binding block in payload/save path (migration-steward-coordinated).
- **G1-CG-03** — fact-derivation dimension-awareness + provenance extension.
- **G1-CG-04** — document-selection/rules-engine additive rule-shape extension + applicability probes.
- **G1-CG-05** — per-family document-package registration mechanics (manifest entries only where counsel-authored templates exist; otherwise registration machinery tested with synthetic internal templates never rendering externally).

Each PR is small, single-responsibility, narrow-allowlist — per the owner's small-PR rule. No PR touches settlement/escrow posting internals, finance engines, or portal economics.

## 9. Validation contract for the design itself (mechanically testable when implemented)

1. **Additivity probe**: every existing LP fixture payload (legacy shape) validates and generates byte-identical artifacts before and after the dimension machinery lands — the strongest form, directly comparable artifact hashes.
2. **Resolution-equivalence probe**: for any LP arrangement carrying a dimension binding, document applicability resolution equals the legacy hard-coded resolution for the same transaction shape.
3. **Forbidden-key probes**: managed-OO payload carrying any purchase-economics key fails; company-fleet payload carrying any settlement cost-allocation key fails; zero placeholders fail identically (C-2 texture preserved one level up).
4. **Refusal probe**: company-truck observed-1099 dimension composition blocks generation with the machine-legible activation-block reason — never a document, never a partial render.
5. **Classification-gate probes**: company-fleet generation fails closed for unreviewed/pending/expired/rejected review states; succeeds shape-wise only with in-scope unexpired review lineage (in synthetic posture, behind all existing execution gates).
6. **Channel-contradiction probes**: payroll channel inside LP family hard-errors; contractor_settlement channel for observed-W-2 hard-errors.
7. **Frozen-snapshot probe**: mutating the live dimension plane after capture does not alter generation output; tampering with binding-vs-snapshot equality fails the hash chain.
8. **No-inference probe**: no code path derives operating model from compensation shape, asset ownership, tax form, or UI selection — verified by construction census (the only dimension source is arrangement-plane lineage).

## 10. Explicit non-goals (restated for this slice)

- No template authorship for non-LP families (counsel work product).
- No activation of generation for any non-LP population.
- No payroll execution, wage calculation, or settlement-posting contact — W-2 pay facts are documentation lineage only.
- No dimension-plane schema (that is the G1-DOM series' surface; this design consumes its interfaces).
- No reclassification, no blanket backfill, no reinterpretation of historical rows.
- No modification of any existing manifest entry, template, or LP validation byte.

## 11. Open dispositions requested from CTO

1. **Family vocabulary ratification** — the payload discriminator composition (operatingModel outer key, transactionType LP-internal) vs any alternative the architecture review prefers.
2. **Binding-block requiredness timing** — whether new LP arrangements born after the dimension plane exists must carry bindings immediately or transitionally; affects the additivity probe's exact shape.
3. **Company-fleet document family existence** — whether employment/pay-plan documentation generation is even a desired machine capability in synthetic posture, or whether the family should be design-only until counsel authors content. Default recommendation: build validation/refusal machinery, register no documents.
4. **Activation-block vocabulary** — confirmation that generation-refusal should reuse launch/evidence gate vocabulary (implementation-plan decision gate 4) rather than contract-plane-specific reason codes.
5. **Migration sequencing** — dimension-snapshot capture table ordering relative to the G1-DOM series, assigned by the migration steward.
6. **The v4 dictionary version string** — naming ratification, since dictionary versions are immutable once payloads carry them.
