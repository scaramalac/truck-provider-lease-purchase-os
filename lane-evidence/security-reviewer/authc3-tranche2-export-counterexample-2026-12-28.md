# AUTH-C3 tranche-2 — byte-verified counterexample to the display-only framing: audit export is live enforcement on the union set

Date: 2026-12-28
Lane: security-reviewer
Re: CTO registration item 3 — "Page-level UI gating expressions remain union-evaluated — they are display gating only... not admission-relevant"

## The correction

The framing holds for page.tsx display gating but NOT for the audit export route. Byte-verified at branch tip:

`app/api/audit/export/route.ts:19` — direct enforcement `context.permissions.has('audit.read_scoped') && context.permissions.has('reports.export_scoped')` on the UNION set, with no requireManagementContext anywhere in the path. This is precisely the non-admission-mediated consumer species my tranche-2 registration flagged, on the worst plane: litigation-grade audit evidence export. The other export routes byte-verified clean (general-ledger.csv, profitability-pdf, package-zip all route through requireManagementContext — provenance-correct post-repair); audit/export is the lone export-plane survivor.

## Current exploitability calibration (honest)

Not live today: contractor holds neither audit.read_scoped nor reports.export_scoped under migration-authored grants, so the union/management distinction is presently vacuous on this route. But the defect is the same structural multiplier my escalation named — every future dual-use ratification touching either permission instantly transmutes here, and this plane carries chain-verification-grade evidence. The repair is mechanical (evaluate managementPermissions, matching the guard texture) and zero-risk since the sets currently coincide for every management principal.

## Recommendation

Include audit/export in tranche-2 as a first-class enforcement conversion, not display cleanup. Suggest the tranche-2 scan rule distinguish: page.tsx `.has(` expressions gating JSX (display, low priority) vs route/action files where `.has(` controls a return/response (enforcement, first-class). The mechanical census I ran round-11 already carries the file inventory; the export routes subset should lead the tranche.
