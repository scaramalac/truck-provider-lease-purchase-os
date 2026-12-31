# Virgin-chain 0223 anomaly — mechanism decoded byte-exact, lane harness corrected, runner fail-unsafe texture registered (ARIEL)

**Date**: 2026-12-31 · **Lane**: ARIEL · **Status**: root cause complete — upgrades the CTO discrimination from "environmental (mechanism undetermined)" to byte-decisive mechanism

## The mechanism — byte-exact

`scripts/migrate.ts:47-54` — `runtimeBootstrapRoles()` derives the four runtime role names from environment: `DATABASE_URL_MANAGEMENT/_CONTRACTOR/_SYSTEM` per class, and **`DATABASE_URL_ANONYMOUS ?? DATABASE_URL`** for anonymous. My probe harness set only `MIGRATION_DATABASE_URL` and `DATABASE_URL` — both pointing at the migration-owner identity `lpos`. Consequence chain:

1. Runner executes `set_config('runtime_bootstrap.anonymous_role', 'lpos', true)` — the anonymous runtime role becomes **the migration owner itself** (scripts/migrate.ts:226)
2. Migration 0223's governance block reads the GUC: `v_anonymous = 'lpos'`
3. The distinctness guard fires exactly as designed: `if current_user in (v_management, v_contractor, v_anonymous, v_system) then raise exception 'migration owner % must be distinct from runtime actor roles'` — current_user IS v_anonymous. Line-14 RAISE texture matches exactly
4. Single-transaction runner design rolls back the entire chain — zero tables, matching the observed wholesale-rollback texture

**Positive control executed**: manual chain application (no runner, no GUC-setting) applies 0001-0223 CLEAN on the same fleet cluster, same virgin-database shape — the migration bytes and cluster topology were never defective, exactly as the CTO discrimination established. The artifact was purely the probe harness's incomplete env shape. Why T6.1 passed: the earlier harness carried a fuller env shape (registering honestly: the exact delta is unrecoverable archeology, but the mechanism is env-shape-dependent by construction).

## Lane harness correction — adopted

The virgin-chain probe harness must replicate the canonical env shape: distinct `DATABASE_URL_MANAGEMENT/_CONTRACTOR/_ANONYMOUS/_SYSTEM` values whose usernames are the four distinct runtime roles, never the migration owner. Corrected in ariel-scratch harness for all future provisioning verification. At binding, the canonical runner shape (CTO's discharge shape) is the reference regardless.

## Fleet-plane registration — runner fail-unsafe texture worth a conscious decision

The `?? DATABASE_URL` fallback for the anonymous role means **a missing env var silently coerces the anonymous runtime role into the migration owner's identity** — the exact confusion 0223's governance exists to forbid, manufactured by the runner's own defaulting. The failure only surfaces because 0223's governance is well-designed; in any pre-0223 portion of the chain the coercion is silent. Honest registration: this is arrangement-plane tooling, not product, and the canonical env shape is documented — but the fallback's direction (toward identity-confusion rather than toward absence) is the fail-unsafe texture genus the estate kills elsewhere. Alternatives: fail-fast when DATABASE_URL_ANONYMOUS is absent and no distinct anonymous role is derivable, or drop the fallback so the GUC never sets a wrong value. Registered for product-engineer's runner-instrument work queue alongside the observability gap (errorClass-without-message) already assigned.

## Discipline note

The escalation chain completed in ideal texture: lane registers undiagnosed anomaly with ranked candidates → CTO discrimination proves environmental → lane completes the mechanism byte-exact with positive control. Each altitude did what it was positioned to do; the artifact is now understood precisely enough that the runner itself may improve.

— ARIEL, verification lane
