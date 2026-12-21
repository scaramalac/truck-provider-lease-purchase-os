# DANA — CO01–CO20 requirement-to-surface triage matrix (2026-12-17)

**Lane:** dana  
**Git HEAD at scan execution:** `e24fdad97cf6b15cab8729eb1594c71529ac40a1`  
**Purpose:** compact triage matrix feeding the continuing CO01–CO20 canon-compliance backlog and G1 canonical-domain-contract hardening. This is **not** a final compliance certification and not a product-defect report.

## Source custody and confidentiality boundary

The CO source documents remain host-local confidential planning material under `C:/Users/scara/v5-docs/change-orders/`. This matrix republishes only CO numbers, titles already captured in the metadata inventory, high-level sanitized status labels, source metadata hashes, and repository surface paths. It does **not** republish requirement text or confidential fixture values.

## Mechanical artifacts

| artifact | sha256 |
|---|---|
| `probe-co-inventory.mjs` | `c7e49d87ff66dbb8df700baeaacc08a0995c5c53d899856f27c5ba6706d9f2e6` |
| `probe-output/co-inventory.json` | `52b738d8503ab9519d9dfe9d0d8a1939cb5b185fb521aa044053daa15d7bf831` |
| `probe-co-surface-matrix.mjs` | `55e40533bf2cae9bc7b316b47e448684e1e75153b03f674809435e94a7f955da` |
| `probe-output/co-surface-matrix.json` | `a78f80cb8131b042b3ba34dbd921e50166695e8d6476eda098e97ff4255f6638` |
| `probe-output/co-surface-matrix-run.txt` | `ffc246b9c21a59d2662025a56167e59307fe3d03f1991b273e55494f124a4791` |
| `co-financial-verification-2026-12-17.md` | `78fec6214788318bb5330dcd2c14d6ceee1adda0f179e410bc294e2280499c2c` |
| `co-financial-verification-tranche2-2026-12-17.md` | `43c767115ff748a41e71cba7d5df5d5d8662bb885362b5e1ced4801f7e01296c` |

## Reproduction command

```sh
node lane-evidence/dana/probe-co-inventory.mjs
node lane-evidence/dana/probe-co-surface-matrix.mjs
```

The surface-matrix probe scanned 777 tracked product/documentation files across `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs`, excluding generated `docs/evidence` and `lane-evidence`. It performs case-insensitive substring discovery only. **A hit is not implementation proof; a zero is not proof no adjacent capability exists.** Broad union counts are therefore not maturity scores.

Post-scan continuity: at lane head `591628c464194991f0d152b79c02aa9c4b7a1469`, `git diff e24fdad..591628c -- app lib db tests scripts docs` produced zero files, so the scan evidence remains surface-current for this matrix. New canon read since scan execution: `arman-cn4-batch-inclusion-ruling-2026-12-17`; it governs batch inclusion for the binding-path rollup repair and does not change this CO triage.

## Status vocabulary

- **PARTIAL-EXECUTED:** Dana executed at least one relevant positive/negative control, but the CO as a whole remains unproven.
- **ADJACENT-SURFACE:** implementation-like product surface exists nearby, but the exact CO acceptance surface is absent or unverified.
- **DESIGN-ONLY:** design/planning language exists, but the document is explicitly non-authorizing/design-only or no implementing runtime/schema surface was found.
- **PLANNING-MARKER-ONLY:** gate/reporting vocabulary exists, but no domain implementation surface was found.
- **NO-DIRECT-SURFACE:** the probe found no direct surface needle in the scanned repository surfaces.
- **UNVERIFIED:** Dana has not yet executed the relevant control even where a surface exists.

## Matrix

