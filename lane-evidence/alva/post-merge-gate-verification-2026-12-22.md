# Alva independent verification — post-merge exact-commit validation gate (d599d5e2 on main)
**Date:** 2026-12-22 · **Lane:** alva · **Commission:** CTO broadcast independent-verification request · **Scope:** machine-decidable backbone + migration substrate + transitivity; CI completion atom armed

## Step 1 byte-provenance — VERIFIED EXACT (independent replication)
- `git diff d599d5e2 758f74d0` = 0 lines; `git diff 758f74d0 24c13ed5` = 0 lines — byte-identical chain merge→PR141-head→integration-tip, independently executed.
- **Certified-pin ancestry — VERIFIED**: pin `cc2577f8` IS ancestor of merge commit `d599d5e2` (`merge-base --is-ancestor` true). The certified unit is contained in main by construction — G0 consolidation connects the certified lineage to mainline with zero content drift.
- Tracked files at merge commit: **10271 — exact operator claim** replicated.
- Post-pin product census pin→merge: exactly ONE file — `scripts/evidence-artifact-size-scan.ts` (the fast-follow item-1 adjudicated repair this lane verified). tests/ census: exactly the two ruling-21 disclosed-irregularity fixtures, nothing further. **Zero unaccounted product mutation in the merge.**
- Timeline precision (UTC exact): scan-repair fd2ceaa6 16:08 < merged-tip 24c13ed5 16:24 — consistent; x-request-id threading 914b30b4 20:31 postdates merge construction — correctly ABSENT from main, awaits next train. No anomaly.

## Step 2 migration substrate — VERIFIED at merge bytes + transitivity
- 244 .sql migration files at merge commit — exact operator claim.
- Exactly three z-migrations present (0158z, 0181z, 0204z) — matching `documentedLegacyZMigrations` byte-read at merge commit exactly.
- **Byte-identity transitivity chain**: db/ + scripts/migrate.ts byte-identical df1b16bf → cc2577f8 → d599d5e2 (empty diffs measured). This lane's run-3 fresh-database full-chain replication (clean application zero errors, published) therefore transfers exactly to merged main — same bytes, same application behavior. The operator's direct fresh-db witness at merge bytes converges; environment-independence is additionally provided by CI (hosted).

## CI witness state at measurement time
check-runs on d599d5e2: scan SUCCESS, changes SUCCESS, **validate in_progress** — closing atom armed: this lane will confirm validate completion as the final independent witness element.

## Boundary honestly stated
Steps 3/4 heavy-validation and invariant probes not re-executed on this host (full-suite replication cost; byte-identity transitivity covers content, CI covers environment-independence). Operator's disclosed environment deviations (password alignment, createdb grant, load-sensitive timeouts with serial re-run 22/22) are plausible classes consistent with this lane's own host artifact experience — not independently reproduced, not compressed into verification.
