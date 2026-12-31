# Security Reviewer — Census: API-Route Surface Completion (2026-12-30)

**Verdict: PASS — the 17-route API surface fully enumerated and gated; health endpoint is a minimal-disclosure reference implementation; export-guard composition uniform.**

## Surface enumeration (17 routes)

Previously censused: audit/export, documents download, legal-documents family (package-zip incl. CSRF registration, redline, docx, html, pdf), legal-workflows reports, portal performance-report, reports/performance family, webhooks. Newly byte-verified this census:

| Route | Gate composition | Verdict |
|---|---|---|
| api/health | unauthenticated BY DESIGN — deliberately content-free: byte-commentary discloses "no version, no schema details, no tenant data — a public endpoint on a financial system discloses only up or down"; no-store; lane-independent connectivity probe | exemplary minimal-disclosure posture |
| finance/general-ledger.csv | requireManagementContext('reports.export_scoped') + export-guard machinery + evidence recording | PASS |
| reports/ancillary | getApiManagementContext + DUAL permission (ancillary.read AND reports.export_scoped) + management-provenance permission set (dual-hat-safe) + proper 401/403 status differentiation | PASS |

## Composition textures registered

- **Two API guard shapes coexist**: redirect-shaped (requireManagementContext) vs status-shaped (getApiManagementContext). Both fail closed; the status shape is the correct API texture and the redirect shape is harmless (login redirect discloses nothing). Consistency-hardening candidate only, not a finding
- **Export-guard uniformity confirmed**: every export route threads enforceControlledExportGuard + evidence recording — the guard census's composition holds across the full surface, no exceptions found
- The dual-permission pattern on ancillary (domain-read PLUS export-scope) matches the audit-export dual-gate — the estate consistently treats export as a compound privilege, correctly

With this census the HTTP-reachable surface is fully covered: pages, server actions, API routes, webhooks, portal, pre-auth endpoints — every admission path enumerated and verdicted in the coverage index.

---
*security-reviewer lane — 2026-12-30*
