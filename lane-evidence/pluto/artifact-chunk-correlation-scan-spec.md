# Proposed machine-check spec — evidence artifact chunk-splitting evasion (OBS-B)

Status: **proposal for CTO adjudication only; not implemented**. This addresses Viktor OBS-B against the artifact-size scanner: an author can split one oversized raw artifact into pieces below the per-file 500 KB threshold and evade the current per-file ratchet.

## Goal

Detect high-confidence families of committed evidence files that represent one logical artifact split into multiple chunks, and apply the artifact-size policy to the **combined logical artifact** rather than only each physical file.

Non-goal: detecting every possible semantic split. The first version should be conservative, deterministic, and low-false-positive; evasions outside explicit chunk/volume naming remain documented residual risk.

## Input surface

- Scan committed `HEAD` blobs only, never incidental working-tree content.
- Same scope as the existing artifact scanner:
  - `lane-evidence/`
  - `docs/evidence/`
- Enumerate files with `git ls-files`; read blob bytes through git object access.
- Reuse the existing content classification primitives:
  - `compressed` only for proven valid gzip;
  - `binary` only for proven binary magic plus non-text-like payload and a binary-listed extension;
  - otherwise treat as `text` for policy purposes;
  - unreadable or indeterminate content fails closed as non-exempt.
- Preserve the existing exact grandfather registry semantics. Grandfathered physical files are not reclassified retroactively, but new mutations of those files remain violations under existing rules.

## High-confidence chunk naming grammar

A file is a chunk candidate only when its name matches one of these explicit shapes, after normalizing path separators to POSIX and case-folding only the chunk token:

1. `/<dir>/<stem>.part-<index>[.<ext>]`
2. `/<dir>/<stem>.part-<index>-of-<total>[.<ext>]`
3. `/<dir>/<stem>.chunk-<index>[.<ext>]`
4. `/<dir>/<stem>.chunk-<index>-of-<total>[.<ext>]`
5. `/<dir>/<stem>.<ext>.part-<index>`
6. `/<dir>/<stem>.<ext>.chunk-<index>`
7. `/<dir>/<stem>.<ext>.<volume>` where `<volume>` is a three-digit decimal volume number beginning at `001`
8. `/<dir>/<stem>.<volume>` where `<volume>` is exactly two lowercase letters beginning at `aa`

`index`, `total`, and numeric volume are decimal integers without signs. Leading zeroes are allowed and normalized numerically. `part`/`chunk` tokens are singular only in v1; do not match plural, pagination, dates, versions, or copy numbering.

Examples that match:

- `scan.part-001.json`, `scan.part-002.json`
- `scan.part-1-of-3.json`
- `scan.json.part-1`, `scan.json.part-2`
- `scan.chunk-001.json`
- `capture.bin.001`, `capture.bin.002`
- `capture.aa`, `capture.ab`

Examples that must not match by themselves:

- `runs-page1.json`, `runs-page2.json` — independent paginated API responses
- `screenshot-001.png`, `screenshot-002.png` — possible independent visual evidence
- `report-2026-12-01.json`, `report-2026-12-02.json` — dated series
- `artifact-copy-(1).json` — copy/duplicate naming, not explicit chunking
- `v1.json`, `v2.json` — versions, not chunks

## Family correlation heuristic

Build candidate families conservatively:

1. Normalize each candidate to a family key containing:
   - directory;
   - normalized stem with the chunk/volume token removed;
   - normalized final data extension when present;
   - pattern class (`part`, `chunk`, `numeric-volume`, `alpha-volume`).
2. Require at least two distinct physical files in a family.
3. Require an anchor member:
   - `part`/`chunk`: index 1;
   - numeric volume: 1 (`001`);
   - alpha volume: `aa`.
4. Sort numerically/alphabetically and require unique indexes.
5. If any member declares `-of-<total>`:
   - every `-of` member in the family must declare the same total;
   - the family must contain exactly that many members;
   - indexes must be contiguous from 1 through total.
6. If no total is declared, require contiguous observed indexes from the anchor. A gap means the logical artifact is incomplete or the family inference is uncertain; fail closed as described below.
7. Do not correlate files across different directories or different data extensions, except the extension may be absent in shapes 5–8 because the chunk suffix follows it.

This heuristic deliberately does not use weak signals such as adjacent byte content, matching hashes, similar sizes, or timestamps in v1. Those may be useful in a later heuristic version but are not conservative enough for an initial fail-closed CI gate.

## Size and content policy

Let `combinedBytes` be the sum of committed byte sizes of all physical members in a correlated family.

### Text/unknown families

If any member is `text` or unknown and the family is not otherwise proven exempt as independent binary evidence:

- `combinedBytes > 500_000` is a violation;
- mixed text/unknown/binary/compressed families are treated as non-exempt and fail closed;
- unknown content is never given the binary/compressed benefit of the doubt.

### Compressed families

