# Export-plane census: silent caps and decorative-hash verification-impossibility (OC-LP6)

Date: 2026-12-28 (UTC) | Lane: OC-LP6 | Scope: read-only census, no product code changed.
Sources read: `lane-evidence/pat/v5-conformance-delta545-2026-12-27.md`, `lane-evidence/cto/adjudication-owner-legitimate-enumeration-and-decorative-hash-2026-12-27.md`.

## Method / conservative choices
- Export-surface discovery: `Get-ChildItem -Recurse app/api -Filter route.ts | Select-String "text/csv|Content-Disposition|\.csv" -List` (PowerShell; `rg` not installed in this shell). Also enumerated `app/api/**/export*|*csv*` route names.
- "Cap" = SQL `LIMIT` / slice bounding row count. "Disclosure" = any completeness/boundedness/truncation caveat in artifact bytes or response headers.
- "Hash-claims" = row-level hash/chain columns emitted. "Filter-blindness" = filters applied but filter params NOT embedded in artifact bytes (so artifact cannot be re-scoped/verified standalone).
- Decorative-hash test (per adjudication): rows filtered AND hashes exported AND filter params not embedded in artifact => DECORATIVE-HASH (verification-impossible-by-construction). No representation that filtered exports are independently verifiable until repair (B4).
- Conservative: single-object download endpoints (doc/pdf/zip/redline) treated as non-row exports (no row cap); absence of a cap is not a finding there.

## Summary counts
- Export surfaces enumerated: 14 route files (10 row/aggregate exports + 4 single-object document downloads).
- Row/aggregate exports with silent row cap (no disclosure): 3 (`audit/export` LIMIT 1000, `finance/general-ledger.csv` LIMIT 5000, legal audit report via `lib/legal-workflow/reports.ts` LIMIT 5000).
- Row/aggregate exports with NO cap (unbounded): 4 (`reports/ancillary`, `reports/performance.csv|xlsx|pdf` via `getPerformanceProfitabilityRows`).
- Exports carrying hash/chain claims: 1 (`audit/export` emits `previous_chain_hash,chain_hash`).
- DECORATIVE-HASH (verification-impossible-by-construction): 1 (`audit/export`).
- Filter-blind exports (filters applied, params not in artifact): 1 (`audit/export`; others either unfiltered or have no filters).
- Exports with completeness/boundedness disclosure in artifact/headers: 0 of the capped exports; performance PDF/CSV/XLSX include a generic boundary sentence but no completeness/cap disclosure (and are uncapped).

## Master table (row/aggregate exports)

| Endpoint (file:line) | SQL cap (exact) | Disclosure of completeness/boundedness | Hash/chain claims | Filters applied / params embedded in artifact? | Verdict |
|---|---:|---|---|---|---|
| `app/api/audit/export/route.ts:26-30` | `limit 1000` (L29, `order by created_at desc`) | NO (no header, no in-body caveat; filename `audit-evidence.csv`) | YES - `previous_chain_hash,chain_hash` selected (L26) and emitted as columns (L35-36) | YES filters: `action`, `entityType`, `dateFrom`, `dateTo` (L21-24,30) applied in WHERE (L27-28); filter params NOT embedded in CSV bytes or headers | **DECORATIVE-HASH + SILENT-CAP (worst)**. Hash chain is over unfiltered canonical chain but artifact is filtered+truncated; verifier cannot confirm completeness or re-scope; chain can "verify" suffix while presenting as complete evidence. |
| `app/api/finance/general-ledger.csv/route.ts:10-21` | `limit 5000` (L21, `order by je.entry_date desc,je.created_at desc,jl.created_at`) | NO | NO | NO filters (org-scoped only, L20); N/A | **SILENT-CAP**. Most-recent-first drops oldest entries; period-completeness/opening-balance continuity can be silently destroyed. No hash claims. |
| `app/api/legal-workflows/[report]/[format]/route.ts:24` -> `lib/legal-workflow/reports.ts:114-123` | `limit 5000` on `audit` report ONLY (reports.ts L121, `order by e.created_at desc,e.id desc`); inventory/dependency/readiness unbounded | NO for audit (no truncation/boundedness caveat in CSV/XLSX/PDF bytes or headers). PDF summarizes first 32 rows but states "Additional rows omitted from PDF summary; use CSV/XLSX for the complete export" (reports.ts L83) - misleading for audit because CSV/XLSX are also capped at 5000. | NO | NO filters (org-scoped only; report type selected by path param, not row filter). N/A | **SILENT-CAP (audit report) + MISLEADING PDF NOTE**. Litigation-readiness artifact; silent truncation at 5000. Other 3 legal reports unbounded. |
| `app/api/reports/ancillary/route.ts:15-37` | NONE (aggregate `group by`, no LIMIT) | PARTIAL - in-body boundary row: "Synthetic export reconciles..." (L48) but no completeness/cap statement | NO | NO row filters (org-scoped) | NO CAP / NO HASH. Boundedness disclosure absent but moot (aggregate). |
| `app/api/reports/performance.csv/route.ts:13-18` | NONE (full `getPerformanceProfitabilityRows` result, no LIMIT) | NO cap disclosure; CSV carries boundary column "synthetic association only..." per row (`lib/performance/reports.ts:10`) | NO | NO filters | NO CAP / NO HASH. Unbounded row count (org-wide). |
| `app/api/reports/performance.xlsx/route.ts:13-18` | NONE | NO cap disclosure; boundary column present (`lib/performance/reports.ts:30`) | NO | NO filters | NO CAP / NO HASH. Unbounded. |
| `app/api/reports/performance.pdf/route.ts:13-18` | NONE (render summarizes first 24 rows in PDF body, `lib/performance/reports.ts:86-91`, but full row set is computed) | PARTIAL - PDF states "Additional rows omitted from PDF summary; use CSV/XLSX for the complete synthetic export." (reports.ts L91) and includes boundary text (L73,94-96). This discloses PDF-summary truncation, not a data cap. | NO | NO filters | NO DATA CAP (PDF is a summary view with explicit disclosure; CSV/XLSX are the "complete" companions but are themselves uncapped). |
| `app/api/portal/performance-report.pdf/route.ts:12-14` | `limit 1` (snapshot, L12) and `limit 40` (metrics, L14) | NO explicit "capped" disclosure; PDF renders whatever metrics returned (loop L39-42). Context: single-contractor self-service scorecard (latest snapshot + its metrics). | NO | NO user filters (scoped to authenticated contractor + latest rolling_90) | **BOUNDED (functional)**, low risk. Caps are structural (latest 1 snapshot / 40 metrics) not silent evidence truncation; still undisclosed. Not litigation-evidence export. |

