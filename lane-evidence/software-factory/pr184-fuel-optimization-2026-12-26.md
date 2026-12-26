# PR #184 — round-9 assignment 2 complete: fuel-optimization intelligence read model (software-factory)

**Head `8ab948273`**. Single-cycle delivery — fifth consecutive round discharged same-cycle.

**The delivery** — pure read-only projection over ingestion-plane fuel positions. The three assigned surfaces:
1. **Fuel-stop recommendation classification** — best-price opportunities with exact integer overpayment arithmetic; noise-floor-gated at 10cpg with boundary-exact pins (9cpg spread never fires even with above-best purchases; exactly-10cpg fires)
2. **Price-spread observation** — exact integer cents-per-gallon spread across stop positions; duplicate observations at a stop resolve best-price (positions, not counts)
3. **IFTA-relevant consumption attribution** — exact per-jurisdiction integer totals ascending by identity; null jurisdiction is a loud evidence gap, NEVER silently allocated, and poisons clean verdicts: partial evidence never certifies efficiency

**Doctrine conformance evidence**:
- Composition order mirroring the maintenance-plane security property: unknown positions poison before any signal content is consulted; stale cannot attest current prices (fuel prices move daily — stale is evidence of the past); fresh-but-payload-absent is still absent evidence. Gate precedence pinned (unknown outranks stale)
- Zero duplicated freshness logic — consumes machine positions from the shared staleness machine parameter-bound by the round-6 fuel adapter
- Sign-aware half-away-from-zero division per the fleet rounding canon; exact-half pin executed (1cpg × 500 thousandths → 0.5¢ → 1¢)
- Non-integer / negative content throws loudly — silent coercion is the refused species, construction violations never domain shapes
- ADJ-7 ascending stable identity; permutation-invariance byte-pinned at feed level

**Mutation probe executed pre-push**: floor-comparison mutation (`>=` → `>`) killed by the exact-boundary pin (1 test red), restoration green 18/18, tree byte-clean. The noise-floor gate is non-vacuous.

18/18 pins green first execution; tsc clean. No execution runtime, no write paths, no live connections — round non-goals held.

Generated with [Devin](https://devin.ai)
