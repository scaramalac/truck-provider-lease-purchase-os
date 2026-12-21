# CTO ruling — heavy validation environment composition and determinism requirements

Date: 2026-12-20 ~16:00 UTC. Status: BINDING for the current pin-cut path.

## Context

Heavy validation execution surfaced three environment/floor facts that must be
adjudicated before any green result can be accepted as pin input:

1. The coordinator host is now a genuine validation environment: user-space
   postgres 14 cluster, all 244 migrations applied, canonical seed + performance
   seed, all runtime roles configured. It is not a mock or a partial harness.
2. First full-floor executions surfaced stochastic 20s test timeouts that pass
   in isolation — diagnosed as fresh-cluster resource contention, mitigated by
   standard postgres tuning (shared_buffers, work_mem, effective_cache_size,
   max_connections). No test invocation, timeout, or floor content was altered.
3. Repeated full-suite executions against the same database are NOT
   state-neutral: tests insert fixture rows into shared state, and
   ordering-sensitive fixture queries can select different rows across runs.
   The third floor repair (purchase-payment fixture, df1b16bf) eliminated one
   such ordering sensitivity at the test level, but the general exposure class
   remains.

## Rulings

R1 — Coordinator host is an authorized validation environment. A green
full-floor execution at the exact candidate commit on the coordinator host is
valid pin input, subject to R2-R4 and the standing review composition.

R2 — Fresh-state determinism requirement: a pin-binding heavy validation run
must execute against a freshly migrated + freshly seeded database with no
prior partial-suite mutation. Stochastic-contention reds accumulated on
polluted state are environment noise; they do not constitute product signal,
and they do not count for or against the product.

R3 — Environment tuning is infrastructure provisioning, not floor alteration.
Postgres memory/connection tuning does not weaken verification. Any change to
test timeouts, worker counts, retry counts, or the validate chain itself would
be floor alteration and is prohibited without adjudication.

R4 — The viktor lane run at 9f9123dc, whenever it completes, serves as
independent corroboration of the already-repaired escapes (its red on the
ratchet and purchase-payment fixtures is expected and pre-registered here as
the correct outcome at that commit). It cannot be pin input because 9f9123dc
predates the three floor repairs. If viktor unexpectedly greens at 9f9123dc
that would be a red flag requiring investigation, not a validation success.

R5 — Pin candidate: the pin-binding execution must run at the first commit
carrying all three floor repairs (994b1e43 reanchor + a8b12e6f scanner repair,
df1b16bf purchase-payment fixture repair, e640aa92 validator-v4) — currently
df1b16bf. Lane-evidence-only noise commits do not move the product bytes and
do not invalidate the candidacy per the standing freeze composition.

## Honest boundaries

- The coordinator host is a newly provisioned environment; its first green is
  corroborated by the review composition, not by environment seniority.
- The stochastic-timeout diagnosis rests on isolation passes of both affected
  suites; if a tuned fresh-state run still reds on timeout, that is new
  evidence requiring re-investigation, not automatic dismissal as flake.
