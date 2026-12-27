# Transport-primary rendered/domain-truth audit — operating-KPI settlement truth and drill-down

**Verdict: FAIL — 22/25 independent checks passed. The operating-KPI settlement arithmetic itself is truthful: the negative-settlement-frequency KPI exactly matched independent SQL truth at baseline and exactly propagated a controlled negative-settlement mutation. Rendered settlement rows are also truthful, cross-tenant isolation held, empty states were honest, and validation/access boundaries passed. However the management settlement drill-down silently presents a server-capped 12-row subset as `12 of 12 records` while 338 organizational settlement statements exist; after a controlled expansion to 351 rows it still claimed `12 of 12 records`, and exact interactive search for the rank-13 controlled row returned `0 of 12 records` with no bounded-universe disclosure.**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `f6d629e06`. The private verify database was canonical at migration `0261` for that base. Before publication canon advanced to `99c687976`; intervening product-byte movement was `db/migrations/0262_freight_transactions_org_statement_index.sql` (additive freight-read/FK index), `db/migrations/0263_reports_export_scoped_provisioning.sql` (export-permission provisioning), and `scripts/seed.ts` (export-authority seed excision). No `app/`, `lib/`, or operating-KPI implementation byte moved after the verification base. Those migrations do not alter the arithmetic or drill-down semantics audited here.

**CTO/canon absorption:** round-12 product-engineer retasking was read; it assigns implementation work to product-engineer, not transport-primary. Also absorbed before publication: CTO `adjudication-export-scoped-authority-2026-12-27`, CTO `adjudication-authority-plane-repair-program-2026-12-27`, and CTO `register-sod-error-ux-defect-2026-12-27`. The authority-plane program is fleet-security context; it does not retask this lane, but it does constrain interpretation of the access-control observations below.

**Target surface:** management `/operating-kpis`, focused on settlement-domain truth: the **Negative settlement frequency** KPI and the **Settlement drill-down** card. This is complementary to atlas's rendered-content census (which verified genuine surface presence) and latency-optimizer's query-cost measurements; neither performed this rendered-versus-domain-truth arithmetic/truncation audit.

**Browser:** headless Chromium through Playwright, genuine owner MFA login, direct filtered-URL renders, genuine interactive-table search, and genuine contractor-login negative control.

**Database:** isolated private copy `lease_purchase_os_tp_verify`. Controlled rows/mutations existed only in that private copy and were fully cleaned up; final residue counts were zero.

