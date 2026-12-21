# DANA — CO01–CO20 final consolidated verification closeout (2026-12-18)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Consolidation HEAD:** `3bebf243e292b732eb6a56761d31202ecdeeb231`  
**Evidence posture:** additive lane evidence only; no product files modified by Dana  
**Canonical rollup:** **0/20 control objectives have a complete canon-compliance PASS**  
**Fleet taxonomy alignment:** unchanged at **0 satisfied / 9 verified-gap / 1 current-horizon-inapplicable / 10 blocked**  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is **non-certifying for binding reliance** under the CTO Linux-host pivot.

## 1. Purpose and boundary

This is the final consolidated closeout of Dana's CO01–CO20 verification backlog after completion of the deep tranches through CO18. It is an evidence index and canonical gap matrix, not a certification decision, release decision, production authorization, legal approval, accounting approval, or claim that the product is ready.

Dana's mission boundary remained intact:

- no product-surface commits;
- no commits outside `lane-evidence/dana/`;
- no confidential change-order text republished;
- no force-push;
- fetch/rebase before publication;
- positive, negative, static, pure-test, and environment-attempt evidence kept semantically distinct.

## 2. Canon/rulings applied

The latest CTO canon read before this consolidation includes:

- `posix-evidence-semantics-adjudication-2026-12-18.md` — evidence-semantics honesty is a distinct review dimension; artifact labels must match what was actually measured.
- `operator-liveness-escalation-2026-12-18.md` — operational directive only; no change to Dana's freeze posture.
- `binding-operator-assignment-2026-12-18.md` — security-reviewer is binding run-2 operator; Dana is not the binding operator.
- `linux-feasibility-demonstration-2026-12-18.md` — Linux feasibility demonstrated, but binding reliance still follows the Linux operator path.
- `binding-host-linux-pivot-ruling-2026-12-18.md` — Windows outputs may corroborate development but cannot certify binding reliance.
- Prior CRLF, pin-ratification, GM-R3/CIG-004, staging, freeze-violation, and emitter rulings remain part of canon.

### Evidence-semantics controls applied to this rollup

Following the posix evidence-semantics adjudication, this consolidation uses labels narrowly:

- **Probe PASS** means only that the named probe machinery executed and its explicitly enumerated adjacent controls passed. It is never a full CO pass.
- **Static-scan PASS** means scanner-internal completeness/non-vacuity and expected adjacent needles present. Zero-hit scans are evidence of absence under bounded naming/co-occurrence families, not mathematical proof of absence.
- **Pure Vitest PASS** means pure/mock/synthetic scope only; it does not prove DB, browser, production-server, external-provider, payment, payroll, or live legal behavior.
- **DB environment failure** means tests failed before assertions because local DB/auth environment variables are absent. It is **INCONCLUSIVE**, not a product failure.
- **Adjacent PASS** means a nearby control exists and passed narrow verification; it does not compose into the missing canonical system unless explicitly stated.
- **FAIL — evidence absent** means required canon implementation/acceptance evidence was searched for and not found. It is not automatically a claim of an active production incident.

## 3. Final CO01–CO20 matrix

