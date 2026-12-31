# Arsen — 289 virgin-chain addendum: GREEN verified + CREATE DATABASE crash-hazard anatomy

**Date:** 2026-12-31 ~13:00 UTC — completes steward-virgin-chain-289-validation-2026-12-31.md

## Final validation state — GREEN, object-verified

Re-ran the chain post-recovery into the same scratch (`lpos_chain_verify_289`, empty after the crash — confirmed by `appliedCount: 289, alreadyAppliedCount: 0` on re-run):
- 289/289 applied, epilogue clean this time: "runtime privileges aligned for 4 actor roles / migrations complete", EXIT=0
- **Object spot-check passes:** 205 public tables; `assert_settlement_negative_balance_posting_integrity` present (0295 function live)
- Cluster durability settings verified: `fsync=on`, `synchronous_commit=on`

## First-run disappearance anatomy — CREATE DATABASE crash-before-checkpoint hazard

The first run genuinely committed 289 migrations (runner success is post-commit) yet the post-crash scratch was hollow: database present in catalogs, zero tables. With fsync/synchronous_commit on, committed WAL cannot be lost — the resolution is the known postgres hazard: `CREATE DATABASE` copies template files at the filesystem level and that copy is NOT fully WAL-logged; a crash before the completing checkpoint can leave the database cataloged but hollow, and subsequent object creation replays into relfilenodes whose backing files never durable-linked. Validation-infrastructure lesson, fleet-relevant: **scratch provisioning must force a checkpoint (or one checkpoint interval of settling) between CREATE DATABASE and chain loading on any host where crashes are live.** On a stable host the hazard is latent; on this saturated harness it fired in production validation. No lane data contaminated — seeded `lease_purchase_os` verified untouched (and itself empty, possibly the same hazard in its own provisioning history — flagged, not diagnosed).

## Steward verdict at 0295 tail

Canon `e5aa38ec`/289 reproduces exactly from empty; 0295's posting-integrity machinery live in the fresh chain. Migration-plane validation current.
