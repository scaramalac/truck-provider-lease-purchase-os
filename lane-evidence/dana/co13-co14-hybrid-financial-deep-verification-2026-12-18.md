# CO13/CO14 Company Fleet, Payroll Cost Intelligence & Hybrid Financial Truth — Deep Verification

Lane: DANA  
Date: 2026-12-18  
Branch/HEAD at execution: `devin/phase11-ancillary-election-consent` / `375b2b43102ae724f6d37ac230cb9c69632e4b50`  
Remote advanced during execution: `origin/devin/phase11-ancillary-election-consent` fetched at `7d32f986c6f3f9a8a5b720092beaef1089d35a2c` before report write.  
Canon refreshed before report: `emitter-v6-reauthorization-2026-12-18.md`; `obs1-legal-template-carrier-identity-ruling-2026-12-18.md`; `gmr3-validator-v3-scope-rulings-2026-12-18.md`; `emitter-recursion-termination-ruling-2026-12-18.md`.  
Freeze posture: no product-surface edits; lane evidence only.

## Bottom line

**CO13 overall verdict: FAIL — canonical payroll/company-fleet implementation and acceptance evidence absent.**

**CO14 overall verdict: FAIL — canonical unified hybrid financial truth, intercompany elimination, matched-cohort, and digital-twin implementation and acceptance evidence absent.**

Dana found real and useful adjacent machinery:

- legacy LP financial-engine arithmetic and entity separation;
- contractor financial-measure separation of operating income, financing principal, financing expense, contractor-owned reserves, cash, and ownership economics;
- equipment acquisition/financing principal reconciliation and cohort rollup controls;
- ancillary/shop service cost separation, pass-through exclusion, legal-approval gating, entity attribution, and ancillary intercompany clearing/receivable static plumbing;
- integration source-envelope, deterministic payload hash, control-total, replay/idempotency, mock-only, and production-disabled boundary machinery;
- a V4/V5 host-local golden-fixture validation harness that parses exact synthetic fixture coverage and fails closed for missing handlers or incorrect domain results.

Those adjacent controls passed narrow pure/static probes. They are **not** the CO13/CO14 canonical product surfaces:

- no payroll import adapter, employee compensation model, company-fleet cost model, payroll completeness/reconciliation model, or employment/safety activation gate exists;
- no payroll correction, split-assignment, or equipment-replacement acceptance fixture implementation exists;
- no unified financial/opportunity engine across LP, managed owner-operator, and company fleet exists;
- no intercompany elimination/consolidation-scope control exists;
- no matched operating-model cohort comparison or digital twin exists;
- no gross-freight-handled versus recognized-revenue versus cash unified truth interface exists;
- no CO14 privacy/competition guardrail implementation evidence exists;
- no domain adapter executes the host-local V5 payroll/managed-OO/financial-truth fixture cases.

The hybrid domain contract and implementation plan are explicitly design-only. The plan states that it authorizes no implementation by itself, requires architecture decision disposition before code, and even complete implementation would be analytical/design readiness rather than activation. This is consistent with the observed absence.

Zero static hits are evidence gaps, not proof that no differently named capability exists. Here the design docs themselves describe the missing surfaces as future PRs, so the negative verdict is corroborated rather than based only on scanner silence.

## Source/fixture availability limitation

CO13/CO14 direct verification against v3 architecture and M3 fixtures. Dana scanned the host-local `v5-docs` tree mechanically, recording only paths/counts/hashes and no confidential contents:

- 62 host-local files scanned;
- M3-06/M3-07 and M3-08 through M3-11 labels occur only in the CO13/CO14 change-order documents;
- no independent M3 fixture corpus file exists outside the change orders;
- no independent v3 architecture file exists outside the change-order references;
- the available host-local corpus is instead `v4/07_Golden_Fixtures.md` plus `v5/08_Reference_Test_Fixtures.json`, with `v4/01_Product_Architecture.md` available as adjacent architecture material.

