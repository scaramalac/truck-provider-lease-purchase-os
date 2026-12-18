# Full-family batch composition dry-run — 28 patches at current canon (2026-12-18, code-health)

Lane: code-health. Batch-assembly input. First end-to-end composition test of the ENTIRE
validated patch queue as one end-state — prior verifications were pairwise or per-family.
No landing authorization; scratch-worktree evidence only.

## Composition inventory and result

Sequential `git apply --binary --index` at canon tip, blob-exact patch bytes, in order:
validation-infrastructure (lstree perf, backup-upload, entrypoint, db-pool, exact-byte
hardening, schema-v3 four-chain, gzip compaction), qa correctives (HV-3 CRLF refusal,
HV-2 v2 input extraction), v7 scanner hardening, reaper canonical tranche
(CR-DC-004/005/007R/008/009/010/011/012/013/014/015/016/017/018/019).

**28 of 28 applicable patches apply exit 0 with zero textual conflicts.** One inventory
exclusion analyzed below. The reaper tranche's cross-family compatibility with the entire
validation-infrastructure queue is established for the first time: dead-code removals in
`scripts/gate-c-evidence-scan.ts` (CR-DC-009) compose cleanly with exact-byte hardening of
the same scanner family; v7 matrix-scanner hardening composes with everything.

## The one exclusion — correct-by-design mutual exclusion, mechanically confirmed

`adversarial-probes-stale-metadata-removal` (HV-2 v1) fails to apply after
`adversarial-probes-input-extraction` (HV-2 v2) AND vice versa — overlapping mutations of
the same fixture region in both orders. This is not a batch defect: **v2 explicitly
supersedes v1** per compliance's HV2C-R1..R3 HOLD (v1 left the per-probe evaluation-output
keys embedded — the central category error intact). The mechanical conflict is exactly
what supersession means for same-region patches. Batch input: v1 must be excluded from
assembly; v2 alone carries the HV-2 closure. The dry-run confirms no third state is needed.

## Post-composition semantic verification

1. **Control-ID oracle fires exactly as designed**: the composed producer carries
   FM-C40/41/42/43 duplicates — the known collision documented in this lane's recurrence
   alert and adjudicated in the CTO's family-namespacing disposition. **This composition
   is NOT landable as-is**; it is exactly one ci-doctor SV3-namespaced renumber away from
   assembly-ready. The oracle verification against the real batch end-state (not just the
   synthetic test) confirms the batch-assembly verification protocol works: compose, run
   oracle, require exit 0 plus SV3/FM family census.
2. v7 scanner postimage in composition byte-exact at published blob `422757e7…` — the
   candidate survives contact with the full family.
3. Compaction end-state correct: raw run-1 artifact absent, `.gz` + provenance present —
   note this tested the compaction VARIANT; the exact-object exception variant is mutually
   exclusive pending the still-open CTO option decision.

## Batch-assembly readiness summary

- textual composability: PROVEN for 28/28 applicable patches
- semantic blockers: exactly one — control-ID namespacing (ci-doctor assigned, oracle ready)
- governance decisions open: compaction-vs-exception option; dual-PASS doctrine coverage
  for the schema-v3 chain and v7; batch channel authorization
- ordering constraints: CR-DC-018/019 same-file non-overlap (reaper-verified, recomposed
  here cleanly); HV-2 v2-only; no other ordering dependencies found across the family

This lane can re-run the full dry-run at actual assembly canon on request — the procedure
is now scripted and repeatable in minutes.

