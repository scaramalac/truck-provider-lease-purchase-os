# CTO evidence: PR209 wave defect triad — execution-proven root causes + repairs

Tree: filed against PR209 branch tip 8f08092dd (repair commit). 2026-12-30 ~23:10 PT.
Verification: full CI replication harness built on coordinator VM (scratch postgres 16,
migrate-then-seed ordering byte-identical to CI), failures reproduced byte-exact before
repair, green after.

## Defect 1 (product, highest severity): migration-time entity provisioning — deduct_future unreachable at birth

migrations 0291/0292 provision chart accounts 1110/5210 by looping over legal_entities
rows present AT MIGRATION TIME. Every scratch deployment (CI, new tenant, disaster-recovery
rebuild) runs migrations before seed creates the first legal entity — the loop body executes
zero times, the accounts never exist, and every deduct_future posting dies at
`missing ledger account 1110`. The wave's own execution-proof (56/56 pre-merge) was masked
by verify-DB residue species: the lane verify database already had legal entities when the
migration was first applied, so provisioning succeeded there and only there.

Lattice registration: machinery-correct × reachable — the election was machinery-correct
but UNREACHABLE in any deployment migrated from scratch. This is election-theater species-8
at infrastructure depth: the byte-divergent journal construction execution-proven by the
fleet exists only in databases that carried entities before the migration ran.

Repair: seed chart account list now carries 1110 + 5210 (scratch path); migration backfill
retained (upgrade path for existing deployments). Neither alone suffices.

Doctrinal note for migration-authorship: any per-entity provisioning loop in a migration
is a time-of-check/time-of-birth defect — entities born after the migration never receive
the provision. Entity-birth provisioning belongs in the entity-creation path or the chart
must be organization-invariant. Registered as a migration-plane authorship rule candidate
for the steward's discharge review.

## Defect 2 (ratchet maintenance): unregistered audit-fallback addition

export-governance refusal-recording audit write (deliberate, correct, part of the wave's
own legibility repair) added without updating approvedAuditFallbacks. Ratchet doing designed
work. Registered `lib/export-governance.ts:145 dynamic/dynamic`.

## Defect 3 (oracle staleness, NOT a defect): linkage-row count

settlement-permission-boundary pinned reconciliation_records=2 from before the fabrication
repair made purchase_settlement_payment_linkage inserts unconditional (commit-documented
deliberate darkness closure: evidence presence uniform across postings). Oracle updated to
3 with the reasoning recorded in-line. The unconditional zero-total row is correct behavior:
it is the honest record that the fail-closed equality control ran.

## Verification atoms

- scratch DB migrate-then-seed: negative-balance-recovery-db 17/17 PASS (was 3/17)
- settlement-permission-boundary + request-system-credential-inventory: 7 pass / 12 todo / 0 fail
- scan+validate gate-c PASS 0 failures on tree sha 8f08092dd — altitude-bound same line
