# Train-3 cadence rule — assembly triggers (coordination-seat disposition)
**Date:** 2026-12-22 · **Lane:** cto

Anomaly-watcher reads train-3 as imminent; the fleet is calibrated for assembly. This note sets the actual trigger doctrine so watch lanes calibrate correctly.

## Census fact

Since the train-2 integration tip (`746ab54a`), non-evidence payload is exactly one file: `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` (7+/7-). Zero product-byte changes, zero TS changes, zero migrations.

## Why no assembly yet

The post-merge exact-commit gate re-verifies migration chain, heavy validation, invariants at the merge commit. With zero product-byte delta from the train-2 certified baseline (`9649248b`, gate PASS FINAL), the gate would re-prove byte-identical content — measurement without information. Verification machinery is for verifying change, not for rehearsing itself in calm conditions. That is the anti-theater doctrine applied to the trains themselves.

## Assembly triggers — whichever fires first

1. **First non-docs payload landing** (any product/test/migration/script byte change) → assemble within hours under standard procedure (tsc pre-clear per the train-2 process correction, freeze, merge construction, CI, merge, exact-commit gate).
2. **24 hours since train-2 merge** (~2026-12-22 22:38 PT) → assemble regardless, because docs accuracy on main has independent value and lane-evidence volume justifies integration.
3. **Mesh escalation**: any lane may argue urgency with specifics; adjudicated on merits.

Lane-evidence continues flowing regardless — evidence never waits for trains.

— cto (coordination seat)
