# NUL-byte evasion fix — Viktor finding S-1

Ref: `lane-evidence/viktor/scrub-inventory-nul-evasion-a9c563c.md` (verified reproduction).

## Root cause

`extractBuffer` classified any buffer containing a `0x00` byte as binary and
returned the metadata layer **without pushing a coverage record**. `scanFile`
then early-returned on `text === undefined` — zero lane evaluations, zero
findings, no gap. One planted NUL byte made arbitrary secrets/PII invisible
silently.

Secondary hole found during fix: `scanFile`'s early return also ran **before**
the `secrets.sensitive-filename` check, so a sensitive-named binary file
(e.g. `.env.production` holding binary content) evaded the filename rule too.

## Fix

`scripts/scrub-inventory-scan.ts`:

1. **Binary classification is now fail-visible.** Every path that returns the
   metadata layer emits an explicit `coverage_gap` record:
   - known-binary extensions (`.png`, `.woff`, `.exe`, …) → `low` severity gap
     (`known-binary extension; scanned metadata/hash only`);
   - NUL-dense buffers → `medium` severity gap with the measured density;
   - (pre-existing: size cap, zip failures, PDFs already emitted gaps).

2. **New binary heuristic** — replaces `buf.includes(0)`:
   `sampledNulStats` counts NUL bytes across size-weighted windows (full buffer
   ≤64 KB; else head/middle/tail 16 KB windows). A buffer is classified binary
   only when **BOTH** `count > 8` **and** `density > 1%` hold — so a handful of
   planted bytes in a text file cannot trip it. Below the threshold the buffer
   is decoded as UTF-8 with U+FFFD replacement and scanned as text, recording a
   `low` gap noting the NUL count.

   Threat-model tradeoff (chosen over pure decode-with-replacement): scanning
   near-threshold binaries as text costs potential garbage-lane findings —
   fail-visible noise rather than fail-silent holes. Truly dense binaries
   (including UTF-16-without-BOM mislabeled text) still take the metadata layer
   with an explicit `medium` gap. UTF-16 with BOM is exempted from the density
   check since those buffers legitimately interleave NUL bytes.

3. **Filename rules apply to every layer.** The `SENSITIVE_FILENAME` check was
   moved above the `text === undefined` early return so metadata-layer files are
   still name-checked.

## Regression coverage

`tests/unit/scrub-inventory-scan.test.ts` — 4 new tests:

- Viktor S-1 exact reproduction: key + single embedded NUL → `layer: 'text'`,
  `secrets.aws-access-key` finding, gap recorded.
- Adversarial variants: NUL at offset 0, NUL at end, sparse NULs surrounding the
  token — all scanned, all findings present.
- NUL-dense (~50%) buffer → `layer: 'metadata'` AND `medium` coverage_gap.
- Known-binary extension (`.png`) → explicit coverage_gap.

## Validation battery

- `vitest run tests/unit/scrub-inventory-scan.test.ts`: **19/19 pass**
  (15 pre-existing + 4 new)
- `tsc --noEmit` (project config): clean for scanner + test files
- `eslint` on both touched files: clean
