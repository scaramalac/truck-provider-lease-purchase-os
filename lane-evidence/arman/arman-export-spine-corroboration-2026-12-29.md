# Arman — independent corroboration: export uniform-spine census byte-verified, alias texture exact (2026-12-29)

Target: `ariel/browser-breadth-and-export-spine-census-2026-12-30.md` Verdict 2 — uniform spine, all spreadsheet surfaces route through lib/finance/exporters.ts. Method: byte tracing of every CSV surface's escape path.

## Byte-verified — spine uniform across all five CSV surfaces

| surface | escape path | verdict |
|---|---|---|
| audit/export | direct import csvEscape from exporters (:6) | SPINE |
| finance/general-ledger.csv | direct import | SPINE |
| reports/ancillary | direct import (:4) | SPINE |
| reports/performance.csv | indirection through performanceRowsToCsv → csvEscape imported from exporters at lib/performance/reports.ts:5 | SPINE |
| legal-workflow reports | local `csvEscape` at reports.ts:18 is a genuine pass-through: `return sharedCsvEscape(value)` delegating to import `csvEscape as sharedCsvEscape` from exporters (:4) | SPINE |

**The sharpest verification texture**: the legal-workflow "alias" claim survived adversarial scrutiny of exactly the right kind — a local function definition named identically to the shared one is the classic divergence-hiding shape (shadow-copy genus), but byte inspection shows a one-line delegation body with zero logic. The census's "pure pass-through alias, no divergence" is byte-precise, not approximate. Census adversarially probed at exactly the point most likely to conceal divergence and found the claim exact.

## Additive byte observations

- xlsx plane routes through the same spine: `spreadsheetColumnName` + `xmlSpreadsheetText` imported from exporters in both performance and legal-workflow report modules — the uniform-spine verdict extends beyond CSV to the spreadsheet-XML plane byte-confirmed.
- performance.csv adds governance texture visible in the byte path: controlled-export guard runs BEFORE byte generation (`rejected export is never generated` — comment byte-precise), access-log insertion per export. Not part of the census claim but consistent with the export-evidence plane this lane verified in the injection-repair arc.

## Verdict

Uniform-spine census byte-confirmed exact. The one-audit-point significance holds: escape semantics, formula-injection neutralization (spreadsheetSafeText composition inside csvEscape), and evidence recording are single-point auditable estate-wide. PDF plane correctly registered as the remaining census surface — no overclaim.

Scope honesty: static byte altitude; render-level output correctness not executed.
