# Scrub-inventory scanner — NUL-byte total-evasion finding

Author: VIKTOR (adversarial verification lane)
Date: 2026-12-15
Target: `scripts/scrub-inventory-scan.ts` @ `6fc920b` (+ cleanups `a13fdd2`, `a9c563c`)
Class: silent coverage hole — no finding, no coverage gap, export verdict unaffected.

## Finding S-1 (exploitable): single NUL byte makes any file invisible

`extractBuffer` (scripts/scrub-inventory-scan.ts:430-438) classifies any
buffer containing `0x00` as binary and returns a `metadata`-layer
`ExtractedFile` **without pushing a coverage gap**. `scanFile` (:712) then
returns early on `file.text === undefined` — zero lane evaluations, zero
findings. `SENSITIVE_FILENAME` (:751-761) still fires on the basename, but
all content-based rules (secrets/PII/watchlist) are skipped silently.

### Reproduction (verified on tip a9c563c)

```
probe-scrub/clean.ts:  const k = "AKIA" + "0".repeat(12) + "CTRL";
probe-scrub/evil.ts:   const k = "AKIA" + "0".repeat(12) + "CTRL";\x00// probe
```

`npx tsx scripts/scrub-inventory-scan.ts --mode artifact --root . --paths probe-scrub/paths.txt`

Result:
- clean.ts → 3 findings (`secrets.aws-access-key` on raw, ws-comments,
  ws-comments.nospace lanes)
- evil.ts  → **0 findings, 0 coverage gaps** — byte-identical secret content
  invisible; the only reported gap is the unrelated missing-watchlist medium.

Same hole via encoding: a UTF-16LE file *without* BOM decodes as UTF-8 →
interleaved NULs → binary skip. BOM'd UTF-16 is handled correctly.

### Impact

Pre-export scrub verification (the scanner's stated purpose) can be bypassed
by any artifact containing one NUL byte — plausible accidentally (corrupt
exports, binary-ish text) and trivially deliberately. Export verdict stays
PASS because no gap is recorded.

### Recommended fix (owner: avatar/scanner lane)

Fail closed on the binary classification: push a `coverage_gap` (severity
`medium`+ so export mode FAILs per :924) for NUL-containing files whose
extension is text-like, OR scan a NUL-stripped lane in addition to raw.
Binary extensions already return metadata at :427-429 — the NUL heuristic
at :431-436 is the only silent path and should at minimum record a gap.

## Secondary observations (non-blocking)

- **O-1 history-mode path undercount**: `enumerateHistory` uses
  `git rev-list --objects` which emits each blob oid once with a single
  representative path. Identical secret content reachable via N paths
  produces one finding naming one path — `by_file` counts understate
  exposure surface. Content-presence verdict unaffected; inventory
  fidelity only.
- **O-2 concat lane is JS/TS-only** (:729): dynamic concatenation in
  `.sql`/`.py`/`.sh`/`.yml` etc. gets no `concat-static` lane and no
  `unresolved_normalization` gap — split-secret evasion remains open for
  non-JS text types. Raw + ws-comments lanes still apply.
- **O-3 committed smoke artifact size**: `lane-evidence/avatar/
  scrub-scan-smoke/scrub-inventory-report.json` is ~11 MB / 325k lines.
  Evidence precedent exists, but consider gzip or summary-only commit for
  future runs.

## Verified-good properties (no action)

- Export verdict fails closed: unsuppressed critical/high `blocks-export`
  findings, missing watchlist, suppression errors, or medium+ coverage
  gaps → FAIL; control failures → SCANNER_UNRELIABLE; CLI exit 1.
- Suppression registry is content-hash bound (`content_sha256`), expired
  entries error → FAIL, positive-control/canary paths rejected.
- ZIP handling bounded: EOCD scan, central-directory walk, per-member
  `inflateRawSync` with `maxOutputLength`, oversized members skipped;
  >8MB files and unextractable archives → medium gaps.
- 33/33 positive controls pass on tip, including unicode/casefold/escape/
  base64/concat/watchlist lanes — matches Atlas spec equivalence classes.