That limitation does not rescue the implementation verdict. Even where the available V4/V5 corpus contains relevant synthetic cases, the repository has no domain execution adapters for those cases. The harness validates fixture coverage and integrity; it does not certify product behavior.

## Mechanical artifacts

| Artifact | SHA-256 | Result |
|---|---:|---|
| `lane-evidence/dana/probe-co13-co14-hybrid-financial-positive.mts` | `e99bbd5eb9dc1fb7f60e0966385d48f58095398bbfc71340db1b82f0ce93fba5` | positive probe source |
| `lane-evidence/dana/probe-output/co13-co14-hybrid-financial-positive.json` | `d6067e9bdbfa12d4ca747016dd86ccb1f763474c4b225941be54d393eeb6ec4e` | **PASS**, 7/7 control groups, 124 checks |
| `lane-evidence/dana/probe-co13-co14-hybrid-financial-static.mjs` | `5e79dbf412a54c2850132dfdefd3972ac5304e64af12bed91d1b12dc4d5ec406` | static probe source |
| `lane-evidence/dana/probe-output/co13-co14-hybrid-financial-static.json` | `87d149a2ddce1f8ce990991a39613aa6ddea9b29c8ae998adfc803fb656d80c9` | 805 implementation/legal-text files + 93 docs files; expected adjacent needles all present |
| `lane-evidence/dana/probe-output/co13-co14-core-pure-vitest.txt` | `de4eb599dd5e9fd2050aab3475feabc0736659917f3919f4eceae2ca1b125c3b` | **6/6 files, 67/67 tests passed** |
| `lane-evidence/dana/probe-output/co13-co14-ancillary-pure-vitest.txt` | `149548e36886294ab71cf1071fb1a3a4ff85114d64dd416f4aba1bf8fa598399` | ancillary pure tests: **15 passed, 1 DB-dependent test skipped by explicit name filter** |
| `lane-evidence/dana/probe-output/co13-co14-db-backed-vitest-attempt.txt` | `703958905dc1ff10ca7cb1e06d708dc587ee4cae610cff671ad85ae311cc03cd` | 1 passed / 28 failed before assertions due missing local DB/auth/migration environment; **INCONCLUSIVE** |
| `lane-evidence/dana/probe-output/co13-co14-v5-reference-fixture-validation.txt` | `1aa88e77742c20baa785dd274fc8cd0b4af4792ac8867a777ad58ed95627a62b` | host V4/V5 fixture validation **PASS**, exact 12/12 synthetic coverage and SHA metadata |
| `lane-evidence/dana/probe-output/co13-co14-host-corpus-availability.json` | `086de8842e08e1f456a8dca2cf56ce8a5ad2731f54871c9d612f4866f5e47832` | host corpus availability scan; no contents reproduced |
| `lane-evidence/dana/probe-output/co13-co14-pure-vitest.txt` | `6dcbad26209e8483dbd6eb9b4e67ad8025eb4f4618b46692a6fdc62373d034dd` | initial mixed run retained for transparency: 82 passed / 1 environment failure in DB-dependent ancillary test |

Reproduction commands:

```bash
npx tsx lane-evidence/dana/probe-co13-co14-hybrid-financial-positive.mts
node lane-evidence/dana/probe-co13-co14-hybrid-financial-static.mjs
npx vitest run tests/unit/v5-golden-fixture-harness.test.ts tests/unit/financial-assurance-golden.test.ts tests/unit/financial-engine.test.ts tests/unit/financial-reconciliation.test.ts tests/unit/equipment-group.test.ts tests/unit/ancillary-catalog-scenario.test.ts
npx vitest run tests/unit/ancillary-services.test.ts -t '^(?!.*seeds the complete required ancillary catalog).*$'
npx vitest run tests/unit/ancillary-accounting-lifecycle.test.ts tests/unit/ancillary-database-controls.test.ts tests/unit/ancillary-settlement-cycle.test.ts tests/unit/equipment-accounting-actor-cutover.test.ts tests/unit/financial-scenario-lifecycle.test.ts
V5_REFERENCE_FIXTURES_PATH='C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json' V4_GOLDEN_FIXTURE_SPEC_PATH='C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md' npm run validate:v5-reference-fixtures
```

