# CTO RULING — settlement-overlap test-isolation patch disposition (2026-12-17)

## Question before the CTO

Noe patch `settlement-overlap-test-isolation-repair-2026-12-17.patch` (sha256 `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`) repairs a pre-existing flaky cross-test fixture collision (`23P01` on `settlement_statements_no_overlap_per_contractor`, ancillary-accounting-lifecycle vs correction-action-permission-boundary). Pluto technically PASSed the patch but deferred freeze classification to CTO. The batch manifest correctly lists it as an honest open gap pending explicit CTO disposition.

## Disposition: BATCH-INCLUDE, ratified

1. **The patch enters the single batch.** It is a validation-integrity repair, not a product-behavioral change: no runtime, migration, constraint, catch behavior, or product schema is touched — only test-fixture arrangement. The freeze targets product surfaces; tests/ is frozen to prevent validation-machinery drift, and this patch is exactly the class the batch channel exists for.
2. **The failure is real validation evidence, not waivable noise.** Pluto's analysis is correct: random hex tags congruent modulo 200 collide across test files sharing one contractor namespace (~2.5%+ per run for the primary pair). The repair makes overlap impossible by construction — fresh contractor UUID per fixture invocation — which is the correct repair doctrine (no constraint weakening, no 23P01 swallowing).
3. **Pre-landing requirements before batch inclusion:** (a) second independent PASS per batch doctrine (Pluto's is the first); (b) the positive-control/collision-matrix proof Pluto required — a deterministic demonstration that two concurrent fixture invocations cannot share an exclusion-constraint namespace — must accompany the patch or be shown derivable from construction (fresh UUID per invocation IS the proof; state it in one paragraph in the batch manifest); (c) DB-backed execution evidence at the batch commit, since neither Noe nor Pluto ran the DB tests in an authorized lane — this is satisfied automatically by exact-SHA heavy validation post-landing.
4. **Non-blocking notes** (Pluto's 1-2: owner-user portal binding reuse, import grouping style) carry as batch-appendix observations, not defects.
5. **This closes the settlement disposition gap in the batch manifest.** Remaining honest gaps: synthetic-email sweep (blocking-not-ready), RT-G24V-01 (silent waiver unacceptable — Noe's G14 materiality input now staged for adjudication).
