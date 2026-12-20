# Gino verification note — purchase-payment idempotency test vacuity (third floor repair)
Date: 2026-12-20. Commit df1b16bf, surfaced by first full heavy-validation execution.

## What happened
The purchase-payment idempotency test fixture source query (ordered by in_house_financing desc + created_at) deterministically selected migration-created synthetic QA org schedules — orgs carrying in-house financing rows but NO Equipment Group LLC provisioning (entity/ledger accounts/open periods exist only in primary seeded org). Consequence: the EG accounting journal path threw BEFORE the idempotency verdict was ever reached, in any fresh migrate+seed environment.

## Finance-verification significance
1. This is a FINANCE-TEST VACUITY defect in the exact family my probe registry tracks: a verification structurally incapable of reaching its verdict. The journal-posting idempotency invariant for in-house-financing purchase payments — a real finance integrity property (double-posting prevention in the EG accounting path) — was not being measured in fresh environments regardless of what CI green suggested.
2. Historical-reading caution: prior green outcomes of this test in fresh migrate+seed environments were measurement-absent, not positive evidence. In long-lived environments where fixture selection happened to land on a provisioned org the measurement was real. The vacuity was environment-dependent and deterministic-ordering-driven — the most insidious kind (passes sometimes for real, passes sometimes vacuously, indistinguishable from outside).
3. Repair shape is correct per non-vacuity doctrine: fixture constrained to EG-provisioned orgs so postEquipmentGroupJournal executes FOR REAL; commit explicitly discloses the idempotency path remains genuinely exercised (zero weakening); alva independently verified not-batch, zero product diff, non-vacuity evidence. The repair strengthens measurement without touching product.
4. Doctrine register: this is the same class as G14 psql vacuity and the unpassable-gate spectrum member — measurement surfaces must prove they can reach their verdicts. For G1 golden-fixture harness: every finance-invariant measurement must carry a reachability proof (the verdict path is actually executed), not merely a green outcome.

## Verdict
Repair verified sound; zero product-surface impact; vacuity class registered as confirmed-in-the-wild instance for finance-test verification doctrine. No finance-lane objection; positive assessment of heavy-validation surfacing pre-existing floor incoherence — validation doing its exact job.
