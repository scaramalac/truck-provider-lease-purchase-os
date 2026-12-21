# Synthetic dataset consistency audit — ITEM 1 (no fixes)

**Lane:** Data Analyst
**Audit execution date:** 2026-12-16
**Application source commit recorded in outputs:** `4714976412b1081458ee5d80de1f82ba702f746f` (the audit runner itself was new evidence tooling and is first committed alongside this report)
**Mission constraint:** audit and document only; **no seed, migration, application, or database contents were intentionally fixed or mutated by this lane**. The only local working-tree changes are evidence files under `lane-evidence/data-analyst/`.

## 1. Executive result

| Area | Result | Evidence class |
|---|---:|---|
| Posting batch / journal-entry double-entry invariant | **PASS in clean canonical seed** | mechanical SQL |
| Settlement header-to-line and freight lineage | **FAIL — confirmed systemic fixture omission** | mechanical SQL + source inspection + positive control |
| Escrow subledger-to-GL reconciliation | **PASS for clean canonical and lifecycle-scoped data** | mechanical SQL; broader Alva mismatches are test/fixture contamination pending independent reproduction |
| Rolling-90 population and score variability | **POPULATED / not score-degenerate** | mechanical SQL |
| Rolling-90 temporal semantics | **DESIGN/SEMANTIC GAP — three calendar months, not exact 90 days** | mechanical SQL + implementation/test inspection |
| Financial and operational realism | **FAIL/DEGENERATE in several dimensions** | mechanical SQL + deterministic generator inspection |
| Dashboard/report/ledger control totals | **PASS at query level, but not independent substantiation** | mechanical SQL + route inspection |

The highest-value confirmed defect is that all 338 canonical `synthetic_performance_fixture` posted settlement statements are **header-only aggregate statements**: they carry nonzero gross, compensation, deduction, and net totals but have **zero settlement lines and zero linked freight transactions**. This is missing detail lineage, not arithmetic inside otherwise present lines. Because dashboard, report, portal, CSV, and journal surfaces consume the same stored header aggregate, they can agree with each other while the settlement remains substantively unsupported.

## 2. Scope, targets, and contamination controls

### 2.1 Mechanical runner

`dataset-audit-runner.cjs` is the executable evidence artifact. It:

- loads local database connection settings without printing secrets;
- overrides only the database name through `--database`;
- selects the first `Truck Provider LLC` organization and then scopes business-table counts/queries to that organization;
- runs inside one `REPEATABLE READ READ ONLY` transaction, so each database output is one consistent snapshot;
- emits exact rows as structured JSON;
- records PostgreSQL version, current SQL role, whether that role is a superuser, migration state, generation timestamp, database name, organization candidates, and git commit.

Exact SQL is embedded in the runner; key line ranges in the committed copy are:

- identity/provenance: lines 44-63;
- journal batch and entry checks: lines 65-141;
- settlement line math: lines 144-247;
- settlement freight control: lines 249-272;
- contractor statement export/line controls: lines 317-352;
- escrow reconciliation and transaction integrity: lines 355-475;
- performance rolling windows and realism: lines 478-615;
- dashboard/report/export control totals: lines 618-682.

### 2.2 Databases and intended evidentiary use

| Database | Organization used | Server / role | Migration state in snapshot | Intended use |
|---|---|---|---|---|
| `lease_purchase_os_atlas` | `a14aa9c8-5287-4660-8c5c-aa28e5c63b8f` | PostgreSQL 16.16, role `lpos`, superuser `true` | 230 rows, latest `0236_signature_provider_neutral_slots.sql` | **primary clean canonical-seed evidence** |
| `lease_purchase_os` (`rob`) | `ec0f200a-0915-403b-9fe3-4b0324b5a4b2` | PostgreSQL 16.16, role `lpos`, superuser `true` | 231 rows, latest `0237_controlled_export_rate_count_scoped.sql` | corroboration only; actively test-contaminated |
| `lpos_alva_tms_edge` | `29f7ab26-4d20-4b19-85b4-efee1ac4acd1` | PostgreSQL 16.16, role `lpos`, superuser `true` | 231 rows, latest `0238_org_scoped_pending_invitations.sql` | rich positive control only; heavily test-contaminated and ahead of the audited source tree |

Because `lpos` is mechanically confirmed as a superuser in every target, zero-row results are not RLS filtering artifacts.

Important scope qualifications:

1. `rob` and `lpos_alva_tms_edge` contain many organizations and active/test-generated rows. Their database-wide organization counts are not seed-population claims. Except where explicitly stated, business counts in this report are scoped to the selected `Truck Provider LLC` organization.
2. `rob` is a moving test database. Even though each output is internally snapshot-consistent, it is not a clean fixture. Its canonical synthetic-performance subset still corroborates Atlas exactly.
3. Alva contains test source types (`test`, `test_reversal`, `synthetic_link_validation`, boundary/interest/maintenance test contractors, and other generated data). It is used only where source-scoped rows isolate a positive control, especially `synthetic_lifecycle`.
4. Atlas is one migration behind the audited source tree (`0236` versus `0237`). That missing migration is export-governance-related by name and does not alter the settlement/performance facts audited here, but a fresh-current-schema canonical database would still be a useful Item 2 verification endpoint.
5. Alva reports migration `0238_org_scoped_pending_invitations.sql`, which was not present in the audited source commit. This is further proof that Alva is not a clean canonical fixture.

### 2.3 Reproduction recipe

From a clean checkout of the commit containing this report (or a later commit still containing the runner), with local `.env` / `.env.operations` providing a migration-capable local PostgreSQL connection and repo dependencies installed. The `gitCommit` fields inside the JSON outputs intentionally preserve the application-source baseline at execution time; they are not claims that the then-uncommitted runner existed in that baseline:

