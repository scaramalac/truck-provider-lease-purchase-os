# DANA — consolidated CO01–CO20 canon-compliance gap summary (2026-12-18)

**Lane:** dana  
**Consolidation HEAD:** `b529c4015ac4020f4083864b060ba03d024adebc`  
**Scope:** consolidated readout of Dana's CO01–CO20 canon-compliance verification backlog across all published tranches. This is an evidence index and gap summary, not a certification decision, release decision, or substitute for exact-SHA pinned binding validation.

## Governing boundary

- No product surface was modified by Dana. All Dana outputs are confined to `lane-evidence/dana/`.
- This host lacks a usable database role matrix, Docker daemon, production Next build, and production-like `.env`; DB/runtime behaviors not executed by Dana remain **INCONCLUSIVE** even when strong static surfaces exist.
- Independent security-reviewer scratch live-fire artifacts are treated as corroborating evidence only, not as Dana-executed evidence and not as pinned final certification.
- **FAIL — evidence gap** means required canon acceptance evidence was searched for and not found or is explicitly design-only/incomplete. It is not automatically a product-defect claim.
- **No CO currently has a complete canon-compliance PASS.** Several have strong narrow positive controls, but every CO remains partial, later-gated/inconclusive, or acceptance-evidence-absent at full canon scope.

## Published Dana evidence index

| artifact | sha256 |
|---|---|
| `co-financial-verification-2026-12-17.md` | `78fec6214788318bb5330dcd2c14d6ceee1adda0f179e410bc294e2280499c2c` |
| `co-financial-verification-tranche2-2026-12-17.md` | `43c767115ff748a41e71cba7d5df5d5d8662bb885362b5e1ced4801f7e01296c` |
| `co01-co20-requirement-surface-matrix-2026-12-17.md` | `ffbf5398411b96cfccd876ebce34c727b4037f20791862bd0069e86ea6738354` |
| `co-security-verification-2026-12-18.md` | `931f9eebb3fe6028c8ba4902e52edbc8f5b9eb85a0c42335a9ab08ad960bf689` |
| `co-data-truth-verification-2026-12-18.md` | `850e838c05520e80a3be42a7a48aa552c1ce2f42c82e149186f59c58f0dd0980` |
| `co-financial-health-capital-verification-2026-12-18.md` | `c51517767d39f68dc81df6075d3c426e8b7cf42ed6b48af485dfba6820e82633` |
| `co-hybrid-outcome-verification-2026-12-18.md` | `5595ecb6ff58784188fa97e2d30c944ef257c9f31441aaf83c1e2d0bb3a4f6de` |
| `co-operational-latergate-verification-2026-12-18.md` | `2efc0129e395a92cb3e504c1f57a3a0df664a848ebbacf890132a8a6fd832929` |

## Consolidated CO verdict matrix

