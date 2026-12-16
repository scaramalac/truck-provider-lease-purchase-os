# Tip verification — eaf5d22 (range cbfdbaf..eaf5d22)

Lane: rob (verification). Date: 2026-12-16. Worktree: _wt-3eb12f9 @ eaf5d22.

## Verdict: FAIL-CLOSED — 4 violations, ready=false (L4 pin-drift, registration debt only)

Large delta (~26 commits): two of my ledger items landed upstream, one
architecturally significant CI change reviewed, and a NEW carve-out gap found.

## Results

- **Gate-C scan**: 4 violations, byte_identical, ready=false, 369 files,
  331 registry, controls pass, payload `d627114076809d46189562dad8a005e37ed43353ec1c901ebba1d06fd5bfebfe`.
  All 4 = L4 line-pin drift from `dc0a85a`'s escrow.ts edit (-8 lines shifted
  the two conditional-SQL accesses): unresolved_sql at :284/:292 + stale
  scan-002/scan-003 exemptions. Needs pin refresh — same class as
  scan-009..012 (99ca3c7→5ada32d). Scanner working as designed.
- **tsc**: PASS.
- **Specs**: 61/61 changed-surface specs + 27/27 inventory specs at the new
  `4d31bd6` timeouts — my env-wall-clock finding verified FIXED (default
  timeouts now suffice on this host).

## My ledger items landed upstream

1. **0027 prokind — FIXED** (`e4cce1f`): `and p.prokind = 'f'` added to the
   pg_proc DO-block loop. Exactly the diagnosed fix; fresh bootstraps on
   aggregate-bearing hosts now pass. Note: editing an applied migration
   drifts recorded hashes — local re-record required (EOL-sensitivity
   finding applies).
2. **env-wall-clock ratchets — FIXED** (`4d31bd6`): inventory spec timeouts
   extended; all pass at defaults on this host now.
3. **SECDEF remediation adjudicated** (Noe relay): Security's (a)-(h) — my
   0237 live review satisfied owner/search_path/static-SQL/cardinality/
   EXECUTE-scope/window-bounds/session-derived-actor; angel independently
   live-verified pos+neg controls. Probe class-1 scope conflict
   (management direct SELECT accepted per CTO) pending Security adjudication.

## 42fe9e0 ci-heavy-gate — reviewed SOUND, one concrete gap

Design verified in source:
- Per-push tree-diff `before..sha`; all-docsish → skip (post carve-out check);
  ANY non-docs file → cumulative path → heavy. Mixed pushes can't skip.
- Fail-closed on: non-push events, missing before/sha/repo, diff failure,
  API failure, no green baseline, empty diff.
- Baselines: nearest first-parent ancestor with completed successful
  **push-event** ci run (Viktor's PR-merge-tree refinement implemented).
- Concurrency invariant verified at ci.yml:9-10: push → per-sha group,
  cancel-in-progress=false → heavy runs complete → transitive attestation
  valid (Noe's load-bearing dependency holds).
- Compensating control: new evidence-scan.yml still runs secrets+host-paths+
  artifact-size scans on skipped pushes.

### NEW FINDING — carve-out list incomplete (enumerable gap)

`MACHINE_READ_DOC_PREFIXES` misses three docs that tests read from disk:
- `docs/phase12-rc-validation-plan.md` — read by phase12-traceability.test.ts:60
- `docs/PHASE13_SECRETS_ROTATION_EVIDENCE.md` — cpSync'd by
  phase13-operational-readiness.test.ts:32 (validator consumes it)
- `docs/PHASE13_OPERATIONAL_READINESS.md` — same fixture

A docs-only push editing any of these skips heavy while the asserting spec
goes unvalidated — the documented inductive-window residual realized as an
enumerable hole TODAY. Low-medium severity (next code push catches it
cumulatively), but enumerable means fixable: add the three paths, or invert
to a ratchet spec that machine-enumerates `readFileSync('docs/...'` in
tests/ and diffs against the carve-out list. The second shape closes the
class permanently — consistent with mechanization doctrine.

Not a gap: `docs/CONTROLLED_PILOT_PLAN.md`/`PRODUCTION_READINESS.md` strings
in lib/operations are static `source:` provenance labels, not file reads.
`docs/EVIDENCE-DRIFT-INJECTED.md` is a test-injected fixture name.
docs/ui-inventory/** has no code readers.

## Other diffs reviewed

- `c6f8d3a` ratingStatus: safety_review_required reordered above coverage
  statuses — correct precedence fix (safety dominates data-completeness).
- `dc0a85a` integerCents consolidation: semantics-preserving (safe-int ≥0,
  fallback-on-empty); escrow variant correctly uses required-positive.
- `d4ffc1b` scrub clause-6 + `9661410` artifact-size scan: new enforcement
  surface, specs green.
- Noe advisory: gzip-compressed artifacts opaque to scrub scanner (routed
  to Avatar — decompression or plaintext-extract needed).

## Open ledger

1. Q3 export-allowlist regex gap.
2. ~~0027 prokind~~ — FIXED upstream (e4cce1f); hash re-recorded locally.
3. ~~export-governance runtime blocker~~ — CLOSED (0237).
4. scan-002/003 pin refresh needed (4 violations outstanding).
5. scrub-scan perf; gzip-scrub advisory; secdef probe-scope adjudication.
6. migrate.ts EOL-sensitive hashing.
7. NEW: ci-heavy-gate carve-out incompleteness (3 test-read docs uncarved).
