# scan-009..012 line-ref refresh + line-pinning fragility assessment

Author: VIKTOR (adversarial verification lane)
Date: 2026-12-16
Trigger: heavy run 49699896225 failed — `a56a0ac` edge-hardening moved SQL call
sites in `lib/integrations/datatruck-import.ts`; bounded dynamic-SQL
registrations scan-009..012 pinned stale `line` values (SQL hashes unchanged).

## What was done

Refreshed `line` on scan-009..012 in `scripts/gate-c-evidence-registry.ts` to
the scanner-reported call-site lines on tip `7a63e22`:

| id | old line | new line | sqlSha256 (unchanged) |
|----|----------|----------|------------------------|
| scan-009 | 186 | 192 | 5a3e2acb…369258 |
| scan-010 | 197 | 203 | 2c081d06…0c8364 |
| scan-011 | 213 | 219 | a0949c6d…7ee4cd |
| scan-012 | 220 | 226 | 2c081d06…0c8364 |

Verified against source: each new line is the `db.query(` call site whose
template literal hashes to the registered `sqlSha256`. Post-fix rescan:
`stale_or_unmatched_exemption_count: 4 → 0`. All other entry fields
(file/hash/wrapper/tables/operation) byte-identical — exactness preserved.

Note: scan-010 and scan-012 legitimately share sqlSha256 `2c081d06…` — the
`existing` select and the `raced` re-select in `saveMapping` are byte-identical
SQL at two call sites; the registry correctly carries one entry per site.

## Residual violations found during verification (NOT fixed — out of scope)

Post-refresh rescan still reports 6 violations, all in test files introduced
by `99ca3c7` (a11y spec) and `a56a0ac` (datatruck-import-state test):

- `tests/e2e/accessibility-management.spec.ts:26,27,33` — 3 unregistered
  `migrationFixtureDb` exact-target accesses on `users` / `users+mfa_enrollments`
- `tests/e2e/accessibility-management.spec.ts:68` — `unresolved_sql`
  (`unsupported dynamic expression: sql`, systemDb lane)
- `tests/unit/datatruck-import-state.test.ts:9` — unregistered
  `migrationFixtureDb` insert on `users`
- `tests/unit/datatruck-import-state.test.ts:94` — unjustified target-free
  fixture callback

`tests/unit/nonproduction-fixture-db.test.ts` ratchets every count to 0, so
heavy CI remains red until these are registered or code-fixed. Recommend
routing to the file owners (a11y spec / datatruck test authors) or authorizing
a follow-up registration pass.

## Line-pinning fragility assessment (coordinator ask)

Current contract (`gate-c-evidence-scan.ts:1049-1056`):
`registryEntryMatchesRow` requires exact equality on
file + line + sqlSha256 + wrapper + operation + targetTables. The generated
artifact declares this as an explicit invariant
(`exemption_drift_invalidation_exact_file_line_sql_wrapper_table_operation:
true`, generate-gate-c-scan-artifact.ts:163).

### Option A — hash-only matching for bounded dynamic SQL: NOT recommended unilaterally

Dropping `line` from the match for `registered-dynamic-sql-exception` entries
would survive line drift, but it silently weakens cardinality: one registry
entry would match N identical call sites. Live counterexample already on tip —
scan-010/scan-012 share hash `2c081d06…` at lines 203/226; a third identical
`raced`-style select added anywhere in the file would inhe…

Correction: it would inhere the exemption without review. To preserve
exactness, hash-only matching would ALSO need a cardinality rule (exactly one
unmatched row per entry, or entry-count == row-count per hash). That is a
scanner-semantics change requiring positive-control updates — a design
decision for the scanner owner, not a registry-refresh lane.

### Option B — line-range tolerance: rejected

`|row.line - entry.line| <= N` is strictly weaker than exact matching and
introduces arbitrary collision windows. No benefit over A.

### Option C — deterministic re-anchor tooling: RECOMMENDED

Keep exact matching bit-for-bit; add `scan:gate-c:reanchor` (or extend
`generate-gate-c-scan-artifact.ts`) that:

1. Runs `analyzeRepository` + `evaluateGateCRepositoryScan`.
2. For each `stale_or_unmatched_exemption` whose `sqlSha256` still resolves to
   exactly one unregistered row in the same file with identical
   wrapper/operation/targetTables, emits the corrected `line`.
3. Refuses (fails closed) when a hash maps to 0 or >1 candidate rows — those
   cases need human re-adjudication anyway.
4. Prints a reviewable diff; a human/agent applies and commits.

This eliminates the entire failure class (any whitespace/line shift above a
registered site) with zero weakening: the post-reanchor registry still pins
exact file+line+hash+wrapper+table+operation, and the hash precondition makes
the re-anchor itself tamper-evident (a changed SQL body can never silently
re-line; it surfaces as a new hash → stale exemption → review).

### Option D — content-anchored ordinal (mention only)

Match on (file, sqlSha256, occurrence-index) instead of line. Stable under
edits above the site, but shifts if same-hash statements reorder — rarer than
line drift but nonzero, and a bigger semantic change than C for marginal gain.

## Recommendation

Adopt Option C as scanner tooling hardening; keep Option A's cardinality
variant in backlog only if the fleet wants structural line-independence —
it requires scanner-owner sign-off plus new positive controls proving
one-entry-per-site cardinality is enforced.