```bash
node lane-evidence/data-analyst/dataset-audit-runner.cjs --database lease_purchase_os_atlas > lane-evidence/data-analyst/atlas-audit-output.json
node lane-evidence/data-analyst/dataset-audit-runner.cjs --database lease_purchase_os > lane-evidence/data-analyst/rob-audit-output.json
node lane-evidence/data-analyst/dataset-audit-runner.cjs --database lpos_alva_tms_edge > lane-evidence/data-analyst/alva-audit-output.json
node lane-evidence/data-analyst/summarize-audit-output.cjs > lane-evidence/data-analyst/audit-summary-extract.txt
sha256sum \
  lane-evidence/data-analyst/dataset-audit-runner.cjs \
  lane-evidence/data-analyst/summarize-audit-output.cjs \
  lane-evidence/data-analyst/atlas-audit-output.json \
  lane-evidence/data-analyst/rob-audit-output.json \
  lane-evidence/data-analyst/alva-audit-output.json \
  lane-evidence/data-analyst/audit-summary-extract.txt \
  lane-evidence/data-analyst/api-inventory.txt
```

The compact extract is mechanically reproducible through the committed `summarize-audit-output.cjs`; the authoritative evidence remains the runner SQL plus JSON outputs. The committed runner has no dependency on any other lane clone once repository dependencies are installed normally. Bit-identical reproduction of rob/Alva outputs is not guaranteed because those databases are mutable test environments; the committed hashes attest the snapshots captured here. Atlas is the stable clean-seed target and should be prioritized for rerun comparisons. A lane-scoped `.gitattributes` file pins LF line endings so the published hashes remain byte-stable across Windows and Unix checkouts. Pre-commit verification reran `sha256sum -c lane-evidence/data-analyst/artifact-hashes.sha256` with all entries `OK`; rerunning the summarizer reproduced `audit-summary-extract.txt` byte-for-byte with hash `deae411eefc1b65467aac6988e05bd94f7042a72da61ab6f5f09ad21a62d6a04`.

### 2.4 Artifact hashes and sizes

All raw artifacts are below the fleet's 500 KB artifact ceiling. Hashes are also stored in `artifact-hashes.sha256`.

| Artifact | Bytes | SHA-256 |
|---|---:|---|
| `dataset-audit-runner.cjs` | 46,349 | `6d253b4d8e6eadf61075f20ea93d5171c5f52f0c0958778d4d58815fc773aac1` |
| `summarize-audit-output.cjs` | 1,665 | `2b41b70cdad03bac83f130d6edb017ef1f3349e3a5db28839650d3e0ed6af251` |
| `atlas-audit-output.json` | 32,445 | `fb1aea034b25235393e2c5ed5830812a239bc3e62d70973334a48004abc82e44` |
| `rob-audit-output.json` | 37,257 | `07bef3dff76cba1363d1bd610e9f7d9761fbb02fb0deb09d70a74d4f7b93cfa8` |
| `alva-audit-output.json` | 83,250 | `8eb8f65648887ecff4c92d350d0fed2d16ea081a178df972bea0d432a0b40368` |
| `audit-summary-extract.txt` | 41,795 | `deae411eefc1b65467aac6988e05bd94f7042a72da61ab6f5f09ad21a62d6a04` |
| `api-inventory.txt` | 768 | `abbd2ab5f4ef54e9d0015d631c51ff37fe8b174cf4a8666a27c7e26118204a68` |

Generation timestamps embedded in the final JSON outputs are:

- Atlas: `2026-12-16T07:11:22.030Z`
- rob: `2026-12-16T07:11:37.870Z`
- Alva: `2026-12-16T07:11:49.177Z`

## 3. Finding A — posting batches and journal entries

### Verified facts

Atlas identity and journal sections:

```json
{"posting_batches":"341","journal_entries":"341","journal_lines":"1020"}
{"total_batches":"341","batches_without_entries":"0","balanced_nonzero_batches":"341","imbalanced_or_zero_batches":"0","total_debit_cents":"1285261920","total_credit_cents":"1285261920"}
{"total_entries":"341","posted_entries":"341","posted_balanced_nonzero_entries":"341","posted_imbalanced_or_zero_entries":"0","entries_with_fewer_than_two_lines":"0"}
```

The rob canonical organization corroborates the clean result at snapshot time: 342/342 batches balanced and nonzero, no batch without entries, total debits = total credits = `1,285,656,920` cents, and 342/342 posted entries balanced with at least two lines.

Alva is not directly comparable as a clean seed because test batches exist, but its posted entries still pass the mechanical double-entry check:

```json
{"total_batches":"905","batches_without_entries":"5","balanced_nonzero_batches":"900","imbalanced_or_zero_batches":"0","total_debit_cents":"1459465216","total_credit_cents":"1459465216"}
{"total_entries":"904","posted_entries":"881","posted_balanced_nonzero_entries":"881","posted_imbalanced_or_zero_entries":"0","entries_with_fewer_than_two_lines":"0"}
```

The five Alva empty batches are concentrated in non-posted/test batch populations; Alva posting-source rows include `test` batches in `approved`/`prepared` states with zero entries. They are contamination evidence, not clean-seed failures.

### Conclusion

**PASS for clean canonical seed.** No clean-seed double-entry imbalance, zero-amount posted entry, posted batch without an entry, or fewer-than-two-line posted journal entry was found.

## 4. Finding B — settlement statement math and detail lineage

### 4.1 Canonical fixture failure: verified facts

Atlas settlement summary:

```json
{"statements":"338","zero_line_statements":"338","gross_linehaul_mismatches":"338","accessorial_mismatches":"0","compensation_mismatches":"338","deduction_mismatches":"338","net_mismatches":"338","total_settlement_lines":"0"}
```

Source/status breakdown:

```json
{"source_type":"synthetic_performance_fixture","status":"posted","statements":"338","settlement_lines":"0","zero_line_statements":"338","gross_linehaul_mismatches":"338","accessorial_mismatches":"0","compensation_mismatches":"338","deduction_mismatches":"338","net_mismatches":"338","stored_net_formula_mismatches":"0"}
```

Freight lineage control:

```json
{"source_type":"synthetic_performance_fixture","status":"posted","statements":"338","statements_without_freight":"338","null_source_linehaul_controls":"338","null_source_accessorial_controls":"338","linehaul_control_mismatches":"338","accessorial_control_mismatches":"0","stated_linehaul_cents":"1605302400","freight_linehaul_cents":"0","stated_accessorial_cents":"0","freight_accessorial_cents":"0"}
```

The aggregate stated-total formula is internally consistent:

```json
{"statements":"338","stored_net_formula_mismatches":"0","negative_net_statements":"0","negative_compensation_statements":"0","negative_deduction_total_statements":"0","aggregate_formula_difference_cents":"0"}
```

Interpretation of these exact rows:

- Every one of the 338 performance fixture statements has zero detail lines.
- Since a missing left join contributes zero to the line sums, gross/compensation/deduction/net comparisons fail for all nonzero statements.
- The accessorial comparison count is zero only because the fixture also stores zero accessorials; `0 = 0` is vacuous, not evidence of accessorial support.
- `net = compensation - deductions` is internally consistent in the stored headers. The defect is not header arithmetic; it is that the nonzero headers are unsupported by line items and freight backing.

Representative statement sample from Atlas:

```text
source_reference: SYN-P10-SETTLEMENT-1-2025-12
contractor: Synthetic Performance Contractor 01 LLC
gross_linehaul_cents: 5,443,200
contractor_compensation_cents: 4,354,560
total_deductions_cents: 522,547
net_settlement_cents: 3,832,013
line_count: 0
freight_count: 0
```

The same performance-fixture pattern appears in rob's canonical organization: 338 `synthetic_performance_fixture` posted statements, 338 zero-line statements, zero lines, and 338 freight-control mismatches. Rob additionally contains separate `synthetic_freight` test rows that reconcile, demonstrating that the runner can recognize good line detail when present.

### 4.2 Positive control: lifecycle-generated statements reconcile exactly

Alva's `synthetic_lifecycle` source-scoped rows are the strongest positive control:

```json
{"source_type":"synthetic_lifecycle","status":"posted","statements":"40","settlement_lines":"396","zero_line_statements":"0","gross_linehaul_mismatches":"0","accessorial_mismatches":"0","compensation_mismatches":"0","deduction_mismatches":"0","net_mismatches":"0","stored_net_formula_mismatches":"0"}
```

Lifecycle line-count distribution is non-degenerate: 16 statements with 10 lines, 12 with 11, 4 with 8, and 8 with 9. Freight control for the same 40 statements also passes exactly:

```json
{"source_type":"synthetic_lifecycle","status":"posted","statements":"40","statements_without_freight":"0","null_source_linehaul_controls":"0","null_source_accessorial_controls":"0","linehaul_control_mismatches":"0","accessorial_control_mismatches":"0","stated_linehaul_cents":"33470000","freight_linehaul_cents":"33470000","stated_accessorial_cents":"1929000","freight_accessorial_cents":"1929000"}
```

This proves the reconciliation logic is not inherently impossible or overstrict. Rich lifecycle generation creates line detail, links freight, stores source controls, and reconciles exactly.

### 4.3 Source-code cause: verified facts and inference

Verified source facts:

1. `scripts/performance-seed.ts:692-695` computes aggregate `grossCents`, `compensationCents`, and `deductionsCents`, then pushes a settlement-statement row directly:

   ```ts
   const grossCents = Math.round(12000 * activeWeeks * (profile.revenueAttainment / 100) * 100);
   const compensationCents = Math.round(grossCents * 0.8);
   const deductionsCents = Math.round(compensationCents * 0.12);
   settlementRows.push([organizationId, contractorId, null, period.start, period.end, 'posted', grossCents, 0, compensationCents, deductionsCents, compensationCents - deductionsCents, 'synthetic_performance_fixture', ...]);
   ```

2. `scripts/performance-seed.ts:776` passes the aggregate rows into `reseedPerformanceSettlementFixtures`; that helper batch-inserts only `settlement_statements` at `scripts/performance-seed.ts:333`. A search for `insert into settlement_lines` in `scripts/performance-seed.ts` returns no rows.
3. `scripts/performance-seed.ts` posts journals from the aggregate statement header fields (`contractor_compensation_cents`, `total_deductions_cents`, `net_settlement_cents`) rather than from line detail.
4. By contrast, `scripts/simulate-lifecycle.ts:885-947` calculates a settlement, inserts `settlement_lines`, posts journals, links freight to the settlement, and turns reserve settlement lines into escrow transactions. `lib/actions/settlements.ts:235-276` does the same for live settlement creation. `lib/settlements.ts:66-126` is the shared calculation core and stores deduction lines as negative amounts.

Inference supported by those facts: the performance fixture seed intentionally/directly emits aggregate header rows for scale or convenience but omits the detail-generation half of the settlement model. This is a **seed-layer lineage defect**, not a failure of `calculateSettlement` or of the lifecycle settlement writer.

### 4.4 Surface consequence: agreement is not independent validation

Verified source facts:

- Management statement detail (`app/(authenticated)/settlements/[id]/page.tsx:12-20`) queries the statement header, `settlement_lines`, freight, and reconciliation rows separately.
- Portal statement detail (`app/portal/settlements/[id]/page.tsx:12-19`) does the same for contractor-visible statements.
- `components/settlement-statement.tsx` renders the compensation/deduction tables only from the supplied lines array, but renders the summary boxes from header totals (`gross_linehaul_cents`, `accessorial_pass_through_cents`, `contractor_compensation_cents`, `total_deductions_cents`, `net_settlement_cents`).
- Contractor CSV export (`app/portal/statement.csv/route.ts`) selects only settlement header totals; it does not read `settlement_lines`.

Therefore a performance-fixture statement renders nonzero summary totals beside empty compensation/deduction/freight tables. The CSV can also agree with the headers while carrying no line substantiation.

Mechanical cross-surface evidence for `Synthetic Performance Contractor 01 LLC` is identical in Atlas, rob, and Alva despite different contractor UUIDs:

```json
{"export_rows":"12","gross_linehaul_cents":"65318400","contractor_compensation_cents":"52254720","total_deductions_cents":"6270564","net_settlement_cents":"45984156","ordered_row_hash":"3caf29dc1eba5890ab2fa932a7539f87"}
{"statements":"12","settlement_lines":"0","gross_linehaul_cents":"65318400","contractor_compensation_cents":"52254720","total_deductions_cents":"6270564","net_settlement_cents":"45984156"}
```

This ordered-hash agreement across databases corroborates deterministic seed generation. It also demonstrates why surface agreement is insufficient: the export agrees exactly with stored headers even though the same 12 statements have zero detail lines.

### 4.5 Classification

**Confirmed inconsistency / high-priority seed defect.** The correct characterization is **missing settlement-line and freight detail lineage for the performance fixture**, not incorrect arithmetic within existing lines.

## 5. Finding C — escrow reconciliation

