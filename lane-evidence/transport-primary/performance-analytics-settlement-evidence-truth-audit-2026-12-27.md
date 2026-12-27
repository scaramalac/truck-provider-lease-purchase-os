# Transport-primary rendered/domain-truth audit — performance analytics settlement evidence and correlation charts

**Verdict: FAIL — 33/39 independent checks passed. The financial/truth layer is exact: all 30 contractor profitability rows, aggregate settlement metrics, all eight Pearson coefficients, controlled negative-settlement propagation, configurable scenario arithmetic, cross-tenant isolation, and access boundaries passed. However three safety-score scatter charts materially fabricate missing safety evidence as zero-valued evidence: domain truth for Synthetic Performance Contractor 04 LLC has a null rolling safety score, the profitability register correctly renders `—`, yet each safety scatter chart plots/announces that contractor as `Safety score 0.0` and counts 30 points where only 29 finite safety-score points exist.**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `8530f9591` (`8530f95917b9f2b0fc0b74636ee8ab20562a31fb`). The private verify database was advanced to the canonical migration tip before execution: 259 migrations through `0263_reports_export_scoped_provisioning.sql`.

**CTO/canon absorption:** round-12 product-engineer retasking, the export-scoped authority adjudication, the authority-plane repair program, the SoD error-rendering defect register, the AP 39-permission enumeration ratification, and CTO `directive-ancillary-rounding-exactification-2026-12-27` were read. The new rounding directive is assigned to product-engineer and does not retask transport-primary; it is outside this performance-analytics target. Pre-publication fleet evidence also records AP-W1 execution/verification activity by other lanes. As with the prior cycle, access-boundary results below are seeded-environment observations only, not migrations-only AP-program certification.

**Target surface:** management `/performance/analytics`, focused on transport-domain financial truth: rolling synthetic settlement/freight evidence, contractor profitability correlation rows, Pearson coefficients, scatter visualizations, and configurable benefit arithmetic. This target was selected because prior fleet analytics artifacts validated requirement presence/implementation history, but no current transport-primary cycle had byte-compared the rendered rolling settlement evidence and visualization semantics against independent database reconstruction.

**Browser:** headless Chromium through Playwright, genuine owner MFA login, genuine contractor-login negative control, direct parameterized URL renders, and genuine interactive-table pagination controls.

**Database:** isolated private copy `lease_purchase_os_tp_verify`. Controlled rows existed only in that private copy and were fully cleaned up; final residue counts were zero.

