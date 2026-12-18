# CO19 Deep Verification — Outcome Ledger and Independent Financial Evidence

**Lane:** dana  
**Date:** 2026-12-18  
**Branch:** `devin/phase11-ancillary-election-consent`  
**Local verification head at execution:** `564fa740fb10cf33d90bba931d52ed9280d1ce27`  
**Verification scope:** CO19 shared finance/outcome ledger; separation of estimates, verified actions, observed outcomes, and causal attribution; cash/profit/cost-avoidance/capacity value types; customer net value after subscription and incremental costs; baseline-versus-actual comparability; overlapping benefit prevention; persistence-controlled annualization; AR collection versus new revenue; golden outcome values; missing-data behavior; independent financial evidence; migration/rollback evidence.

## Executive verdict

**CO19 overall verdict: FAIL — canonical outcome/value-ledger implementation and acceptance evidence are absent.**

The repository contains useful adjacent machinery: deterministic performance-benefit sensitivity arithmetic, explicit non-causal analytics labeling, actual-versus-forecast missing-data controls, separate cash/principal/receivable/income reporting in the equipment-financing model, repeat-safe integration primitives, and a fail-closed host-local V5 fixture harness. Those controls passed narrow execution.

They are **not** the CO19 canonical object. I found no implementing shared finance/outcome ledger, no first-class outcome value ledger schema or module, no causal-attribution ledger, no customer-net-value calculation that subtracts subscription and incremental execution/implementation/partner costs or adverse effects, no shared benefit-ID overlap registry across recipes, no shadow-settlement comparison surface, and no canonical golden outcome execution adapter. The only direct canonical vocabulary found in implementation was incidental wording in the performance analytics disclaimer. Canonical outcome/value design language exists in the design-only hybrid operating-model documents, but those documents explicitly authorize no implementation.

## Canon and posture observed

- Product surfaces remain under the hard freeze. This tranche created no product migration, code, test, or documentation changes outside `lane-evidence/dana/`.
- Host-local confidential fixture files were used as oracle inputs only. Their expected numeric values are not copied into this report or the repository.
- Local `DATABASE_URL`/auth secrets remain unavailable. That did not materially change the verdict because no canonical CO19 schema/module exists to execute; all DB/runtime behavior remains unverified rather than passed.
- Static zero-hit scans are evidence gaps, not mathematical proof that no differently named implementation exists. However, the positive probe independently checked migration table names, module/route existence, output keys, fixture execution references, and canonical vocabulary.

## Evidence artifacts

| Artifact | SHA-256 | Bytes | Result |
|---|---:|---:|---|
| `lane-evidence/dana/probe-co19-outcome-financial-positive.mts` | `ddaec50ec502a887684ba821984777e9eff3d2807742caded10e9eee86e7517a` | 18,783 | executed, PASS |
| `lane-evidence/dana/probe-output/co19-outcome-financial-positive.json` | `130b1f4d1532299ca99a48b13585ec5f782d789bf8b2ce10067a19b9949ad853` | 5,779 | PASS, 7 groups / 68 controls |
| `lane-evidence/dana/probe-co19-outcome-financial-static.mjs` | `acbfbcf8d94d34c1f6fae55fc1a1a8d4b151a0de46e2e2e072c866d2d9d8eb58` | 16,407 | executed, PASS as scanner-internal control |
| `lane-evidence/dana/probe-output/co19-outcome-financial-static.json` | `2553056ec4d5a7b19b1bf3bcf46123d22a9d3db48cfd17af89280511931382a9` | 28,047 | 805 implementation/legal files + 93 docs files scanned |
| `lane-evidence/dana/vitest-co19-pure-output.txt` | `d31a851af9d556a0feb23c65c367cd2ab4715a0e92c9004985757cd2a0d31031` | 7,382 | 4/4 files, 36/36 tests passed |
| `lane-evidence/dana/v5-reference-fixture-validation-co19.txt` | `1aa88e77742c20baa785dd274fc8cd0b4af4792ac8867a777ad58ed95627a62b` | 1,162 | host fixture validation PASS, 12/12 V5 cases + 12/12 V4 items |

### Reproduction commands

```powershell
npx tsx lane-evidence/dana/probe-co19-outcome-financial-positive.mts
node lane-evidence/dana/probe-co19-outcome-financial-static.mjs
npx vitest run tests/unit/performance-analytics.test.ts tests/unit/financial-engine.test.ts tests/unit/financial-assurance-golden.test.ts tests/unit/v5-golden-fixture-harness.test.ts --reporter=verbose
```

Fixture validation command used in the bash host shell:

```bash
V5_REFERENCE_FIXTURES_PATH='C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json' \
V4_GOLDEN_FIXTURE_SPEC_PATH='C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md' \
npm run validate:v5-reference-fixtures
```

