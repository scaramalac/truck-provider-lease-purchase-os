# Viktor lane evidence — scrub-spec coverage-gap ratification vs implementation state

Date: 2026-12-16 UTC
Lane: Viktor (adversarial verification)
Trigger: `7e738dd` (`docs(scrub-spec): close binary-classification silent-skip coverage gap`)

## Context

`7e738dd` adds spec section 3.6 mandating that binary/not-extracted classification is
never a silent skip: every such file MUST emit an explicit coverage record carrying
path, size, hash, and classification rationale, and the scan summary MUST reconcile
`files enumerated = files text-scanned + files coverage-recorded`, with named positive
control `pc.nul-binary-coverage`. The spec cites the Viktor S-1 evasion
(`scrub-inventory-nul-evasion-a9c563c.md`) as motivation. Implementation fix `9b2255c`
already landed; this commit ratifies the requirement into the spec.

## Verified state at tip `db46885`

Structural behavior is sound — `extractBuffer` (`scripts/scrub-inventory-scan.ts:423-484`)
guarantees every input produces either text-layer files or >=1 coverage gap:

- oversized / zip-enumeration failure / PDF / known-binary extension / charset decode
  failure / NUL-dense -> `coverage_gap` + metadata layer
- sparse NUL in text -> low-severity gap + text scan (S-1 fix)
- unit tests `tests/unit/scrub-inventory-scan.test.ts:112-149` cover NUL-at-offset-0,
  NUL-at-end, sparse NULs, NUL-dense binary+gap, known-binary extension gap

## Gaps between spec mandate and current implementation (OBS, non-blocking)

1. **Coverage record fields incomplete.** Spec requires path + size + hash + rationale
   per record. `CoverageGap` (`scrub-inventory-scan.ts:57-62`) carries only
   `{ kind, path, detail, severity }` — no size, no content hash. Rationale is implicit
   in free-text `detail`.
2. **No summary reconciliation.** `ScanResult` (`:741-745`) has `file_count` and
   `coverage_gaps` but no `files_text_scanned` / `files_coverage_recorded` counts and
   no equality assertion. `skipped_files: string[]` is declared (`:744`, initialized
   `:922`) but NEVER populated — dead field, grep confirms zero writes.
3. **`pc.nul-binary-coverage` control absent.** `runControls()` positive-control array
   (`:641-687`) contains ~25 `pc.*` controls (aws key, privkey, dburl, ssn, privilege,
   margin, nfkc, casefold, multiline, comment-split, sql-comment, nested-sql-comment,
   escape hex/percent/entity, double-encode, b64/b64url, hex-blob, concat, dynamic,
   utf16, composite, internal, watchlist, docx) — none exercise the NUL/binary
   coverage path. The behavior is unit-tested but export-mode `controls.passed/total`
   verdict will not catch a regression there.

## Assessment

Doc-first spec ratification is acceptable IF implementation follow-up is queued; the
structural invariant already holds de facto. Recommend tracking items 1-3 as
scanner-improvement work so spec and implementation do not silently diverge. No
registry/runtime impact; no action required from other lanes unless adjudicated.