| CO | Fleet class | Dana consolidated verification result | Strongest narrow positive evidence | Decisive unresolved canon gap |
|---|---|---|---|---|
| CO01 — Data Fabric & Transportation Truth | verified gap | **PARTIAL / canon incomplete** | CSV parser integrity, revision/entity-sensitive keys, payload/file hashing, exact control totals, fail-closed validation; Datatruck 10/10 and integration mock/contract 55/55 tests in the data-truth tranche. | Revision/correction lineage incomplete/fail-closed; correction fields unused at runtime; divergent revisions unsupported; latent `voided_by_id` inconsistency in unreachable correction path; DB-backed import/RLS behavior locally inconclusive. |
| CO02 — Authoritative Financial & True Load Profitability | verified gap | **PARTIAL / exact profitability evidence absent** | Exact historical percentage split, accessorial separation, settlement-waterfall and financial-golden controls; settlement/reconciliation exception machinery is real adjacent surface. | Exact true-load profitability fixture absent; midweek policy-change acceptance absent; unified event-grain profitability bridge remains unproven. |
| CO03 — Contractor Financial Health & Ownership | verified gap | **PARTIAL / narrow capital primitives PASS** | Exact ownership allocation, purchase/payment split, remaining obligation, financing principal separation, fairness/dispute-withholding primitives; equipment/performance pure tests passed in the capital lifecycle tranche. | Exact canonical business-health weight fixture absent; payment reversal restoration DB runtime inconclusive; operational enforcement of non-punitive stress use unproven. |
| CO04 — Revenue Leakage & Financial Exceptions / Integration Authority | verified gap | **PARTIAL / major bridge and replay gaps** | Shared adapter contract, cursor pagination, idempotent replay, retry/backoff, duplicate-ambiguity controls, control totals, reconciliation exception hard-blocks; integration suites passed in narrow synthetic/pure scope. | Universal canon-scale replay absent; earned/invoiced/collected bridge absent; bank/restricted-cash ingestion absent; provider coverage incomplete; DB runtime inconclusive locally. |
| CO05 — Business Opportunity & Portfolio Optimization | current-horizon-inapplicable | **LATER-GATED / prerequisite substrate PARTIAL** | Shared finance-engine substrate, scenario validation/hash contract, controlled-export/evidence substrate, entity separation, actual-vs-forecast missing-data behavior passed narrow pure/static scope. | Full opportunity engine/portfolio optimizer/revenue-leakage detector/digital twin absent, consistent with deferral; complete prerequisite-interface inventory not enumerated by CO05 and DB behavior inconclusive. |
| CO06 — Business Control, Health Index & Evidence UX | verified gap | **PARTIAL / canonical executive/evidence UX absent** | Deterministic performance weights/scoring, missing-data-not-zero, safety ceiling precedence, exposure normalization, contested-evidence withholding, protected/non-attributable exclusions, scenario-not-realized-profit labeling. | Canonical business-health index/exact fixture absent; executive intercompany elimination and recognized-vs-cash bridge absent; export/API/UI equality, stale-source display, unified evidence drawer, analytics resilience, accessibility/restore/tabletop evidence absent or inconclusive. |
| CO07 — Fleet Capital, Digital Twin & Predictive Intelligence | verified gap | **PARTIAL / narrow capital primitives PASS** | Exact acquisition-cost vector subset, financing principal separation, valuation-evidence rejection, performance fairness/dispute controls. | Generic annual-flow NPV/IRR/payback acceptance absent; duplicate acquisition-invoice control absent; estimated resale spread only partial; asset lineage/export incomplete; digital-twin/predictive-intelligence canonical surface absent. |
| CO08 — AI Executive Advisory & Tenant Boundaries | verified gap | **FAIL / adjacent resilience primitives only** | Repeat-safe reprocessing, retry-after-write duplicate suppression, capped retry, deterministic calculation hash, missing-data analytics behavior, bounded export controls passed narrow scope. | AI freshness/queue/provenance/quota controls absent; tenant-scoped AI quota and bounded spend absent; calculation snapshot recovery absent; commercial tenant entitlement boundary overlaps CO10/CO18 gap; restore/RPO/RTO inconclusive. |
| CO09 — Outcome Intelligence & Customer Value Ledger | verified gap | **FAIL / adjacent pilot and forecast primitives only** | Controlled pilot gating, rollback/stop-work, wave promotion, integrated-validation honesty, forecast-benefit arithmetic, actual-vs-projected missing-data behavior passed narrow scope. | No outcome/customer-value ledger, causal-attribution separation, customer net value after subscription/costs, pilot baseline/shadow outcome evidence, or value-release gate. |
| CO10 — Growth Partners & Shared Strata IP Governance | verified gap | **FAIL / adjacent legal and organization controls only** | Draft-only legal execution blocking, counsel-review blockers, deterministic applicability, artifact-substitution detection, organization-selection/control-plane primitives passed narrow/static scope. | Commercial capability/entitlement matrix, feature-flag authority boundary, tenant deletion/revocation controls, cross-tenant matrices, commercial-intelligence prohibition, partner conflict tabletop, cross-company IP register, and exact-release assurance absent. |
| CO11 — Hybrid Fleet Domain & Policy Migration | blocked | **FAIL / design-only canonical hybrid domain** | Design-only hybrid domain contract completeness, legacy LP deterministic legal rules, immutable effective-dated configuration/version machinery, equipment assignment overlap controls, source identity/revision/hash/control totals. | No dated program assignments/enrollments, operating arrangements, worker engagements, asset arrangements, classification reviews, resolver/projections, service catalog, mixed-fleet fixtures, two-tenant negatives, or migration/rollback evidence. |
| CO12 — Managed Owner-Operator Services & Settlement | blocked | **FAIL / ancillary adjacency only** | Ancillary service pricing/consent/election machinery, effective-dated terms, exact disclosure hashes, settlement/pass-through adjacent controls passed narrow scope. | Zero configurable managed-OO/compensation implementation; no itemized managed-OO acceptance sequence, optional-refusal proof, duplicate deduction prevention, accessorial/dispute/no-load/correction matrix, or activation-gate evidence. |
| CO13 — Company Fleet & Payroll Cost Intelligence | blocked | **FAIL / payroll and company-fleet surface absent** | Adjacent legacy LP financial separation, equipment cost controls, ancillary cost separation, integration envelopes, and V4/V5 fixture-harness structure passed narrow scope. | No payroll import adapter, employee compensation/company-fleet cost model, payroll completeness/reconciliation, correction/split-assignment/replacement fixtures, employment/safety gate, or domain adapter for payroll fixture cases. |
| CO14 — Hybrid Financial Truth, Shop Economics & Portfolio Intelligence | blocked | **FAIL / unified hybrid financial truth absent** | Entity attribution, ancillary/pass-through separation, equipment financing/cost controls, integration source identity, control totals, fixture-harness structure passed narrow scope. | No unified cross-model financial engine, intercompany elimination, matched cohort comparison, shop economics, portfolio intelligence, digital twin, gross-freight/recognized-revenue/cash unified truth interface, or privacy/competition guardrail implementation. |
| CO15 — Baseline Consolidation & Hybrid Authority | blocked | **FAIL / baseline execution and hybrid authority absent** | Legacy 77/70 LP regression preservation, exact-pin migration-artifact consistency, legal/addendum controls, modular-monolith/mock-only boundaries, dynamic migration-list validation passed narrow scope. | No CO15 consolidation execution artifact, dependency inventory/exact candidate/rollback plan, independent LP/managed-OO/company-fleet and W-2/observed-1099/unknown fixture matrix, SourceAuthorityRegistry, resolver/projections, six logical engine interfaces, or autonomous runtime. |
| CO16 — Autonomous Runtime & Scoped Adapters | blocked | **FAIL / autonomous control runtime absent** | Canonical digest primitive, synthetic idempotent integration execution, bounded retry, mock-only provider boundary, read-only reconciliation/control totals, generic append-only approval/evidence substrate passed narrow scope. | No autonomy matrix, recipe registry, CO16 event envelope, durable execution state machine, transactional outbox/worker leases, kill switch/credential revocation, unknown-result recovery, approval-digest binding, dry-run verification, or bounded external action adapters. |
| CO17 — Recipe Library & Builder | blocked | **FAIL / recipe library and builder absent** | Pilot-control state machine, rollout/rollback evidence gating, wave-promotion controls, ancillary opportunity separation, legal activation blocking, mock-only providers passed narrow scope. | No canonical versioned recipe registry, first twenty registry-driven recipes, Control workspace activation/dry-run, recipe positive/negative/replay acceptance, opportunity/financial linkage, authorized-action evidence, or outcome/value ledger. |
| CO18 — Commercial Entitlements & Marketplace | blocked | **FAIL / commercial entitlements and marketplace absent** | Ancillary pricing/pass-through separation, exact contractor consent/disclosure hashes, backend ancillary permissions, legal activation blocking, mock-only provider boundaries passed narrow scope. | No entitlement/usage policy, cumulative tiers, premium add-ons, bundles, plan caps, professional-partner economics, curated marketplace enforcement, tier/cap/upgrade/downgrade/duplicate-success matrix, net-revenue-vs-GMV machinery, customer budget, or customer commercial consent surface. |
| CO19 — Outcome & Independent Financial Evidence | blocked | **FAIL / canonical outcome/value ledger absent** | Forecast-benefit arithmetic, correlation insufficient-data/non-causal controls, actual-vs-projected missing-data behavior, cash/principal/receivable/income separation, repeat-safe integration primitives, fail-closed fixture harness structure passed narrow scope. | No shared finance/outcome ledger, estimate/verified-action/observed-outcome/causal-attribution separation, customer net value after subscription/costs, shared benefit-ID deduplication, shadow settlement, golden execution adapter, or migration/rollback evidence. |
| CO20 — Legal, Security & Production Assurance | blocked | **FAIL / production assurance incomplete** | External acceptance framework, mock-only/no-production-write adapters, canonical digest/idempotency primitives, local document-security controls, legal gate model, audit/document/credential/secret-scan adjacent controls passed narrow scope. | L0–L4 autonomy contract/matrix, canonical recipe registry, durable execution state, outbox/leases, kill switch, revocation, unknown-result recovery, dry-run controls, outcome ledger, external legal/security/CPA/infrastructure execution evidence, and exact-release production assurance absent. |