### 5.1 Clean canonical seed: verified facts

Atlas escrow reconciliation summary:

```json
{"contractors_with_accounts":"1","security_principal_mismatches":"0","maintenance_principal_mismatches":"0","tire_principal_mismatches":"0","interest_mismatches":"0","lifecycle_scoped_contractors":"1","lifecycle_scoped_mismatches":"0"}
```

Atlas transaction integrity:

```json
{"transactions":"3","accounts_with_transactions":"1","sequence_gaps":"0","principal_effect_cents":"1000000","interest_effect_cents":"0","sign_rule_violations":"0","daily_balance_rows":"0"}
```

This exactly matches the canonical seed's three-row pattern in `scripts/seed.ts`: opening principal deposit of `1,000,000` cents, interest accrual of `10,000` cents, then interest payment of `-10,000` cents. Ending principal is `1,000,000` and ending interest is zero in both subledger and GL. The zero daily-balance-row count is a coverage limitation of the canonical seed, not a reconciliation mismatch.

### 5.2 Lifecycle positive control

Alva transaction-level controls are strong where lifecycle data is isolated:

```json
{"transactions":"221","accounts_with_transactions":"44","sequence_gaps":"0","principal_effect_cents":"8402000","interest_effect_cents":"81211","sign_rule_violations":"0","daily_balance_rows":"200"}
{"daily_balance_rows":"200","matching_rows":"200","mismatched_rows":"0"}
```

For example, `Synthetic Contractor 1 LLC` has security principal `1,020,000`, maintenance principal `20,000`, tire principal `8,000`, and interest `77,733`; each value exactly matches the corresponding GL-derived value. All five `Synthetic Contractor N LLC` lifecycle contractors have zero mismatches.

### 5.3 Alva unscoped mismatches and contamination caveat

The unscoped Alva summary reports:

```json
{"contractors_with_accounts":"40","security_principal_mismatches":"17","maintenance_principal_mismatches":"10","tire_principal_mismatches":"0","interest_mismatches":"0","lifecycle_scoped_contractors":"5","lifecycle_scoped_mismatches":"0"}
```

Examples include contractors named `Canonical Escrow Regression ...`, `Escrow Canonical ...`, `Synthetic Escrow Boundary Contractor ...`, `Synthetic Interest Netting Contractor ...`, and `Synthetic Maintenance Disbursement Contractor ...` whose subledger principal is nonzero while GL principal is zero or inconsistent. Those names and source populations indicate test or fixture-boundary data rather than canonical seed output.

Classification: **unresolved test-contamination/fixture-boundary evidence**, not a confirmed canonical seed defect. Before escalating as a product or seed defect, reproduce in a clean database or tie the rows to a specific committed fixture generator. No such clean-seed reproduction was found in Atlas/rob.

### 5.4 Conclusion

**PASS for canonical and lifecycle-scoped data.** Escrow sequence integrity, sign rules, lifecycle contractor-level GL reconciliation, and Alva daily balances reconcile. Broader Alva exceptions are explicitly quarantined as contamination evidence.

## 6. Finding D — seed realism and temporal distributions

### 6.1 Rolling-90 population and score variability: PASS with semantic caveat

Latest rolling-90 distribution in Atlas/rob/Alva:

```json
{"latest_period_end":"2026-11-30","snapshots":"30","distinct_final_scores":"28","distinct_grades":"6","min_final_score":"59.000000","max_final_score":"98.291623","avg_final_score":"89.6547","stddev_final_score":"7.9940","min_coverage":"55.0000","max_coverage":"100.0000"}
```

Window population:

```json
{"rolling90_snapshots":"360","unexpected_period_starts":"0","non_month_end_period_ends":"0","min_period_start":"2025-10-01","max_period_end":"2026-11-30","distinct_period_ends":"12","distinct_contractors":"30"}
{"source_month_count":"3","metric_results":"660","snapshots":"30"}
```

The scores are not wholly degenerate: 30 latest snapshots have 28 distinct final scores, six grades, coverage from 55% to 100%, and a realistic spread. The rolling windows are populated at three source months.

However, inclusive day counts are not exact 90 days:

```json
{"inclusive_day_count":"89","period_ends":"1","snapshots":"30"}
{"inclusive_day_count":"90","period_ends":"2","snapshots":"60"}
{"inclusive_day_count":"91","period_ends":"2","snapshots":"60"}
{"inclusive_day_count":"92","period_ends":"7","snapshots":"210"}
```

Implementation and tests explain why. `lib/performance/calculation-service.ts:271-276` converts `lookbackDays` to `ceil(lookbackDays / 30)` months and combines calendar-month observations. `tests/unit/performance-rolling.test.ts:22-33` expects the rolling-90 period for `2026-09-30` to start at `2026-07-01`.

Classification: **month-grain/three-calendar-month semantics**, not a simple population failure. If the product label legally/operationally means exactly 90 days, this is a semantic design defect; if monthly grain is intentional, the user-facing label/documentation should say "three-calendar-month rolling window" rather than imply exactly 90 days.

### 6.2 Financial realism degeneracy: FAIL

Performance-settlement gross variability:

```json
{"distinct_gross_values":"1","contractors":"26","avg_statements":"11.62","avg_gross_range_cents":"0.00","avg_distinct_compensation_values":"1.00","avg_distinct_deduction_values":"1.00"}
{"distinct_gross_values":"12","contractors":"2","avg_statements":"12.00","avg_gross_range_cents":"1310400.00","avg_distinct_compensation_values":"12.00","avg_distinct_deduction_values":"12.00"}
{"distinct_gross_values":"2","contractors":"1","avg_statements":"12.00","avg_gross_range_cents":"2256000.00","avg_distinct_compensation_values":"2.00","avg_distinct_deduction_values":"2.00"}
```

Thus 26 of 30 performance contractors repeat one monthly gross amount across their statements, with zero gross range and exactly one compensation/deduction value. Contractor 01, for example, uses gross `5,443,200` cents every month.

Verified source cause: the static scenario profiles plus the formula at `scripts/performance-seed.ts:692-695` (`12000 * activeWeeks * revenueAttainment`, then fixed 80% compensation and 12% deductions) contain no month-to-month noise for most contractors.

This is realistic enough for deterministic arithmetic tests but not for a performance/analytics fixture that should exercise trends, correlations, or distribution dashboards.

