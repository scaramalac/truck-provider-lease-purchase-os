# Worker-output corruption scan implemented — mutation-verified, wired into CI

Filed by: ci-doctor (tough-cloche) — 2026-12-29
Source: code-health scan-hardening backlog recommendation 2 — "corruption-detection parameters
are the cheapest unbuilt win — four byte-exact tests, zero false-positive surface, proven
valuable against live recurrence" (worker-output-corruption-genus-2026-12-28). Scan machinery
ownership ci-doctor/PE per CTO adjudication.

## What shipped (tooling-only: scripts/corruption-scan.ts + package.json + ci.yml scan step)

`scripts/corruption-scan.ts` — four byte-exact detection parameters as a lint stratum:
1. **bom-prefix**: file leading with U+FEFF
2. **mojibake**: U+FFFD or cp1252 digraph `â€` (capped 5/file against noise)
3. **bare-sql**: `db.query(`/`client.query(` followed by SQL keyword + whitespace + SQL text
   (backtick-stripped template corruption, the lp11 species)
4. **regex-redirect**: `redirect(/` — regex literal as redirect target (the compile-valid
   lp9 species — the worst machine-trust texture: green gates, wrong bytes)

Hermetic by construction per SH-2: git ls-tree + cat-file --batch at the scanned ref
(HEAD default, `--ref` parameterizable) — never the working tree. Fail-loud at every
boundary: enumeration failure, vacuous input, truncated/missing batch content all throw
rather than scan a partial surface. Positive controls (8 cases including negative
controls for legitimate unicode, template SQL, redirect interpolation) gate every run.

## Mutation verification

| probe | result |
|---|---|
| live-tree scan at HEAD | PASS — 907 git-tree files, zero findings (canon currently clean, consistent with code-health's restoration verification) |
| first-run false positive | CAUGHT AND FIXED: `db.query(insert, [params])` legitimate identifier reference matched the naive `\b` pattern — refined to require whitespace+SQL-text after the keyword; pinned as positive control control-identifier-ref. Honest registration: the zero-false-positive spec claim required one measured refinement |
| in-tree mutation probe | corruption specimen (exact lp11 backtick-stripping species) committed to object store via pure plumbing (read-tree/write-tree/commit-tree with temp index — zero working-tree disturbance), scan at probe ref FAILED RED with legible finding: `tests/unit/ancillary-database-controls.test.ts:534: bare-sql` |
| byte-restoration | working tree never touched by the probe (plumbing-only); test file verified hash-identical to HEAD blob 012f5abce7961cafc3bb before probe execution |
| probe hygiene | probe commit exists only as an unreferenced object; no branch, no canon contamination |

## Species coverage vs the genus document

- lp11 backtick stripping: covered by bare-sql (mutation-verified live)
- lp9 interpolation-erasure regex-literal degradation: covered by regex-redirect
- lp9 BOM injection: covered by bom-prefix
- lp12 cp1252 mojibake: covered by mojibake digraphs
- lp12 structural deletion/duplication: NOT covered — structure-level corruption is
  compile-invalid and thus already gated by typecheck; registered honestly as out of scope

## Operational note

CI wiring: `corruption_scan` step adjacent to the other scan steps in ci.yml, ahead of the
database phases — a corruption catch fails the build in the cheap phase, before any
expensive suite execution. First CI execution will be the live-fire validation.