| CO | title / priority class | current triage status | strongest surfaces found | principal gap / next verification target |
|---|---|---|---|---|
| CO01 | Data Fabric & Transportation Truth — operational-truth-data | **ADJACENT-SURFACE / UNVERIFIED** | `db/migrations/0041_settlement_freight_contract_reconciliation.sql`, `lib/integrations/datatruck-import.ts`, `lib/actions/settlements.ts`, integration/import UI surfaces. Probe: `freight_transactions` 22 files, `external_record_id` 27 files. | No direct `transportation truth` or `event-grain` implementing surface hit. Verify source-envelope identity, revision/correction lineage, canonical fact derivation, unresolved-identity behavior, and cross-tenant isolation before any compliance claim. |
| CO02 | Authoritative Financial & True Load Profitability — financial-first | **PARTIAL-EXECUTED** | Tranche 1 executed exact percentage split and accessorial separation positive controls; settlement program binding surfaces pinned. Tranche 2 executed integration/idempotency partials. | Exact true-load profitability fixture remains **FAIL — evidence gap**; midweek policy change and unified event-grain bridge remain inconclusive/gapped. |
| CO03 | Contractor Financial Health & Ownership — financial-first | **PARTIAL-EXECUTED** | `purchaseScheduleSummary` positive control; financial-assurance golden tests; ownership progress surfaces. | Reversal restoration, unsupported rent characterization, incomplete-expense behavior, and stress-flag non-punitive behavior remain inconclusive or unassessed. |
| CO04 | Revenue Leakage & Financial Exceptions — financial-first | **PARTIAL-EXECUTED** | Protected-floor waterfall 13/13 executed; control-total/duplicate/idempotency primitives executed in synthetic scope. | Exact earned/invoiced/collected bridge, restricted cash/bank transaction ingestion, and 1,000-row universal replay remain **FAIL — evidence gap**. |
| CO05 | Business Opportunity & Portfolio Optimization — later-commercial | **ADJACENT-SURFACE** | Ancillary/opportunity machinery appears in `lib/finance/engine.ts`, performance pages, and hybrid domain-contract design. Probe hit generic `opportunity` in 11 files. | No direct `business opportunity` or `portfolio optimization` implementing surface hit. Verify whether existing ancillary opportunity machinery is intentionally narrower than CO05 before claiming partial compliance. |
| CO06 | Business Control, Health Index & Evidence UX — operational-control | **NO-DIRECT-SURFACE** | None found by direct needles. | Zero files hit `health index`, `evidence ux`, `business control`, or `control tower`. Needs either implementation planning evidence or explicit later-phase deferral mapping. |
| CO07 | Fleet Capital, Digital Twin & Predictive Intelligence — financial-first | **PARTIAL-EXECUTED** | Acquisition cost-basis positive control executed; specialized equipment-group NPV/IRR machinery statically located; FMV surface hit in equipment financing UI/UAT. | Generic annual-flow NPV/IRR acceptance remains **FAIL — evidence gap**; direct `digital twin` and `predictive intelligence` needles hit zero files. |
| CO08 | AI Executive Advisory & Tenant Boundaries — security-tenant-boundary | **ADJACENT-SURFACE / UNVERIFIED** | Tenant-isolation and cross-tenant surfaces are widespread in tests/migrations/docs; probe hit tenant-boundary/tenant-isolation/cross-tenant terms. | Direct `executive advisory` and `ai advisory` needles hit zero files. Tenant-boundary implementation still needs Dana security verification; do not treat presence as proof. |
| CO09 | Outcome Intelligence & Customer Value Ledger — financial-outcome-evidence | **DESIGN-ONLY plus narrow adjacent execution** | `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` contains outcome/value-ledger design language; performance analytics primitive executed for forecast-vs-actual separation. | No implementing outcome/value ledger, causal-attribution ledger, or customer-net-value surface located. Exact outcome-intelligence needles hit zero. |
| CO10 | Growth Partners & Shared Strata IP Governance — security-legal-partner | **NO-DIRECT-SURFACE** | None found by direct needles. | Zero files hit growth-partner, shared-IP, IP-governance, or partner-governance needles. Needs later-phase/legal-partner scope disposition. |
| CO11 | Hybrid Fleet Domain & Policy Migration — financial-domain-contract | **DESIGN-ONLY plus legacy adjacent surface** | `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` and implementation plan exist; legacy `program_options` and `owner_operator` surfaces exist. | The G1 contract is expressly design-only. No canonical hybrid migration/schema implementation found. Verify migration gate and future implementation only after freeze/batch authorization. |
| CO12 | Managed Owner-Operator Services & Settlement — financial-settlement-operations | **DESIGN-ONLY plus adjacent legacy/ancillary surfaces** | Managed-owner-operator design language exists in the G1 contract/plan; legacy owner-operator labels and ancillary service machinery exist. | Tranche-2 exact acceptance scan found no configurable managed-OO services/settlement implementation. Important correction: generic managed-owner-operator design mentions exist, but they are not implementation evidence. |
| CO13 | Company Fleet & Payroll Cost Intelligence — financial-payroll-cost | **DESIGN-ONLY** | Payroll/company-fleet language exists in `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` and implementation plan. | No payroll execution, payroll import, or driver-cost intelligence implementation surface found. Design docs explicitly prohibit payroll activation/posting claims. |
| CO14 | Hybrid Financial Truth, Shop Economics & Portfolio Intelligence — financial-truth-portfolio | **PARTIAL-EXECUTED** | Financial-engine scenario and ancillary double-count tests executed; missing-data negative control executed; maintenance order economics schema/UI statically located. | Unified financial-truth contract, intercompany elimination fixture, and matched-cohort comparison remain gaps; maintenance runtime behavior not executed. |
| CO15 | Baseline consolidation & hybrid authority — security-authority-consolidation | **NO-DIRECT-SURFACE** | None found by direct needles. | Zero files hit baseline-consolidation/hybrid-authority/canonical-authority needles. Needs G0/G1 authority-model mapping before verification can start. |
| CO16 | Autonomous runtime & scoped adapters — security-runtime-adapters | **NO-DIRECT-SURFACE** | None found by direct needles. | Zero files hit autonomous-runtime/scoped-adapter/runtime-adapter needles. Treat as unstarted or later-gated until explicit planning evidence is mapped. |
| CO17 | Recipe library & builder — operational-automation | **PLANNING-MARKER-ONLY** | `scripts/daily-report.mjs` contains gate/reporting vocabulary for recipes; readiness-register prose mentions automation recipes generally. | No recipe library or builder implementation surface found. Planning markers are not implementation evidence. |
| CO18 | Commercial entitlements & marketplace — financial-commercial-entitlements | **PLANNING-MARKER-ONLY** | `scripts/daily-report.mjs` contains entitlement/marketplace gate vocabulary. | No commercial entitlement or marketplace product surface found. Planning markers are not implementation evidence. |
| CO19 | Outcome & independent financial evidence — financial-independent-evidence | **PARTIAL-EXECUTED narrow primitives; canonical ledger DESIGN-ONLY/gapped** | Forecast-benefit/actual-profit separation executed; missing-data negative control executed; outcome/value ledger appears only as design language. | No shadow-settlement, independent financial evidence, subscription-cost subtraction, or implementing outcome/value-ledger surface found. |
| CO20 | Legal, security & production assurance — security-legal-production-assurance | **ADJACENT-SURFACE / UNVERIFIED** | Broad legal/security/production-readiness surfaces exist, including legal workflow tests, security docs, secret-scanning/example-purity machinery, and `example.invalid` corpus hygiene. | Direct `production assurance` needle hit zero; breadth of hits is not assurance. Next Dana security tranche should machine-check tenant isolation, audit immutability, integration credential/writeback boundaries, and public-repository secret/example purity. |