The DB-backed command requires valid database URLs and auth secrets. On this host, 28 failures are environment initialization failures before product assertions (`DATABASE_URL`/`AUTH_SECRET` absent and/or migration-owner URL absent). They are environmental inconclusives, not product failures.

## Positive controls executed

### 1. Canonical hybrid/payroll surface absence and design-only boundary — PASS as a boundary control

Machine-executed/static facts:

- no `lib/domain` implementation directory exists;
- migrations contain no `operating_arrangements`, `worker_engagements`, `asset_arrangements`, `program_enrollments`, or payroll tables;
- `PROGRAMS` remains exactly the four legacy LP program families;
- no company-fleet/payroll program key or payroll financial input key exists;
- the hybrid domain contract is explicitly design-only;
- it states that W-2 percentage pay is wages and must never be calculated, posted, labeled, or deducted through contractor settlement machinery;
- it states missing data is unknown, not zero;
- the implementation plan states that it authorizes no implementation by itself;
- the plan does not authorize payroll execution or a payroll system of record;
- the future financial-truth integration slice is a queued PR, not current code.

This is strong evidence that the current system does not silently substitute an incomplete payroll/hybrid model. It is equally strong evidence that CO13/CO14 implementation is absent.

### 2. Host fixture availability, V4/V5 harness integrity, and M3 mapping limit — PASS as a fixture-infrastructure control

Machine-executed facts:

- host V4 golden-spec file and host V5 reference-fixture file exist;
- both hash to stable SHA-256 values recorded in the positive output;
- the repository validation command reports both files valid, synthetic-only, exactly 12/12 expected coverage;
- V5 fixture IDs include relevant payroll-shaped and managed-OO-shaped case IDs, but Dana does not reproduce confidential contents;
- no M3-06 through M3-11 labels exist in those two host fixture files;
- repository harness/helper, self-test suite, and validation command exist;
- harness self-tests prove missing handlers and handler errors fail rather than skip;
- no implementation file in `app/`, `lib/`, or `db/` references or executes the V5 golden harness;
- no non-harness domain execution adapter was found.

This is a strong positive control for fixture **infrastructure**. It is also direct evidence that fixture execution against product behavior is absent.

### 3. Integration import boundary has no payroll adapter — PASS as a boundary control

Machine-executed facts:

- integration provider keys are exactly the existing seven non-payroll providers;
- no payroll/HR/W-2 provider key exists;
- all mock providers are mock-only, production-inactive, writeback-disabled, and idempotency-required;
- no supported entity type is payroll/wage/salary/employee/employer/benefit/compensation-like;
- a synthetic `payroll_register` pull is rejected as `entity_type_unsupported`;
- production activation is rejected;
- canonical payload hashes are key-order stable and material mutations change hashes;
- control totals count rows exactly and produce SHA-256 format.

This verifies the current integration authority boundary. It does not satisfy CO13's authorized payroll import requirement; it proves that requirement is not implemented.

### 4. Cost classification completeness and no payroll/company input boundary — adjacent PASS, narrow pure scope

Machine-executed facts using contractor financial measures and scenario validation:

- operating income, cash available after current obligations, equipment ownership economics, financing principal, and reserve contribution amounts reconcile exactly in the synthetic positive case;
- financing principal is documented as equity/balance-sheet improvement, not expense;
- refundable reserve contributions are documented as contractor-owned cash allocations, not expenses;
- the methodology still requires final accounting approval;
- missing financing principal returns an incomplete/null measure rather than zero-filled truth;
- actual-versus-projected missing data is `insufficient_data`, not zero;
- complete actual/projected variance calculates exactly;
- an unsupported payroll input key is rejected;
- an unsupported company-fleet fleet-count key is rejected.