The `.txt` extension is deliberate because `*.log` is ignored by repository configuration.

## Executed positive-control results

### 1. Canonical outcome-surface absence — PASS as absence verification

The probe checked and passed ten controls:

- no `lib/outcome`, `lib/outcomes`, or `lib/value` implementation directory;
- no authenticated outcome/value route directory;
- no migration table matching an outcome/benefit/customer-value/value-ledger pattern;
- no canonical CO19 output keys in the LP program calculation result;
- no shared-benefit or benefit-deduplication migration tables;
- no shadow-settlement table;
- no causal-attribution table;
- hybrid domain document remains explicitly design-only;
- hybrid implementation plan explicitly authorizes no implementation by itself;
- the plan carries AR-collection/new-revenue separation only as future acceptance language.

This is strong evidence that the canonical CO19 implementing surface is absent in the checked tree. It is not proof of nonexistence under every possible future or differently named design.

### 2. Host fixture and harness boundary — PASS, with execution absent

The host V5 reference fixture and V4 golden specification exist, parse, and validate exactly:

- host V5 reference fixture SHA-256: `706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c`, 3,024 bytes;
- host V4 golden specification SHA-256: `535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3`, 3,451 bytes;
- validation output confirms 12/12 ordered V5 cases and 12/12 ordered V4 items;
- the outcome-relevant V5 case IDs V5-F05 through V5-F08 are present;
- their expected key structures were internally compared without copying confidential values into the repository.

The repository harness exists and has fail-closed behavior for missing handlers, wrong domain results, mismatched coverage, non-synthetic fixtures, duplicate cases, and implementation-metadata projection. However, the only `runV5GoldenFixtureCases` references are the helper and its self-test. **No domain execution adapter exists in `app/`, `lib/`, or `db/`.** Therefore fixture infrastructure is present, but canonical outcome execution is absent.

### 3. Adjacent forecast-benefit arithmetic — PASS, narrow synthetic/pure scope

The probe independently executed `estimatePerformanceBenefit` with synthetic inputs and exact expected integer-cent arithmetic. It verified:

- all six benefit components calculate exactly;
- total benefit is exactly the sum of the components;
- output keys are exactly forecast/sensitivity component keys;
- there are no customer-net, subscription-cost, cash-collection, new-revenue, actual-profit, realized-profit, or causal-attribution keys;
- UI text labels the result as a forecast model, not realized profit or a performance guarantee;
- UI text excludes unknown implementation costs and labels associations as synthetic/non-causal.

This is a positive honesty and arithmetic control, but it is only a sensitivity model. It does not implement observed outcomes, verified actions, causal attribution, net customer value, subscription subtraction, cash-versus-profit value typing, or canonical golden outcome evidence.

### 4. Correlation and evidence honesty — PASS, narrow scope

The probe independently executed Pearson-correlation controls:

- perfect inverse synthetic rows produce approximately `-1`;
- fewer than five rows return `null`;
- zero variance returns `null`;
- null maps to `insufficient comparable data`;
- strong negative values map to a synthetic-association label;
- CSV output escapes spreadsheet formula text and carries `synthetic association only; no automated adverse action`;
- reporting text includes causal/non-adverse-action boundaries.

This supports honest evidence presentation. It does not supply causal attribution or outcome measurement.

### 5. Actual versus forecast and missing data — PASS, narrow scope

The probe independently executed `actualVsProjected`:

- missing actual data returns `insufficient_data`, not zero;
- missing projected data returns `insufficient_data`;
- exact positive variance and variance percentage reconcile;
- favorable, unfavorable, and on-forecast result labels behave exactly;
- no annualized/customer-net/subscription/new-revenue keys are present.

This is directly relevant adjacent machinery for baseline/actual honesty, but it is not a complete baseline-actual CO19 ledger because it does not carry dimension snapshots, comparable volume/mix evidence, confidence, attribution, or persistence assumptions.

### 6. Cash, principal, receivable, and income separation — PASS, narrow equipment-model scope

The probe re-executed the exact zero-interest equipment portfolio regression and verified:

- principal recovered equals actual cash collections in that baseline;
- accrued and collected financing income are exactly zero in the zero-interest baseline;
- every cohort reconciliation difference is zero;
- cash collections, principal recovery, financing income accrued/collected, accounts receivable, and ending receivables are separate output fields;
- return-control text requires separate reporting to avoid double counting;
- projection-control text states unpaid principal is never recovered capital;
- migration/model source contains equipment financing receivable fields;
- journal source distinguishes financing installment cash receipt and financing income memos and states principal is capital recovery, not profit.

This is meaningful financial-truth adjacency. It does not implement the CO19 acceptance rule that a customer outcome ledger must classify AR collection separately from new revenue across canonical outcome cases.

### 7. Repeat-safe execution deduplication — PASS, narrow development-mock scope