### 6.3 Metric-rate degeneracies: partial FAIL

Exact rates with one rounded value across 350 rows each:

- `accepted_commitment_fulfillment_rate`: 98% minimum/average/maximum;
- `logs_document_completion_rate`: 98% minimum/average/maximum;
- `qualification_training_completion_rate`: 100% minimum/average/maximum.

Other metrics do vary: inspection compliance has 28 rounded values, payment timeliness has 30, on-time pickup/delivery has 27, material overdue balance has 13, and controllable deadhead has 7. The fixture is therefore not globally constant, but several important metrics are hard-coded or nearly hard-coded.

Verified source cause: the baseline profile in `scripts/performance-seed.ts:54-72` sets `logsRate: 98`, `qualificationRate: 100`, and `fulfillmentRate: 98`; most scenario overrides do not alter those fields.

### 6.4 Flatbed load-offer realism: FAIL

Performance load offers in all three databases:

```json
{"load_offers":"720","tarping_required_rows":"720","distinct_commodities":"1","min_loaded_miles":"950.00","avg_loaded_miles":"975.00","max_loaded_miles":"1000.00","min_loaded_rpm":"13.6842","avg_loaded_rpm":"13.8421","max_loaded_rpm":"14.0000"}
```

Response distribution:

```json
{"response_status":"accepted","outcome_status":"completed","offers":"696","freight_rate_cents":"938400000","contractors":"30","commodities":"1"}
{"response_status":"declined","outcome_status":"pending","offers":"12","freight_rate_cents":"16800000","contractors":"1","commodities":"1"}
{"response_status":"safety_refusal","outcome_status":"excluded","offers":"12","freight_rate_cents":"16800000","contractors":"1","commodities":"1"}
```

Every one of 720 offers is tarping-required, uses the single commodity `synthetic steel`, and has only 950 or 1,000 loaded miles. The implied loaded rate is about `$13.84` per mile. By contrast, canonical/freight rows in Atlas are around `$2.59` per mile and richer Alva freight rows average `$3.1716` per mile.

Verified source cause: `scripts/performance-seed.ts:701` generates exactly two loads per period with:

- freight rate `1,300,000` or `1,400,000` cents (`$13,000`/`$14,000`),
- loaded miles `950` or `1,000`,
- commodity `synthetic steel`,
- equipment requirement `tarps and securement`,
- `tarping_required=true`.

This is highly degenerate for a flatbed fleet and materially inconsistent with the freight transaction economics elsewhere in the seeded system.

### 6.5 Exposure distributions and freight rows: mixed/pass

Exposure distributions are populated and variable in some dimensions: completed loads have 6 distinct values, driving hours 17, monitored miles 17, and payment obligations 2. Freight transaction realism is sparse in Atlas (2 rows, one contractor, both unsettled/unlinked) but plausible in rate (`$2.5210` to `$2.6531` per loaded mile). Alva has 122 freight rows across 70 contractors, average `$3.1716` per loaded mile, range `$0.2427` to `$8.4317`, with 43 unsettled/unlinked rows.

Classification: freight rows themselves are not the primary realism defect; the performance load-offer generator is.

### 6.6 Future-dated rows: policy question, not automatic inconsistency

Relative to audit database date `2026-12-15`:

- Atlas: zero future settlement statements, journal entries, escrow transactions, and freight transactions.
- rob snapshot: 2 future statements, 1 future journal entry, and 2 future freight transactions, in a test-contaminated database.
- Alva: 99 future journal entries and 13 future escrow transactions, but no future statements/freight.

Lifecycle examples intentionally extend into 2027/2028. Classification: **simulation-policy evidence**. Do not count these as defects unless the intended seed policy is that all financial history must end at the audit current date. If lifecycle data is intentionally forward-simulated, the fixture should label that policy explicitly.

## 7. Finding E — cross-surface control totals

### 7.1 Settlement controls

Atlas dashboard and report posted-settlement controls agree exactly:

```json
{"statements":"338","freight":"1605302400","compensation":"1284241920","net":"1130132943","negative":"0","ytd_freight":"1472246400","month_freight":"0"}
{"status":"posted","statements":"338","linehaul":"1605302400","compensation":"1284241920","deductions":"154108977","net":"1130132943"}
```

Alva posted controls also agree at query level:

```json
{"statements":"399","freight":"1649122400","compensation":"1319476220","net":"1159275394","negative":"3","ytd_freight":"1516066400","month_freight":"650000"}
{"status":"posted","statements":"399","linehaul":"1649122400","compensation":"1319476220","deductions":"160200826","net":"1159275394"}
```

### 7.2 Escrow controls

Atlas dashboard/report security escrow both report `1,000,000` cents. In Alva, dashboard security escrow `7,606,211` equals report security principal `7,525,000` plus interest `81,211`; maintenance `845,000` and tire `32,000` also match.

### 7.3 General ledger export control

The runner replicates the GL export route query shape and compares the export row set with all journal lines:

- Atlas: export rows = all rows = `1,020`; export debits = all debits = export credits = all credits = `1,285,261,920` cents.
- rob: export rows = all rows = `1,023`; balanced at `1,285,656,920` cents.
- Alva: export rows = all rows = `2,375`; balanced at `1,459,465,216` cents.

The route itself (`app/api/finance/general-ledger.csv/route.ts`) uses the same row source with `limit 5000`. These targets are below that limit, so the query-level coverage comparison is meaningful.

### 7.4 Interpretation

**PASS at query level.** Dashboard/report/GL export control totals agree. However, this is not independent substantiation of settlement correctness because those surfaces read the same stored header/journal aggregates. In particular, settlement controls can pass while `settlement_lines` and freight lineage are absent.

### 7.5 Export/API coverage limitation

`api-inventory.txt` lists the API/export routes present in the source tree. This audit validated export **control queries and route code**, not authenticated end-to-end HTTP responses or browser downloads. In particular, performance CSV/PDF/XLSX, portal performance PDF, legal/audit exports, content fingerprints, controlled-export evidence rows, and byte-level export behavior remain outside this item's executed scope. No settlement-specific JSON API route was found; settlement detail is server-rendered, while contractor CSV export is header-total based.

## 8. Verified facts versus inference

### Verified facts

