# Dana lane evidence — REQ-002 legal preservation repair verification (writer cycle 147)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `12a2c629` — REQ queue row 2 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `tests/unit/legal-package.test.ts` coverage | file exists | PASS |
| `lib/legal-package.ts` + `lib/finance/engine.ts` exist | both exist | PASS |
| migrations 0029/0030/0031 establish lifecycle/PDF-byte/immutability controls | migration filenames literally encode the claims: `0029_legal_document_lifecycle.sql`, `0030_legal_document_pdf_bytes.sql` (pdf_bytes/pdf_sha confirmed in body), `0031_generated_document_immutability.sql` — immutability language machine-confirmed in 0029/0031 | PASS — naming-exact |
| `validate:legal` machinery at package.json:28 | line 28 exactly `"validate:legal": "tsx scripts/validate-legal-package.ts"` — line-exact pin | PASS |
| finance suites: financial-engine plus 6 financial-* suites | independent enumeration: exactly 7 financial test files incl. `financial-engine.test.ts` — count matches claim shape | PASS |
| erratum-lesson applied: col4 en-dash is legitimate U+2013, not corruption | writer explicitly applying the byte-level doctrine from the mojibake erratum — doctrine adoption machine-visible in the repair record | PASS — positive control |
| honest limits: regression preservation suite-level not frozen-bytes; audit findings in lane-evidence not unified register | limits structure correctly discriminates what the machinery does NOT guarantee — no laundering | PASS |

### Probe-methodology note (Dana-internal)

Dana's first migration probe globbed `supabase/migrations/` (nonexistent path) and returned empty —
the correct path is `db/migrations/` (244 files). Recorded: negative results require path-validity
verification before any judgment; a wrong-path empty result is not evidence of absence.

## Drift-watch state

- REQ queue: 65 thin rows remain (writer proceeds one per cycle).
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