The probe independently executed the integration idempotency and retry primitives:

- first execution was not a replay;
- exact same-key retry returned the stored result as a replay;
- the provider operation ran exactly once;
- conflicting reuse of the same key was rejected;
- retryable failure followed by success used exactly two attempts;
- the in-memory store remains explicitly development-only.

This is relevant infrastructure for preventing duplicate effects. It is not a shared benefit-ID registry or overlap prevention across recipes and does not prevent outcome double counting.

## Static scan results

The static scan covered:

- **805 implementation and legal-package files**;
- **93 documentation files**.

Implementation canonical literal hits totaled **1**, and that hit was only the incidental phrase `implementation cost` in the performance analytics page disclaimer explaining costs excluded from a sensitivity model. It is not implementing evidence.

Documentation hits included canonical outcome/value language in the hybrid operating-model documents and general independent-reproduction language in the assurance register. Those are design or assurance-process references, not executed implementation evidence. The hybrid domain contract and implementation plan are explicitly non-authorizing/design-only.

The scanner's broad regex co-occurrence candidates require manual interpretation. For example, it reports candidate files for `canonicalOutcomeLedgerSurface`, causal attribution, persistence/annualization, independent evidence, and migration/rollback because generic words such as outcome, ledger, estimate, causal, annual, independent, migration, or rollback occur in unrelated operational, legal, UAT, seed, test, accounting, and assurance contexts. Reviewed examples include the performance analytics page, ancillary migration operational ledger text, legal-package agreement text, UAT guidance, cut-call inventory, gate evidence tooling, migration runner, and unit tests. None implements the CO19 canonical outcome/value ledger. The scanner output itself labels this limitation.

Expected adjacent surfaces were present with zero missing expected needles. That means the scanner successfully verified the adjacent implementation/design surfaces it was designed to inspect; it does not mean CO19 passes.

## CO19 requirement disposition

| CO19 control area | Verdict | Basis |
|---|---|---|
| Shared finance/outcome ledger | **FAIL** | No outcome/value schema, module, route, table, or domain execution adapter found. |
| Separation of estimate, verified action, observed outcome, causal attribution | **FAIL** | Forecast model and correlation honesty exist, but no canonical state separation or attribution ledger exists. |
| Distinguish cash collection, profit, cost avoidance, capacity value, realized cash savings | **FAIL** | Equipment finance separates cash/principal/income/receivables narrowly; no canonical outcome value-type ledger exists. |
| Customer net value after subscription, incremental execution/implementation/partner costs, adverse effects | **FAIL** | No customer-net calculation or cost-subtraction surface found. Performance benefit explicitly excludes unknown implementation costs. |
| Baseline versus actual period with comparable volume/mix and confidence | **FAIL** | `actualVsProjected` missing-data control passes narrowly, but no baseline snapshot, volume/mix comparability, or confidence model exists. |
| Shared benefit IDs prevent overlapping recipe double counting | **FAIL** | Design-only overlap language exists; no benefit-ID registry/dedup implementation found. |
| No annualizing without persistence assumptions | **FAIL** | No canonical annualization implementation or persistence-assumption control found. |
| AR collections are cash timing, not new revenue | **FAIL as canonical acceptance** | Design-only future acceptance language and adjacent cash/receivable machinery exist; no outcome-ledger acceptance execution exists. |
| Golden values executed/reproduced independently | **FAIL** | Host fixtures validate structurally and harness self-tests pass, but no domain execution adapter exists for V5-F05 through V5-F08 or other canonical outcome cases. |
| Missing data not treated as zero | **PASS narrow / FAIL canonical** | `actualVsProjected` passes exactly; no canonical outcome ledger-wide missing-data behavior exists. |
| Actual versus forecast comparison | **PASS narrow / FAIL canonical** | Narrow finance-engine primitive passes; no CO19 outcome-specific baseline/actual evidence chain exists. |
| Shadow settlement comparison | **FAIL** | No shadow-settlement table/module/surface found. |
| Migration and rollback evidence | **FAIL/ABSENT** | No CO19 migration exists, and no outcome-specific rollback evidence exists. |

## Bottom line

CO19 is **not canon compliant**. Adjacent primitives are real and passed narrow execution, but they do not compose into the required shared outcome/value ledger or independently reproduced financial evidence chain. The correct next engineering step is not more verification of the existing performance sensitivity model; it is an approved, separately routed implementation batch for the canonical outcome/value contract, followed by scratch/heavy-validation execution of golden outcome cases, overlap/deduplication cases, missing-data cases, cost subtraction cases, actual-versus-forecast cases, AR/new-revenue cases, and migration/rollback evidence.

Dana does not claim DB/runtime validation, production behavior, customer value realization, causal attribution, accounting approval, legal approval, or migration/rollback PASS from this tranche.
