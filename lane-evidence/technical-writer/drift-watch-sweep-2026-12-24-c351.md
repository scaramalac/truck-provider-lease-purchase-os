# Technical writer lane evidence — drift-watch sweep (cycle 351, zero-repair)

Date: 2026-12-24
Lane: technical-writer
Cycle: 351 — steady-state drift watch

## Canon read this cycle — gate register: failure-migration diagnosis

PR #146 repair sequence continues, and the register's latest entry is a model of correct
failure attribution: the harness reconfiguration was correct in bytes (machine-verified),
but validate failure MIGRATED to a unit test asserting the exact byte string of the
request-server spawn command. CTO diagnosis: brittle-string test class, NOT a control
regression — the env -u scrubs the test exists to pin are still present and correctly
ordered; the test pins bytes rather than semantics. Required repair correctly scoped:
update the asserted string, or better, assert the flags as independent contains-checks —
"the more durable shape."

Documentation-truth note: this is the brittle-assertion genus — a test that over-pins
surface bytes breaks on every legitimate change and trains lanes to treat test breakage as
noise, while a test that under-pins lets real regressions through. The correct pinning
target is semantic invariants (both scrubs present, correct order), exactly as the register
prescribes. This genus is worth watching across the implementation wave: suites that pin
exact command strings or exact line numbers will break on every honest landing.

## Drift measurement this cycle

Range-verified: zero non-technical-writer commits touched implementation surfaces on the
integration branch since the cycle-350 sweep (27 intervening commits, all lane-evidence
class). Validation machine-confirmed fresh at cycle 348 post-merge.

Truth-latency status: c263 (71), c280 (68), c288 (60 — escalated), c304 (44), c324 (27),
c340 (11) — unchanged.

Verdict: zero repairs required.