Boundary: these are LP/contractor/scenario primitives, not employee payroll cost completeness. They show useful missing-data and classification doctrine but do not implement CO13.

### 5. Ancillary/shop cost separation and intercompany clearing — adjacent PASS, narrow pure/static scope

Machine-executed pure facts:

- fixed-price synthetic service annual billable revenue, direct cost, net contribution, and margin reconcile exactly;
- GFS maintenance entity attribution is exact;
- pass-through-only service billable/pass-through amounts reconcile exactly while commercial revenue and gross contribution are zero;
- pending legal approval is excluded from approved modeled portfolio and tracked as unapproved opportunity;
- legacy-included service is not double-counted;
- portfolio net amounts reconcile exactly;
- catalog mapping normalizes the responsible maintenance entity.

Machine-checked static facts:

- maintenance margin schema uses parts, labor, and vendor expense components;
- covered agreements cannot carry separate selling price;
- maintenance source references and invoice numbers have uniqueness controls;
- maintenance provider entity foreign keys exist;
- disputed status exists;
- migration `0053` defines ancillary intercompany receivable and clearing accounts;
- settlement posting statically separates carrier-responsible ancillary clearing from amounts due to responsible service-provider entities;
- government/premium pass-throughs are explicitly excluded from profit in the clearing memo;
- recognition posting branches between clearing and intercompany receivable based on responsible legal entity;
- ancillary revenue recognition posting batch type exists.

Boundary: this is ancillary clearing/entity attribution, **not consolidation elimination**. No elimination engine, consolidation scope resolver, or cross-entity elimination acceptance test was found. DB runtime behavior remains inconclusive locally.

### 6. Equipment capital, principal, and cohort truth — adjacent PASS, narrow pure scope

Machine-executed facts:

- documented acquisition basis, fixed markup, contractor selling price, gross sale profit, and margin reconcile exactly;
- zero-interest financed balance, total payments, financing charges, and final principal reconcile exactly;
- principal repayment is explicitly never profit;
- portfolio principal recovered equals cash collections in the baseline;
- baseline financing income accrued/collected is zero;
- cohort reconciliation differences are zero;
- sale profit and financing income are separately reported to avoid double counting;
- scheduled but unpaid principal is never recovered capital;
- IRR returns null when no mathematically supported sign-changing solution exists;
- missing valuation evidence is rejected;
- non-cent-exact fixed markup input is rejected.

Boundary: this is equipment capital truth for the existing equipment/LP model. It is not company-fleet equipment-cost allocation, payroll equipment-replacement handling, or CO14 matched-cohort comparison.

### 7. LP financial truth and entity separation — adjacent PASS, narrow pure scope

Machine-executed facts:

- standard rental baseline and mixed-fleet revenue/combined contribution/carrier-only/equipment-lessor outputs match preserved regression values;
- carrier and equipment incremental expense totals reconcile exactly;
- profit bridge entries sum to modeled profit;
- unresolved counsel/accounting entity allocation is honestly labeled;
- ancillary legal-approval control is honestly labeled as not approved/actual earnings;
- no canonical payroll, company-fleet economics, intercompany elimination, matched-cohort, digital-twin, gross-freight-handled, recognized-revenue, or hybrid-financial-truth output keys exist;
- no operating-arrangement/worker-engagement/asset-arrangement dimension snapshot output exists.

Boundary: this verifies the existing LP engine boundary and honest unresolved entity allocation. It does not unify truth across the three CO14 operating models.

## Pure Vitest corroboration

Executed core pure/general tests: **6/6 files, 67/67 tests passed**

