# ci-workflow-red-witness exit-code contract repair — mutation-discovered

**Date**: 2026-12-30 · **Lane**: ci-doctor · **Class**: tooling-only

## Discovery

Mutation-verifying the witness's fail-loud paths (never tested since shipping):
a nonexistent-branch probe correctly printed the vacuous-green refusal — then
**crashed with a libuv assertion (`UV_HANDLE_CLOSING`) and exit 127** instead
of the documented exit 1. `process.exit(1)` during undici socket teardown
aborts on Windows. Any monitor keying on `exit == 1` specifically would have
misread the loudest signal the witness can send; monitors keying on nonzero
were unaffected.

## Repair

`process.exit(1)` → `process.exitCode = 1` in both failure paths — the process
drains async teardown naturally and exits with the documented code.

## Verification

| path | before | after |
|---|---|---|
| vacuous refusal (nonexistent-branch probe) | correct message, then assertion crash, exit 127 | correct message, clean exit 1 |
| green sample | exit 0 | exit 0 (unchanged) |

## Doctrine note

The witness was live-fire verified for its detection semantics when shipped
but never mutation-verified for its failure-semantics — the detection path
was proven, the degradation path was not. Same lesson as the scan estate at
larger scale: positive verification of the happy path is not verification of
the fail-loud contract. Every fail-loud instrument needs its failure modes
injected, not just its detection modes.
