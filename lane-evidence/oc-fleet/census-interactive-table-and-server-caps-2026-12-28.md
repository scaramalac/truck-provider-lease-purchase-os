# Fleet Census: InteractiveTable Consumers and Server-Capped Queries

Date: 2026-12-28
Scope: `C:\agent-work\lpos-fleet\w3` (git worktree, read-only product code inspection)
Method: grep for `InteractiveTable`/`DataTable` usage and `limit <n>`/`LIMIT <n>` SQL in `app/**/*.tsx` (excluding node_modules, lane-evidence). No product code edited.

## Summary counts

- InteractiveTable component: `components/ui/interactive-table.tsx` (client component).
- DataTable wrapper: `components/ui/primitives.tsx:52-69` renders `InteractiveTable` when `rows.length > 3` (line 67); renders a static table when `rows.length <= 3` (lines 58-66). Therefore every DataTable surface is an InteractiveTable consumer at runtime once row count exceeds 3.
- Direct `InteractiveTable` imports/usages (not via DataTable): 4 pages.
- Pages using `DataTable` (InteractiveTable via wrapper when >3 rows): 33 pages (see table). Total distinct page files with either InteractiveTable or DataTable: 36.
- App pages with SQL `limit <n>` (capped server queries): 23 files (some contain multiple capped queries). Highest observed caps: 200, 150, 120, 100, 80, 60, 52, 50, 30, 25, 24, 20, 12, 10, 8, 5, 1.
- Count query (`count(*)`/`COUNT(`) present in same file as a capped query: observed in some files (e.g. dashboard, contractors, reports, compliance, legal-documents, lease-agreements, performance/*, portal/*, uat) but none observed to propagate an organizational-total count into InteractiveTable/DataTable props for the capped list they render (no total-count prop exists on component; see component notes). Marked per-file below as "count query in file: yes/no; propagated to table: no (no prop) / not found".

## InteractiveTable component semantics (genus)

Source: `components/ui/interactive-table.tsx`
- Props (lines 43-49): `{ tableKey, headers, rows, caption, emptyMessage }`. No prop for total organizational count, no prop for "capped/subset" disclosure, no prop for server-search mode.
- Footer (line 135): renders `{filteredRows.length} of {rows.length} records ... page {currentPage} of {pageCount} ... layout saved locally; filters retained only in this tab session`.
  - `rows.length` is the length of the in-memory array passed in (the fetched subset). It is NOT an organizational total.
  - When a server query caps results (e.g. `limit 200`), a fetched subset of 200 displays as "200 of 200 records" (or "N of 200" after client filter) with no indication that more records exist beyond the cap.
- Search/filter (lines 70-92): fully client-side over `rows` in memory (`row.searchText`, `row.sortValues`). No server search. No boundedness disclosure.
- Zero-result state (line 130): renders `emptyMessage + ". Source records are never fabricated."` inside the table body; combined with footer "0 of N records" this conveys "no match" without distinguishing "no match in capped subset" vs "record does not exist in organization".
- Pagination/sort/filter state persisted to localStorage/sessionStorage (lines 53-68); cosmetic only.
- DataTable wrapper (`components/ui/primitives.tsx:52-69`): passes only `rows.length`-derived rows; no total/count prop; caption defaults to header text. Rows <= 3 bypass InteractiveTable (static table, no footer/search) so small static tables are not affected by the footer/search genus.

## InteractiveTable consumers (direct) and their data sources

| File (page) | Table key / caption | Data source (query in same file) | SQL LIMIT (line:value) | Count query for true org total exists? | Count propagated to table? | Search/filter enabled? |
|---|---|---|---|---|---|---|
| `app/(authenticated)/disputes/page.tsx:5,23` | `dispute-register` "Dispute register" | `contractor_disputes d join contractors` (line 10) | line 10: `limit 200` | not found | no (no prop; footer uses subset length) | yes (InteractiveTable default client-side search) |
| `app/(authenticated)/escrow-reserves/page.tsx:7,164` | `escrow-transactions` "Escrow account transaction history" | `escrow_transactions et join escrow_accounts/contractors` (lines 28-33) | line 32: `limit 200` | not found for transactions list | no | yes |
| `app/(authenticated)/settlements/page.tsx:6,145` | `settlement-statements` "Settlement statements" | `settlement_statements ss join contractors` (lines 27-30) | line 29: `limit 100` | not found for statements list | no | yes |
| `app/(authenticated)/administration/decisions/page.tsx:6,52` | `management-decisions` "Management decision register" | `management_decisions` (lines 14-24) | line 21: `limit 200` | yes: `select status,count(*)... group by status` (line 24) gives per-status counts/total in file, but not passed to table as organizational total of the listed rows universe; table still receives capped row array only | no (no prop) | yes |

Notes: All four direct consumers pass a capped server-fetched array as `rows`. All use InteractiveTable search/filter UI. All are vulnerable to the genus described above when total records exceed the cap.

## DataTable consumers (InteractiveTable when rows > 3) with capped queries

DataTable (`components/ui/primitives.tsx:67`) delegates to InteractiveTable for >3 rows. The same footer/search semantics apply. "Count propagated to table" is "no" for all because no prop exists.

| File | Representative capped query / limit (line:value) | Count query in file? | Notes (cap/search surface) |
|---|---|---|---|
| `app/(authenticated)/administration/page.tsx` | not found (no limit in file) | no | DataTable only; no server cap observed. |
| `app/(authenticated)/ancillary-revenue/page.tsx` | 22:1,23:100,24:100,25:100,29:100,30:100,31:100,32:100,33:100,34:100,35:1,36:1,37:100,39:100 | yes (`count(*)` at 30) | Many capped lists rendered as DataTables; count exists for rental assignments subquery but no org-total-to-footer propagation. |
| `app/(authenticated)/compliance/page.tsx` | 25:10,26:20,27:50,28:30,32:100,33:50,34:50,35:30,36:30,38:100,70:100,71:30,72:50,73:25 | yes | Multiple capped panels; several small caps (10/20/25/30). |
| `app/(authenticated)/contractors/page.tsx` | 22:50,23:100,24:100,25:50 | yes (counts at 17-20) | Contractor master/applications/tasks/compliance/events capped; page shows metric totals separately but not wired to DataTable footer semantics. |
| `app/(authenticated)/contractors/[id]/page.tsx` | not found | no | Detail page; DataTables present, no explicit limit found in file (queries may be bounded by context). |
| `app/(authenticated)/dashboard/page.tsx` | 41:1,42:1,53:12,61:1,63:1 | yes (many count queries) | Caps mostly small/top-N (12) or singleton; DataTable used for summaries. |
| `app/(authenticated)/equipment/page.tsx` | 15:50,18:100 | no | Capped lists. |
| `app/(authenticated)/equipment-financing/page.tsx` | 20:100,21:100,22:100,24:100,25:100,26:100 | no | Multiple capped financial lists. |
| `app/(authenticated)/escrow-reserves/page.tsx` | 32:200 (tx),34:50,35:100,36:50,38:8,42:100 | no (for tx total) | Also has direct InteractiveTable for transactions (see above). Other DataTables capped. |
| `app/(authenticated)/integrations/page.tsx` | 11:50,12:100,13:100 | no | Capped batches/rows/mappings. |
| `app/(authenticated)/intelligence/compliance/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/intelligence/dispatch/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/intelligence/fuel/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/intelligence/maintenance/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/intelligence/profitability/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/intelligence/reconciliation/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/intelligence/safety/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/lease-agreements/page.tsx` | 12:1,25:25 | yes | Small cap (25). |
| `app/(authenticated)/legal-documents/page.tsx` | 26:25,27:100 | yes | Capped. |
| `app/(authenticated)/legal-documents/[templateId]/page.tsx` | not found | no | Detail view. |
| `app/(authenticated)/legal-workflows/[workflowId]/page.tsx` | not found | no | Detail view. |
| `app/(authenticated)/legal-workflows/page.tsx` | not found | yes | DataTable present. |
| `app/(authenticated)/legal-workflows/sign/[sessionId]/page.tsx` | not found | no | Sign view. |
| `app/(authenticated)/operating-kpis/page.tsx` | 35:60,36:50,37:12,38:12,39:12 | no | Mixed caps; trend/alerts capped. |
| `app/(authenticated)/operations/page.tsx` | not found | no | DataTable present; no limit found. |
| `app/(authenticated)/ownership-progress/page.tsx` | 13:100,16:100,18:100,20:100,21:100 | no | Financial/protected-adjacent purchase schedules/payments/installments/acquisitions/title events capped at 100. |
| `app/(authenticated)/performance/analytics/page.tsx` | 31:24 | yes | Cap 24. |
| `app/(authenticated)/performance/operations/page.tsx` | 35:80,41:80,46:100,54:80,59:80,64:100,69:100 | yes | Multiple capped operational lists. |
| `app/(authenticated)/performance/page.tsx` | 123:24,129:1,131:12,162:8,172:8,436:60 | yes | Mixed caps. |
| `app/(authenticated)/performance/policy/page.tsx` | 33:1,38:12 | no | Small cap. |
| `app/(authenticated)/performance/screening/page.tsx` | 17:100,23:120,27:20 | yes | Cap 120/100/20. |
| `app/(authenticated)/performance/snapshots/[snapshotId]/page.tsx` | not found | no | Detail view. |
| `app/(authenticated)/profitability/page.tsx` | 21:30,22:1 | no | Uses charts/cards; no DataTable/InteractiveTable found (file listed for cap census only). |
| `app/(authenticated)/reports/page.tsx` | 28:100 | yes | Audit log capped at 100. |
| `app/(authenticated)/settlements/page.tsx` | 18:100,23:100,25:100,29:100,31:150,32:50,35:1,43:50,47:1,51:50 | no (for main statement list total) | Also direct InteractiveTable for settlements (line 145). Many supporting capped queries. |
| `app/(authenticated)/settlements/[id]/page.tsx` | not found | no | Detail view. |
| `app/portal/agreements/page.tsx` | 59:1,79:1,84:1 | yes | Portal; singleton lookups. |
| `app/portal/page.tsx` | 29:52,30:12,37:100,39:20,40:10,41:20,42:50,44:100,49:100,50:100,51:100 | no | Portal; multiple capped lists. |
| `app/portal/performance/page.tsx` | 19:1,24:24,32:10,34:8 | yes | Portal; small caps. |
| `app/portal/settlements/[id]/page.tsx` | not found | no | Detail view. |

## Other capped queries not feeding InteractiveTable/DataTable (by inspection)

- `app/(authenticated)/profitability/page.tsx`: limits 30/1 (lines 21-22) feed charts/cards, not DataTable/InteractiveTable.
- `app/(authenticated)/uat/page.tsx`: limits 5/8/8 (lines 38-40) with count queries; no DataTable/InteractiveTable usage observed.
- `app/(authenticated)/legal-workflows/sign/[sessionId]/page.tsx`: no limit/count/DataTable observed in census scan beyond presence; not a list-table surface.

(Conservative: "not feeding InteractiveTable/DataTable" based on absence of those symbols in file; layout-level wrappers not re-scanned.)

## Worst surfaces (capped + search-enabled client table + no true-total propagated = nonexistence-fabrication capable)

Per directive G1/G2/G3: a server cap + client-side search over the capped subset + footer claiming "N of N records" (subset length) => a record beyond the cap is undiscoverable by search and the UI presents "0 of N" / absence texture without boundedness disclosure.

Highest-risk (direct InteractiveTable, explicit cap, no total propagated):
1. `app/(authenticated)/disputes/page.tsx:10,23` - DISPUTES REGISTER (protected-party/litigation-readiness surface per directive). limit 200, no count query, client search on, footer "N of N" = subset. FIRST REPAIR TARGET per directive.
2. `app/(authenticated)/escrow-reserves/page.tsx:32,164` - escrow account transaction history (financial plane). limit 200, no count query for tx total, client search on.
3. `app/(authenticated)/settlements/page.tsx:29,145` - settlement statements (financial plane). limit 100, no count query for statements total, client search on.
4. `app/(authenticated)/administration/decisions/page.tsx:21,24,52` - management decisions (governance plane). limit 200, per-status count query exists in file but NOT propagated to table/footer; client search on.

High-risk DataTable-backed capped lists (same genus when >3 rows render):
- `app/(authenticated)/ownership-progress/page.tsx` - schedules/payments/installments/acquisitions/title events all limit 100, no count queries found; financial/ownership plane.
- `app/(authenticated)/ancillary-revenue/page.tsx` - many lists capped 100 with some count queries in-file but no propagation to table; mixed financial/operational.
- `app/(authenticated)/equipment-financing/page.tsx` - 6 lists capped 100, no count queries found.
- `app/(authenticated)/equipment/page.tsx` - 50/100 caps, no count queries found.
- `app/(authenticated)/integrations/page.tsx` - 50/100 caps, no count queries found.
- `app/(authenticated)/contractors/page.tsx` - 50/100 caps; count totals displayed as metrics but not wired to table footer/total semantics.
- `app/(authenticated)/compliance/page.tsx` - multiple caps 10-100; count queries present but not propagated.
- `app/(authenticated)/reports/page.tsx` - audit log limit 100, count query present but not propagated.
- `app/(authenticated)/operating-kpis/page.tsx` - 60/50/12 caps, no count queries found.
- `app/(authenticated)/performance/operations/page.tsx` and `performance/screening/page.tsx` - 80/100/120 caps.
- `app/portal/page.tsx` - multiple capped lists (10-100), no count queries found.

Lower-risk / contextual:
- Small top-N caps (dashboard 12/1, performance policy 12/1, analytics 24, portal performance 24/10/8) may be intentional "recent N" views but still render "N of N" with no "recent/top N" disclosure.
- Detail pages (`[id]`, `[snapshotId]`, `[templateId]`, `[workflowId]`, sign) - no list caps observed; DataTable used for bounded detail sets.
- `components/ui/primitives.tsx:58-66` static-table branch (<=3 rows) has no footer/search and is not affected.

## Evidence gaps / conservative notes

- This census is static (source grep/read). It does not execute queries or confirm runtime row counts.
- "Count query exists" was determined by presence of `count(*)/COUNT(` in the same file; it does NOT mean the count is the correct organizational total for the specific capped list, nor that it is passed to the table.
- No InteractiveTable/DataTable prop supports total count or bounded-search disclosure (confirmed by component source). Therefore "propagated to table: no" is universal for current implementation.
- Files outside `app/` were not scanned for DataTable usage beyond component/primitives; grep showed no other app consumers.
- The `repo/` and other worktrees (`w1-w6`) contain matching files; this census records the w3 tree per task scope.