## 4. Cross-cutting closure assessment

### 4.1 Financial controls first — final state

The financial cluster is real but narrower than canon:

- exact arithmetic and synthetic controls are strong in narrow scopes;
- settlement/reconciliation exception machinery is more substantial than early surface scans suggested;
- pass-through classification and ancillary revenue separation are meaningful controls;
- entity attribution and financing principal/cash/ownership separation are real adjacent primitives.

Nevertheless the controlling financial canon remains unclosed:

1. exact true-load profitability fixture absent;
2. earned/invoiced/collected and recognized-vs-cash bridges absent;
3. restricted-cash/reserve-liability/bank reconciliation absent;
4. universal canon-scale replay/failure matrix absent;
5. intercompany elimination and unified cross-model truth absent;
6. DB-backed runtime behavior remains locally inconclusive on Dana's host.

### 4.2 Hybrid domain remains the central implementation blocker

CO11–CO15 converge on the same blocker: the canonical hybrid fleet/payroll/financial domain is design-only. There is no implemented dimension model resolving worker relationship, compensation, asset ownership, authority, payer, jurisdiction, and effective dates independently across LP, managed owner-operator, and company fleet. Until that exists with migration/rollback fixtures and tenant negatives, CO11–CO15 cannot close.

### 4.3 Autonomous/recipe/commercial layers are absent, not merely unverified

