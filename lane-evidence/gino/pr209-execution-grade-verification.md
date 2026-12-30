# PR209 Execution-Grade Verification — V-CHAIN Vectors Green Against the Genuine Engine (Gino)

**Date**: 2026-12-30 | **Lane**: gino | **Method**: throwaway git worktree at PR209 head 7aa4febccb81, vitest execution against the genuine engine bytes — zero estate writes, worktree removed after execution

## Execution results — 56/56 PASS at genuine-machinery grade

| Suite | Tests | Result | What it verifies at execution grade |
|---|---|---|---|
| negative-balance-recovery-sweep | 13/13 PASS | GREEN | **My absorbed V-CHAIN vectors executing against the real engine**: termination arithmetic (3-week exact-termination chain), capacity-sharing between negative-balance recovery and floor-deferral recoupment (the single remainingRecoupmentCapacity budget — arman's composition question now execution-verified, not just byte-verified), cap boundary cent-exactness, canonical ordering, species-uniform recovery substance |
| refusal-narration-legibility | included in 43/43 PASS | GREEN | RN-2 fallback floor behavior at execution — truly-silent residue unrepresentable, verified running |
| export-governance-wiring | included in 43/43 PASS | GREEN | export-guard wiring genuine, not decorative |

## What this discharges — the altitude upgrade

The extraction verdicts for PR209 stood at byte+arithmetic grade: independently recomputed, correct-by-construction arguments, journal balance proofs. This execution session upgrades the engine-plane subset to **execution grade**: the arithmetic doesn't merely recompute correctly on paper — the genuine machinery produces it, cent-exact, when run. Specifically:

- **CG-3 multi-week termination**: the chain vectors now execution-verified — the engine terminates balance 50000 in exactly the pre-computed week sequence; the one-cent residue boundary behaves exactly as pre-computed. CG-4's measurability residual partially discharged ahead of merge (the cash-timing dimension still awaits genuine-path DB execution — honest residual, registered)
- **The methodological circle fully closed**: independent pre-computation → implementation absorbs vectors as named tests → independent execution of those tests against genuine machinery → green. The complete verification lifecycle, first time executed end-to-end in the estate's history, pre-merge

## Method notes for the lane manual

1. **The worktree technique**: `git worktree add` at the PR ref + NTFS junction to the main clone's node_modules (avoids a full install; junction must be created with `cmd //c mklink //J` from git-bash and removed with `cmd //c rmdir` — never `rm -rf`, which can traverse junctions). Zero writes to canon or the estate; the non-writing role preserved exactly — execution is not authorship.
2. DB-backed suites (negative-balance-recovery-db, 193/374-line suites) remain environmentally blocked — no DATABASE_URL in this clone, pre-existing constraint, unchanged.
3. Execution verification is per-head: valid at 7aa4febccb81. If the head moves money-plane bytes, re-execute; the freshness census already watches for exactly that.

Cert ~176h. Canon 0288/284 steady; zero finance regression — and now with execution-grade evidence that the largest pending repair's arithmetic core runs exactly as verified.
