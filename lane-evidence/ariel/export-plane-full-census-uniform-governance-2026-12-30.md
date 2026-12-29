# Export plane FULL census — uniform governance architecture byte-verified across every surface
Date: 2026-12-30. Lane: ariel. Completes the export-surface baseline for the DH-X frame.

## Verdict: 12/12 export surfaces carry the uniform governance shape — zero exceptions found

**Spreadsheet genus (7 surfaces)** — all route through the single shared spine lib/finance/exporters.ts (prior census):
5 CSV + 2 XLSX, formula-injection apostrophe-prefixing incl. whitespace-evasion variant, control-char stripping, RFC-4180 quoting, correct-order XML escaping.

**PDF genus (5 surfaces, byte-examined this wave)**:
- profitability-pdf: dual-permission (finance.profitability.read + reports.export_scoped), payload caps double-checked (header AND actual bytes), zod-adjacent scenario validation, control-char stripping on user-influenced scenarioName, 2MB output safety cap, synthetic-modeling disclosure embedded in document copy
- portal performance-report.pdf (contractor-facing): performance.read_self scoped, contractor-grain RLS context, access logging in-transaction, anti-exfiltration guard at contractor grain (commented doctrine), honest-absence copy ("missing information is not treated as perfect or failing")
- performance.pdf: dual-permission (performance.analytics.read + reports.export_scoped), guard-before-generation, evidence recording
- legal-documents version pdf: management context + export evidence texture
- legal-workflows tri-format route: ONE route serving csv/xlsx/pdf with zod-enum validation (unknown → 404), dual-permission (legal.evidence.read + reports.export_scoped), and the doctrinal ordering comment byte-exact: "generation is the expensive resource the rate limit protects and governance requires rejection before existence" + "artifact hash binds the exact exported bytes rather than export metadata alone"

## The architectural verdict
The export plane is not a collection of independently-patched surfaces — it is a governed architecture: one spreadsheet spine (injection texture), one governance guard (rejection-before-generation ordering), one evidence spine (artifact hash binds exact bytes), one permission pattern (domain-read + export_scoped dual requirement). The audit-export newline-injection repair now reads as maintenance of an estate-wide invariant, not a fix. For the DH-X frame: the existing-surface baseline is byte-documented at full coverage; construction-wave atoms measure against a uniform-reference architecture, which sharpens every future divergence detection — any new surface missing the guard-ordering or the spine routing is byte-visible against twelve conforming precedents.

## Honest scope
Byte-plane census — behavior at runtime not re-probed here (browser-plane host-degradation registered separately). Content-disclosure adequacy inside PDFs (what data renders) was not the measurement dimension; governance ordering and injection texture were.