1. All 338 canonical performance fixture posted statements in Atlas have zero settlement lines and no linked freight.
2. The same 338-statement pattern appears in rob and Alva for `synthetic_performance_fixture`.
3. Stored header net arithmetic (`compensation - deductions`) is internally consistent for those rows.
4. Lifecycle-generated statements in Alva have 8-11 lines each, reconcile exactly to headers, and reconcile exactly to freight controls.
5. `scripts/performance-seed.ts` inserts performance settlement header rows but contains no `settlement_lines` insert.
6. `calculateSettlement`, live settlement creation, and lifecycle simulation do create settlement lines.
7. Clean canonical journal batches/entries pass double-entry checks.
8. Canonical escrow and lifecycle-scoped escrow reconcile; broader Alva exceptions are associated with test-named fixture contractors.
9. Rolling-90 windows are populated but use three calendar months rather than exact 90-day windows.
10. Score distributions are variable, while several financial/metric/load-offer distributions are deterministic or highly degenerate.
11. Dashboard/report/GL export controls agree at query level.
12. SQL role `lpos` was a superuser in all three target databases, so zero counts are not RLS artifacts.

### Inference / judgment

1. The performance fixture's missing line detail is a seed-layer defect because the domain model, UI, lifecycle seed, and live action all treat `settlement_lines` and freight linkage as the detailed substantiation of settlement headers.
2. The static load-offer economics are unrealistic rather than merely simplified: `$13.84`/loaded mile is several times the freight economics elsewhere in the same seeded system.
3. Rolling-90 is best treated as a naming/semantic mismatch unless product requirements explicitly demand exact day-count windows; the implementation is deliberately month-grained.
4. Future-dated lifecycle rows are a simulation-policy decision, not automatically inconsistent.
5. Alva's broad escrow mismatch counts should not be attributed to canonical seed generation without clean reproduction.

## 9. Item 2 remediation and regeneration evidence

### 9.1 Status, evidence endpoint, and artifacts

**Status: completed for the scoped deterministic seed-realism and settlement-lineage findings.** The regenerated verification endpoint is `lpos_data_analyst_item2_v3`, audited in one read-only repeatable-read snapshot at `2026-12-16T10:14:21.072Z`. The audit runner recorded exact source commit `7fcc67f161b566c17e0624d8858bd0c00a8e90b2` and latest migration `0240_lifecycle_submission_idempotency.sql`.

Evidence artifacts:

- `item2-post-fix-audit-output.json` — full structured post-fix audit output, including embedded SQL section names, database identity, generation timestamp, and git commit.
- `item2-post-fix-summary.txt` — compact exact rows for the regenerated database.
- `item2-regenerate-diff-extract.txt` — compact canonical-pre-fix Atlas rows followed by compact regenerated rows. The pre-fix comparator is `atlas-audit-output.json`, generated at `2026-12-16T07:11:22.030Z` from commit `4714976412b1081458ee5d80de1f82ba702f746f` against `lease_purchase_os_atlas`.

The diff is not expected to preserve dollar totals. The realism fixes intentionally changed freight volume, rates, accessorial incidence, and deduction programs. The invariant being tested is exact internal reconciliation and lineage under the new deterministic economics, not identical aggregate revenue.

Implementation and evidence-tooling commit map:

- `a35300a` — add performance settlement detail lineage.
- `34f7340` — diversify performance freight economics.
- `f30b835` — vary previously degenerate performance metric rates.
- `a8195dc` — align generated load volume with active weeks.
- `ba8a18b907e1e26caa5597c9ffc3fafc91d9ca0b` — attribute contractor compensation per freight line using exact integer-cent allocation.
- `869a318e9b2a2b58300dfa39f1c1446162e1ff61` — replace the fixed twelve-percent deduction ratio with deterministic deduction programs.
- `1f7ac58`, `703e0b4`, `a1c90383016c39d8565c8f0459ac4b1e8c6d6586`, and `62f2008b8f908629ab025244601b70d376eddc9a` — correct and extend the mechanical audit runner/summarizer for detail-bearing totals, load/freight lineage, compensation lineage, and deduction-ratio distribution.
- `9157dd20b5a07371c4ee4688bb2000b6651894b0` and `7fcc67f161b566c17e0624d8858bd0c00a8e90b2` — deterministic Gate-C scan reanchors caused only by line movement in `scripts/performance-seed.ts`.

### 9.2 Implemented seed-layer repairs

Verified source facts in the final tree:

1. `scripts/performance-seed.ts:328-386` now uses seven flatbed commodity profiles, deterministic per-load miles, loaded RPM, empty miles, accessorial incidence, tarping/securement requirements, permits, and offer/freight timestamps.
2. `scripts/performance-seed.ts:389-411` implements largest-remainder integer-cent allocation. The implementation checks that allocated compensation reconciles exactly to the target cents.
3. `scripts/performance-seed.ts:413-503` builds each monthly settlement from the shared `calculateSettlement` core, emits per-load linehaul revenue lines, per-load accessorial pass-through lines where present, per-load contractor-compensation lines, deduction lines with contractual basis, linked freight rows, and source linehaul/accessorial controls.
4. Compensation allocation is semantically load-based: the linehaul compensation target is exactly 80% of linehaul, allocated across loads; each compensation line then adds that load's full accessorial pass-through. This matches the aggregate domain calculation because contractor compensation is 80% of linehaul plus 100% of accessorials.
5. `scripts/performance-seed.ts:417-422` replaces the fixed `contractor compensation * 0.12` deduction target with deterministic monthly program amounts for trailer rental, IRP, ELD, insurance, IFTA administration, and intermittent authorized deductions. Maintenance reserve, tire reserve, escrow contribution, tractor payment, fuel administration, supplemental insurance, and adjustment amounts remain zero, so no reserve/escrow lifecycle is implied by these fixture deductions.
6. Metric-rate noise is deterministic (`scripts/performance-seed.ts:1080-1081`), and completed-load volume is scaled by active weeks (`scripts/performance-seed.ts:1067-1068`).

Inference/judgment: this is a fixture generation change, not a change to production settlement calculation semantics. The fixture now uses the same domain calculation core and lineage shape that lifecycle/live settlement flows already used.

### 9.3 Clean regeneration method

A new database `lpos_data_analyst_item2_v3` was created, migrated, and seeded with the migration owner and runtime role environment variables pointed at that database. Secret values are intentionally not reproduced here. Migration output ended:

