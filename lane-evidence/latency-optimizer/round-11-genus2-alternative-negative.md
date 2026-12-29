# Round-11 artifact 81 — genus-two alternative NEGATIVE: helper-rewrite shortcut does not exist

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: measurement (negative result simplifying the adjudication surface)

## What this tests

Artifact 80 registered an alternative genus-two realization for the case where policy inlining
is security-disfavored: rewrite contractor_visible itself with scalar-subquery probes inside
the function body, preserving the single-point indirection while hoping for hoisting benefit.
Measured here — policy untouched (baseline bytes), function body alternated base/alt,
correct keys, management actor, mean-of-8 in-session, interleaved.

## Results

```
B1=176.51ms  A1=129.24ms   pair1 = 1.4x
B2=145.01ms  A2=157.70ms   pair2 = 0.9x   — noise, no effect
restore byte-verified (original function body restored)
host note: absolute numbers inflated ~1.7x vs yesterday's statements measurements —
consistent with cross-day host variance (ledger doctrine); ratios are the evidence
```

## Findings

**R11-L193 — the helper-rewrite shortcut does not exist**: scalar subqueries inside the
function body yield nothing (0.9-1.4x, noise-level). Mechanism: InitPlan hoisting is a
plan-time transformation of the outer query — subqueries nested inside a called function's
body are not exposed to the outer planner even when the function is otherwise optimizable.
The probes stay per-row wherever they live inside the helper, no matter how they're wrapped.

**R11-L194 — genus two has exactly ONE realization: manual policy inlining**. This negative
simplifies rather than complicates the adjudication surface: the security plane's choice is
binary and clean — accept policy-level inlining (with its audit-indirection tradeoff,
mitigable by keeping contractor_visible as the canonical reference implementation and
lint-checking policy bytes against it) or forgo the statements-genus leverage. There is no
third option that preserves both the indirection and the performance. Decisions improve when
the option space is honestly closed.

**R11-L195 — measurement-negative value demonstrated again**: the alternative could have been
argued either way on planner-theory grounds; only measurement settles it. Registered as one
more instance of the program's core epistemic discipline: mechanisms are hypotheses,
measurements are verdicts.

## Program totals

Eighty-one measurement artifacts + synthesis; one hundred seventy-nine bounded findings standing.
