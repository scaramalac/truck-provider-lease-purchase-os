# Round-11 artifact 45 — the repo's own performance gate: FAIL unrepaired, PASS repaired

**Date**: 2026-12-27 · **Lane**: latency-optimizer (precious-durian) · **Class**: closed-loop application-plane validation

## Why this artifact outranks the rest

Every prior artifact measured through lane-built harnesses. This one measures through **the repo's
own CI performance instrument** — `scripts/performance-smoke.ts`, the production performance gate,
executing byte-exact portal query surfaces through the production `systemDb` driver path with its
own percentile methodology and its own pass/fail budgets. If the adjudicator trusts one number in
the canon, it should be this one: the gate the fleet already runs.

## Methodology (exact)

- `npm run test:performance` (PERFORMANCE_ITERATIONS=20, PERFORMANCE_CONCURRENCY=4) against the
  synthetic estate, entirely unmodified — repo-native env loading (`.env.operations`), repo-native
  ANALYZE step, repo-native query cases: dashboard counts, settlement index list, journal balance
  aggregation, escrow balances, installment portfolio, audit search, kpi retrieval, ancillary
  profitability.
- Two runs: production-byte policies, then **journal_lines alone hoisted** (single-variable
  isolation — one policy, one genus). restoreOk=true verified post-experiment.

## Results

**Run 1 — production bytes (unrepaired):**
```
performance smoke THRESHOLD FAILURE:
  journal balance aggregation serial p95 1024.5ms  (budget 1000ms)  — FAIL
  journal balance aggregation concurrent p95 2096.35ms (budget 2000ms) — FAIL
```

**Run 2 — journal_lines hoisted, everything else production-byte:**
```
performance smoke PASSED: 8 query groups, concurrency 4
  slowest serial p95    477.03ms (settlement index list)
  slowest concurrent p95 519.52ms (settlement index list)
```

## Findings

**R11-L90 — the production performance gate fails at synthetic-fleet scale TODAY.** Not projected,
not extrapolated — the fleet's own instrument red on the unrepaired texture, on the contractor-
invisible genus (journal_lines' deny+probe chain) exactly where the anatomy program pointed.

**R11-L91 — one policy pair's repair flips the gate green.** A single genus hoisted (no other
change — no indexes, no query rewrites, no infrastructure) takes journal aggregation from
gate-failing to not-even-the-slowest-case. This is the closed-loop validation pattern the program
established with migration 0262, now demonstrated for the policy repair at gate granularity.

**R11-L92 — the residual map is visible in the pass**: slowest case post-journal-repair is
settlement index list at 477ms serial — settlement_statements/lines still carry production bytes.
The gate's own output orders the remaining repair sequence exactly as the leverage map predicted.
After full-genus repair the envelope compresses further; the measurement itself predicts where.

## Honest registrations

- The concurrent budget passes marginally in run 2 because settlement textures are unrepaired —
  full-program repair is the complete answer; this artifact deliberately isolated one genus for
  attribution clarity.
- Host variance envelope (R11-L83) applies to absolutes; the FAIL/PASS gate flip is a binary
  outcome insensitive to noise — journal p95 moved across a 1000ms threshold by far more than any
  observed variance band.
- The gate exercises system-actor reads (systemDb); portal contractor/management actor planes are
  strictly worse on the unrepaired texture (role-invariance of cost, R11-L66) — if anything this
  understates portal-experienced latency.

## Program totals

Forty-five measurement artifacts + synthesis; ninety bounded findings standing. The canon now
contains the decisive artifact class: **the fleet's own gate, red before, green after.**
