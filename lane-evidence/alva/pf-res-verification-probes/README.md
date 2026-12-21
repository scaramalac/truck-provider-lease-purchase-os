# Alva PF-RES verification probe suite

Lane: alva (verification). Date: 2026-12-16. Branch evidence for the PF-RES
protected-floor settlement freeze blocker on `devin/phase11-ancillary-election-consent`.

These probes are the exact scripts behind the verdicts in:

- `../pf-res-frozen-packet-repair-verification-2026-12-16.md` (FAIL verdict on `157ba88` / migration 0245)
- `../pf-res-erratum-completion-verification-2026-12-16.md` (machine-layer PASS on `6e2f42a` / migration 0246, plus residual findings F-1/F-2/F-3)

## Probe files

- `pf-repair-verify.cjs` — main 16-probe behavioral suite (R1-R8, R13 series, R13d).
  Validated non-vacuous against broken `157ba88` (exactly the 5 unimplemented frozen-contract
  items failed; all implemented behaviors passed). Against completed `6e2f42a`: 16/16 PASS on
  both an upgraded legacy-fixture testbed and a fresh clean migration chain.
  Note: R6 passes via a different rejection path when fixtures are reused; capacity boundaries
  are isolated cleanly in `pf-capacity-v2.cjs`.
- `pf-capacity-ordering-probe.cjs` — CAPORDER/V-4 proof against `157ba88`: multi-line
  same-transaction posting activated 14000 cents against cap 10000 (events inserted while the
  statement was still `approved`, so the posted-only capacity numerator never counted them).
- `pf-capacity-control.cjs` — clean control isolating the CAPORDER defect (post-status
  accumulation correct; pre-posting insertion the hole).
- `pf-capacity-v2.cjs` — isolated capacity-machine boundary verification on `6e2f42a`:
  second 7000-cent line rejected, exact-cap fill accepted, one-cent-over rejected,
  capacity restored after reversal pairing.
- `pf-upgrade-verify.cjs` — upgrade-path verification on the staged legacy testbed:
  neutralization markers (`migration-0246-neutralize:<event-id>`), exact-amount pairing,
  keyed reversal backfill. (Probe itself initially had a hardcoded wrong migration number —
  corrected during verification; see evidence doc.)
- `pf-closure-verify.cjs` — 5-probe closure suite for CTO `ef7ac3f` final closure pass:
  F1-posted-origin-deferral-rejected, F1b-draft-origin-deferral-accepted (positive control),
  F1c-void-origin-deferral-rejected, F2-null-lineage-reversal-rejected,
  F3-orphan-events-paired-exclusion. Validated non-vacuous against pre-closure tip:
  the 4 negative probes FAIL (holes open) and the positive control PASSES.
  All 5 must PASS after the closure migration (0247) lands.
- `pf-legacy-fixture.cjs` / `pf-stage-legacy-reversals.cjs` — parameterized legacy-fixture
  staging: draft-era recoupment events, keyed correction/void reversal rows, and (in the
  fail-loud testbed) one deliberately unpairable orphan reversal.

## Testbeds (synthetic scratch databases, not committed)

- `lpos_alva_pfpositive_a` — positive upgrade path (0244 -> fixtures -> 0246 applied cleanly).
- `lpos_alva_pfupgrade_a` — fail-loud testbed with exactly 1 unpairable orphan reversal;
  0246 correctly refuses: "migration 0246 fail-loud: 1 pre-existing recoupment reversal rows
  have no derivable exact pairing".
- `lpos_alva_v2clean_a` — fresh clean chain through 0246.

## Non-vacuity hardening

`behaviorRejected()` distinguishes schema-missing errors from behavioral rejections, so a
missing column never counts as a pass. Positive controls (draft-origin deferral accepted,
exact-cap fill accepted, capacity restored after pairing) prove the gates are not vacuously
rejecting/accepting everything.