- `tests/unit/v5-golden-fixture-harness.test.ts`
- `tests/unit/financial-assurance-golden.test.ts`
- `tests/unit/financial-engine.test.ts`
- `tests/unit/financial-reconciliation.test.ts`
- `tests/unit/equipment-group.test.ts`
- `tests/unit/ancillary-catalog-scenario.test.ts`

Executed ancillary pure tests with the single DB-dependent catalog-seed test excluded by explicit test-name filter: **15 passed, 1 skipped**.

These corroborate golden-fixture harness fail-closed behavior, independently derived LP settlement/escrow/equipment-financing vectors, financial-engine regressions, entity separation, equipment-cohort reconciliation, and ancillary catalog transformation. They do not execute CO13/CO14 payroll, company-fleet, unified-truth, intercompany-elimination, matched-cohort, or digital-twin behavior.

## Host V4/V5 fixture validation

Executed:

```bash
V5_REFERENCE_FIXTURES_PATH='C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json' \
V4_GOLDEN_FIXTURE_SPEC_PATH='C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md' \
npm run validate:v5-reference-fixtures
```

Result: **PASS**.

The validation output records:

- V5 reference fixture SHA-256 `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 3,024 bytes, synthetic-only, exactly 12/12 expected case IDs;
- V4 golden specification SHA-256 `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 3,451 bytes, synthetic-only, exactly 12/12 ordered items.

This validates corpus shape/integrity only. It is not domain acceptance evidence because no product-domain handlers execute these cases.

## DB-backed attempt

Attempted DB-backed files:

- `tests/unit/ancillary-accounting-lifecycle.test.ts`
- `tests/unit/ancillary-database-controls.test.ts`
- `tests/unit/ancillary-settlement-cycle.test.ts`
- `tests/unit/equipment-accounting-actor-cutover.test.ts`
- `tests/unit/financial-scenario-lifecycle.test.ts`

Result: **1 passed / 28 failed before assertions**. The output shows local `DATABASE_URL`/`AUTH_SECRET` absence and migration-owner database URL absence during fixture initialization. Verdict: **INCONCLUSIVE locally**, not a product failure.

The unexecuted DB tests are relevant to ancillary accounting lifecycle, database controls, settlement cycles, equipment accounting actor authority, and scenario lifecycle. They still would not prove the absent payroll/company-fleet/unified-truth surfaces. Dana does not claim DB PASS.

## Static acceptance scan

Scanned **805 implementation/legal-text files** (`app`, `lib`, `db`, `tests`, `scripts`, plus textual `legal-package` assets) and **93 docs files**. For regex co-occurrence, the aggregate `legal-package/documents-data.json` was excluded because it concatenates many legal documents and can create false cross-document co-occurrences; 804 files remained in that scan. Literal needle scans still covered all 805 files.

### Canonical literal hits

Implementation/legal literal total: **8 hits**, none a canonical payroll/hybrid implementation:

- `employee benefits`: independent-contractor legal-package exclusion/tax posture, not employee benefits implementation;
- `equipment replacement`: performance/cohort seed wording, not payroll equipment replacement;
- `safety gate`: performance scoring ceiling controls, not employment/safety activation gates.

Docs literal total: **11 hits**, concentrated in explicitly design-only hybrid documents and unrelated performance docs. Company-fleet, W-2 percentage, wage-compensation, and carrier-retention hits are design/planning text, not implementation evidence.

### Canonical regex co-occurrence

| CO13/CO14 surface | Implementation/legal scan result |
|---|---:|
| payroll implementation surface | **0 files** |
| payroll import adapter surface | **0 files** |
| employment/safety activation-gate surface | **0 files** |
| payroll correction/split-assignment/equipment-replacement surface | **0 files** |
| M3-06/M3-07 fixture matrix | **0 files** |
| company-fleet canonical domain surface | **0 files** |
| unified/hybrid financial truth surface | **0 files** |
| intercompany elimination surface | **0 files** |
| matched-cohort surface | **0 files** |
| digital-twin operating-model comparison surface | **0 files** |
| gross-freight-handled/recognized-revenue/net-cash surface | **0 files** |
| M3-08 through M3-11 fixture matrix | **0 files** |
| privacy/competition guardrail surface | **0 files** |
| V5 domain execution adapter | **0 files** |

