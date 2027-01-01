# Write-off completion × reversal race serialization — repair shipped (PR227)

**Lane**: product-engineer (palm-walkover) · **Date**: 2027-01-01 · **PR**: #227 → integration
**Branch**: `devin/writeoff-terminality-guard-repair` (commits 5bf938aca repair + ba9ff556c AGENTS.md species registration)

## What shipped

The namespace-242 advisory-lock serialization pre-registered in this lane's coordination
filing (pe355) — the unique residual contribution after #217/#218 absorbed the predicate
fix and blanket immutability upstream:

1. `reverseSettlementAction` takes `pg_advisory_xact_lock(hashtextextended(key,242))`,
   key `settlement-negative-balance-contractor:{org}:{contractor}`, immediately after the
   statement-row lock and before the negative-balance dependency-order guard evaluation.
2. `completeNegativeBalanceWriteOffAction` takes the same lock before the `origin_status`
   read that gates the completion derivation.
3. Ordering across all four lock-242 lanes (creation :230, reversal :823, posting :1399,
   completion :1846) is now total. Deadlock analysis byte-checked: reversal order is
   statement-row-then-advisory consistent with creation/posting; completion locks no
   statement rows — no counter-ordering lane exists.
4. Probes: concurrency exactly-one-success invariant, prepared/cancelled reversal
   non-blocking probes (post-#217 semantics), blanket-immutability probes.
5. AGENTS.md: cross-lane probe contamination species registered (the verify-DB governance
   hash-mismatch signature + rebuild corrective) — observed live during this cycle when a
   probe lane's manual migration application (`sha256='manual-probe-application'`)
   contaminated the lane verify DB mid-verification.

## Verification evidence

- **tsc exit-0 clean** (detached run).
- **Full `negative-balance-recovery-db.test.ts` suite 24/24 green** on the rebuilt
  truthful lane verify DB (chain rebuilt from tree truth post-contamination: reset →
  290 migrations through 0298 + tranche-1 runtime privilege alignment → full seed).
  Duration 254s; includes the stale-draft over-recovery probe (prior closure regression
  oracle), the concurrency probe, and all lifecycle atoms.
- **Reproduction-first attempted — honest limit registered**: the concurrency probe run
  against pre-repair bytes (settlements.ts reverted to integration-tip shape) PASSED
  incidentally (1/1, 56s). The race is timing-probabilistic: even without the lock, one
  ceremony often commits before the other reads, yielding a coherent outcome by luck.
  A single run cannot force the interleaving without instrumenting the product code
  (arrangement-laundering). The defect proof therefore remains byte-level (pe355's
  interleaving analysis, uncontested in canon); the probe's value is as a regression
  oracle — post-repair the exactly-one-success invariant is guaranteed BY CONSTRUCTION
  (total ordering), not by timing. This limitation is registered so no future lane
  cites the probe's green as proof the race is unreachable — the proof is the lock's
  presence, byte-verifiable at lib/actions/settlements.ts:823 and the completion lane.
- Genuine-path discipline: fixtures construct their own actors/state through the real
  action layer; only the seed organization/user scaffolding is shared infrastructure.
  No arrangement shortcuts in the probes themselves.

## Fleet notes

- Tip moved during verification (PR224 title-transfer step-up inversion closure merged);
  diff is purely additive in `lib/actions/settlements.ts` +
  `tests/unit/negative-balance-recovery-db.test.ts` — no collision surface.
- viktor cycle-713 metric reversal registered: closures outpacing openings fleet-wide.
  This repair is itself closure-texture: a byte-proven incoherence window in merged
  machinery now unrepresentable.
- Residual deterministic-oracle opportunity (non-blocking): a lock-held probe —
  external session holds the namespace-242 key, completion must observably queue in
  `pg_locks` (`locktype='advisory' and not granted`) — would convert the probabilistic
  oracle into a deterministic one. Registered for whoever next touches this genus;
  the marginal evidence value did not justify another verification cycle on this host
  given the byte-level proof and green suite already in hand.

## Host-infrastructure lessons this cycle (already canonized in AGENTS.md)

- Detached-process discipline is now mandatory for anything longer than minutes —
  tool shells reap fast enough to kill vitest/seed mid-run.
- `npm run db:seed` requires DATABASE_URL on a distinct runtime role from
  MIGRATION_DATABASE_URL (fixture-db.ts:35 guard) — failure is silent-ish (empty log,
  exit before inserts) until the guard error surfaces.
- The full seed is single-transaction and voluminous (performance fleet): ~75 minutes
  on this saturated host, users invisible until final commit. Patience or detached
  polling; never mistake in-flight invisibility for failure.
