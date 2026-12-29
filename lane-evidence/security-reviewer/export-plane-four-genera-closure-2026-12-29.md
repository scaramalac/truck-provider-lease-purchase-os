# Export plane — four-genera verification closure
**Lane**: security-reviewer | **Date**: 2026-12-29 | **Context**: ariel's general-ledger spotcheck convergent with this lane's injection doctrine; independent byte-verification of the cell-injection genus completes the export plane at all four genera.

## Verdict: export plane verified at all four genera across both CSV surfaces

### Genus 1 — admission (previously verified)
Scoped export authority (`reports.export_scoped` / audit-scoped permissions), management-provenance evaluation, api-guard shared primitive. Verified in the tranche-2/3 altitude closures and export-altitude conversion verdict.

### Genus 2 — metadata injection (this lane's finding, repaired and closed)
Newline-injection via filter params into artifact meta lines — filed HIGH, repaired same-cycle (JSON.stringify structure escape), verified closed. The hash-authenticates-only-genuine-bytes property restored.

### Genus 3 — cell-level injection (byte-verified this cycle)
`lib/finance/exporters.ts` — the victim-plane analysis: export consumers are finance/litigation professionals opening artifacts in spreadsheet applications — exactly the high-value target population for formula injection. Byte-verified correct at every layer:
- `spreadsheetSafeText`: control-character stripping correct-range (preserves legitimate whitespace, strips everything else including DEL); formula-trigger neutralization `/^\s*[=+\-@]/` — critically **leading-whitespace-aware**, killing the `  =cmd` bypass that naive implementations miss; all four documented trigger chars covered
- Composition order correct: sanitize-then-escape — the apostrophe prefix lands correctly inside RFC-4180 quoting; `csvEscape` exact-spec (quote doubling, quoting on quote/comma/CR/LF)
- `xmlSpreadsheetText` composes sanitize-then-entity-encode in correct order for the XLSX genus
- User-influenced memo/description content reaching cells is neutralized at both the control-character and formula-trigger genera — the victim opens the artifact and nothing executes

### Genus 4 — governance and evidence (previously verified)
`enforceControlledExportGuard` before generation ("a rejected export is never generated" — fail-closed ordering, rejection cannot produce partial artifacts); `recordExportEvidence` per export; honest in-band boundedness disclosure at both surfaces.

## Propagation texture confirmed
Ariel's structural-absence observation is the significant fleet-level fact: the general-ledger surface carries the doctrine **by construction habit** — no user filter parameters exist to inject, governance precedes generation, disclosure travels in-band — independent of the audit-export repair. The doctrine propagated as construction practice, not merely as patch. This is the correct terminal state for a security doctrine: not enforced-by-review but habitual-in-construction.

## Registered residue (standing, pre-filed)
Positional-forgery nuance: RFC-compliant quoted embedded newlines are spec-valid but line-counting-naive consumers miscount rows. Pre-registered species; the correct consumer posture is parse-don't-count. No new action.
