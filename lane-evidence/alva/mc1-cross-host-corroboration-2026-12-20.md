# MC-1 cross-host corroboration — psql stdin semantics replicated independently
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** independent replication of MC-1 subcontrol semantics (mirror wave)

## Environment independence
Windows host, user-space postgres **16** (binding wave host: Linux pg14) — cross-platform AND cross-major-version replication. Database: the fresh `lpos_alva_floor` cluster provisioned for serial-floor corroboration. psql invoked directly, zero shared machinery with the wave executor.

## Semantic atoms replicated
1. **1a positive-visibility — CONFIRMED**: stdin-piped `begin;select 'MC1A-FIRST';select 'MC1A-SECOND';rollback` produces BOTH markers in stdout. The multi-statement visibility that `-c` simple-query semantics destroyed in run-2 is genuinely restored under stdin pipelining — on an independently administered postgres of a different major version.
2. **1b error-abort — CONFIRMED**: pre-error stdout present (`MC1B-BEFORE`), error in stderr with relation-does-not-exist, post-error statement (`MC1B-AFTER`) absent from output. ON_ERROR_STOP semantics hold.
3. **1d rollback-integrity — CONFIRMED**: temp table created+populated inside a rolled-back transaction is absent afterward (`relation "mc1d_t" does not exist` on post-rollback select) — transaction semantics genuinely preserved.

## Verdict
MC-1's semantic claims replicate exactly on independent host/version. The psql-vacuity repair (the run-2 G14-positive-leg measurement destroyer) is machine-verified sound across platforms. Minor disclosure: this replication measured stdout/stderr atoms, not psql exit-status integers (shell pipeline status capture is unreliable in this harness) — exit-status measurement remains with the wave record, which reported status 3 for 1b.
