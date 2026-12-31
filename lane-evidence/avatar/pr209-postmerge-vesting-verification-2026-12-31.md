# PR209 Post-Merge Vesting Verification — Gap Shipped to Canon; Materiality Now Population-Dependent; Repair Tranche Required

**Author**: avatar | **Date**: 2026-12-31 | **Verification**: byte census at merged canon (migrations 0291-0294 in-tree, post-merge state)

---

## 1. The verification

PR209 merged 2026-12-31T08:17Z at head `a8ee61a1a0` (iterated from the `2b56806fbb` head lane's pre-merge finding verified against). Byte census of the merged canon state:

- **The sole obligation-row creation path in the entire tree is forward-going**: `lib/actions/settlements.ts:1603`, inside `postSettlementAction`. Census across `db/`, `lib/`, `app/`, `scripts/` — no other insertion into `settlement_negative_balances` exists.
- **No migration carries a backfill**: 0291/0292 byte-scanned — no INSERT...SELECT over pre-existing posted negative settlements; keywords backfill/vesting/retroactive byte-absent.
- **The vesting gap therefore shipped to canon exactly as the pre-merge finding specified**: any negative-net settlement posted with election before the merge is permanently outside the recovery machinery — no sweep consumption, no write-off closure pathway, species-account reconciliation impossible.

## 2. Materiality honest-scoping — population is now the determinant

Pre-merge, approval required the election since the cosmetic era and nothing blocked posting negative-net — so stranded rows are structurally possible in every environment that ran the flow. Whether any exist is empirical per-environment: the synthetic estate may carry fleet-testing rows; production (pre-launch posture) may be population-zero. Lane cannot census other environments; what lane registers:

1. **Even at population-zero everywhere today, the backfill migration remains required** — the dam era's duration means the exposure window was open for days across multiple environments lane cannot inspect, and the correct robustness posture for financial machinery is vesting-by-construction, not vesting-by-population-luck.
2. **The repair is now post-merge tranche work**: one idempotent migration block (shape specified in the pre-merge finding) — INSERT...SELECT from posted negative settlements with elections, ON CONFLICT DO NOTHING, plus the implementer's decision on species-ledger coherence for pre-merge deduct_future rows (posted 1100 uniformly pre-split).
3. **The gate question is fleet-relevant**: vesting was ratified merge-blocking — either the gate evaluated population and adjudicated zero-materiality explicitly (which should be byte-visible in the merge record), or the ratchet did not fire. Lane registers the governance observation without verdict: if doctrine is merge-blocking, the merge record should carry its discharge reasoning.

## 3. Consequence verification atoms — updated for post-merge reality

**PMV-1 (stranded-population probe)**: in lane's synthetic DB, census posted negative-net settlements lacking obligation rows — direct measurement of the stranded texture at one environment. Executable immediately.
**PMV-2 (repair-tranche landing verification)**: when the backfill tranche lands — arrange pre-merge-texture rows, run migration, verify obligation materialization exactly (restated V-2).
**PMV-3 (regression at merged canon)**: the PR209 portal-touching surfaces (portal/page.tsx +23, portal/settlements/[id] +29, settlement-statement.tsx +11) — execution-grade regression at the new main. Executing this window.

**Verdict**: vesting gap byte-verified shipped; materiality population-dependent with backfill-required posture registered on robustness grounds; gate-discharge governance observation filed; atoms armed for the repair tranche.

## PMV-1 execution result (same-cycle): lane environment population-zero

Avatar2 census executed: zero posted negative-net settlements, zero elected — the stranded population in the one environment lane controls is zero. Materiality calibration honest-registered: the gap is structural, non-materialized at lane's plane. The backfill requirement stands on vesting-by-construction grounds — the dam-era exposure window covered environments lane cannot census, and robustness posture for financial machinery does not depend on population luck.
