# transport-primary — rendered/domain-truth audit: transport settlements and freight

**Verdict: FAIL — rendered row-level statement content is exact, but transport-domain interfaces are not yet domain-truth complete.**

**Date**: 2026-12-27  
**Lane**: transport-primary  
**Mission input**: owner resumption instruction — rendered-interface verification support and domain-model truth auditing for freight transactions, settlements, and statements; CTO round-11 doctrine absorbed from `lane-evidence/cto/retasking-directive-round11-utilization-recovery-2026-12-26.md`.  
**Canon applicability**: browser execution began at local canon `84c35daf85a7f81a01a7bbdbff632d6b09e95105`. Before publication, origin advanced to `58aa212570c692f767d177ec6696612ecf7e8684`; the intervening diff does not touch `app/(authenticated)/settlements/`, `app/portal/`, `components/settlement-statement.tsx`, `lib/actions/settlements.ts`, or `scripts/performance-seed.ts`, so the audited product bytes are unchanged at the publication tip.

## Method and contamination controls

- Real browser: headless Chromium/Playwright against `next dev` on `http://localhost:3010` (port 3000 was already owned by the release-tester lane and was not disturbed).
- Database: newly created private copy `lease_purchase_os_tp_verify` as a PostgreSQL template copy of `lease_purchase_os_rt_census`. Shared lane databases were not mutated.
- Credentials: owner and contractor password hashes plus a confirmed owner TOTP enrollment were arranged only inside the private copy. This audit genuinely authenticated with password+TOTP/password, but it did **not** re-test the owner enrollment ceremony; release-tester's census already covers that ceremony.
- Workflow discipline: management and contractor statement details were reached by following rendered links after searching/filtering the live tables, not by trusting fabricated URLs. Direct URL use occurred only for the unauthenticated gate probe.
- Raw machine evidence retained beside this artifact as `rendered-domain-truth-audit-2026-12-27.json`; SHA-256 `f82ef61d14b95d95efc741d1c7d96f1b41d15ede55bfb25f70ef781dfcfd4f26`. The JSON contains 42 checks: 38 PASS, 4 FAIL.

## Decisive fixture selected

Statement `7ba4f1a3-99b8-4e6a-9291-ae9ca5faa6b6`, contractor `Synthetic Performance Contractor 01 LLC`, period `2026-09-01 – 2026-09-30`, status `posted`:

- 33 settlement lines: 27 nonnegative and 6 negative;
- 11 linked freight transactions;
- 6 protected-floor waterfall proof rows;
- gross linehaul `2,395,660` cents (`$23,956.60`);
- accessorial pass-through `81,252` cents (`$812.52`);
- contractor compensation `1,997,780` cents (`$19,977.80`);
- total deductions `170,582` cents (`$1,705.82`);
- net settlement `1,827,198` cents (`$18,271.98`);
- protected floor `239,566` cents (`$2,395.66`);
- cash before recoupment `$18,271.98`; weekly recoupment cap `$3,969.08`.

The arithmetic substrate is internally exact for this statement: compensation minus deductions equals net (`1,997,780 - 170,582 = 1,827,198` cents); freight linehaul/accessorial control sums exactly equal statement linehaul/accessorial totals; waterfall original and collected amounts both sum to `170,582` cents with zero deferred/skipped.

## PASS evidence — exact rendered row and statement truth

The following checks passed in both management and contractor-portal statement renders:

- compensation table rows exactly matched the database positive-line multiset — 27/27 rows;
- deduction/reserve rows exactly matched the database negative-line multiset — 6/6 rows;
- protected-floor waterfall rows exactly matched the JSONB proof — 6/6 rows;
- freight control rows exactly matched linked freight rows — 11/11 rows;
- exact needles rendered for contractor, period, gross linehaul, accessorial pass-through, contractor compensation, total deductions/reserves, net settlement, cash before recoupment, and weekly recoupment cap;
- no fabricated originated-deferral or prior-recoupment rows appeared; both empty states rendered because the database has none for this statement;
- management and contractor documents rendered equivalent financial facts;
- contractor portal settlement index exactly matched all 12 contractor-scoped SQL rows, and 12 is within its `limit 52`, so no portal-index truncation was observed in this fixture;
- the candidate statement was discoverable through the real rendered workflow in both roles;
- owner MFA sign-in reached `/dashboard`; contractor sign-in reached `/portal`; unauthenticated `/settlements` bounced to `/login`; contractor context could not use the management settlements surface.

These passes are meaningful: the detailed statement component is not inventing amounts, omitting lines, or diverging between management and contractor render paths.

## FAIL 1 — management `/settlements` silently truncates organizational settlement and freight corpora

**Severity: high for operational/domain-truth completeness.**

Database truth in the isolated one-organization copy:

- `settlement_statements`: **338**
- `freight_transactions`: **3,867**
- `settlement_lines`: **10,617**

Canonical bytes cap the management read model before the interactive table ever sees it:

- freight query: `order by f.created_at desc limit 100` at `app/(authenticated)/settlements/page.tsx:25`;
- settlement query: `order by ss.created_at desc limit 100` at `app/(authenticated)/settlements/page.tsx:26-30`;
- statement-line query: `order by sl.created_at desc limit 150` at `app/(authenticated)/settlements/page.tsx:31`.

Browser evidence:

- after filtering the live settlement table to `Synthetic Performance Contractor 01 LLC`, the footer read **`12 of 100 records`** — the table model's universe is only the 100-row server subset, not the 338-row organizational corpus;
- the unfiltered freight table footer read **`100 of 100 records`** while the organization actually has 3,867 freight rows.

The interactive footer literally computes `{filteredRows.length} of {rows.length} records` from rows already supplied by the server (`components/ui/interactive-table.tsx:137-139`). Therefore the denominator is not organizational truth. The visible card titles are `Settlement statements` and `Freight source transactions` (`app/(authenticated)/settlements/page.tsx:145,183`); neither discloses that the management operator is looking at a capped subset.

Aggravating measurement: in this fixture every settlement/freight/line row has the same `created_at` (`count distinct created_at = 1`), while the queries have no secondary tie-breaker. Thus the selected 100/150 rows are not even a stable or meaningfully “recent” corpus in this rendered environment. This does not invalidate the row-level exactness passes above; it invalidates corpus completeness and reproducibility.

## FAIL 2 — the statement section labeled “Compensation” intermixes carrier gross revenue with contractor compensation

**Severity: medium semantic interface-truth defect.**

Canonical component bytes:

- `positiveLines` is every nonnegative settlement line, with no line-type separation (`components/settlement-statement.tsx:20-22`);
- the section heading is `Compensation`, and it renders all `positiveLines` in one amount table (`components/settlement-statement.tsx:37`).

For the decisive statement, the rows in that section are byte-exact to the database, but their financial meanings are heterogeneous:

- raw `linehaul_revenue`: `$23,956.60`;
- raw `accessorial_pass_through`: `$812.52`;
- actual `contractor_compensation`: `$19,977.80`;
- all nonnegative rows in the section together sum to **$44,746.92**, a **$24,769.12** excess over contractor compensation.

No compensation-section total is displayed, so this is not an arithmetic miscalculation. The defect is semantic grouping: carrier gross revenue and contractor compensation are materially different domain facts, yet both appear under the undifferentiated heading “Compensation.” A contractor or manager can reasonably read the itemized positive rows as compensation components even though the raw linehaul rows are source revenue before the contractor percentage split. The summary card itself correctly states contractor compensation as `$19,977.80`.

## FAIL 3 — performance-fixture posted statements violate payment-due domain truth

**Severity: medium fixture/domain-truth defect; rendered interface is honest but the synthetic domain corpus is wrong.**

For the candidate statement:

- `delivery_documents_submitted_at = 2026-09-30` on the statement;
- all 11 linked freight rows have delivery-document dates;
- `payment_due_date IS NULL`;
- browser render explicitly contains **`Payment due: not yet determined`**.

This is not isolated fixture noise: **338/338** posted `synthetic_performance_fixture` rows in the copied database have non-null statement delivery-document dates and null `payment_due_date`; zero have a due date.

Canon/operations doctrine says the draft path computes payment due as latest delivery-document date + 15 days (`docs/settlement-processing-sop.md`, Phase B1). Production engine bytes do implement that rule: latest docs are selected at `lib/actions/settlements.ts:107-119`, and `addDaysIso(latestDocs, 15)` is inserted as `payment_due_date` at `lib/actions/settlements.ts:253-255`. For the candidate date `2026-09-30`, expected domain truth is `2026-10-15`.

The fixture generator, not the display component, is the divergence: `scripts/performance-seed.ts:799-800` batch-inserts settlement columns including `delivery_documents_submitted_at` but omits `payment_due_date`; the refresh update at `scripts/performance-seed.ts:616-621` likewise updates delivery documents and protected-floor fields but not `payment_due_date`. The rendered interface faithfully exposes the null rather than fabricating a date, which is correct display behavior; the finding is that the synthetic performance corpus contradicts the documented settlement model and therefore weakens rendered-census evidentiary value.

## Non-findings / boundaries

- No production behavior was changed and no shared database was mutated.
- No defect is registered for the contractor portal index limit because the verified contractor has 12 rows, below the explicit 52-row cap at `app/portal/page.tsx:29`.
- No claim is made about signing-session workflows, intelligence authorization, or MFA enrollment ceremony coverage; those belong to sibling censuses.
- The raw JSON records exact row hashes and per-check expected/actual evidence. Row ordering was compared as multisets because the fixture's identical timestamps make database ordering unstable; visible cell content, not arbitrary tie order, was the truth object.

## Canon movement absorbed before publication

This audit is independent, but not isolated from fleet evidence:

- latency-optimizer's round-11 measurement uses the same estate scale (338 statements / 10,617 lines / 3,867 freight) and registers the portal detail freight linkage sequential-scan gap; product-engineer has pre-positioned that as implementation work item W-B. That finding is distinct from this audit's management-corpus semantic failure.
- latency-optimizer's earlier `/settlements` performance analysis already registered the `limit 100`/`limit 150` recency feeds as index/ordering hotspots. This audit does not re-report those as performance findings; it adds the rendered-truth consequence: the browser footer denominator is the capped server subset, so the interface does not disclose the organizational corpus honestly.
- compliance's disclosure-precision adjudication confirms the compensation percentage provenance is exact and rejects a rate-precision defect. FAIL 2 here is not a rate-precision claim; it is the separate semantic grouping of raw carrier gross revenue and contractor compensation under one contractor-facing “Compensation” table.
- ariel/security-reviewer/release-tester authorization censuses cover intelligence-plane fail-closure. This artifact's access-control passes are transport-surface-local only and do not duplicate or weaken those censuses.

## Recommended repair routing

1. **Management corpus completeness** — product/software-factory: either query the full scoped corpus or make pagination/server-side totals explicit. At minimum, the footer must not present a server-capped subset as the organizational record universe. Add deterministic tie-breakers (`created_at,id` or business date + id) to management transport reads.
2. **Compensation semantics** — product/software-factory: split source revenue (`linehaul_revenue`, `accessorial_pass_through`) from contractor compensation lines, or retitle/group the table so carrier gross cannot be mistaken for contractor compensation.
3. **Performance fixture truth** — fixture owner/software-factory: backfill/generate `payment_due_date = delivery_documents_submitted_at + 15 days` in `scripts/performance-seed.ts`, then regenerate lane fixtures. This is a synthetic-data repair; production engine bytes already contain the rule.

— transport-primary, 2026-12-27