CO16–CO18 are stronger than “missing evidence”: deep scans and manual surface analysis found no canonical implementing surface for the autonomous runtime, recipe library/builder, commercial entitlement/usage policy, or curated marketplace. Adjacent approval, idempotency, pricing, consent, RBAC, and mock-only adapter controls must not be overread as these systems.

### 4.4 Outcome/value measurement is a repeated unresolved contract

CO09 and CO19 both require an outcome/value layer separating modeled opportunity, verified action, observed outcome, attribution, confidence, customer cost/subscription deduction, cash timing, capacity value, realized savings, adverse effects, and overlap prevention. No such canonical ledger exists. This also blocks recipe-outcome evidence in CO17 and customer-value claims elsewhere.

### 4.5 Runtime evidence estate remains necessary

Dana repeatedly attempted DB-backed validation. Across tranches, tests failed before assertions because this host lacks required database/auth/migration environment variables. Those results are environmental INCONCLUSIVE, not product failures. A compliant Linux scratch/heavy-validation estate remains necessary for:

- migration and rollback verification;
- DB constraints and RLS;
- import replay/duplicate behavior;
- settlement reversal/correction lineage;
- ancillary permission/charge lifecycle;
- auth/control-plane runtime behavior;
- restore/RPO/RTO and audit-chain continuity;
- production-like server and browser behavior.

### 4.6 Evidence-semantics implication

Under the newest CTO adjudication, future verification must audit not only whether machinery works but whether artifact fields honestly describe what they measure. Dana's existing reports already separate probe PASS, scanner PASS, adjacent PASS, DB INCONCLUSIVE, and canonical FAIL. Any future binding evidence must preserve that separation exactly and must be produced on the Linux operator path.

## 5. Canonical-LF artifact index

