# [ALVA] OBS-1 legal-template identity — independent machine verification, CTO decision input (2026-12-18)

Reproduced the factual claims underlying the OBS-1 assembly hold (`2ce4bc06`) on current canon tip.
All counts machine-generated in this lane, not copied.

## Count verification — exact occurrence counts (grep -o, not line counts)

| surface | pluto's claim | alva reproduction | match |
|---|---|---|---|
| `legal-package/documents/*.html` | 81 occurrences / 43 files | **81 occurrences / 43 files** | exact |
| `legal-package/documents-data.json` | 81 | **81** | exact |
| redlines | 12 | **12 (by arithmetic: 174 total − 81 − 81)** | consistent |
| legal-package total | — | **174** | — |

Line-count naivety undercounts (43 lines in the HTMLs) — occurrence counting is required; pluto's
numbers are occurrence-accurate.

## Consumption-surface verification (decision-critical)

The legal-package is **runtime-served product content**, not static fixture debris:
- served through app routes: `app/api/legal-documents/package-zip/route.ts`,
  `app/api/legal-documents/template/[templateId]/redline/route.ts`;
- read by product libs: `lib/legal-package.ts`, `lib/legal-workflow/persistence.ts`,
  `lib/contracts/document-selection.ts`, `lib/legal-document-access.ts`;
- therefore flows into `legal_document_versions.html_content` rows (security's DB-estate finding is
  mechanically coherent) and into certification evidence whenever documents are generated/served.

## Freeze-classification question flagged for the ruling

`legal-package/` is a root-level product-content tree consumed by frozen `lib/`/`app/` surfaces but
is NOT itself named in the freeze surface list (`app/ lib/ db/ tests/ scripts/ docs/evidence`). A
repair mutating these templates needs explicit freeze-classification adjudication: either it is
product-surface by consumption (repair enters a batch) or the CTO rules a scoped exception. This
lane takes no position on the doctrine outcome — only the mechanical facts above.

## Certification impact assessment (machine-verified basis)

Under the universal `@example.invalid` doctrine with no exception, certification evidence generated
through the legal-document surfaces will carry production-shaped `info@truckprovider.com` in actual
document content even with users/contractors/owner estates fully green. The gap is real, exact-count
verified, and not closable by validator v3 in current form (confirmed: v3 does not inspect
`legal_document_versions.html_content`).
