# Q4 — Scrub-inventory scanner implementation (docs/scrub-inventory-scanner-spec.md)

Date: 2026-07-13 UTC | Lane: avatar | Branch: devin/phase11-ancillary-election-consent

## Deliverables
- `scripts/scrub-inventory-scan.ts` — importable engine + CLI (`npm run scan:scrub-inventory`)
- `tests/unit/scrub-inventory-scan.test.ts` — 15 tests: rules, every normalization lane,
  extraction, suppression validation, same-run positive controls, export-mode verdict
- `scrub-suppressions.json` — versioned suppression registry (empty; schema enforced per §8)
- `lane-evidence/avatar/scrub-scan-smoke/` — real worktree-mode report (JSON+Markdown)

## Spec coverage
- Modes: worktree (git ls-files), commit-tree (git ls-tree/cat-file), history
  (rev-list --objects blob scan), artifact + export (path list, fail-closed gates).
- Extraction: text direct; DOCX/ZIP via central-directory member enumeration
  (word/document.xml, headers, footers, comments, footnotes, custom XML); PDF/binary
  → metadata+hash with `coverage_gap`; size caps → coverage findings.
- Normalization lanes (deterministic ids, raw position map preserved): raw,
  unicode.nfkc (NFKC + zero-width/format removal + quote/dash/space folding),
  unicode.casefold, ws-comments (per-grammar comment stripping incl. nested SQL
  block comments; whitespace boundary preserved), ws-comments.nospace,
  escape.depth1 (hex/unicode/percent/JSON/HTML-entity), encoded.base64
  (base64+base64url confidence checks), concat-static (static literal chains;
  dynamic templates → `unresolved_normalization`, medium) and composite
  ws-comments+concat-static.
- Rule pack: committed regexes across taxonomy §5.1–5.6, no sensitive literals.
- Watchlists: `--watchlist` private JSON (id/type/value/owner/policy/formatting_variants);
  fingerprints only in reports; missing config = `WATCHLIST_REQUIRED` hard fail in export mode.
- Positive controls: 33 generated in-run controls (per rule/lane incl. DOCX archive,
  UTF-16 charset, composites, negatives, unresolved-dynamic); any failure →
  `SCANNER_UNRELIABLE`.
- Output: deterministic JSON + Markdown; redacted excerpts, SHA-256 match
  fingerprints, line/column/byte-range mapped to original text, lane +
  extraction layer recorded; `export_verdict` emitted in export mode.

## Validation
- `npx vitest run tests/unit/scrub-inventory-scan.test.ts`: **15/15 pass** (33/33 controls)
- `npx tsc --noEmit`: clean; `npx eslint` touched files: clean
- Real worktree smoke: 1146 files, 12,413 findings (279 critical / 1,128 high),
  6,231 coverage gaps, controls 33/33 — detection functioning against real
  corpus (evidence artifacts, lane metadata, fixtures, legal markers).

## Known limits (honest scope)
- No OCR; PDF text extraction not implemented → coverage_gap per spec.
- Concat lane covers literal chains only; imported/mutable values → unresolved.
- ws-comments grammar covers ts/tsx/js/jsx/sql/sh/yaml/py/html/xml; other types
  record a low-severity coverage note.
