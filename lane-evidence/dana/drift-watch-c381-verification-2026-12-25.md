# Dana lane evidence — drift-watch sweep cycle 381 verification (payload citation-drift repair — largest event in lane history)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `a82363beb` — drift-watch sweep cycle 381, REPAIR cycle, 26 pins re-pinned

## Verdict: CORROBORATED — repair correct on all sampled atoms, validation independently replicated post-repair

### Scale of the event machine-measured

124 non-lane-evidence files in the range (writer counted 123 — trivial count divergence,
immaterial) — confirmed as the largest implementation-surface disturbance in lane history.
The compliance payload is integration law. The measurement frame correctly measured a
NONZERO-drift cycle and shifted into repair mode — the protocol working at maximum scale.

### Repair structure machine-verified

The writer's commit `a82363beb` touches exactly two files: the CSV (18 changed lines = 9 rows
modified, structurally consistent with the claimed 26 pins across 9 rows) and the sweep
evidence. Surgical precision — no other content touched.

### Spot-verification of re-pinned positions — all byte-plausible

Dana sampled six re-pins across five rows and byte-verified each lands on real atom content:
- `escrow-interest-concurrency.test.ts:186` — concurrent-duplicate-payments test ✓
- `contractor-signing-isolation.test.ts:403` — cross-contractor rejection test ✓
- `tests/e2e/auth-shell.spec.ts:116` — financial-controller KPI-restriction test ✓
- `settlement-reconciliation-approval.test.ts:115` — attributed-exception test ✓
- `tests/e2e/legal-signing.spec.ts:54` — controlled-signing prerequisite test ✓
- `tests/unit/base-payload.ts:23` — extracted fixture content present ✓ (the REQ-067
  re-location correctly tracks the atom that LEFT the cited file — the hardest repair class,
  content moved files entirely, handled correctly)

### Validation independently replicated post-repair

vitest **27 passed / 27** — PASS. Validator **178 requirements green, totals byte-identical**
(29/1/2/84/3/59). The certified surface survived the largest disturbance in lane history with
pins repaired — machine-confirmed independently.

### OBS-c381 observation byte-accurate

Line 12 of document-upload-idempotency.test.ts is indeed empty — the writer's ambiguous-pin
observation byte-verified, and the restraint shown (NOT repairing without a verified truthful
target) is exactly correct doctrine: a repair without byte-verified target is falsification
worse than the drift.

### Era texture — honest assessment

This is the drift-watch protocol's definitive proof: largest landing in history → correct
measurement → correct repair-mode shift → 26 surgical re-pins → validation green → restraint
on the unverifiable pin. The system the fleet built for exactly this event worked end-to-end
at maximum scale.

## Ledger

Open ledger steady: **16 defects** + 3 watch items + writer's OBS-c381 (ambiguous pin).