## Single-object download surfaces (no row caps; hash/filter N/A)
- `app/api/documents/[documentId]/download/route.ts` - binary/PDF/text stream of one document (Content-Disposition attachment). No row query/cap/hash/filter.
- `app/api/finance/profitability-pdf/route.ts` - generated PDF. No row cap/hash/filter observed in route.
- `app/api/legal-documents/package-zip/route.ts` - ZIP package. No row cap/hash/filter.
- `app/api/legal-documents/template/[templateId]/redline/route.ts` - redline download. No row cap/hash/filter.
- `app/api/legal-documents/version/[versionId]/docx/route.ts` - DOCX download. No row cap/hash/filter.
- `app/api/legal-documents/version/[versionId]/pdf/route.ts` - PDF download. No row cap/hash/filter.

## Decorative-hash instances (verification-impossible-by-construction)
1. **`app/api/audit/export/route.ts:21-41` (CONFIRMED, worst).** Emits `previous_chain_hash,chain_hash` per row (L26,35,36) over the canonical audit chain, but (a) applies filters `action/entityType/dateFrom/dateTo` (L21-24,27-28,30) that are NOT embedded in the CSV bytes or response headers, (b) caps at 1000 rows most-recent-first (L29), (c) labels artifact `audit-evidence.csv` (L41) with no boundedness/canonical-scope declaration. A verifier cannot confirm exported rows form a complete, contiguous, or canonically-scoped segment; internal hash consistency of the suffix may hold while the artifact reads as complete evidence. Per B1/B2: repudiated texture; remediation = segment-term disclosure + filter params in artifact + canonical-chain-verifiable (unfiltered/checkpoint-anchored) litigation-grade mode. Interim (B4): do not represent filtered export as independently verifiable.

No other enumerated export emits hash/chain columns (grep for `hash` in export routes only matched audit export and `artifactHash`-of-the-export metadata recorded to evidence log, not row-level chain data).

## Priority ordering (litigation-readiness / evidentiary risk)
1. **P0 - `app/api/audit/export/route.ts` (audit-events, cap 1000, hash-chained, filtered, no disclosure).** Worst-surface per delta-545: cryptographic integrity texture can lend false confidence to incomplete/filtered artifact; verification-impossible-by-construction (decorative-hash) + silent truncation. Litigation-grade path must be unfiltered until repair (B4).
2. **P0 - `app/api/legal-workflows/[report]/[format]/route.ts` + `lib/legal-workflow/reports.ts:121` (legal audit report, cap 5000, no disclosure).** Litigation-readiness artifact; silent cap presents most-recent-5000 as full audit trail. PDF note ("use CSV/XLSX for complete export") is false for this capped report.
3. **P1 - `app/api/finance/general-ledger.csv/route.ts` (GL, cap 5000, no disclosure).** Financial evidentiary export; most-recent-first drops oldest entries, breaks period-completeness/opening-balance continuity. No hash claims but material for accounting/legal review.
4. **P2 - `app/api/portal/performance-report.pdf/route.ts` (caps 1/40, undisclosed, structural).** Low litigation risk; self-service scorecard, structurally bounded. Disclose for honesty.
5. **P3 - performance/ancillary exports (no caps, no hashes).** No silent-cap/decorative-hash finding; unbounded result sets are an availability/size risk, not an evidentiary-integrity risk. Ancillary/perf CSV-XLSX carry boundary text but no completeness statement.

## Notes / limits of this census
- No runtime execution; findings are static byte evidence.
- `app/api/finance/profitability-pdf/route.ts` not line-read beyond discovery (classified single-object PDF); confirm no row cap/hash if it gains row-level export semantics.
- `getPerformanceProfitabilityRows` (`lib/performance/financial-correlation.ts`) is unbounded by design (no LIMIT) - opposite failure mode (completeness risk only under resource pressure, not silent truncation).
- The export-evidence `artifactHash` recorded server-side (all routes) is a custody hash of emitted bytes, not a domain hash-chain; it does not create decorative-hash risk.