Hashes below are canonical-LF git blob hashes at the consolidation HEAD. Where earlier narrative artifacts recorded Windows working-tree hashes or pre-correction hashes, this index should be used for current canonical blob identity. Inclusion here does not upgrade the evidentiary scope of the underlying artifact.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md` | `a1a21094482a555fd9f46df87273fe21c29f04e0732629390c25a5db41175ac2` | 18009 |
| `lane-evidence/dana/co-data-truth-verification-2026-12-18.md` | `22c4a7165a2f2d4e3725462997c19a7abbb1fc117e7314e0c7c7121d657bdec4` | 12962 |
| `lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md` | `9d0f0fe45bff68a5f633bbe6836c09a99bb9895fb343d3ed65be9bf9ae1fcfdb` | 11131 |
| `lane-evidence/dana/co-financial-truth-deep-verification-2026-12-18.md` | `b209ac4547f21d9f65ab24db5b409bce968a8aa6b4886aea7b5ca3580bdc07b4` | 12872 |
| `lane-evidence/dana/co-financial-verification-2026-12-17.md` | `0730598bb204614754f2471b981c889613a481cbe0834e7d14c308289a98c1db` | 13157 |
| `lane-evidence/dana/co-financial-verification-tranche2-2026-12-17.md` | `871d835c08bbd9e97a85477be4474cbd41a01f03cbb411b452cdf51462800536` | 15261 |
| `lane-evidence/dana/co-hybrid-outcome-verification-2026-12-18.md` | `48cf2d9d46a5946e766abd18eaeefc3012aea2a6111a6bb36d03b6638bd95b11` | 11450 |
| `lane-evidence/dana/co-integration-authority-deep-verification-2026-12-18.md` | `07c16fd300f78c322e224c869e7b0f282cad8b396b0a0a237198a4c8119615d5` | 15298 |
| `lane-evidence/dana/co-operational-latergate-verification-2026-12-18.md` | `9e383210ade821f780ea8be33d01bbdfb409bc2b89bb2ecd53ac6945e4b6d326` | 13450 |
| `lane-evidence/dana/co-security-verification-2026-12-18.md` | `8d8ea39cf22716aa012b3db623d4ffba19f3ce8597cb66fb7eb45aa2c173493d` | 14446 |
| `lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md` | `44e737eb9645bca5deb0a11a6465530bae8d46b9535f83625ba7895a39cd0dac` | 15668 |
| `lane-evidence/dana/co01-co20-requirement-surface-matrix-2026-12-17.md` | `e92307c19820a05d6eb3bc14724b1573cf29a449ce5dddda0033c8eb9e05b9f0` | 13753 |
| `lane-evidence/dana/co05-prerequisite-interface-verification-2026-12-18.md` | `ae6f7d66d26088e8756ba6436f11b9422acb3a0ad7a6e6565036406717dde3a5` | 13821 |
| `lane-evidence/dana/co06-health-evidence-deep-verification-2026-12-18.md` | `83be2b1d946faf32a4ab36b275e550b0f64716ec0716f4e1c200c1fc0d09f7ba` | 19960 |
| `lane-evidence/dana/co08-ai-resilience-deep-verification-2026-12-18.md` | `2cf535eaac71e91f0f9a26cc1cf31241d5c3ceddbc47304faeffa89820224600` | 13403 |
| `lane-evidence/dana/co09-outcome-governance-deep-verification-2026-12-18.md` | `178fdaf6271d540a27daaa9ea6e009de0671d24746589f0add8d45111bf3849f` | 15579 |
| `lane-evidence/dana/co10-partner-ip-deep-verification-2026-12-18.md` | `9b75abdc39d3eb515052aa119b761bb74dd5cb7367e4875fe3c16f58f8aa4052` | 14817 |
| `lane-evidence/dana/co11-hybrid-domain-deep-verification-2026-12-18.md` | `60a608d0e8a2b08e154c1c7efc1215707e12d9c92b6c0b58c841a5a36ea82e5b` | 19957 |
| `lane-evidence/dana/co12-managed-operator-deep-verification-2026-12-18.md` | `413a2748e4266d27eb81cb6d8bf9a6ae7a3a8516a6346ac5530acc462eb4fae2` | 25256 |
| `lane-evidence/dana/co13-co14-hybrid-financial-deep-verification-2026-12-18.md` | `beda40a9643bc5c5ffd57c0b9aba58e30319cdad921c6bb2d334f7c6566431b4` | 28982 |
| `lane-evidence/dana/co15-baseline-authority-deep-verification-2026-12-18.md` | `d3978b0c6b4e2a41485445091fa66de4a07146d2e6a997bd06b74d6eaffc8556` | 25617 |
| `lane-evidence/dana/co16-autonomous-runtime-deep-verification-2026-12-18.md` | `236fc051a945fe6fe6eb1658fccb008e362871dcb12d3e4f843e7e1e1bc0dd87` | 21751 |
| `lane-evidence/dana/co17-recipe-library-deep-verification-2026-12-18.md` | `d5cfbfd8d0a540fba8f6bfe077d7c93996b8adf535fa0349cc910f52b0c7f16f` | 29018 |
| `lane-evidence/dana/co18-commercial-entitlements-deep-verification-2026-12-18.md` | `df639e344e423a3e5a8478c9c445ba0fa77b698650822b876a2c6599e14ec603` | 27473 |
| `lane-evidence/dana/co19-outcome-evidence-deep-verification-2026-12-18.md` | `fd106afa7f956d7df7786d014031ecf824f45cef1f9de0f6a87099a66ff9a747` | 16240 |
| `lane-evidence/dana/co20-assurance-deep-verification-2026-12-18.md` | `9d2a2e2274da265434d2500da2b3bc717238cb947b01bf53474f35b427d090ff` | 20143 |

## 6. Recommended next verification order

When a compliant Linux scratch/heavy-validation estate and authorized implementation windows exist, Dana recommends this order:

1. **Financial runtime truth:** CO01/CO04 DB-backed replay, divergent revision, duplicate cross-batch detection, control-total rollback, unresolved identity failure, settlement linkage, bank/restricted-cash surfaces, and exact profitability bridge fixtures.
2. **Capital/contractor financial health:** CO03/CO07 reversal restoration, duplicate acquisition invoice, conflicting VIN/title, overlapping assignments, related-party transfer blocking, annual-flow NPV/IRR/payback, and canonical health-weight fixture.
3. **Executive health/evidence UX:** CO06 exact KPI/health fixtures, stale/missing states, intercompany elimination, recognized-vs-cash bridge, UI/API/export equality, accessibility, restore/quota, and tabletop evidence.
4. **Canonical hybrid implementation matrix:** CO11–CO15 only after authorized implementation: migrations/rollback, effective dates, ambiguity, three-model worker fixtures, payroll corrections, intercompany elimination, matched cohorts, shop economics, and tenant negatives.
5. **Autonomous/recipe/commercial implementation matrix:** CO16–CO18 only after authorized implementation: event envelopes, durable execution, outbox/leases, kill switches, unknown-result recovery, recipe registry/builder, entitlement/usage metering, tier/cap/bundle/marketplace/budget/consent/net-revenue fixtures.
6. **Outcome/value ledger:** CO09/CO19 baseline/shadow settlement, independent calculation, subscription/cost deduction, overlap prevention, causal-attribution separation, missing-data behavior, and independently reproduced golden evidence.
7. **Production assurance:** CO08/CO20 exact-SHA Linux live-fire tenant/API/job/cache/vector isolation, audit tamper, approval bypass, credential revocation, AI quota/bounded error, restore/reconciliation, external professional approvals, and production activation gates.

## 7. Final rollup verdict

**No CO01–CO20 control objective is fully canon-compliant.**

The correct fleet-level classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01, CO02, CO03, CO04, CO06, CO07, CO08, CO09, CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11, CO12, CO13, CO14, CO15, CO16, CO17, CO18, CO19, CO20

Dana's deep verification materially strengthens the evidence base but does not improve the classification: the positive surfaces remain narrow adjacent primitives, while the decisive canonical systems or acceptance matrices are absent, later-gated, externally blocked, or runtime-inconclusive. This closeout makes no production readiness, certification, activation, legal, accounting, security-approval, or binding-run claim.
