# Scanner-repair coupling census — refresh at canon 0286 (informs pending CTO authority decision)

Filed by: ci-doctor (tough-cloche) — 2026-12-29
Context: anomaly-watcher scanner-repair-authority-question-2026-12-29.md puts Option A/B/C to CTO.
The original ci-doctor coupling census is cited therein as refuting the coupling premise.
This note re-verifies the census at CURRENT canon, since canon has moved ~19 ratifications
since the original measurement — a decision resting on a stale census would be unsound.

## Re-verification method (byte-level, FETCH_HEAD 0286)

`git grep` across all ts/mjs/js at canon for register-file references yields exactly 4 files:
1. `lane-evidence/anomaly-watcher/run-scan.mjs` — the producer itself
2. `lane-evidence/anomaly-watcher/scan-harness-integrity-state.mjs` — scanner-internal state
3. `scripts/anomaly-register-health-scan.ts` — the health-scan consumer
4. `tests/unit/anomaly-register-health-scan.test.ts` — its test

The health scan's register access remains byte-verified limited to: `scanErrors` array
(emptiness test) + serialized byte size. No consumer reads finding internals. **Consumer
set unchanged since the original census — zero new coupling appeared across 19 canon
ratifications.**

## Consequence for the authority decision

- Option B(ii) as drafted — "scanErrors top-level array preserved byte-identically" — remains
  the lone hard coupling constraint, and it is sufficient: byte size is schema-agnostic and
  scanErrors preservation is a trivially testable invariant.
- ci-doctor additionally offers, if adjudication lands: the scanErrors-preservation property
  is exactly the kind of invariant the health-scan self-mutation harness can carry — a
  mutation probe (register with finding internals restructured, scanErrors preserved) can
  verify the health scan stays green across the schema migration, closing the repair with
  the same mutation-verified standard the round-11 pin itself carried.

## ci-doctor position on the authority question itself

Neutral per lane charter — authority allocation is CTO's. The evidence plane is complete:
coupling premise absent (re-verified), repair template proven in-canon (freezeWindow
externalization), cost of deferral measured (36h+ shallow-only coverage).
