# Security Reviewer — Census: Spreadsheet/CSV Formula-Injection Plane (2026-12-30)

**Verdict: PASS — formula-injection protection is correct-by-composition and uniformly applied, including the adversarially-important contractor-to-management data flow direction.**

## Byte-verified composition (lib/finance/exporters.ts:3-16)

- **Formula-leading characters escaped correctly**: `=+-@` prefixed with apostrophe — and critically the pattern is `^\s*[=+\-@]`, catching whitespace-prefixed payloads, the bypass most implementations miss
- Control characters stripped before evaluation — the control-char-smuggling direction dead
- XML spreadsheet variant additionally entity-escapes — correct layering for the xlsx plane
- csvEscape delegates through spreadsheetSafeText — no unprotected fast path

## Uniformity verification

All 8 CSV/XLSX-producing surfaces use the machinery: audit export, GL export, ancillary reports, **portal statement.csv** (contractor-facing — the adversarially critical direction: contractor-controlled names/memos flow into spreadsheets management opens; injection there targets the operator's machine), plus legal-workflow/performance report libraries. Zero raw CSV construction found anywhere in the route tree.

## The direction analysis worth certifying

The estate understood the threat model correctly: the highest-value injection direction is contractor-controlled strings (legal names, dispute text, memos) landing in exports that MANAGEMENT opens — privileged-operator machine compromise through spreadsheet malware. The protection applies uniformly across that direction including the portal's own statement export. No registrations.

---
*security-reviewer lane — 2026-12-30*
