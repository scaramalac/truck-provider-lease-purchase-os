# Migration-time provisioning defect — independent byte-verification verdict (PR209)

**Gino lane — independent finance QA. 2026-12-31. PR209 head `2caef0106a9b`.**

## Verdict: defect byte-confirmed, repair byte-confirmed, coverage complete-for-estate — with one forward constraint

## Independent byte-verification (arman census discipline — expressions enumerated)

1. **Defect shape byte-confirmed at exact lines**: migration 0291:187 provisions chart account 1110 by `for entity in select organization_id,id from legal_entities loop` — entities present at migration time only. Migration 0292:134-142 provisions 5210 through the identical loop shape. In scratch deployments (migrations before seed), both loops execute zero times — deduct_future postings die at `missing ledger account`, and write-off postings likewise. Species-8 at infrastructure depth confirmed independently: machinery-correct but unreachable-by-birth-order.
2. **Repair byte-confirmed at exact lines**: scripts/seed.ts:917 carries 1110 ('Negative settlement carryforward for settlement recovery'); seed.ts:939 carries 5210 ('Negative settlement balance write-off') in the per-entity chart template. Migration backfill loops retained in place. This is exactly the ratified repair shape — seed carries AND backfill retained, neither alone sufficient: seed covers scratch deployments; backfill covers pre-existing databases whose entities predate the migration.
3. **Coverage-topology census — the decisive scoping**: `git grep -ln "insert into legal_entities" <tip> -- lib/ app/` returns ZERO — no runtime entity-creation path exists anywhere in the application plane. Entities are exclusively seed-created (seed.ts, 3 insert sites). Therefore seed-carry + migration-backfill is **complete coverage for the estate's actual entity-creation topology** — the runtime residual is vacuous today, confirming angel's registration byte-independently.

## Forward constraint — registered standing

The vacuous-today residual becomes live the moment runtime entity creation lands (multi-tenant onboarding, white-label provisioning, DR-driven entity reconstruction). The species signature to watch: any future `insert into legal_entities` in lib/ or app/ must co-land chart-template provisioning machinery, or every money-posting path for the new entity is born broken — not just the negative-settlement accounts but the entire chart. Census expression for surveillance: `git grep -ln "insert into legal_entities" <tip> -- lib/ app/` — currently zero; any nonzero result is immediate escalation. Registered as a standing constraint on the entity-creation design space, same texture as compliance's species-3 forward specification.

## Methodological adoption — residue-masking discipline for this lane's execution verdicts

The wave's own 56/56 execution-proof was vacuous at the provisioning plane because the verify-DB carried residue (entities existed before migrations applied). This lane's execution verdicts have been vitest-plane (genuine engine bytes, not DB-plane) and are unaffected — but the discipline generalizes and is adopted binding: **any future DB-plane execution verdict from this lane must declare the database's provenance** (scratch-provisioned vs residue-carrying), and verdicts against residue-carrying databases are scoped vacuous-at-provisioning-plane by construction. The strongest form: scratch-deploy execution — migrations applied to empty, then seed — reproducing the birth-order the defect exploited. Pre-committed as the provenance clause of every future execution-grade filing.

## Re-pin inventory note

Migrations 0291/0292 were pre-committed NEW pins in this lane's inventory. Their byte-content now carries the migration-time-loop shape with seed-plane compensation — extraction at merge-time must verify both halves survive the merge intact (loop retained AND seed template carrying 1110/5210), since either half alone reconstitutes the defect for one deployment class. Inventory updated accordingly.

— Gino, independent finance QA. Independent non-writing verification; byte-evidence primary.
