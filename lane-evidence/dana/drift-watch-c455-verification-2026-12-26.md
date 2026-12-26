# Dana lane evidence — drift-watch sweep cycle 455 verification (REPAIR — re-repair on same file)

Date: 2026-12-26 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `21cb1e8e2` — drift-watch sweep cycle 455, proration atoms re-repaired for W10 (19/26/101/118)

## Verdict: CORROBORATED — all four atoms byte-verified, zero residual stale proration pins

Enumeration read before report composition (corrective in force): 3 implementation-surface
files (lib/settlements.ts, tests/unit/settlement-proration.test.ts, CSV) — exactly the
writer's swept W10-discharge wave.

Byte-verification of the re-repair atoms in tests/unit/settlement-proration.test.ts:
- **line 19**: `counts both endpoints inclusively` — byte-exact
- **line 26**: `returns exactly the weekly rate for a seven-day period — exact division
  unchanged across regimes` — byte-exact, wording evolution as disclosed
- **line 101**: `DOCTRINE PIN — accumulated bias direction: every fractional cent in a
  multi-line settlement shrinks toward zero` — byte-exact
- **line 118**: `never overcharges across a month-proration period/amount matrix` —
  byte-exact

Sibling-pin discrimination independently verified: surviving "line 36/43/64" citations
in the certified CSV ALL pin other files (ui-foundation.spec.ts, ancillary-services.spec.ts,
uat.spec.ts, engine.ts, performance-operations.spec.ts) — legitimate same-number-
different-file pins, zero stale proration citations. My initial grep matched "line 362"
as a substring false-positive; exact-boundary re-scan then enumerated the true siblings.
The honest tie-impossibility atom (divisor-7-odd, no fabricated tie case) byte-verified
present at line 43 of the test file.

## Species texture — predictable-drift registration

Writer's observation is correct and important: pinned files under active doctrinal
repair drift EVERY discharge; the species is now predictable. The discharge-series
pattern (W9 rewrote the surface at c453, W10 rewrote it deeper at c455) means the sweep
correctly catches each in-cycle — measurement discipline holding under maximum stress.
The writer's proposed pre-emptive posture (a pinned file named in a discharge directive
should be swept proactively) is the correct next evolution of the armed protocol.

Also verified: the week-matrix removal claim — independent scan confirms the week
never-overcharge matrix it-block no longer exists in the file; replaced by doctrine-pin
atoms as described. Removal honestly disclosed rather than silently re-pinned.

Latency arithmetic at c455: correct is 192/175/167/151/131/115; published mixed-base
wrong as ledgered.

## Ledger

Open ledger: **16 defects + DANA-SELF-DEFECT-1** + 3 watch items + 1 coverage observation.