| CO | consolidated verdict | strongest positive evidence | principal unresolved canon gap |
|---|---|---|---|
| CO01 — Data Fabric & Transportation Truth | **PARTIAL / canon incomplete** | Source-envelope identity, parser fail-closed behavior, payload hashing, revision/entity-sensitive keys, exact control totals, freight schema surface; Datatruck CSV 10/10 and integration-related 55/55 Vitest executed. | Revision/correction lineage is incomplete/fail-closed; correction runtime fields unused; divergent revision support absent; DB-backed import/RLS behavior not Dana-executed; latent `voided_by_id` static inconsistency found in unreachable revision path. |
| CO02 — Authoritative Financial & True Load Profitability | **PARTIAL / exact profitability evidence absent** | Exact historical percentage split, accessorial separation, settlement-waterfall and financial-golden tests; settlement program-binding static surfaces. | Exact true-load profitability fixture absent; midweek policy-change acceptance not executed; unified event-grain profitability bridge remains unproven/gapped. |
| CO03 — Contractor Financial Health & Ownership | **PARTIAL** | Exact ownership/purchase allocation, remaining obligation, non-vested-equipment-equity control text, performance missing-data/adverse-action language, relevant 36/36 capital/performance tests. | DB-backed reversal restoration not Dana-executed; unsupported rent/UI negative path unverified; operational enforcement of non-punitive stress use unproven. |
| CO04 — Revenue Leakage & Financial Exceptions | **PARTIAL / major bridge and replay gaps** | Protected-floor waterfall 13/13; control totals, duplicate/idempotency, synthetic integration reconciliation controls. | Exact earned/invoiced/collected bridge absent; restricted cash/bank ingestion absent; canon-scale universal replay absent; DB-backed duplicate/control-total runtime not Dana-executed. |
| CO05 — Business Opportunity & Portfolio Optimization | **LATER-GATED / prerequisite verification INCONCLUSIVE** | Existing financial-scenario/ancillary machinery is adjacent; CO05 itself defers full engine build to later phases. | Exact business-opportunity engine, portfolio optimization, revenue-leakage detector, digital twin scan zero; prerequisite-interface confirmation not executed. Absence is not counted as current product defect because implementation is expressly later-gated. |
| CO06 — Business Control, Health Index & Evidence UX | **PARTIAL-EXECUTED narrow KPI/performance controls** | KPI reporting-period validation, deterministic performance weights, exact 95.05 regression, safety ceiling 77.75→59, sparse-data insufficiency, exposure normalization, prohibited adverse-action language; performance-scoring 17/17 Vitest. | Exact executive health index/evidence UX acceptance absent or unproven; DB-backed KPI, drill-through/export/API/UI equality, stale-source behavior, accessibility, intercompany elimination, resilience/restore/quota, and SOP tabletop evidence not executed. |
| CO07 — Fleet Capital, Digital Twin & Predictive Intelligence | **PARTIAL** | Exact acquisition cost basis/fixed markup/landed cost, valuation-evidence rejection, zero-interest principal/profit separation, 15-truck portfolio regression, related-party validation; equipment/performance 36/36 tests. | Generic annual-flow NPV/IRR/payback acceptance absent; duplicate acquisition-invoice control absent; VIN/overlap/related-party DB behaviors not executed; direct digital-twin/predictive-intelligence canon surface absent. |
| CO08 — AI Executive Advisory & Tenant Boundaries | **PARTIAL adjacent security controls / AI surface absent** | Tenant/RLS surfaces statically pinned; security-reviewer scratch live-fire corroborates single-table tenant and contractor isolation; credential boundary, integration mock-only boundaries, audit/document controls executed narrowly. | Direct AI/executive-advisory implementing surface absent; tenant live-fire not Dana-executed and single-table scoped; full AI quota/retrieval/cost boundary unproven. |
| CO09 — Outcome Intelligence & Customer Value Ledger | **FAIL — canonical evidence absent; narrow adjacent primitives only** | Forecast benefit arithmetic, actual-vs-projected missing-data behavior, insufficient-correlation controls executed. | No implementing outcome/customer-value ledger, causal attribution ledger, customer net value, pilot baseline/shadow settlement, subscription-cost deduction, or overlap-prevention acceptance evidence. |
| CO10 — Growth Partners & Shared Strata IP Governance | **PARTIAL adjacent legal/security machinery / exact partner governance absent** | Existing tenant isolation, legal/versioning, approval, audit, related-party, and synthetic-provider controls are relevant adjacent evidence. | Exact growth-partner/shared-Strata/IP-governance/commercial-intelligence/tenant-deletion/MoveStrata/cross-company-IP scan zero; required commercial-boundary, feature-flag, revocation, deletion, and no-posting matrices unexecuted. |
| CO11 — Hybrid Fleet Domain & Policy Migration | **FAIL — design-only / acceptance evidence absent** | G1 hybrid design document exists and is machine-verified as design-only; legacy LP/OO adjacent surfaces exist. | No canonical schema migration, backward-compatible dated assignment implementation, mixed-fleet fixtures, rollback, ambiguity handling, or two-tenant negative evidence. |
| CO12 — Managed Owner-Operator Services & Settlement | **FAIL — acceptance evidence absent** | Ancillary services/settlement machinery is adjacent. | Zero configurable managed-OO/compensation vocabulary in product scan; no itemized managed-OO acceptance sequence, optional refusal, duplicate deduction, accessorial/dispute/no-load/correction proof, or activation-gate evidence. |
| CO13 — Company Fleet & Payroll Cost Intelligence | **FAIL — acceptance evidence absent** | None beyond design language. | Zero exact payroll/company-fleet vocabulary in product scan; no payroll import, wage/burden/benefit cost model, correction, split assignment, employment/safety gate, or reconciliation evidence. |
| CO14 — Hybrid Financial Truth, Shop Economics & Portfolio Intelligence | **FAIL — canonical acceptance evidence absent; adjacent primitives PASS** | Entity-attribution exact controls, ancillary double-count controls, invalid fleet rejection, missing actual/projected insufficient-data behavior; financial-engine 9/9 Vitest. | Unified financial truth, intercompany elimination, matched cohorts, shop economics, portfolio intelligence scan zero; no cross-model canonical ledger or elimination/matched-cohort golden fixture. |
| CO15 — Baseline Consolidation & Hybrid Authority | **FAIL — acceptance evidence absent** | None direct. | Zero baseline-consolidation/hybrid-authority/canonical-authority/independent-three-model scan hits; no clean baseline migration or independent three-model worker fixtures. |
| CO16 — Autonomous Runtime & Scoped Adapters | **FAIL — acceptance evidence absent** | Existing approval/idempotency/audit/mock integration controls are adjacent but not autonomous runtime. | Zero autonomous-runtime/scoped-adapter/capability-registry/outbox/kill-switch/unknown-receipt/crash-after-send hits; required negative matrix absent/unexecuted. |
| CO17 — Recipe Library & Builder | **FAIL — planning marker only** | `first 20 recipes` appears only as a planning marker in `scripts/daily-report.mjs`. | No registry-driven recipe library/builder, template activation, Control workspace, dry-run behavior, authorized-action matrix, or positive/negative/replay tests. |
| CO18 — Commercial Entitlements & Marketplace | **FAIL — planning marker / ancillary adjacency only** | `marketplace` appears only as a planning marker; ancillary subscription pricing exists but is unrelated to commercial entitlement enforcement. | No unified entitlement/usage policy, bundles/tiers/caps, upgrade/downgrade, duplicate-success, GMV-versus-net-revenue, customer budget/consent, or marketplace implementation evidence. |
| CO19 — Outcome & Independent Financial Evidence | **FAIL — canonical evidence absent; adjacent primitives PASS** | Forecast-benefit exact arithmetic, no realized-profit field in narrow object shape, actual-vs-projected missing-data control, correlation insufficiency controls, entity-attribution primitives. | No shadow settlement, independent financial evidence, outcome value ledger, customer net value, causal-attribution ledger, subscription-cost subtraction, overlap prevention, or independently reproduced canonical golden evidence. |
| CO20 — Legal, Security & Production Assurance | **PARTIAL / production assurance incomplete** | TOTP/encryption/tamper rejection, document malware classification/path boundary, audit inventory, integration mock-only boundaries, secret scan, static tenant/RLS/credential surfaces; security-reviewer corroboration for narrow live-fire scopes. | AI-advisory surface absent; owner-email/example-purity unresolved; production request-server live-fire not locally possible; production legal/provider activation evidence absent; full assurance matrix not executed. |