Observed/causal vocabulary produced broad performance/evidence-surface hits, including performance analytics language that explicitly frames associations as not causal proof. That is useful adjacent honesty doctrine, but it is not a hybrid payroll/operating-model causal-outcome implementation.

### Adjacent implementation co-occurrence

| Adjacent control surface | Implementation/legal scan result |
|---|---:|
| incidental payroll exclusionary legal text | **5 files** |
| performance safety-gate adjacent surface | **5 files** |
| V5 fixture harness surface | **3 files** |
| shop economics surface | **3 files** |
| financial principal/reserve/truth adjacent surface | **41 files** |
| equipment-cohort reconciliation surface | **5 files** |
| ancillary entity/cost surface | **4 files** |
| ancillary intercompany clearing surface | **7 files** |
| integration mock-only boundary surface | **3 files** |

`missingExpectedSurfaceNeedleCount` is zero. The scanner found every expected adjacent surface while still finding no canonical payroll/company-fleet/unified-hybrid-truth implementation surface. This reduces the likelihood that the negative result is scanner blindness.

## Requirement-level verdicts

### CO13 — authorized payroll imports and employee compensation model

**Verdict: FAIL — implementing surface absent.**

No payroll provider key, payroll entity type, payroll source-envelope extension, employee compensation table/module, wage/burden/benefit/reimbursement model, or payroll import adapter exists. The integration contract affirmatively rejects a payroll-register entity as unsupported. The future hybrid plan places payroll/pay-plan source contracts and financial-truth integration in queued PRs.

### CO13 — distinguish wages, payroll burden, benefits, reimbursements, fuel, maintenance, equipment capital, fixed allocations

**Verdict: FAIL for company-fleet/payroll canon; adjacent LP cost classification PASS narrowly.**

The current system has strong contractor/LP separation for financing principal, financing expense, reserves, cash, maintenance/ancillary cost, equipment capital, and fixed allocations. It has no employee payroll cost object and therefore cannot satisfy the required payroll/company-fleet completeness distinction.

### CO13 — do not build a payroll processor or apply contractor deductions to employees

**Verdict: PASS as a non-activation/boundary control only.**

No payroll processor exists; integration providers are mock-only and production writeback is disabled. Hybrid design text explicitly forbids routing W-2 wages through contractor settlement. Independent-contractor legal templates contain exclusionary payroll/W-4/W-9 language for contractor populations. This boundary compliance does not satisfy the affirmative CO13 implementation requirement.

### CO13 — cost completeness, reconciliation, employment and safety gates, exact-SHA access tests

**Verdict: FAIL — canonical evidence absent.**

General missing-data and scenario validation controls exist, and performance safety ceilings exist in the separate performance domain. There is no payroll cost-completeness/reconciliation register, employment gate, payroll-specific safety activation gate, or exact-SHA access test matrix for company-fleet payroll behavior.

### CO13 — M3-06, M3-07, payroll corrections, split assignments, equipment replacement

**Verdict: FAIL — fixture/domain evidence absent.**

No M3-06/M3-07 corpus exists in the visible host tree outside the change-order references. The available V4/V5 corpus validates structurally, but it is not labeled M3 and no domain handler executes relevant cases. No payroll correction/split-assignment/equipment-replacement implementation or acceptance matrix exists. The lone literal equipment-replacement hit is unrelated performance seed wording.

### CO14 — unified financial and opportunity engines across LP, managed OO, and company models

**Verdict: FAIL — implementing surface absent.**

