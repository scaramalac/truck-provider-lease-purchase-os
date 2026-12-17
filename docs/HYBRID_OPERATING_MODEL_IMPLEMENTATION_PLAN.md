# Hybrid Operating Model Implementation Plan

**Status:** G1 implementation plan, v0.3 — queued design implementation sequence hardened for Compliance HDC-R1 through HDC-R4 plus artifact/tri-state fact alignment.
**Date:** 2026-12-17 UTC
**Lane:** software-factory / domain architecture
**Controlling contract:** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md`
**Binding posture:** this plan authorizes no implementation by itself. Product-code work remains subject to the active freeze, migration-steward numbering, CTO routing, independent review, and all existing launch/legal/financial gates.

## 1. Implementation doctrine

1. **Design before schema.** The domain dimension contract is the controlling interface artifact. No migration or consumer refactor begins until the open architecture decisions in section 11 of that contract are dispositioned.
2. **Additive only.** Preserve existing LP behavior, signed terms, historical rows, fixture outputs, migration lineage, and finance controls. No destructive rename, blanket backfill, or enum replacement.
3. **One migration queue.** The migration steward assigns the next migration number after the freeze. This plan intentionally does not hard-code a number.
4. **One finance engine.** Do not modify settlement/escrow finance-engine internals. Hybrid payroll/labor-cost and managed-owner-operator analytics are read/reconciliation interfaces around authoritative sources, not parallel posting engines.
5. **Small PRs.** Each slice below has one responsibility, a narrow file allowlist, independent tests, and explicit non-goals.
6. **No confidential fixture ingestion.** V4/V5 oracle files remain host-local. Repository tests use synthetic non-conflicting shapes or hash/provenance checks; exact confidential fixture values are not copied into tree or history.
7. **No activation.** Even complete implementation produces analytical/design readiness only. Worker classification, contract execution, payroll execution, settlement posting, money movement, and live write-back remain separately gated.

## 2. Decision gate before code

The first implementation session must record explicit dispositions for:

| Decision | Recommended default | Reason |
|---|---|---|
| Party identity representation | Add a minimal `domain_parties` identity supertype with tenant-aware optional links to existing `legal_entities`, `contractors`, and `performance_drivers` rows plus external-only parties | Avoids unsafe polymorphic foreign keys while preserving existing tables as system-of-record for their own lifecycles |
| Dimension snapshot persistence | Keep arrangement tables as facts; persist immutable snapshot projections only when a material calculation/consumer needs reproducible evidence | Matches the projection doctrine: facts remain authoritative, projections are regenerable and lineage-bound |
| Payroll/pay-plan source authority | Start with synthetic CSV/manual source records behind existing integration import infrastructure | No payroll replacement or live connector claim |
| Party relationship/control evidence | Add a canonical evidence object/table for tri-state ownership/control chains, affiliation, family/proxy/nominee, support/guarantee/dependence, overlap roles, decision-independence scopes, and evidence source/date/document lineage | Compliance HDC-R1: missing evidence is unknown and fails closed; evidenced absence is distinct from both affirmative evidence and unknown |
| Review/immutable-artifact binding | Separate generic immutable artifact references from review-specific artifacts; require exact artifact kind, ID/version/hash, canonical serialization, reviewer authority class where review/approval semantics apply, factual/arrangement/jurisdiction scope, valid time, and supersession lineage | Compliance HDC-R2: identifiers without typed hash/version binding are not sufficient legal/canon evidence, and signed/generated artifacts must not masquerade as review artifacts |
| Legal-readiness boundary | Use `domainCompleteness` only for domain facts; contract generation/signing readiness remains a compliance-controlled projection or narrow gate adapter output | Compliance HDC-R3: domain completeness must not be misread as legal or activation readiness |
| Activation-gate vocabulary | Model source observation, synthetic internal analysis, contract generation, signature execution, payroll, settlement posting, external operational activation, and termination/suspension/correction transitions as separate gates with owning authorities and audit-event lineage; only detailed reason-code reuse remains open | Compliance HDC-R4: one activation boolean or one review artifact cannot cross all gates |
| Migration ordering | Migration steward chooses next free canonical number after freeze and validates dependency order | Current CTO doctrine assigns stewardship outside this lane |

Deviations from the recommended defaults require written CTO or architect disposition in lane evidence before code.

## 3. PR sequence

### PR G1-DOM-00 — architecture signoff evidence only

**Scope:** lane evidence and, if requested, an architecture-decision addendum. No product code.

**Deliverables:**
- CTO/architect disposition of the decision-gate items, including Compliance HDC-R1 through HDC-R4 hardening decisions;
- confirmation that this plan does not conflict with the C-1/C-2/C-2A/H-0 contract-generation remediation sequence;
- confirmation of file allowlist and migration steward coordination.

**Acceptance:** lane evidence cites exact integration SHA and records approval/open blockers. No code or schema changes.

### PR G1-DOM-01 — pure domain contract types and invariant evaluator

**Likely files:**
- `lib/domain/hybrid-operating-model.ts` or equivalent small module;
- `tests/unit/hybrid-operating-model-contract.test.ts`;
- focused documentation cross-reference only if needed.

**Deliverables:**
- TypeScript enums/interfaces mirroring the domain contract;
- interface-only canonical domain service catalog (`PartyDirectory`, arrangement/relationship-evidence registries, terms catalog, review register, snapshot resolver, activation-gate registry, contract-canon readiness adapter, source-authority registry);
- pure invariant evaluator for arrangement/engagement/asset/snapshot consistency;
- no database access, server actions, UI, or finance calculations.

**Required invariant tests:**
- W-2 + payroll is never representable as contractor settlement;
- contractor settlement + W-2 is rejected as inconsistent;
- company-fleet + observed-1099 + carrier-controlled equipment yields `blocked_pending_review` / blocked completeness;
- missing classification/compensation/payer/jurisdiction dimensions produce `materially_incomplete`, not defaults;
- contractor employee-driver engagement does not imply carrier employment;
- accelerated LP program enrollment preserves legacy program-key vocabulary;
- unknown/conflicting asset-control facts produce conflict/unresolved states;
- missing party relationship/independence evidence remains `unknown` and never evaluates as independent;
- explicit false, zero ownership, empty overlap-role, or negative independence facts without evidence source/date/document remain `unknown` and fail closed;
- omission of a required related-party matrix party class is unknown/blocking rather than complete;
- wrong-kind, wrong-version, wrong-scope, stale, tampered, missing-reviewer, unknown-authority, wrong-serialization, or missing artifact hash fails closed;
- signed elections, templates, generated documents, financing elections, and related-party matrices are not accepted as classification-review artifacts merely because they carry hashes;
- `domain_complete` does not imply eligibility for contract generation, signature, payroll, settlement posting, or external operations;
- synthetic internal analysis remains distinct from all downstream activation gates;
- termination/suspension/correction transition decisions carry separate tenant/jurisdiction/valid-time, required-evidence, authority, evidence artifact, decision time, and audit-event lineage.

**Verification:** focused vitest file, `npm run typecheck`, lint on touched files.

### PR G1-DOM-02 — additive dimension schema

**Likely files:**
- one forward migration whose number is assigned by the migration steward;
- migration-list synchronization artifact required by the repository;
- schema/unit tests focused on constraints and RLS shape.

**Candidate logical tables** (final names may change only if the same logical contract is preserved):

1. `domain_parties` — canonical party identity and type;
2. `domain_party_entity_links` or nullable typed link columns — tenant-safe links to existing legal entities, contractors, performance drivers, or external source rows;
3. `operating_arrangements` — carrier/subject operating model, compensation channel, payer/authority refs, effective range, status, source lineage;
4. `worker_engagements` — worker/engaging-party relationship, observed relationship, compensation method/version, payer/jurisdiction, effective range;
5. `classification_reviews` — review status plus exact typed artifact kind, ID/version/hash, canonical serialization, reviewer authority class, factual/arrangement/jurisdiction scope, valid time, and supersession lineage;
6. `party_relationship_evidence` — tri-state ownership/control chain links, explicit direction/through-party lineage, party roles, ownership type/basis points, overlap roles, affiliation, family/proxy/nominee, support/guarantee/dependence, leasing/pricing/credit/disposition decision-independence facts, evidence source/date/document refs, exact artifact binding, effective range, and correction lineage;
7. `asset_arrangements` — equipment use model plus independent title/control/lessee/lessor/lienholder/authority refs;
8. `program_enrollments` — arrangement-to-versioned-program terms, including legacy LP keys by reference rather than replacement enum;
9. `activation_gate_decisions` or an adapter to owning control-plane gate records — gate-specific tenant/jurisdiction/valid-time, required-evidence, status/reason/authority/artifact/audit lineage with no single cross-gate activation boolean;
10. `contract_canon_readiness` projections or a narrow read-only adapter to compliance-controlled readiness facts — typed immutable references for signed elections, templates, generated artifacts, financing election, related-party matrices, and approvals, with no duplicate applicability derivation;
11. optional `dimension_snapshot_projections` — immutable/regenerable projections only if decision gate selects persistence.

**Required controls:**
- direct `organization_id` on every table;
- composite tenant-aware foreign keys consistent with existing schema;
- forced RLS consistent with neighboring domain tables;
- effective-range validity checks;
- immutable correction/supersession lineage where rows represent evidence or review artifacts;
- exact artifact kind/version/hash/canonical serialization plus non-null reviewer identity, non-unknown authority class, scope, and valid-time fields required whenever verified/approved use is represented;
- explicit false, zero ownership, empty overlap roles, or negative independence facts require evidence source/date/document references and otherwise fail closed;
- no automatic activation status and no single cross-gate activation boolean;
- database constraints preventing W-2 payroll facts from being marked as contractor-settlement facts;
- database constraints or trigger guards preventing company-fleet observed-1099 activation without review artifact state that explicitly permits the scoped arrangement and gate;
- database constraints preventing relationship/independence evidence from being marked verified without exact scoped artifact/version/hash lineage;
- no alteration of settlement, escrow, ledger posting, purchase, legal-generation, or ancillary consent tables.

**Backfill rule:** schema migration performs **no blanket classification or relationship backfill**. Any later seed/mapping is explicit, synthetic, evidence-labeled, and reversible by forward correction.

**Verification:** fresh migration chain, upgrade path where applicable, focused constraint tests, `npm run validate:migration-list`, RLS/tenant-negative tests.

### PR G1-DOM-03 — dimension snapshot resolver

**Likely files:**
- `lib/domain/dimension-snapshots.ts`;
- narrow database read adapters;
- unit/integration tests with synthetic rows.

**Deliverables:**
- deterministic resolver: given organization, subject/worker/asset context, and valid time, return `domain_complete`/materially incomplete/conflicted/blocked domain state;
- party relationship/control evidence resolution with unknown/broken-chain states preserved;
- activation-gate decision passthrough/defaulting that never converts domain completeness into downstream eligibility;
- nullable compliance-controlled contract-canon readiness projection, with `null`/`not_evaluated` never interpreted as ready;
- overlap and ambiguity detection;
- correction-aware valid-time and observation-time handling;
- no write path and no consumer refactor.

**Acceptance probes:**
- same input returns same canonical snapshot;
- late correction preserves prior observation lineage;
- overlapping arrangements that represent distinct layers are labeled distinctly; ambiguous overlaps are conflicted;
- unresolved party/VIN/driver mappings never join silently;
- unknown or broken relationship-evidence chains fail related-party-dependent gates closed;
- evidenced absence remains distinct from unknown and cannot be fabricated by omission;
- missing required matrix party classes fail closed;
- wrong-kind/wrong-scope/tampered/stale artifact hashes or wrong canonical serialization fail closed;
- post-resolution artifact substitution creates detectable new lineage rather than mutating prior decisions;
- `domain_complete` leaves contract/payroll/settlement/external gates unevaluated or blocked unless their owning control plane supplies exact scoped evidence;
- two tenants with identical external IDs resolve independently.

**Verification:** focused vitest suite plus live-database integration test if the repository has an established fixture pattern; typecheck.

### PR G1-DOM-04 — legacy LP compatibility adapter

**Likely files:**
- narrow adapter module mapping existing LP rows into dimension snapshots;
- tests using existing synthetic LP fixtures;
- optional seed-only mapping utility if explicitly approved.

**Deliverables:**
- `contractors` + `program_options` + `contract_instances` + equipment assignments can be read as LP dimension snapshots;
- legacy `A_OWNER`/`B_STANDARD`/`C_NEWER`/`D_INCLUSIVE` program keys map by reference;
- observed worker relationship remains `unknown` unless row-level source evidence exists;
- no global observed-1099 or independent-contractor classification backfill;
- party relationship/independence evidence remains unknown unless exact scoped artifact evidence exists;
- no change to current LP runtime behavior.

**Acceptance:** legacy LP golden/regression fixtures are byte- or value-equivalent under existing accepted comparison methods; adapter tests demonstrate no hidden reclassification.

### PR G1-DOM-05 — read-only source contracts for hybrid imports

**Likely files:**
- integration mapping/validation modules;
- synthetic CSV fixtures or fixture builders;
- documentation for accepted source fields.

**Deliverables:**
- source-envelope contract extensions for payroll/pay-plan, worker engagement, asset ownership/control, and operating-authority evidence;
- explicit `unavailable/CSV/mock/sandbox/live` capability states;
- read-only ingestion only; no write-back;
- unresolved identity states imported honestly.

**Acceptance:** replaying the same source event yields one canonical record per tenant/source/id/version; corrections preserve valid-time and observation-time lineage; malformed or ambiguous mappings are quarantined/unresolved.

### PR G1-DOM-06 — financial truth interface integration

**Likely files:**
- truth/analytics interface modules;
- tests and host-local V5 fixture harness integration points;
- narrowly scoped UI/read-model labels only if separately approved.

**Deliverables:**
- financial truth consumers request dimension snapshots rather than inferring worker/program facts;
- W-2 labor-cost calculations consume payroll/wage source records and remain distinct from contractor settlement;
- managed owner-operator modeled economics use explicitly approved versioned terms only;
- missing payroll/settlement/fuel/maintenance/compensation coverage marks margin materially incomplete;
- no settlement/escrow posting behavior changes.

**Acceptance:** host-local V5 fixture harness or independent oracle validates relevant managed-OO/W-2 cases without copying confidential expected values into the repository; AR collection is not new revenue; cross-surface definitions agree.

### PR G1-DOM-07 — legal/workflow fact bridge after contract-canon remediation

**Strict dependency:** Compliance C-1/C-2/C-2A/H-0 implementation and independent verification must land first or be explicitly sequenced by CTO. This PR must not weaken consent lineage, exact artifact hashes, signing blockers, immutable template controls, or related-party execution gates.

**Deliverables:**
- bridge legal fact derivation to dimension snapshots for hybrid-aware populations;
- consume exact typed immutable/review artifact references rather than artifact IDs, labels, or free-text summaries alone;
- expose party relationship/control evidence to the compliance related-party/independence path without inferring independence from missing data;
- preserve existing LP behavior for existing transactions;
- remove the population-wide independent-contractor assumption only where the new authoritative facts exist;
- unresolved dimensions yield `awaiting_information` or blocked states, never defaults;
- contract generation, signature execution, payroll, settlement posting, external activation, and termination/suspension/correction transitions remain separately owned gates;
- TP-LP document behavior remains scoped to eligible LP/contractor populations.

**Acceptance:** accelerated/walkaway applicability, reserve facts, optional-service signed elections, and related-party artifact probes from the compliance remediation specification remain passing; `HYB-H0-RELATED-PARTY-MATRIX`, `HYB-REVIEW-ARTIFACT-HASH-BIND`, `HYB-LEGAL-READINESS-NO-DEFAULT`, and `HYB-ACTIVATION-VOCABULARY-SEPARATION` pass; new W-2/observed-1099 negative tests fail closed.

### PR G1-DOM-08 — portal and management surface branching

**Deliverables:**
- portal hero/economics/agreement/settlement surfaces branch on dimension snapshot;
- W-2 users do not see independent-contractor insurance elections or LP purchase economics;
- managed owner-operator surfaces distinguish management/service economics from LP ownership progress;
- company-truck observed-1099 analytical rows carry high-risk/review labels and no activation path;
- missing dimensions render explicit unavailable/incomplete states.

**Acceptance:** role- and classification-aware browser tests, fail-closed foreign-ID tests, and no regression in existing contractor portal signing/dispute/detail journeys.

### PR G1-DOM-09 — G1 exit evidence pack

**Deliverables:**
- traceability matrix from contract clauses to schema/types/tests;
- exact SHA validation evidence;
- migration fresh-chain/upgrade evidence;
- tenant-negative and replay/ambiguity probes;
- legacy LP regression evidence;
- managed-OO/W-2/company-truck-1099 fixture verdicts;
- explicit list of remaining blocked legal/professional gates.

**G1 exit cannot be claimed** merely because schema exists. Exit requires independent review, clean upgrade, golden/regression evidence, and signed-off internal architecture per the V5 gate language. Legal/professional activation remains blocked even after G1.

## 4. Data migration and compatibility strategy

1. Existing rows remain authoritative in their current tables until a reviewed adapter or migration explicitly maps them.
2. No backfill of observed worker relationship, classification review status, party independence, or relationship/control evidence without exact scoped evidence. `unknown` is the honest state.
3. Existing `performance_drivers.driver_type` values are legacy operational labels, not classification facts. They may inform mapping review but must not be copied into canonical observed relationship or classification fields.
4. Existing LP program configurations remain in `program_options`; `ProgramEnrollment` references exact versions rather than replacing them.
5. Corrections are forward-only. No edit of signed terms, posted financial records, generated artifacts, audit events, or historical fixture expectations.
6. Any future physical consolidation requires a separate compatibility/rewrite decision; this plan does not authorize it.

## 5. Verification matrix

| Risk | Required probe |
|---|---|
| W-2 pay routed into contractor settlement | Type/schema negative test plus posting-path static boundary check |
| Contractor employee treated as carrier employee | Synthetic arrangement resolver test |
| Company-truck observed-1099 silently activated | Database constraint/activation-state negative test |
| Related-party/independence evidence missing or inferred | Unknown/broken-chain fail-closed probes across ownership, control, family/proxy/nominee, support/guarantee, dependence, overlap-role, and leasing/pricing/credit/disposition decision-independence cases; evidenced absence requires source/date/document lineage |
| Review or legal artifact accepted by mutable ID, wrong kind, or label | Exact artifact kind/ID/version/hash/canonical-serialization, reviewer authority, scope, valid-time, and supersession negative tests |
| Domain completeness misread as legal readiness | Snapshot without contract-canon facts still blocks generation, signing, payroll, settlement posting, and external activation |
| Activation gates collapsed into one boolean | Separate tenant/jurisdiction/valid-time, required-evidence, status/reason/authority/artifact/audit assertions for source observation, synthetic analysis, contract generation, signature, payroll, settlement posting, external operations, and termination/suspension/correction transitions |
| Blanket 1099/relationship backfill | Migration-content scan plus adapter fixture proving `unknown` remains unknown |
| Confidential oracle leakage | tree/history scan for host-local fixture values and oracle file content |
| Legacy LP regression | Existing accepted LP scenario/fixture suite unchanged |
| Cross-tenant identity collision | Two-tenant identical-external-ID test |
| Duplicate import replay | Replay same envelope; exactly one canonical fact/effect |
| Ambiguous VIN/driver/worker mapping | Unresolved state, no silent join |
| Missing material cost/payroll data | Financial completeness false/materially incomplete, never zero-filled |
| Effective-dated split | Old valid period uses old snapshot; new valid period uses new version |
| Finance-engine contamination | Diff allowlist shows no settlement/escrow internal modifications |

## 6. Standard validation commands

Use the narrowest meaningful checks first, then broader validation when the freeze and host capacity permit:

```bash
npm run typecheck
npm run test -- tests/unit/hybrid-operating-model-contract.test.ts
npm run validate:migration-list
npm run validate:integration-contracts
npm run validate:v5-reference-fixtures
npm run scan:secrets
```

Before G1 exit, run the repository’s accepted integrated validation path rather than treating the focused checks as certification.

## 7. Explicit exclusions

The implementation sequence must not:

- alter settlement waterfall, escrow/reserve posting, ledger posting, purchase-credit, protected-floor, or ancillary charge internals;
- execute payroll or create a payroll system of record;
- execute contracts, sign documents, activate workers, or classify workers;
- write to TMS/ELD/accounting/payroll/fuel/maintenance/provider systems;
- move money or initiate payment/escrow/title/repossession actions;
- copy confidential V4/V5 fixture content into the repository;
- use AI or internal review as a substitute for counsel/CPA/payroll/classification approval.

## 8. Lane coordination notes

- The compliance contract-generation remediation specification is a dependency for legal/document integration, not a competing workstream. G1 domain work must consume authoritative facts rather than creating a second applicability derivation path.
- Product-engineer’s current canon-visible state is preparation for post-freeze contract-canon remediation; no conflicting hybrid implementation is present in `lane-evidence/product-engineer/` at the time of this plan.
- Portal coupling analysis from avatar should drive UI sequencing only after snapshot resolution is stable.
- Any overlap with finance/interface work owned by other G1 roles must be resolved through the single authoritative interface contract, not parallel implementations.
