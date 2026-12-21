# Scrub-spec clause-6 implementation follow-up

Ref: CTO routing 2026-12-16 — Viktor OBS x3 (`lane-evidence/viktor/scrub-spec-coverage-gap-implementation-state.md`), Pat-verified. Closes the three spec-vs-implementation gaps so spec clause 6 (`docs/scrub-inventory-scanner-spec.md` §6) is fully machine-enforced.

## Gap 1 — coverage record fields (size + hash + rationale)

`CoverageGap` gained optional `size` (bytes), `hash` (sha256 hex),
`rationale` (classification rationale token). All buffer-associated gap records
now populate them:

- `extractBuffer`: new `coverageRecord()` helper stamps size/sha256/rationale on
  every record — size cap, archive enumeration failure, member decode failure,
  no-extractable-members, PDF unavailable, known-binary extension,
  charset-decode failure, NUL-dense binary, sparse-NUL decoded.
- `scanFile`: comment-grammar-unsupported and unresolved_normalization records
  carry the same fields (file buffer).
- File-unattached records (watchlist errors) leave the fields undefined —
  there is no buffer to measure.

## Gap 2 — reconciliation invariant + dead field removed

`ScanResult.skipped_files` (declared :744, initialized :922, zero writes) was
removed and replaced with:

```ts
reconciliation: {
  files_enumerated: number;
  files_text_scanned: number;
  files_coverage_recorded: number;
  files_unaccounted: string[];
}
```

`run()` now tracks, per enumerated input, whether extraction yielded >=1
text-layer file (text-scanned) and/or >=1 coverage record referencing that
input path (coverage-recorded, including `path!member` archive records).
Per spec clause 6 the invariant is enforced as a union — a file may be in both
counts (e.g. sparse-NUL decoded with a gap record); any file absent from
**both** is a scanner defect: it lands in `files_unaccounted`, emits a
`critical` reconciliation-defect coverage record, and forces
`export_verdict: SCANNER_UNRELIABLE`. The markdown report prints the
reconciliation line.

## Gap 3 — pc.nul-binary-coverage registered

`Control.expect` gained `coverage?: boolean`; `runControls` now requires a
coverage record referencing the control path when set. Registered:

```ts
{ id: 'pc.nul-binary-coverage', path: 'ctrl/nul.txt',
  buffer: key = AKIA<0x12>CTRL + one NUL byte,
  expect: { rule: 'secrets.aws-access-key', coverage: true } }
```

The export-mode verdict now exercises the NUL/binary coverage path; a
regression there fails the control and yields `SCANNER_UNRELIABLE`.

## Validation battery

- `vitest run tests/unit/scrub-inventory-scan.test.ts`: **20/20 pass**
  (new assertions: coverage records carry size/hash/rationale across pdf,
  known-binary, NUL-dense paths; run() reconciliation exactness;
  controls.total >= 34 with pc.nul-binary-coverage registered)
- `tsc --noEmit` (project): clean
- `eslint` on both touched files: clean
- `grep skipped_files`: zero references anywhere in the repo
