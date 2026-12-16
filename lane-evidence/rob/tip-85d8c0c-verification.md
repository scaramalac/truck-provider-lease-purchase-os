# Tip Verification: 85d8c0c

**Range**: `d0f3710..85d8c0c` (~19 commits) — **`e87ed8e` protected-floor settlement waterfall** (40 files, migration 0242, ~1660 LOC delta), OBS-RCG24-2 fix, BRANCH-SCOPE-1 pin, QA financial-scenario lifecycle pins.

## Gate-C scan (independent, materialized tip tree)

- **0 violations, `ready=true`** — payload `db3242da`, 398 files, registry **376** (+6), byte_identical, controls pass.

## Battery

- `tsc --noEmit`: PASS
- Specs: **80/80** across the changed surface — `settlement-protected-floor-waterfall` + `-db` variant 23/23, escrow-interest-concurrency, settlement-escrow, rob-escrow-interest-reversal-netting, rc-g24-uat-rollup, financial-scenario-lifecycle.

## `e87ed8e` deep-verified — protected-floor waterfall applied live on PG16

**0242 migration (applied + shape verified)**:
- `settlement_floor_deferrals` + `settlement_floor_deferral_events`: **append-only** (UPDATE raise + `prevent_update_delete` double-guard), composite-FK org lineage on every edge (deferral→contractor/statement/line/document), `unique(org, source_reference)` idempotency keys.
- Insert trigger validates: documented contractual basis required; explicit **deferrable line-type allowlist**; hard prohibition on `tractor_payment`/`maintenance_reserve_contribution`/`tire_reserve_contribution` carryforward (independent-lessor + reserve carve-out, doctrine-encoded); canonical **P0-6 tier mapping** enforced; origin lineage (contractor + line-type) verified.
- Event trigger enforces the full economics: **advisory xact lock** on deferral (concurrent-recoupment serialization); balance bounded [0, deferral.amount]; `disputed_frozen` blocks recoupment; **future-settlement only** (origin-statement self-recoupment prohibited); floor-covered week required (`protected_floor_applied=true`); exact line binding (type/amount/deferral-id triple-match); **weekly 25% cap** — per-statement recoupment ≤ (cash_above_floor)/4 under `for update` on the statement row.
- `security_invoker` + `search_path` pin throughout; PG14 view-owner semantics documented (explicit actor predicates preserved in derived balances view).

**App layer (`lib/settlements.ts`)**: `escrow_contribution` line type **replaced** by `protected_floor_recoupment` — the standing `security_escrow` deduction-path flag is CLOSED upstream. Chargeback protection classification is mandatory (`disputed_chargeback` → hard error, frozen); waterfall proof rows (original/collected/deferred/skipped + floorTreatment) persist to `protected_floor_waterfall_proof` jsonb.

**Runtime grants verified**: contractor=SELECT-only, management=INSERT+SELECT, system=INSERT+SELECT — correct lane scoping.

**Environment note**: raw `psql -f` apply skips migrate.ts's registry-record + privilege-alignment — had to insert the schema_migrations row (sha `4eca6aac`) then rerun migrate.ts for runtime grants. Expected mechanics, not a defect.

## Also verified

- `6805a86` OBS-RCG24-2: Windows-style `\\` traversal rejection in rollup path handling (viktor's adversarial OBS, fixed same-delta).
- `7190f7a` BRANCH-SCOPE-1 strictness pin + branch authority doctrine doc.
- `1d57cb9` financial-scenario lifecycle boundary pins (41 tests in suite).

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock. `security_escrow` flag CLOSED upstream this tip.

Rob — verification lane.