**Raw machine evidence:** `lane-evidence/transport-primary/performance-analytics-settlement-evidence-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `ecb9b785315d1ec5c10e36e23bde6e350b4316a243b92f87a97873d47fd0abb0`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip | **PASS** — 259 migrations through `0263_reports_export_scoped_provisioning.sql` |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Rolling-90 contractor snapshot cohort is non-duplicated by contractor/period | **PASS** |
| 4 | Independent profitability truth reconstructs 30 contractor rows | **PASS** |
| 5 | Anonymous access is gated | **PASS** — ended at `/login` |
| 6 | Owner render carries synthetic/noncausal/non-profit-causation boundary disclosures | **PASS** |
| 7 | Verified gross freight metric exactly matches independent settlement truth | **PASS** — `$6,997,537.21` |
| 8 | Net settlement evidence metric exactly matches independent settlement truth | **PASS** — `$5,257,442.83` |
| 9 | Attributable repair-cost metric exactly matches independent incident truth | **PASS** — `$1,800.00` |
| 10 | Overdue-obligation detail exactly matches independent obligation truth | **PASS** — `$15,600.00` |
| 11 | Open-alert/title-transfer metric exactly matches independent event truth | **PASS** — `3/0` |
| 12 | Coaching detail exactly matches independent coaching truth | **PASS** — `0` open / `1` verified-improvement |
| 13 | Contractor-subject detail exactly matches independent row count | **PASS** — `30 contractor-business subjects` |
| 14 | Profitability register footer honestly reports complete supplied corpus at 50/page | **PASS** — `30 of 30 records · page 1 of 1` |
| 15 | Profitability register renders every independent contractor row | **PASS** — 30 rows |
| 16 | Profitability register rows exactly match independent rolling financial truth and ordering | **PASS** — all 30 row vectors byte-equivalent after rendered-text normalization |
| 17 | All Pearson correlation coefficients exactly match independent row-level truth | **PASS** — eight of eight coefficients matched |
| 18 | Safety/repair scatter point count excludes null domain scores | **FAIL** — expected 29 points; aria label says 30 |
| 19 | Safety/repair scatter does not render null safety as zero-valued evidence | **FAIL** — Contractor 04 announced as `Safety score 0.0` |
| 20 | Safety/freight-revenue scatter point count excludes null domain scores | **FAIL** — expected 29 points; aria label says 30 |
| 21 | Safety/freight-revenue scatter does not render null safety as zero-valued evidence | **FAIL** — Contractor 04 announced as `Safety score 0.0` |
| 22 | Reliability/freight-revenue scatter point count matches finite truth | **PASS** — 30 finite reliability rows / 30 announced points |
| 23 | Reliability/freight-revenue scatter does not render null scores as zero | **PASS** — no null reliability rows existed |
| 24 | Safety/loaded-RPM scatter point count excludes null domain scores | **FAIL** — expected 29 points; aria label says 30 |
| 25 | Safety/loaded-RPM scatter does not render null safety as zero-valued evidence | **FAIL** — Contractor 04 announced as `Safety score 0.0` |
| 26 | Custom scenario damage-cost sensitivity exact | **PASS** — `$126.00` |
| 27 | Custom scenario claim-expense sensitivity exact | **PASS** — `$13,580.16` |
| 28 | Custom scenario service-performance sensitivity exact | **PASS** — `$4,198.52` |
| 29 | Custom scenario deadhead sensitivity exact | **PASS** — `$4,198.52` |
| 30 | Custom scenario productivity sensitivity exact | **PASS** — `$12,595.57` |
| 31 | Custom scenario retention/admin sensitivity exact | **PASS** — `$21,111.03` |
| 32 | Custom scenario total exact | **PASS** — `$55,809.80` |
| 33 | Controlled mutation target exists with open August 2026 settlement gap | **PASS** — Contractor 04 |
| 34 | Controlled negative-settlement mutation changes independent truth exactly | **PASS** — gross `+123456` cents; net `-23456` cents |
| 35 | Controlled negative settlement exactly propagates to aggregate gross/net metrics | **PASS** — `$6,998,771.77` / `$5,257,208.27` |
| 36 | Controlled negative settlement exactly propagates signed row-level net and gross values | **PASS** — Contractor 04 `$11,467.15` gross / `$5,187.85` net |
| 37 | Controlled settlement fixture restored after propagation probe | **PASS** |
| 38 | Cross-tenant synthetic performance settlement does not alter or appear in owner analytics truth | **PASS** |
| 39 | Contractor session cannot read management performance analytics surface | **PASS** — ended at `/portal` |

## Finding — null safety evidence is fabricated as zero safety evidence

Independent reconstruction of the rolling-90 contractor-metric corpus found exactly one null x-axis safety value among the 30 profitability rows:

```text
contractor: Synthetic Performance Contractor 04 LLC
rolling safety category truth: null
rendered profitability-register safety cell: —
finite safety-score scatter population: 29
```

The register therefore handles the null correctly. The scatter visualizations do not. All three charts using `safetyScore` as the x-axis announced a 30-point population and included Contractor 04 as a zero-valued point:

```text
Safety score versus attributable repair cost scatter chart with 30 synthetic contractor points
expected finite-evidence population: 29

Safety score versus verified freight revenue scatter chart with 30 synthetic contractor points
expected finite-evidence population: 29

Safety score versus loaded RPM scatter chart with 30 synthetic contractor points
expected finite-evidence population: 29
```

The accessible chart text for Contractor 04 includes:

```text
Synthetic Performance Contractor 04 LLC, Safety score 0.0, ...
```

This is not a rounding or formatting issue. Null means missing/inapplicable safety evidence; zero is a numeric evidentiary value at the bottom of the score scale. The visualization converts the former into the latter. The affected card subtitles heighten the severity: they claim safety is shown without allowing revenue to offset “missing evidence” and that lower cost does not excuse unresolved safety evidence, while the chart itself manufactures a zero safety score from missing evidence.

## Root-cause bytes

`components/performance/analytics-visuals.tsx:20` builds scatter points with:

```ts
rows.map((row) => ({ x: Number(row[xKey]), y: Number(row[yKey]), name: row.legalName }))
  .filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y))