- If every member is independently proven gzip and the family is a high-confidence chunk family:
  - `combinedBytes > 500_000` is a violation because compressed chunking bypasses the committed-storage cap;
  - `combinedBytes <= 500_000` is not a size violation under the current adjudicated policy, because a single gzip artifact of the same committed size would be exempt;
  - decompressed-content confidentiality/size governance is explicitly out of scope here and remains with the separate gzip/scrub remediation lane.
- If some gzip members are invalid or spoofed, classify them as non-exempt and evaluate the family as text/unknown/mixed. Do not attempt partial decompression of incomplete chunks in v1.

### Binary visual evidence

Binary visual evidence needs conservative false-positive treatment:

- If every member is independently classified `binary` with valid magic and a binary-listed extension, do **not** treat the family as a chunk violation merely because of numeric-looking names. These may be independent screenshots/video segments. They remain governed by the existing per-file binary exemption.
- If one or more members lacks valid independent binary classification, apply combined-size policy to the whole family. Split binary fragments normally fail this test because only the first fragment carries magic.
- Polyglot/crafted independently valid binary chunks are a documented residual evasion class, not solved in v1.

## Fail-closed behavior

Emit a violation, not a warning, when any of these occurs in a high-confidence family:

1. combined non-exempt committed bytes exceed 500,000 bytes;
2. a declared `-of-total` family has conflicting totals, duplicate indexes, missing members, or wrong count;
3. the anchor member is absent but two or more later contiguous chunk members exist;
4. observed indexes have a gap and the scanner cannot prove the family complete;
5. family members have mixed content classes in a way that prevents applying a single exemption;
6. blob bytes cannot be read or classified deterministically.

A family with combined bytes at most 500,000 and otherwise consistent metadata passes; the policy threshold remains strictly `> 500_000`, matching the existing scanner.

## Required positive controls

Implementation must embed positive controls and execute them in CI, proving non-vacuity:

1. Two 300 KB text chunks named `big-scan.part-001.json` and `big-scan.part-002.json` fail with combined size 600,000.
2. Two 100 KB text chunks with the same naming pass because combined size is 200,000.
3. `runs-page1.json` and `runs-page2.json`, each 400 KB, do not correlate and do not fail under this scanner; they remain subject only to the existing per-file scanner.
4. `capture-001.png` and `capture-002.png` that are both valid independent binary files do not correlate/fail.
5. `capture.bin.001` and `capture.bin.002` that are not independently valid binary files correlate and fail when combined size exceeds 500,000.
6. `big.part-1-of-3.json`, `big.part-2-of-3.json`, and `big.part-3-of-3.json` are evaluated as one family.
7. Missing `part-2` in a `of-3` family fails closed even before size evaluation.
8. Conflicting totals `of-2`/`of-3` fail closed.
9. Duplicate `part-001` names in different directories do not correlate; duplicate indexes in one directory fail closed.
10. Valid gzip chunks with combined compressed size at most 500,000 pass; combined compressed size over 500,000 fails.
11. Spoofed gzip chunks are not treated as compressed.
12. A no-match fixture still demonstrates the matcher executes on at least one positive control, preventing vacuous green.

## Required false-positive controls

The test suite must pin these non-correlations:

- independent paginated API responses (`page1`, `page2`);
- dated evidence series;
- versioned artifacts (`v1`, `v2`);
- numbered but valid independent visual evidence;
- same stem in different directories;
- same stem with different data extensions;
- small explicit chunk families below the combined threshold.

## Output contract

Deterministic machine output should include, sorted lexicographically:

- family key;
- physical file list in chunk order;
- per-file sizes and content classes;
- combined byte count;
- violation reason;
- whether failure is size-based or metadata/fail-closed.

Suggested summary line:

```text
artifact chunk scan passed: <n> high-confidence chunk families inspected, <m> tracked evidence files enumerated, zero violations
```

Failure output must name exact files and the smallest safe remediation: gzip or compact the logical artifact into a compliant structured extract; do not merely rename chunks.

## Examples

Violation:

```text
lane-evidence/example/raw-scan.part-001.json  300000 text
lane-evidence/example/raw-scan.part-002.json  300000 text
combinedBytes=600000 reason=combined-text-chunks-over-limit
```

Pass — independent pagination:

```text
lane-evidence/example/runs-page1.json 400000 text
lane-evidence/example/runs-page2.json 400000 text
# no explicit chunk token; no family formed
```

Fail closed:

```text
lane-evidence/example/report.part-1-of-3.json
lane-evidence/example/report.part-3-of-3.json
# missing declared part 2; violation even if combined size is small
```

## Residual risk requiring explicit acknowledgement

This v1 proposal does not detect arbitrary non-semantic splitting names (`a.json`, `b.json`), content-aware concatenation without explicit naming, tar/zip container splitting without volume naming, or crafted polyglot binary chunks. Those require either stronger content correlation or a policy decision such as per-directory size budgets. The spec therefore reduces common low-effort evasion without claiming complete adversarial closure.
