# Transport-primary rendered/domain-truth audit — contractor `/portal/statement.csv`

**Verdict: PASS — 11/11 independent checks passed.**

**Cycle date:** 2026-12-27  
**Canonical branch audited:** `devin/phase11-ancillary-election-consent` at local verification-base commit `86395e846` (publication rebased forward over lane-evidence-only canon).  
**Target surface:** contractor portal quick-action `Statement CSV` → `/portal/statement.csv`  
**Browser:** headless Chromium through Playwright, using the real portal link and browser download path.  
**Database:** isolated private copy `lease_purchase_os_tp_verify`; no shared fleet database or product bytes were mutated. Export audit rows were written only inside that private copy.  
**Raw machine evidence:** `lane-evidence/transport-primary/portal-statement-csv-truth-audit-2026-12-27.json`  
**Raw JSON SHA-256:** `7b91b00f5fbe71d03a5faa875ce16f6e23f44987080f7c38ce30a946daecb19f`

## Scope and method

The audit compared the exact downloaded CSV bytes against a byte-level reconstruction derived directly from SQL truth for two deliberately different contractor fixtures:

1. `synthetic.performance.contractor1@example.invalid` / Synthetic Performance Contractor 01 LLC — settlement-heavy shape: **12 settlement rows, 0 escrow rows, 0 purchase-payment rows**.
2. `synthetic.contractor1@example.invalid` / Synthetic Contractor 1 LLC — non-settlement financial shape: **0 settlement rows, 3 escrow rows, 1 purchase-payment row**.

For each signed-in contractor, the test clicked the rendered portal `Statement CSV` quick action, captured the browser download, recomputed the expected CSV from the underlying database rows, and compared bytes exactly. It also inspected response headers and queried `audit_events` by the server-generated `x-request-id` to verify that the controlled-export evidence row binds the actor, contractor, artifact metadata, byte count, row count, and exact content hash.

Relevant product bytes inspected:

- `app/portal/page.tsx:122` exposes `/portal/statement.csv` as the contractor quick action.
- `app/portal/statement.csv/route.ts:8-12` uses contractor context plus organization/contractor predicates for settlements, escrow transactions, and purchase-payment events.
- `app/portal/statement.csv/route.ts:14-23` defines the exported sections and data ordering.
- `app/portal/statement.csv/route.ts:30-39` applies controlled-export governance before byte generation.
- `app/portal/statement.csv/route.ts:40-56` generates the CSV, records export evidence, and returns attachment/security headers.
- `lib/finance/exporters.ts:3-19` strips unsafe control characters, prefixes spreadsheet-formula-leading text, CSV-escapes values, and newline-joins rows.
- `lib/export-evidence.ts:23-50` records artifact metadata and uses the exact exported-byte SHA-256 as `after_hash` when supplied.

## Results

| # | Check | Result |
|---|---|---|
| 1 | Unauthenticated `/portal/statement.csv` is login-gated or denied | **PASS** — HTTP `307` |
| 2 | Performance-contractor download reaches browser through workflow link | **PASS** — HTTP `200`, filename `synthetic-contractor-account-statement.csv` |
| 3 | Performance-contractor CSV exact bytes match independent SQL truth | **PASS** — 1,147 bytes, SHA-256 `aed058268a4e8f69ddb5a9c257624639db5a12b31e63ce0bea56a8c4751a37fa` |
| 4 | Performance-contractor response headers are controlled-export truth | **PASS** — `text/csv; charset=utf-8`, `private,no-store`, `nosniff`, request id present |
| 5 | Performance-contractor audit row binds actor, contractor, bytes and request | **PASS** — one row; contractor `7ee8d47c-3f25-4390-8ced-0be8f3df6667`; actor `5088c37f-ace1-4dde-86ae-a833d03bcaeb`; action `contractor_account_statement.csv_exported`; hash/byte count exact |
| 6 | Performance-contractor CSV contains no cross-contractor fixture needles | **PASS** |
| 7 | Mixed-shape contractor download reaches browser through workflow link | **PASS** — HTTP `200`, filename `synthetic-contractor-account-statement.csv` |
| 8 | Mixed-shape contractor CSV exact bytes match independent SQL truth | **PASS** — 819 bytes, SHA-256 `860aaa1dc1deb37f353044f94ec898f554d152f3eeeea71af94aff137b6d3d9b` |
| 9 | Mixed-shape contractor response headers are controlled-export truth | **PASS** — `text/csv; charset=utf-8`, `private,no-store`, `nosniff`, request id present |
| 10 | Mixed-shape contractor audit row binds actor, contractor, bytes and request | **PASS** — one row; contractor `e94011c5-a917-4da4-b2a2-ce249cefade1`; actor `d53a0735-2433-49e8-ac33-e632b97537d8`; action `contractor_account_statement.csv_exported`; hash/byte count exact |
| 11 | Mixed-shape contractor CSV contains no cross-contractor fixture needles | **PASS** |

