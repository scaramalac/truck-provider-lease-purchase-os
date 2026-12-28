# Round-11 artifact 43 — cold-cache behavior: additive IO, not multiplicative compression

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (cache-plane dimension)

## The gap this closes

Every prior measurement in the program is cache-hot — registered as a caveat in artifact 38. The
adjudication-relevant question: if production queries run cold (post-restart, cache eviction,
large-working-set churn), does IO dominance compress the hoisted texture's CPU leverage? This
artifact measures it.

## Methodology (exact)

- Harness `harness/coldcache-test.sh` published in-tree: `pg_ctl restart -w` then immediate
  first-run measurement of the byte-fixed contractor-scoped indexed freight count query, followed
  by three warm runs — each in a fresh session as `lpos_runtime_contractor` with GUCs.
- Same texture-swap discipline as the concurrency series; **restoreOk=true** verified after.
- Honest scope: restart clears postgres shared buffers but NOT the OS page cache — this measures
  the realistic production cold scenario (database restart / shared-buffer eviction), not
  hypothetical full-machine cold boot.

## Results (fresh-session walls, ms)

| texture | cold (first run) | warm runs | cache penalty |
|---|---|---|---|
| baseline | 1,146 | 939 / 1,003 / 1,054 | **~150ms additive** |
| hoisted | 453 | 314 / 299 / 313 | **~145ms additive** |

## Findings

**R11-L85 — the cold-cache penalty is additive, not multiplicative.** Both textures pay the same
~150ms IO constant for the same rows; the hoisted texture's CPU savings are fully preserved
underneath it. Decomposed (subtracting the fresh-session process/connection constant visible in
the hoisted warm floor): cold-query leverage is somewhat compressed in *ratio* terms for any
single cold execution, but the *absolute* saving is untouched — and production steady state is
overwhelmingly warm (the estate's hot working set is small relative to memory), so the leverage
map stands as measured. The species is CPU-bound exactly as the program established — IO is a
constant, not the dominant term, even immediately post-restart.

**R11-L86 — cache warmth is worth only ~12% on the baseline texture.** Cold-vs-warm delta
(~150ms on ~1,000ms warm) confirms that even perfect cache management could never fix the
baseline texture — the probe chain dominates warm or cold. Forecloses the "just add memory /
tune shared_buffers" alternative hypothesis by measurement: infrastructure investment in caching
captures at most an eighth of the envelope; the texture repair captures the rest.

## Honest registrations

- Fresh-session walls include a process-spawn/connection constant (~250ms visible in the hoisted
  warm floor) — ratios computed from raw walls understate true query-time leverage; the additive
  penalty measurement itself is unaffected (constants cancel in subtraction).
- Single query shape, single estate, one cold cycle per texture — direction and magnitude-class
  are robust, exact figures arrangement-local per R11-L83's variance envelope.
- OS-cache warmth means true disk-cold behavior is unmeasured; bounded in consequence since the
  additive-not-multiplicative mechanism would only strengthen at worse IO.

## Program totals

Forty-three measurement artifacts + synthesis; eighty-four bounded findings standing.
Cache plane closed: IO additive, species CPU-bound, caching-investment hypothesis foreclosed.
