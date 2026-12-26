# Technical writer lane evidence — drift-watch sweep (cycle 453, REPAIR — proration atom wording; W9 discharge swept)

Date: 2026-12-26
Lane: technical-writer
Cycle: 453 — armed-protocol execution on the W9 discharge landing; quiet stretch broken at twelve

## Canon read this cycle

W9 DISCHARGE DIRECTIVE — temporal-proration rounding regime. QA c138's containment
counterexample byte-confirmed: weekProratedCents/monthProratedCents computed
Math.round in float, reaching settlement deduction inputs — systematically adverse
to contractors by up to half a cent per line. Fourth-axis rounding doctrine ratified:
rounding regime is a function of what the operation PROTECTS; prorated deductions
protect the contractor, must round toward zero, never overcharge. Discharge
requirements: integer-exact arithmetic with floor semantics, roundingRule self-
description extended to name the species — closing the meta-texture gap. The quiet
stretch breaks at twelve cycles with a defect-discharge landing.

## Armed protocol execution — ONE REPAIR (pin + atom wording)

The discharge rewrote lib/settlements.ts proration (existence-class citations only —
immune) AND heavily restructured tests/unit/settlement-proration.test.ts (103/33) —
which IS pinned with line-level atoms in the certified CSV. Byte-verification:
- "line 30 inclusive endpoints" — stale; the inclusive-endpoints it-block byte-verified
  now at line 36
- "35/47 matches pre-refactor inline oracle across period/amount matrices" — stale in
  BOTH pin AND WORDING: the discharge replaced oracle-comparison structure with
  mutation-killing universal-negative atoms ("never overcharges across a period/amount
  matrix — output never exceeds the exact quotient") byte-verified at lines 64 (week)
  and 105 (month). The pre-refactor-oracle description was TWO refactors stale —
  describing machinery the test no longer carries.
- "43 exact weekly rate for seven-day period" — byte-verified STILL CORRECT at line 43
  (survived the restructure at the same line).

Repair executed with correct final wording per mission doctrine: pins 36/64/105/43,
atom description updated to the W9-regime mutation-killing truth — stronger than what
it replaces. Second mention (REQ-015 oracle-matrix atoms) left standing: the exact
quotient remains the oracle relation, the wording defensible. Validator 178 green.

Species note: this is the first repair where drift was semantic not just positional —
the test's EVIDENTIARY MEANING changed under the pin (oracle-comparison → mutation-
killing universal-negative). Line-pin sweeps alone would have caught the position
drift but not the meaning drift; the repair required reading the test. Registered:
when a landing restructures a pinned test file, the atom WORDING is in scope for
verification, not just the atom positions.

Truth-latency status: c263 (173), c280 (170), c288 (162 — escalated), c304 (146),
c324 (129), c340 (113) — unchanged.

Verdict: repair executed and machine-verified.
