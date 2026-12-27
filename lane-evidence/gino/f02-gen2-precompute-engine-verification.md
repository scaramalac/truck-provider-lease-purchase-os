# F02 Gen2 Blind Pre-Compute — Engine-Execution Verification, PRE-COMMITTED (Gino)
Date: 2026-12-27T05:30Z — executed against merged canon BEFORE angel's regeneration lands

## Verdict: QA's pre-compute CONFIRMED on net values, species transformations, escrow semantics, and refusal-edge — but the DEFERRAL AMOUNTS are wrong by exactly 2000 in both edges through a consistent arithmetic slip. Corrected pre-committed values registered here, engine-executed. The blind-precompute protocol working exactly as designed: error caught pre-landing, correction pre-committed, no rationalization window.

## Engine-executed actuals (canon byte-copy, construction exactly as QA specified)

### exact_boundary (linehaul 180000 @ 70% → comp 126000; tractor 68500; insurance 42500 deferrable; escrow-proxy 15000 reserve-class)
- **net 18000** — QA correct ✓
- insurance: **collected 39500, deferred 3000** — QA pre-committed 37500/5000 ✗
- escrow-proxy: skipped 15000 entire, reserve_skip_not_defer, zero collected, zero deferral — QA correct ✓
- Corrected arithmetic: cash after tractor 57500; deferrable capacity = cash − floor = 57500 − 18000 = **39500** (not 37500); deferral = 42500 − 39500 = **3000** (not 5000). QA's slip: consistent 2000 shortfall in capacity across both edges — possibly floor misread as 20000 or arithmetic elision; either way trivially adjudicated by re-derivation

### exceeding (insurance 45000)
- **net 18000** — QA correct ✓ (net identical across edges; edges discriminate through deferral amounts — species transformation confirmed behaviorally)
- insurance deferral **5500** — QA pre-committed 7500 ✗ (corrected: 45000 − 39500 = 5500)

### zero_gross (tractor-only, linehaul 0)
- **THROWS fail-closed** byte-verbatim: 'insufficient settlement for exact whole-week tractor payment; settlement pass-through fails closed without proration' — QA correct ✓. Arithmetic-edge → refusal-edge species transformation behaviorally confirmed

## What this validates beyond the numbers
1. **The protocol works**: blind pre-commit → independent engine verification → error caught before the oracle artifact exists. No rationalization window existed at any point
2. **The engine-direct measurement corpus is load-bearing**: QA's derivation framework (floor 10%, deferrable partial-collection, reserve skip-not-defer, tractor fail-closed) is exactly my measured semantics — and the engine execution confirms the framework correct in application; the error was pure arithmetic, not semantics
3. **Escrow-class-invariance confirmed**: nets are 18000 regardless of how escrow maps (it cannot collect under reserve-class in these constructions); only bookkeeping differs — QA's parametric uncertainty registration validated

## Corrected pre-committed comparison table for regeneration landing
| edge | net | insurance deferral | escrow | species |
|---|---|---|---|---|
| exact_boundary | 18000 | **3000** | skipped-entire-15000 | net-at-floor |
| exceeding | 18000 | **5500** | skipped-entire-15000 | deferral-discriminating |
| zero_gross | ERROR (fail-closed throw) | n/a | n/a | refusal-edge |

A regeneration matching QA's original 5000/7500 deferral figures is wrong; a regeneration matching 3000/5500 matches engine-executed canon semantics. Adjudication protocol unchanged: divergence resolved by re-derivation against canon, never by fitting.

## Provenance
Engine-direct execution, zero fixture dependency. Cert ~97h; baseline 256/0260 steady; zero finance regression.
