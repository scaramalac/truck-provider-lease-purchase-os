# Transport-primary rendered/domain-truth audit — management reports settlement summary

**Verdict: PASS — 21/21 independent checks passed. Management `/reports` renders the settlement financial summary exactly as organization-scoped settlement-statement truth, preserves all six settlement statuses in controlled heterogeneous data, applies inclusive period-start date filters exactly, renders a schema-valid negative controlled settlement net signed and unsuppressed, honestly renders an empty state for a no-match period, and does not leak a controlled second-tenant posted settlement into the owner-visible summary.**

**Cycle date:** 2026-12-27

**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at verification-base commit `f70987d83dc5c6d1e96222c0d83dccfd225ee9bd` (`f70987d83`). Product-byte comparison from prior verification base `06b8778450855848cbe8c77082b925132f71ea75` through this base shows zero changes under `app/`, `db/`, `lib/`, package files, `next.config.ts`, or `tsconfig.json`. Before publication canon advanced to `c2501cc42`; the intervening non-evidence bytes were limited to `scripts/gate-c-evidence-registry.ts` and `tests/unit/step-up-ceremony-genuine-execution.test.ts`, both outside this rendered `/reports` target, with no new CTO directive files.

**Target surface:** management `/reports`, specifically the **Settlement financial summary** card and its date-filter workflow. This surface is distinct from prior transport-primary cycles covering the management settlements index, dashboard aggregate cards/trend payload, portal statement CSV/detail, contractor weekly earnings, and performance-operations truncation.

**Browser:** headless Chromium through Playwright, genuine owner MFA login, direct filtered-URL renders, and one genuine form-fill/submit workflow.

**Database:** isolated private copy `lease_purchase_os_tp_verify`, canonical at 257 migrations through `0261_step_up_ceremony_role_axis_repair.sql`. Controlled statements/contractors/organizations were inserted only in that private copy and fully deleted afterward; residue counts were zero.

**Raw machine evidence:** `lane-evidence/transport-primary/reports-settlement-summary-truth-audit-2026-12-27.json`

**Raw JSON SHA-256:** `49f0066633851d71d4606ff91ab19c303979eddffadfbf8e974a76ef43722288`

## Results

| # | Check | Result |
|---|---|---|
| 1 | Private verification database matches canonical migration tip 0261 | **PASS** — 257 migrations through `0261` |
| 2 | Baseline fixture has exactly one organization | **PASS** |
| 3 | Baseline settlement summary truth is one posted status group | **PASS** — 338 posted statements |
| 4 | Unauthenticated reports surface is login-gated or denied | **PASS** — HTTP `307` |
| 5 | Baseline unfiltered rows exactly match independent SQL aggregation | **PASS** |
| 6 | Report filter note discloses which summaries date filters affect | **PASS** |
| 7 | Controlled heterogeneous-status fixture inserted in private database | **PASS** — six controlled rows across all six statuses |
| 8 | Controlled heterogeneous unfiltered rows exactly match independent SQL aggregation | **PASS** |
| 9 | Controlled fixture produces all six settlement status groups in SQL | **PASS** |
| 10 | Rendered status ordering exactly follows server truth ordering | **PASS** — `approved, corrected, draft, pending_review, posted, void` |
| 11 | Money formatting uses exact cents-to-dollars rendering | **PASS** |
| 12 | Schema-valid negative controlled settlement net is signed and unsuppressed | **PASS** — rendered `$-2,000.00` |
| 13 | Mid-range date-filter rows exactly match independent SQL aggregation | **PASS** |
| 14 | Mid-range date filter includes exactly pending-review and approved controlled starts | **PASS** |
| 15 | Genuine form boundary date-filter rows exactly match independent SQL aggregation | **PASS** |
| 16 | Genuine form boundary filter is inclusive of exact period-start date | **PASS** |
| 17 | No-match settlement period renders explicit empty state rather than fabricated zeroes | **PASS** |
| 18 | Invalid date inputs are not represented as active filters | **PASS** — invalid input fell back to the unfiltered result |
| 19 | Cross-tenant isolation probe rows exactly match owner-scoped SQL aggregation | **PASS** |
| 20 | Cross-tenant posted settlement does not alter owner-visible summary | **PASS** |
| 21 | Contractor session cannot read management reports surface | **PASS** — ended at `/portal` |

## Baseline truth witness

Independent organization-scoped SQL over `settlement_statements` produced exactly one baseline status group:

| Status | Statements | Linehaul | Compensation | Deductions/reserves | Net |
|---|---:|---:|---:|---:|---:|
| posted | 338 | $6,997,537.21 | $5,816,540.82 | $559,097.99 | $5,257,442.83 |

The rendered baseline row matched those strings exactly. Unlike the management `/settlements` index previously found to cap row corpora, this card is an aggregate status rollup rather than a row list; no server-side row cap is imposed on the aggregate itself.

## Controlled heterogeneous-status witness

To avoid a vacuous single-status test, six controlled statements were inserted in the private verify database under one controlled contractor, using non-overlapping future periods for active statuses and distinct source references. The unfiltered rendered table exactly matched independent SQL aggregation:

| Status | Statements | Linehaul | Compensation | Deductions/reserves | Net |
|---|---:|---:|---:|---:|---:|
| approved | 1 | $3,000.03 | $2,100.03 | $600.03 | $1,500.03 |
| corrected | 1 | $5,000.05 | $3,500.05 | $1,000.05 | $2,500.05 |
| draft | 1 | $1,000.01 | $700.01 | $200.01 | $500.01 |
| pending_review | 1 | $2,000.02 | $1,000.02 | $3,000.02 | $-2,000.00 |
| posted | 339 | $7,001,537.25 | $5,819,340.86 | $559,898.03 | $5,259,442.87 |
| void | 1 | $6,000.06 | $4,200.06 | $1,200.06 | $3,000.06 |

The posted row is an exact arithmetic propagation witness: the controlled posted statement added 400,004 linehaul cents, 280,004 compensation cents, 80,004 deduction cents, and 200,004 net cents to the 338-row baseline, producing the displayed 339-row totals above.

The controlled `pending_review` statement was deliberately schema-valid and negative at net `-200000` cents (`compensation 100002 - deductions 300002`). The interface rendered `$-2,000.00`; it did not suppress the row, zero the amount, or replace the negative value with a missing-data state. This is a positive contrast with the separate contractor-weekly-earnings negative-suppression defect previously published by this lane.

## Date-filter behavioral witnesses

The implementation filters settlement summaries by `period_start`, inclusively on both ends.

1. Direct filtered render `/reports?dateFrom=2030-01-08&dateTo=2030-01-21` produced exactly:

   | Status | Statements | Linehaul | Compensation | Deductions/reserves | Net |
   |---|---:|---:|---:|---:|---:|
   | approved | 1 | $3,000.03 | $2,100.03 | $600.03 | $1,500.03 |
   | pending_review | 1 | $2,000.02 | $1,000.02 | $3,000.02 | $-2,000.00 |

   These are precisely the controlled rows whose period starts are `2030-01-15` and `2030-01-08`.

2. A genuine form workflow — filling `dateFrom=2030-01-01`, `dateTo=2030-01-01`, and pressing **Apply filters** — navigated to the expected query URL and rendered only the controlled `draft` row. This proves boundary inclusivity for an exact one-day filter.

3. `/reports?dateFrom=2031-01-01&dateTo=2031-01-31` rendered the explicit row `No settlements in selected period` with dash placeholders, not fabricated zero totals.

4. `/reports?dateFrom=not-a-date&dateTo=also-not-a-date` rendered the same aggregate result as the unfiltered page. Thus malformed input was not represented as an active filter. This is safe non-fabrication behavior, although the interface does not emit a validation error; see the semantic-disclosure observation below.

## Cross-tenant and access witnesses

A controlled second organization, contractor, and posted statement (`999999` linehaul cents, `700000` net cents, period `2030-02-05` through `2030-02-11`) was inserted in the private database. The owner-visible `/reports` settlement summary remained byte-for-byte identical to the pre-insert controlled result, and owner-scoped SQL truth was unchanged. Cleanup required deleting the auto-created signature-provider configuration before deleting the controlled organization; all controlled rows were removed and residue counts were zero.

Anonymous `/reports` access returned HTTP `307`. A genuine contractor login navigating to `/reports` ended at `/portal` rather than rendering management reports.

## Implementation anatomy

The verified behavior arises from these bytes:

- `app/(authenticated)/reports/page.tsx:5-7` formats cents as dollars with fixed two-decimal precision.
- `app/(authenticated)/reports/page.tsx:9-13` validates date input and silently normalizes malformed dates to empty strings.
- `app/(authenticated)/reports/page.tsx:39-43` performs the organization-scoped settlement aggregate, groups by status, orders by status, and applies inclusive `period_start` date bounds.
- `app/(authenticated)/reports/page.tsx:82` discloses that date filters apply to audit events, settlement summary, reserve activity, and purchase payment activity.
- `app/(authenticated)/reports/page.tsx:89` renders the grouped status rows into the settlement financial summary card, with the explicit no-settlements empty row when no groups exist.
- `components/ui/primitives.tsx:48-67` chooses static rendering for at most three rows or the interactive table for larger row sets. Both paths were exercised: the six-row unfiltered controlled table used the interactive path; two-row/one-row filtered tables used the static path.

## Semantic-disclosure observation, not a verdict failure

The page says that date filters apply to the settlement summary, and the verified implementation uses inclusive `period_start` bounds. It does **not** explicitly label the date basis as `period_start` or explain overlap semantics for multi-day settlement periods. No canonical contrary report-filter specification was found in this cycle, so this is registered as a clarity limitation rather than a rendered-truth failure. If product doctrine intends period-overlap or period-end semantics, this surface would need re-adjudication under that doctrine; this audit proves only the exact current `period_start` behavior.

## Scope limits

- The audit targeted the settlement financial summary, not every `/reports` card or export endpoint.
- Audit-event search/export, ancillary control totals, reserve activity, ownership summaries, integration exceptions, document summaries, and KPI quality summaries were not independently verdicted here.
- Negative settlement truth was tested at header/aggregate level for one schema-valid controlled statement; settlement-line waterfall composition was outside this surface because the card consumes header aggregates.
- No rate-limit, hostile-input, or export-governance behavior was exercised.

## Cleanup and mutation boundary

Controlled rows existed only in `lease_purchase_os_tp_verify` during verification. Final residue counts were:

```text
controlled settlement statements: 0
controlled contractors:            0
controlled organizations:          0
```

No fleet-shared database, product byte, migration byte, or canon file outside lane evidence was mutated.