The current engine is a preserved legacy LP/scenario engine with honest entity-allocation unresolved status. There is no unified cross-operating-model financial truth interface, opportunity engine, or dimension-snapshot consumer. Hybrid financial truth is explicitly queued as future design work.

### CO14 — rental and shop economics

**Verdict: PARTIAL adjacent PASS; canonical unified requirement FAIL.**

Equipment/rental-like legacy economics and ancillary/shop economics have narrow positive pure/static controls. They are not unified across LP/managed-OO/company fleet and do not include payroll/company-fleet cost truth.

### CO14 — intercompany elimination

**Verdict: FAIL — elimination surface absent; adjacent clearing present.**

Ancillary migration/posting code includes intercompany receivable/clearing accounts and responsible-entity recognition branching. That is not elimination. No consolidation scope control, elimination journal engine, elimination fixture, or cross-entity elimination acceptance evidence exists.

### CO14 — separate gross freight handled, recognized revenue, retention, actual costs, internal charges, principal, liability, net cash

**Verdict: FAIL for unified canon; adjacent LP separations PASS narrowly.**

Existing LP/contractor/equipment machinery separates several actual costs, principal, liabilities/reserves, ancillary internal charges, and cash/profit concepts. No unified interface separates gross freight handled from recognized revenue and cash across operating models. Carrier retention exists only as design text and managed-OO fixture vocabulary, not implementation.

### CO14 — matched cohorts and digital twin

**Verdict: FAIL — implementing surface absent.**

Equipment cohort reconciliation exists for the equipment portfolio, but no matched LP/managed-OO/company cohort model or digital-twin comparison under explicit matched assumptions exists.

### CO14 — M3-08 through M3-11 and existing golden fixtures

**Verdict: FAIL for M3 canon; adjacent existing golden infrastructure PASS narrowly.**

No M3-08 through M3-11 fixture corpus exists in the visible host tree outside the change-order references. Existing financial-assurance golden vectors and the V5 harness self-tests pass. The host V4/V5 corpus validates exactly, but no product-domain adapters execute relevant cases.

### CO14 — observed/causal outcomes distinct, privacy and competition guardrails, no double counting

**Verdict: FAIL for canon; partial adjacent honesty/no-double-counting controls PASS narrowly.**

Performance analytics include adjacent observed/outcome and not-causal-proof honesty language. LP/equipment/ancillary machinery includes several no-double-counting controls. No hybrid outcome ledger, causal-estimation separation control, privacy guardrail surface, or competition guardrail surface was found.

### CO13/CO14 — migration/rollback, review, unresolved blockers, exact SHA acceptance

**Verdict: FAIL/ABSENT.**

Because the implementing surfaces do not exist, there is no CO13/CO14 migration/rollback evidence, review evidence, exact-SHA product acceptance run, or unresolved-blocker matrix specific to these requirements. The design plan correctly identifies decision gates and future PR acceptance requirements, but that is not executed implementation evidence.

## Activation status

No deployment, external write, payment execution, visibility activation, payroll execution, worker classification, employment decision, signed-contract change, or production activation was performed or certified. Current mock-only/production-disabled boundaries remain intact.

## Final verdicts

| Objective | Implementation | Verification | Activation | Overall |
|---|---|---|---|---|
| CO13 Company Fleet & Payroll Cost Intelligence | **FAIL — absent** | adjacent narrow PASS only; DB inconclusive | not activated | **FAIL** |
| CO14 Hybrid Financial Truth, Shop Economics & Portfolio Intelligence | **FAIL — absent for unified canon; adjacent shop/LP primitives partial** | adjacent narrow PASS only; DB inconclusive | not activated | **FAIL** |

Dana does not claim CO13 or CO14 canon compliance. The strongest honest result is that current LP/ancillary/equipment/integration primitives are real, several are positively verified in narrow scope, and the system currently fails closed rather than pretending payroll/hybrid truth exists.