## Byte-level witnesses

Performance-contractor CSV begins:

```csv
Synthetic contractor account statement
Contractor record,7ee8d47c-3f25-4390-8ced-0be8f3df6667

Settlement period start,Settlement period end,Status,Gross linehaul cents,Contractor compensation cents,Deductions cents,Net settlement cents
2026-11-01,2026-11-30,posted,2280509,1850949,203285,1647664
2026-10-01,2026-10-31,posted,2328442,1921541,205502,1716039
2026-09-01,2026-09-30,posted,2395660,1997780,170582,1827198
2026-08-01,2026-08-31,posted,2483228,2069027,153433,1915594
```

Mixed-shape contractor CSV begins:

```csv
Synthetic contractor account statement
Contractor record,e94011c5-a917-4da4-b2a2-ce249cefade1

Settlement period start,Settlement period end,Status,Gross linehaul cents,Contractor compensation cents,Deductions cents,Net settlement cents

Escrow account,Date,Type,Amount cents,Principal effect cents,Interest effect cents,Description
maintenance_reserve,2026-01-01,deposit,1000000,1000000,0,Canonical synthetic opening reserve principal
maintenance_reserve,2026-03-31,interest_accrual,10000,0,10000,Canonical synthetic accrued interest payable
```

The exact bytes matched the SQL-derived reconstruction for all rows in both shapes, including ordering: settlements descending by period end, escrow ascending by transaction date, and purchase payments ascending by payment date. Empty sections render as header-only sections with blank separators exactly as constructed by the route.

## Audit-evidence verification

For each export, `x-request-id` correlated to exactly one `audit_events` row. Verified fields included:

- `entity_type = controlled_export`
- `action = contractor_account_statement.csv_exported`
- correct `contractor_id`
- correct contractor `actor_user_id` and `actor_type = contractor`
- `after_hash` equal to the SHA-256 of the exact downloaded bytes
- `after_reference.artifact = contractor_account_statement`
- `after_reference.format = csv`
- `after_reference.purpose = contractor_self_service`
- `after_reference.grain = contractor`
- `after_reference.rowCount` equal to data rows only: 12 for the performance contractor and 4 for the mixed-shape contractor
- `after_reference.byteLength` equal to exact downloaded byte length
- `after_reference.contentFingerprinted = true`

## Limits of this verdict

This PASS is scoped to the tested fixture shapes and exact rendered/downloaded behavior. It does **not** claim rate-limit exhaustion behavior, because deliberately exhausting the contractor export allowance would add unnecessary mutation volume even inside the private database. It also does not test hostile text containing commas, quotes, control characters, or spreadsheet formulas because the inspected synthetic contractor rows do not contain such hostile payloads; the escaping implementation was source-inspected but not adversarially exercised with hostile fixture data.

## Conclusion

The contractor `/portal/statement.csv` surface accurately exposes contractor-scoped domain truth for both tested shapes. The export is reachable through the rendered portal workflow, byte-exact against independent SQL reconstruction, access-gated when unauthenticated, contractor-scoped with no detected cross-fixture leakage, protected by controlled-export response headers, and bound to a server-side audit event whose hash and byte count match the exact bytes delivered to the browser.