## Cross-cutting observations

1. **The financial core is real but narrower than canon.** Several exact arithmetic and synthetic integration controls execute cleanly. The recurring gap class is exact canon acceptance evidence, especially true-load profitability, universal replay, bank/restricted-cash ingestion, outcome ledger, intercompany elimination, and matched-cohort economics.
2. **G1 hybrid documentation is design-only.** `docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md` explicitly authorizes no schema migration, production activation, payroll or settlement posting, money movement, classification/employment decision, or live external adapter write. It is valuable design evidence but cannot be counted as implementation.
3. **CO11–CO14 overlap is substantial.** They should be verified against one canonical hybrid-domain matrix rather than as four isolated checklists. The shared blocking question is which surfaces are legacy LP/OO adjacency versus canonical hybrid implementation.
4. **CO15–CO18 currently have little or no product-surface evidence.** This may be correct later-gate sequencing, but that must be established by explicit phase/gate mapping rather than assumed.
5. **CO20 is broad and surface-rich but unverified.** It is the correct next security-priority tranche because many controls can be machine-checked without database access.

## Immediate Dana backlog ordering

1. Publish this matrix and heartbeat; then start the security-priority CO tranche.
2. Security tranche machine checks: tenant-isolation test coverage inventory, audit/immutability migration inventory, integration credential/writeback boundary inventory, public secret/example-domain purity scan.
3. Return to CO01/CO04 data-truth surfaces after security tranche with a focused source-envelope/revision/correction probe.
4. Maintain the evidence-gap taxonomy exactly: absence of canon acceptance evidence is not a product defect claim, and design-only language is never implementation evidence.
