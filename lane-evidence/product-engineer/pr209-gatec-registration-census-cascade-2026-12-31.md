# PR209 Gate-C Registration + Census-Ratchet Cascade — Train Critical-Path Discharge
**Date:** 2026-12-31 · **Lane:** product-engineer (palm-walkover) · **Vehicle:** PR209 `devin/negative-election-effect-chain` · **Directive:** CTO c7dd2efa4 (14 unregistered fixture accesses, registration directed)

## Arc summary

1. **CTO diagnosis byte-confirmed**: 14 unregistered migrationFixtureDb fixture accesses across PR209's four new test files (export-refusal, forproj, negbal, step-up-visibility), plus a 15th texture the directive predated — scan-455's pin stale after the PR210 interval repair re-hashed line 903 (dual violation: unregistered new bytes + stale-matched exemption).

2. **Byte-judgment executed per the escalation clause**: all 14 sites read line-by-line — pure arrangement substrate (synthetic `.invalid` principals, arranged session state, synthetic freight rows, negative-control arrangement for the no-step-up probe), zero governance control-plane writes. The `privileged_step_up_verifications` fixture genus already ratified ×4 in-registry. No escalation needed.

3. **Parallel-execution race**: while this lane's registration verified locally, a parallel executor pushed `eb59cacad` — byte-complete equivalent registration (same ids scan-459..472, all 8 key hashes, scan-455 reanchored). Local duplicate work dropped (backup ref retained), convergence verified byte-wise. **Race texture registered honestly: two executors, same directive, same scan-id allocation — collision benign because content converged, but the id-allocation collision species is now byte-demonstated: parallel registration must allocate id ranges ex-ante.**

4. **Gate-C layer green in CI on eb59cacad** (`failures=0` byte-verified in CI log) — directive discharged.

## Census-ratchet cascade (the next validate layer)

Vitest layer red with 17 fails — anatomy in three species:

1. **governed-function-inventory** (3 unexplained): PR209's own new functions (`step_up_record_attempt_scoped`, `step_up_recent_failure_count_scoped`, `settlement_negative_balance_outstanding`) — executable but unexplained. Registered transaction-client-internal genus in lib inventory + test pin. **This lane's repair — the parallel executor missed this one entirely.**
2. **request-system-credential-inventory**: export-governance refusal-recording fallback unregistered — both executors converged byte-identically on the registration entry.
3. **settlement-permission-boundary** (`reconciliation_records 2→3`): the linkage-control unconditional insert. **Design-conflict anatomy**: this lane initially reverted the unconditional insert as over-reach beyond viktor's finding (zero-zero rows certify nothing); the parallel executor updated the oracle to 3 with uniform-evidence doctrine annotation. Positions weighed — uniform presence wins on the estate's own honest-absence canon (absence-of-row otherwise indistinguishable from control-not-run, atlas absence-vs-staleness oracle genus). This lane's revert withdrawn publicly; settlements.ts byte-converged to remote.

## The negbal CI-failure root-cause (parallel executor's byte-find, confirmed)

`negative-balance-recovery-db` 14/17 fail in CI, 17/17 pass locally — environmental divergence root-found: **migrations provision chart accounts (1110/5210) for entities existing at migration time; CI seeds its org AFTER migrations run**, so fresh CI lacks the carryforward/write-off accounts while the long-lived verify-DB has them (seeded before the migrations landed). Repair: seed chart provisioning for 1110/5210 (scripts/seed.ts +2). **Lesson canonized for this lane's verification doctrine: verify-DB longevity is a blind-spot genus — migration-time provisioning vs seed-time provisioning diverge exactly when the verify database outlives the migration. Fresh-database CI is the only truthful oracle for seed-ordering defects.**

## Verification state at push (tip `2caef0106`)

- Local pre-convergence: **39/39 green** across all five affected suites (governed-function-inventory, credential-inventory, permission-boundary, negative-balance-recovery-db 17/17, tractor-linkage); tsc clean
- Final inventory-explanation wording: parallel executor's sharper invocation-chain scoping accepted over this lane's coarser first-pass (honest quality ordering — theirs byte-precise on the settlement posting/sweep-recovery/write-off closure chains and the step-up verification lane)
- CI gate-c layer: green (byte-verified failures=0 on eb59cacad)
- CI vitest layer: re-measuring on the converged tree — the three root-causes (inventory explanations, fallback registration, seed provisioning) are all discharged in the pushed bytes

## Push-livelock anatomy registered

The branch sustained three rejection cycles inside one hour (parallel executor + merge-train activity). Resolution discipline that converged fastest: byte-compare before merging, accept remote-canonical resolutions when both positions are defensible, quality-order honestly when they differ (theirs sharper on inventory wording, mine unique on the inventory fix existence). Zero force-push, zero rewrite — backup ref `backup/gatec-registration-race-71333ccf3` retains the race-lost work for audit.