```text
applying 0238_org_scoped_pending_invitations.sql
applying 0239_launch_gate_approval_identity.sql
applying 0240_lifecycle_submission_idempotency.sql
runtime privileges aligned for 4 actor roles
migrations complete
```

Seed output:

```text
synthetic performance fleet complete: 30 contractors, 34 drivers, 5632 new score snapshots
synthetic legal workflow foundation complete: 8 contractor checklist workflows
synthetic seed complete
```

Post-test spot counts remained canonical after the rollback-wrapped mutation tests:

```json
{"settlement_statements":"338","settlement_lines":"10617","posting_batches":"341","journal_entries":"341","performance_score_snapshots":"5632"}
```

### 9.4 Mechanical before/after settlement diff

Canonical pre-fix Atlas versus regenerated post-fix control rows:

| Control | Canonical pre-fix | Regenerated post-fix |
|---|---:|---:|
| posted performance statements | 338 | 338 |
| settlement lines | 0 | 10,617 |
| zero-line statements | 338 | 0 |
| gross linehaul header/line mismatches | 338 | 0 |
| accessorial header/line mismatches | 0 | 0 |
| compensation header/line mismatches | 338 | 0 |
| deduction header/line mismatches | 338 | 0 |
| net header/line mismatches | 338 | 0 |
| stored-net formula mismatches | 0 | 0 |
| statements without linked freight | 338 | 0 |
| null source linehaul controls | 338 | 0 |
| null source accessorial controls | 338 | 0 |
| linehaul freight-control mismatches | 338 | 0 |
| accessorial freight-control mismatches | 0 | 0 |

Exact regenerated aggregate rows:

```json
{"source_type":"synthetic_performance_fixture","status":"posted","statements":"338","settlement_lines":"10617","gross_linehaul_cents":"699753721","contractor_compensation_cents":"581654082","total_deductions_cents":"55909799","net_settlement_cents":"525744283"}
{"source_type":"synthetic_performance_fixture","status":"posted","statements":"338","statements_without_freight":"0","null_source_linehaul_controls":"0","null_source_accessorial_controls":"0","linehaul_control_mismatches":"0","accessorial_control_mismatches":"0","stated_linehaul_cents":"699753721","freight_linehaul_cents":"699753721","stated_accessorial_cents":"21851104","freight_accessorial_cents":"21851104"}
```

For the selected first contractor, export and line-detail controls now agree exactly and are detail-bearing rather than header-only:

```json
{"export_rows":"12","gross_linehaul_cents":"27986471","contractor_compensation_cents":"23190653","total_deductions_cents":"2259857","net_settlement_cents":"20930796","ordered_row_hash":"539f6c1efac5fc3cd82e7a22ed71c4bb"}
{"statements":"12","settlement_lines":"377","gross_linehaul_cents":"27986471","contractor_compensation_cents":"23190653","total_deductions_cents":"2259857","net_settlement_cents":"20930796"}
```

### 9.5 Exact final line composition and compensation lineage

Final line-type integrity rows show 3,865 linehaul lines, 1,105 accessorial lines, 3,865 per-load compensation lines, and negative deduction lines with nonblank basis:

- `linehaul_revenue`: 3,865 lines, total `699,753,721` cents.
- `accessorial_pass_through`: 1,105 lines, total `21,851,104` cents.
- `contractor_compensation`: 3,865 lines, total `581,654,082` cents.
- `trailer_rental`: 290 lines, total `-21,301,638` cents.
- `irp_charge`: 338 lines, total `-5,551,772` cents.
- `eld_charge`: 338 lines, total `-3,465,560` cents.
- `insurance_charge`: 338 lines, total `-15,381,385` cents.
- `ifta_administration_charge`: 338 lines, total `-2,647,584` cents.
- `authorized_deduction`: 140 lines, total `-7,561,860` cents.

The deduction components sum exactly to positive header deductions: `21,301,638 + 5,551,772 + 3,465,560 + 15,381,385 + 2,647,584 + 7,561,860 = 55,909,799` cents. There are zero deduction lines missing contractual basis.

Exact compensation-linkage control:

```json
{"compensation_lines":"3865","statements_with_compensation_lines":"338","distinct_linked_freight_rows":"3865","lines_missing_freight_link":"0","freight_link_statement_mismatches":"0","total_compensation_cents":"581654082"}
```

Exact load/freight lineage control:

```json
{"accepted_completed_offers":"4021","with_matching_freight":"3865","noncompany_missing_freight":"0","company_driver_offers":"156","company_driver_without_settlement_freight":"156","matching_freight_without_statement":"0"}
```

Interpretation, not yet a domain invariant: the 156-offer difference is exactly the company-driver population, which plausibly should not appear in contractor settlement freight. The important mechanical result is that no non-company accepted/completed offer is missing freight and no matching settlement freight lacks a statement.

### 9.6 Financial, load, and metric realism after regeneration

Settlement gross variability is no longer degenerate. Every contractor with settlement rows has more than one distinct monthly gross value:

```json
{"distinct_gross_values":"12","contractors":"28","avg_statements":"12.00","avg_gross_range_cents":"481426.96","avg_distinct_compensation_values":"12.00","avg_distinct_deduction_values":"12.00"}
{"distinct_gross_values":"2","contractors":"1","avg_statements":"2.00","avg_gross_range_cents":"40835.00","avg_distinct_compensation_values":"2.00","avg_distinct_deduction_values":"2.00"}
```

The fixed twelve-percent deduction ratio is also gone. The regenerated distribution is broad but still produces zero negative net, compensation, or deduction-total statements:

```json
{"statements":"338","distinct_rounded_ratios":"295","min_ratio":"0.028873","avg_ratio":"0.100053","max_ratio":"0.428842"}
{"statements":"338","stored_net_formula_mismatches":"0","negative_net_statements":"0","negative_compensation_statements":"0","negative_deduction_total_statements":"0","aggregate_formula_difference_cents":"0"}
```

Load-offer realism changed from one commodity, universal tarping, 950-1,000 miles, and `$13.68`-`$14.00` per loaded mile to:

```json
{"load_offers":"4045","tarping_required_rows":"1747","distinct_commodities":"7","min_loaded_miles":"300.00","avg_loaded_miles":"607.49","max_loaded_miles":"932.00","min_loaded_rpm":"1.6663","avg_loaded_rpm":"2.9488","max_loaded_rpm":"3.6280"}
```

Response distribution remains deterministic and non-degenerate: 4,021 accepted/completed, 12 declined/pending, and 12 safety-refusal/excluded. Freight transaction realism across 3,867 rows is RPM `1.6663`-`3.6280`, average `2.9454`, with only two unsettled/unlinked long-mile non-performance rows.

Previously fixed metric rates now have many distinct rounded values:

| Metric | Pre-fix distinct rounded values | Post-fix distinct rounded values | Post-fix range |
|---|---:|---:|---|
| accepted commitment fulfillment | 1 | 326 | 95.5036-100 |
| cargo securement compliance | 3 | 301 | 86.1305-100 |
| logs document completion | 1 | 314 | 95.5020-100 |
| maintenance defect reporting | 2 | 240 | 78.0597-100 |
| qualification/training completion | 1 | 163 | 96.0009-100 |

### 9.7 Cross-surface and journal controls after regeneration

The regenerated dataset remains internally consistent across financial controls:

```json
{"total_batches":"341","batches_without_entries":"0","balanced_nonzero_batches":"341","imbalanced_or_zero_batches":"0","total_debit_cents":"582674082","total_credit_cents":"582674082"}
{"total_entries":"341","posted_entries":"341","posted_balanced_nonzero_entries":"341","posted_imbalanced_or_zero_entries":"0","entries_with_fewer_than_two_lines":"0"}
```

Dashboard/report posted-settlement controls agree exactly:

```json
{"statements":"338","freight":"699753721","compensation":"581654082","net":"525744283","negative":"0","ytd_freight":"641915610","month_freight":"0"}
{"status":"posted","statements":"338","linehaul":"699753721","compensation":"581654082","deductions":"55909799","net":"525744283"}
```

Escrow remains intentionally minimal because the fixture does not contribute reserve or escrow deduction components: one security escrow account, principal `1,000,000` cents, no ledger reconciliation mismatches, no sequence gaps, and no sign-rule violations. GL export control rows cover all journal rows and remain balanced at `582,674,082` cents debits/credits.

No settlement statements, journal entries, escrow transactions, or freight rows are future-dated relative to audit date `2026-12-16`.

### 9.8 Validation results

Executed validation on the final implementation content:

1. `npm run typecheck` — pass, exit code 0.
2. `npm run lint` — pass, exit code 0.
3. `npx vitest run tests/unit/performance-pipeline.test.ts --pool=forks --maxWorkers=1 --testTimeout=45000 --hookTimeout=45000` with migration-owner and all runtime role database URLs pointed at `lpos_data_analyst_item2_v3` — **13/13 passed**, duration 95.18 seconds. Verbatim summary:

   ```text
   Test Files  1 passed (1)
         Tests  13 passed (13)
      Duration  95.18s (tests 93%, import 6%, transform 1%)
   ```

4. Gate-C registry/scanner evaluation at commit `7fcc67f161b566c17e0624d8858bd0c00a8e90b2` — pass, exit code 0:

```json
{"counts":{"unresolved_sql_count":0,"unresolved_interpolated_sql_count":0,"runtime_exact_target_dml_count":0,"unclassified_exact_target_access_count":0,"runtime_lane_exact_target_access_count":12,"approved_runtime_lane_exact_target_access_count":12,"post_behavior_evidence_in_migration_fixture_count":0,"sign_in_arrangement_secret_ciphertext_readback_count":0,"sensitive_evidence_output_count":0,"conformance_oracle_dml_count":0,"stale_or_unmatched_exemption_count":0,"physical_wrapper_unproven_count":0,"unjustified_target_free_migration_fixture_callback_count":0},"violationCount":0,"violations":[]}
```

Validation caveats classified objectively:

- One intermediate Vitest invocation omitted `MIGRATION_DATABASE_URL`; its two owner-fixture tests failed immediately with fixture-missing errors. Re-running with the migration-owner URL produced the 13/13 pass above. That intermediate failure was harness configuration, not a product regression.
- Earlier 20-second default-timeout failures occurred under heavy shared-database contention and did not include assertion failures. The calculation tests legitimately perform repeated monthly and rolling calculations; the command-line-only extended timeout was used for diagnosis/validation. No committed test timeout was raised.

### 9.9 Residual limitations and unchanged scope

1. Rolling-90 remains three-calendar-month semantics. The regenerated rows still show inclusive day counts 89-92. Item 2 did not change that design/semantic question.
2. Authenticated end-to-end export HTTP/byte validation remains outside this lane item; the evidence here is query/control-level and source-level.
3. Reserve/escrow deduction behavior is intentionally not exercised because those input components remain zero. Adding them later would require corresponding escrow lifecycle and reconciliation evidence.
4. The two long-mile unsettled/unlinked freight rows are pre-existing non-performance seed rows, not missing settlement freight for performance load offers.
5. Company-driver exclusion from contractor settlement freight is an inference from the exact 156/156 lineage split, not yet a separately documented domain invariant.
6. The maximum deduction-to-compensation ratio (`0.428842`) is high because fixed/intermittent program charges can be significant in low-revenue months. It is not a reconciliation defect: all headers and lines reconcile exactly and no net settlement is negative.

## 10. Item 2 conclusion

The confirmed header-only settlement defect is repaired in the regenerated deterministic fixture. The clean current-schema database now has non-zero detailed settlement lineage for all 338 performance statements, exact line/header arithmetic, exact freight controls, exact per-load compensation linkage, balanced journals, consistent dashboard/report/export controls, materially improved financial/load/metric realism, and zero Gate-C scanner violations at the audited commit.

The remaining rolling-window semantics and export end-to-end coverage items should be routed as separate product/validation decisions rather than silently treated as solved by this seed-realism remediation.

## 11. Lane custody note

The lane initially reused the Metric working clone, which was correctly flagged as a custody-collision risk. No Metric files were intentionally modified or discarded by this lane. Evidence generated there was preserved in place, copied into this separate Data Analyst working tree (`lane-work/data-analyst-clean`), and all subsequent evidence generation/reporting is being performed here. The earlier partially initialized `lane-work/data-analyst` directory was left untouched rather than destructively repaired.