## Cross-cutting canon blockers

1. **Runtime evidence boundary:** a compliant scratch/heavy-validation estate is required for DB-backed constraints, RLS, migrations, reversal restoration, import behavior, KPI computation, tenant/job/cache matrices, and production-auth/server behavior.
2. **Canonical hybrid domain is design-only:** CO11–CO15 cannot be closed until approved implementation exists for dated authority/worker/equipment/compensation separation, migration/rollback, fixtures, and tenant negatives.
3. **Financial truth is strong but narrower than canon:** exact arithmetic and synthetic integration controls exist, while true-load profitability, universal replay, bank/restricted-cash ingestion, unified revenue/cash/liability truth, intercompany elimination, and matched-cohort comparisons remain absent/unproven.
4. **Outcome/value infrastructure is absent:** CO09/CO19 share the same canonical gap: no outcome ledger separating estimate, action, observation, attribution, cost, subscription, cash timing, capacity value, and overlap prevention.
5. **Automation/commercial layers are planning-marker-only:** CO16–CO18 have no direct implementation evidence for autonomous runtime, recipes, entitlements, or marketplace. Adjacent approval/idempotency/subscription-pricing machinery must not be overread.
6. **Security assurance is substantial but incomplete:** narrow controls execute, but production assurance cannot be certified without live-fire exact-SHA validation, owner-email purity disposition, AI advisory implementation/boundaries, and production legal/provider activation evidence.
7. **Known latent static inconsistency:** CO01 revision/correction lineage is fail-closed/incomplete, and the unreachable revision-void path has a semantic/type mismatch around `voided_by_id`; this requires authorized product repair outside Dana's lane.

## Recommended verification order when implementation/environment windows open

1. DB-backed CO01/CO04 scratch-estate matrix: exact file replay, divergent revision, duplicate cross-batch detection, control-total rollback, unmapped identity failure, correction lineage, RLS, and settlement linkage.
2. DB-backed CO03/CO07 reversal/capital matrix: payment reversal restoration, duplicate acquisition invoice, conflicting VIN/title, overlapping assignment, related-party transfer blocking, and generic annual-flow NPV/IRR/payback.
3. CO06 executive/evidence matrix: exact KPI fixture values, stale/missing states, intercompany elimination, UI/API/export equality, accessibility, health-weight example, safety-critical visibility, restore/quota, and SOP tabletop evidence.
4. Canonical hybrid implementation verification for CO11–CO15 only after an approved implementation window: migrations/rollback, effective dates, ambiguity, three-model fixtures, payroll cost corrections, intercompany elimination, matched cohorts, and tenant negatives.
5. CO16–CO18 implementation verification only after approved implementation: autonomous runtime negatives, recipe registry/builder tests, entitlement/marketplace tier/cap/GMV/consent tests.
6. CO09/CO19 outcome ledger verification: baseline/shadow settlement, independent calculation, subscription/cost deduction, no double counting, causal-attribution separation, missing-data handling, and independently reproduced golden evidence.
7. CO08/CO20 exact-SHA live-fire assurance: tenant/API/job/cache/vector isolation, audit tamper, privilege escalation, approval bypass, credential revocation, secret/example purity disposition, AI quota/bounded error, restore/reconciliation, and production activation gates.

## Non-claims

1. No production readiness, certification, deployment, activation, legal approval, accounting approval, or pinned binding-run claim.
2. No claim that any CO is fully canon compliant.
3. No claim that Dana-executed pure/static tests certify DB, UI runtime, production server, external provider, or live financial/legal behavior.
4. No confidential CO source text or confidential fixture values are republished here.