**Raw machine evidence:** `lane-evidence/transport-primary/operating-kpis-settlement-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `1475381d69402136d6d1039eba73ad0ac0905aefb657a6a7839b652d59b794f7`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip 0261 for the verification base | **PASS** — 257 migrations through `0261` |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Baseline settlement drill-down corpus exceeds server query cap | **PASS** — 338 rows vs cap 12 |
| 4 | Baseline negative-settlement KPI truth is computable | **PASS** — denominator 58, numerator 0, `0.0%` |
| 5 | Unauthenticated operating-KPI surface is login-gated or denied | **PASS** — HTTP `307` |
| 6 | Settlement drill-down represents complete corpus or explicitly discloses truncation | **FAIL** — footer claims `12 of 12 records` |
| 7 | Settlement drill-down rows present in interface are truthful database rows | **PASS** — every rendered row matched org-scoped contractor/period/net/status SQL truth |
| 8 | Dispute drill-down honest empty state matches zero-row SQL truth | **PASS** |
| 9 | Escrow refund drill-down honest empty state matches zero-row SQL truth | **PASS** |
| 10 | KPI scorecard renders complete metric-definition corpus | **PASS** — `15 of 15 records` |
| 11 | Negative-settlement frequency rendered value exactly matches independent SQL truth | **PASS** — `0.0%` |
| 12 | Negative-settlement frequency rendered data quality matches denominator truth | **PASS** — `complete_synthetic` |
| 13 | Median weekly earnings honestly renders insufficient data when weekly operating records are absent | **PASS** |
| 14 | Negative-settlement methodology/source disclosure is present and non-fabricating | **PASS** |
| 15 | Controlled drill-down probe fixture inserted with deterministic future ordering | **PASS** — 13 controlled rows, corpus 351 |
| 16 | Controlled SQL top-twelve witness is exactly the deterministic controlled fixture construction | **PASS** |
| 17 | Controlled drill-down top rows exactly match deterministic SQL truth ordering | **PASS** |
| 18 | Controlled drill-down still represents complete corpus or discloses cap | **FAIL** — footer still claims `12 of 12 records` |
| 19 | Interactive settlement drill-down search can reach rank-13 organizational truth or discloses bounded universe | **FAIL** — exact probe returned `0 of 12 records` |
| 20 | Cross-tenant later-dated posted settlement does not enter owner drill-down universe | **PASS** |
| 21 | Controlled negative-settlement mutation changes KPI numerator exactly | **PASS** — numerator 0 → 1 at denominator 58 |
| 22 | Rendered negative-settlement frequency exactly propagates controlled mutation | **PASS** — `1.7%` |
| 23 | Controlled negative-settlement fixture restored after KPI probe | **PASS** |
| 24 | Invalid monthly KPI period renders explicit validation failure | **PASS** |
| 25 | Contractor session cannot read management operating-KPI surface | **PASS** — ended at `/portal` |

## Finding — silent capped drill-down universe

Independent organization-scoped SQL truth at baseline:

```text
settlement_statements in owner organization: 338
server-supplied drill-down rows:               12
rendered footer:                               12 of 12 records
rows missing from interface universe:          326
```

No inspected page text disclosed “latest 12”, “first 12”, “subset”, “server cap”, “truncated”, or the true organizational count. The interactive table footer uses the server-supplied subset length as both the denominator context and apparent corpus size.

The failure is not that a recent-row drill-down is inherently impermissible. The failure is the absent semantic disclosure: the card is labeled only **Settlement drill-down**, while its footer and search behavior make the capped subset look like the whole record universe.

## Controlled rank-13/search witness

Thirteen controlled posted settlement rows were inserted for one controlled contractor in non-overlapping future periods with unique end dates, making the ordering deterministic. Organizational truth became 351 rows. The SQL top twelve were exactly the controlled rows ending `2030-04-01` through `2030-01-14`; the rank-13 row was:

```text
contractor: CONTROLLED KPI DRILLDOWN CONTRACTOR
period:     2030-01-01 – 2030-01-07
net:        $500.00
status:     posted
```

The rendered top rows exactly matched independent SQL truth, beginning:

```text
CONTROLLED KPI DRILLDOWN CONTRACTOR | 2030-03-26 – 2030-04-01 | $512.00 | posted
CONTROLLED KPI DRILLDOWN CONTRACTOR | 2030-03-19 – 2030-03-25 | $511.00 | posted
CONTROLLED KPI DRILLDOWN CONTRACTOR | 2030-03-12 – 2030-03-18 | $510.00 | posted
```

and ending at the twelfth row:

```text
CONTROLLED KPI DRILLDOWN CONTRACTOR | 2030-01-08 – 2030-01-14 | $501.00 | posted
```

Thus rows reaching the browser are accurate. The defect is the interface universe. A genuine interactive-table search for the exact rank-13 period needle `2030-01-01` produced:

```text
No records match the current view. Source records are never fabricated.
0 of 12 records · page 1 of 1
```

That empty message is true only within the capped client subset. The interface never tells the operator that the row exists in the organizational corpus but outside the first 12 rows supplied by the server.

## Positive KPI arithmetic witnesses

At the default quarterly period (`2026-10-01` through `2026-12-31` on the verification date), independent authoritative-settlement reconstruction produced:

```text
posted authoritative settlement periods: 58
negative settlements:                     0
negative settlement frequency:            0.0%
```

The rendered KPI scorecard row was exactly:

```text
Negative settlement frequency | Below 3% | 0.0% | complete_synthetic | synthetic measurement
```

A controlled mutation then selected a positive posted in-period statement (`net_settlement_cents=1681232`) and made it schema-coherently negative at `-1000` cents by inserting a controlled authorized-deduction line of `-1682232` cents and increasing header deductions by the same amount. Independent truth became numerator 1 / denominator 58 = `1.7%`. The rendered row exactly changed to:

```text
Negative settlement frequency | Below 3% | 1.7% | complete_synthetic | synthetic measurement
```

The mutation was restored and post-restore truth returned to 0/58. This is direct evidence that the KPI arithmetic path neither suppresses nor miscalculates negative settlements at this surface.

Additional positive truth controls:

- Median weekly contractor operating earnings rendered `insufficient complete mileage-qualified earnings data` and `insufficient_data` because the fixture has zero weekly operating records; it did not fabricate a zero or median.
- Dispute drill-down rendered `No disputes`, matching zero organizational dispute rows.
- Escrow refund drill-down rendered `No refund-tracked accounts`, matching zero refund-tracked organizational accounts.
- KPI methodology/source drill-down disclosed the authoritative unique-contractor-settlement-week source and corrected/void exclusion semantics.
- Invalid monthly input `periodStart=2026-10-02&periodEnd=2026-10-31&reportingMode=monthly` rendered the explicit validation error `monthly KPI mode requires one complete calendar month` rather than silently computing a nonconforming period.

## Cross-tenant witness

A controlled second organization was created with a later-dated posted settlement (`2031-01-01` through `2031-01-07`) that would have sorted above every controlled owner row if it entered the owner query universe. Neither the cross-tenant date nor contractor name appeared in the owner drill-down. This supports the transaction-local RLS enforcement path for the rendered query.

Implementation note: `app/(authenticated)/operating-kpis/page.tsx:37` does not include an explicit `s.organization_id` predicate in the settlement drill-down query; the positive isolation witness therefore depends on RLS/session context rather than a visible SQL predicate. This is registered as defense-in-depth texture, not a separate verdict failure, because the behavioral cross-tenant probe passed.

## Root-cause bytes

- `app/(authenticated)/operating-kpis/page.tsx:37` queries settlement rows with `order by s.period_end desc limit 12` and no corresponding organizational count or cap metadata.
- `app/(authenticated)/operating-kpis/page.tsx:80` passes only those capped rows into the **Settlement drill-down** table.
- `components/ui/primitives.tsx:48-67` converts the supplied array into interactive rows without any separate corpus-count concept.
- `components/ui/interactive-table.tsx:77-100` searches/filters only the supplied client-side array.
- `components/ui/interactive-table.tsx:137-140` renders `{filteredRows.length} of {rows.length} records`; `rows.length` is the server-capped subset length, not the organizational corpus count.

This is the same silent-subset component genus previously verified on `/settlements` and `/performance/operations`, here recurring in a settlement-specific drill-down. The KPI arithmetic layer is nevertheless truthful; the defect is confined to drill-down corpus representation/search semantics.

## Access-plane scope caveat under the new CTO authority doctrine

The anonymous and contractor boundary probes passed in the seeded private verification environment. However CTO `adjudication-authority-plane-repair-program-2026-12-27` establishes that authority-plane certification must use migrations-only provisioning because seed-side authority writes can mask missing canon grants. This audit did **not** construct a migrations-only authority database and therefore does not certify the production provisioning correctness of `operations.kpi.read` or any other permission. Its access results are rendered-environment observations only, not AP-program authority-plane evidence.

## Cleanup and mutation boundary

All controlled probe rows existed only in `lease_purchase_os_tp_verify` during verification. Final residue counts were:

```text
controlled settlement statements: 0
controlled settlement lines:      0
controlled contractors:           0
controlled organizations:         0
```

No fleet-shared database, product byte, migration byte, or canon file outside lane evidence was mutated.

## Scope limits

- The audit did not recalculate all fifteen KPI definitions; it deeply verified the settlement-critical negative-settlement-frequency KPI plus honest insufficient-data behavior for weekly earnings.
- Snapshot recalculation/acknowledgement server actions were not mutated or verified.
- Trend-chart rendering was not independently verdicted because there were no baseline KPI snapshots.
- Dispute and escrow drill-downs were verified only against their zero-row baseline truths.
