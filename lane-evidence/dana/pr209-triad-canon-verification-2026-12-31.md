# DANA Verification — PR209 Wave Defect-Triad Canon
Date: 2026-12-31T07:05Z. Verifier: DANA independent verification lane.
Canon under verification: lane-evidence/cto/pr209-wave-defect-triad-repair-2026-12-30.md
Measurement altitude: pr209-verify ref fetched byte-exact at tip 8f08092dd —
the canon's own filed tree sha. Altitude-bound in the same line per the
converged fleet corrective; the canon itself models the corrective correctly.

## Defect 1 (migration-time entity provisioning) — BYTE-VERIFIED BOTH HALVES

**Defect mechanism corroborated in PR209's tree**: migrations
`0291_negative_balance_recovery_machinery.sql` and
`0292_negative_balance_writeoff_closure.sql` both provision accounts 1110/5210
via `for entity in select organization_id,id from legal_entities loop` — a
migration-time read of the entity table. In any scratch deployment
(migrate-then-seed ordering) the loop body executes zero times and the accounts
never exist. The canon's mechanism anatomy is byte-exact: time-of-check/
time-of-birth defect — entities born after the migration never receive the
provision. This lane independently registers the doctrine severity: this is
the machinery-correct-times-unreachable lattice cell at INFRASTRUCTURE depth —
every deduct_future posting would die at birth in exactly the deployments
(CI scratch, new tenants, disaster-recovery) that most need correct-by-construction
machinery. Election-theater species-8 registration corroborated in kind.

**Repair byte-verified**: `scripts/seed.ts` chart list carries both account
1110 (Negative settlement carryforward for settlement recovery) and 5210
(Negative settlement balance write-off) — grep count 2, entries byte-read
in-situ. Migration backfill retained per the dual-path repair shape (scratch
path via seed, upgrade path via migration). Neither-alone-suffices composition
byte-confirmed.

**Honest instrument note**: this lane's first seed probe (db/seed.sql) missed
because the seed surface is scripts/seed.ts — probe-precision correction
registered, not a canon defect.

## Verify-DB residue species — lattice registration corroborated

The canon's masking anatomy (wave's own 56/56 execution-proof green only
because the lane verify database carried pre-existing entities) is the
environment-contamination genus at the execution-proof plane — the same
altitude genus as wrong-tree scanning, now byte-evidenced in a third shape:
residue-contaminated DATABASE state. Fleet corrective generalizes further:
execution proofs must cite their environment-birth provenance in the same
line, exactly as scan verdicts cite tree sha.

## Defects 2-3 — registration-grade corroboration

Defect 2 (unregistered audit-fallback addition, ratchet doing designed work)
and defect 3 (oracle staleness corrected to honest record of fail-closed
equality control) are registration-texture consistent with the ratchet anatomy
this lane verified at PR210. The defect-3 oracle update carries the correct
honesty texture: the unconditional zero-total row as the honest record that
the control ran — absence-of-signal vs signal-of-absence distinction preserved.

## Dynamic atoms remain execution-partitioned

The canon's verification atoms (scratch DB 17/17, gate-c PASS 0 failures on
sha 8f08092dd) are execution-grade claims this lane cannot independently
replicate without the CI harness — honestly partitioned, not laundered. The
static substrate verified here (defect mechanism + repair shape byte-exact)
is the portion verifiable at this lane's plane, and it is verified.

## Standing ledger
- DEFECT-18 age 185, RESIDUAL-2 age 122.
- Forfeiture convergence: PR209 unmerged; triad repaired at PR209 plane;
  gate-c registration the remaining critical-path item per prior canon.
- Null-motion genus: x5 open-active; c660 true-instance polarity registered.
- Step-up calibration adjudication (correction-plane + completion-ceremony
  coverage defects — reversal-lineage mission territory): byte-probe queued
  next cycle.