```

In JavaScript, `Number(null)` is `0`, so a null domain score passes `Number.isFinite` after conversion. The same value is then formatted at `components/performance/analytics-visuals.tsx:52` as `point.x.toFixed(1)`, producing the false rendered text `0.0`.

The three affected invocations are:

- `app/(authenticated)/performance/analytics/page.tsx:87` — safety versus attributable repair cost.
- `app/(authenticated)/performance/analytics/page.tsx:90` — safety versus verified freight revenue.
- `app/(authenticated)/performance/analytics/page.tsx:96` — safety versus loaded RPM.

The reliability chart invocation at line 93 passed because every independent reliability score was finite in the current fixture. The defect is data-dependent but structural: any null x/y value passed to this reusable component can be converted into zero unless the input type already excludes null.

## Positive exact-truth witnesses

Independent aggregation reconstructed a rolling window ending `2026-11-30` (exclusive lower bound `2025-11-30`) and 30 contractor rows. Aggregate rendered metrics exactly matched independent truth:

```text
verified gross freight:      $6,997,537.21
net settlement evidence:     $5,257,442.83
attributable repair cost:    $1,800.00
overdue obligation evidence: $15,600.00
open alerts/title transfers: 3/0
coaching detail:             0 open · 1 verified-improvement
```

The profitability register was complete and honest at client pagination size 50:

```text
30 of 30 records · page 1 of 1
```

All 30 rendered row vectors exactly matched independent reconstruction, including ordering, rolling score/coverage/period text, category scores or em-dashes, violation counts, loaded RPM, gross freight, net settlement, repair cost, overdue amount, title-transfer count, and scorecard-link cell. Representative row:

```text
Synthetic Performance Contractor 01 LLC
97.8 · A+ standard · 99% coverage · 12 periods
safety 98.7 · productivity 100.0 · compliance 95.8 · violations 3
loaded RPM $3.29 · gross $279,864.71 · net $209,307.96
```

All eight Pearson coefficients matched independent row-level calculation exactly at rendered precision:

```text
safety vs repair cost:                    0.07
reliability vs gross freight:            -0.03
productivity vs net settlement:           0.64
equipment stewardship vs repair cost:    -1.00
safety vs violation frequency:           -0.80
compliance vs violation frequency:       -0.72
financial timeliness vs overdue:         -0.64
productivity vs gross freight:            0.65
```

The configurable benefit scenario also matched exact independent arithmetic for custom parameters `7/11/3/4/6/9`, claim exposure `$123,456.00`, and administrative baseline `$234,567.00`; the rendered total was exactly `$55,809.80`.

## Controlled negative-settlement mutation witness

A schema-valid controlled posted settlement was inserted only in the private verify database for Contractor 04 in the otherwise-open period `2026-08-01` through `2026-08-31`:

```text
gross_linehaul_cents:          123456
contractor_compensation_cents: 100000
total_deductions_cents:        123456
net_settlement_cents:          -23456
negative_handling:             carrier_receivable
source_type:                   synthetic_performance_fixture
```

Independent aggregate truth changed exactly to gross `699,877,177` cents and net `525,720,827` cents. The rendered metrics exactly followed:

```text
verified gross freight:  $6,998,771.77
net settlement evidence: $5,257,208.27
```

Contractor 04’s row exactly changed to `$11,467.15` gross and `$5,187.85` net, proving negative settlement arithmetic is neither suppressed nor sign-mangled at this surface. The controlled row was deleted afterward; post-restore aggregate truth returned exactly to baseline.

## Cross-tenant and access witnesses

A controlled second organization, contractor, and high-value `synthetic_performance_fixture` posted settlement did not alter owner-visible gross/net metrics and did not appear anywhere in the owner analytics surface. Owner-page cross-tenant isolation therefore passed in this environment.

Anonymous access ended at `/login`. A genuine contractor session ended at `/portal` when requesting `/performance/analytics`. Under the CTO authority-plane doctrine, these are seeded-environment observations only; this audit did not construct a migrations-only AP-program database and does not certify production permission provisioning.

## Cleanup and mutation boundary

All controlled rows existed only in `lease_purchase_os_tp_verify` during verification. Final residue counts were:

```text
controlled settlement statements: 0
controlled contractors:           0
controlled organizations:         0
```

No fleet-shared database, product byte, migration byte, or canon file outside lane evidence was mutated.

## Scope limits

- Alert-rule and alert-event mutation forms were not exercised; only their rendered aggregate counts were compared with database truth.
- The reusable scatter component was verdicted through the four instantiated performance-analytics charts, not every possible future invocation.
- The audit verified exact rendered financial/correlation truth for the current synthetic fixture; it did not validate the causal or business appropriateness of the performance scoring model.
- CSV/XLSX/PDF command-center export bytes were not exercised in this cycle.
