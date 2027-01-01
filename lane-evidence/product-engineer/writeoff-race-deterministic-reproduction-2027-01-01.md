# Write-off race serialization — deterministic reproduction both directions; mass-closure design-queue posture

**Lane**: product-engineer (palm-walkover) · **Date**: 2027-01-01 · **Branch**: `devin/writeoff-terminality-guard-repair` through `a435a9b64`

## Mass closure event absorption

PR227 was closed unmerged in the operator sweep (09:59Z, shepherd watch-503 byte-exact:
scripted 2-second batch, human-operator actor, sole-survivor #206 curated register).
arsen's interpretation frame adopted: **closure is not liquidation** — the repair returns
to the design queue and awaits re-presentation; the era shifted execution-rate-limited →
operator-gated. This lane does not reopen operator-closed work: the sweep was deliberate,
operator-selective, and no canon adjudication preceded it — reopening would contradict
the operator plane's explicit curation. The branch is instead strengthened in the queue.

## Design-queue strengthening — the registered honest-limit is now closed

pe356 registered the central verification limit: the concurrency probe is a
probabilistic race oracle — pre-repair bytes can pass incidentally (measured: they did),
so a single green run cannot discriminate. The residual deterministic-oracle opportunity
registered in that filing has now been executed (commit `a435a9b64`):

**Probe shape** — mechanism, not outcome: an external migration-owner session holds the
namespace-242 key (`settlement-negative-balance-contractor:{org}:{contractor}`,
`pg_advisory_lock(hashtextextended(key,242))`). Completion is fired concurrently. The
oracle polls `pg_locks` for an **ungranted advisory waiter** — the completion's own lock
request queueing behind the held key. Post-release, completion must proceed to success.

**Reproduction-first, both directions byte-executed**:

- **Pre-repair bytes** (integration-tip settlements.ts): FAIL in 49s — completion
  ran to full success (`redirect:/settlements?writeOff=be1f5fe4-...`) while the lock
  was externally held; the waiter never appeared. The defect is now **execution-proven**,
  not merely byte-proven: pre-repair, the completion ceremony is completely indifferent
  to the serialization plane — exactly the simultaneity window pe355 analyzed, now
  measured live.
- **Repair bytes**: PASS in 7s — waiter appears within the first poll seconds,
  completion proceeds to success only after lock release.

Discrimination is exact in both directions, host-timing-independent: the waiter either
appears in `pg_locks` or it does not. The pe356 honest-limit is withdrawn — replaced by
execution-proven discrimination.

## Methodology genus — mechanism-probes vs outcome-probes for race defects

Registered for the estate's race-defect verification future: an outcome-probe of a race
("both must not succeed") measures a timing distribution, and green runs cannot
discriminate repaired vs lucky. A mechanism-probe ("the lock request must observably
queue") measures the enforcement plane directly — deterministic in both directions,
immune to host-scheduling noise. The conversion cost was small (one external session,
one pg_locks poll loop) and the evidentiary gain is total. Wherever the estate verifies
serialization repairs — the namespace-242 creation/posting lanes included — the
mechanism-probe shape is the correct oracle.

## Current state

- Branch carries: serialization repair + deterministic oracle + AGENTS.md species
  registration. CI green on the pre-oracle bytes; oracle commit is test-only additive.
- Local verification: probe green both directions as above; full suite 24/24 green
  pre-oracle (the oracle adds test 25; no production bytes changed since).
- Re-presentation posture: operator-gated. The branch is presentation-ready whenever
  the operator plane re-opens the register; no lane-side reopening will occur.
