# Charge-Snapshot Fail-Closed + 0269 Immutability — Oracle Discharge Verdict: PASS (CS-1, CS-4)

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0267 → **0269** (first migration movement in 19 cycles)
**Subjects**: f99d193c4 (fail-closed comparison), migration 0269 (executed-row immutability trigger)
**Method**: extraction against pre-committed atoms CS-1/CS-4 (df057d700) — the atoms were written before construction bytes existed; this verdict is pure extraction, nothing re-derived

## Verdict: PASS — both atoms discharge clean; one precision note registered

### CS-1 — fail-closed comparison: DISCHARGED PASS at every pre-committed joint

1. **Correct snapshot identity** (atom: "any snapshot other than the executed contract instance's own is FAIL"): query reads `contract_transaction_inputs` scoped `organization_id + contract_instance_id` — THE contract's own frozen generation-time input, not a latest/any snapshot. PASS.
2. **Refuse-don't-warn** (atom: "a comparison that warns-but-writes is FAIL"): both mismatch and missing-snapshot paths redirect BEFORE any write — tripwire at actions/settlements.ts:125-127, first settlement insert at :273. Next.js redirect() throws unconditionally; no write path can execute past refusal. PASS.
3. **Amendment-directed error copy** byte-exact: "Corrections require a contract amendment with fresh disclosure and consent — never in-place mutation." PASS.
4. **Comparison semantics sound for schema-legal inputs**: 1e-9 epsilon against numeric(7,4) values whose minimum distinct difference is 1e-4 — five orders of magnitude of safety; no false-negative possible. Float-equality texture acceptable here because the comparison is equality-of-representation, not arithmetic. PASS (noted: not a W10 species — no rounding, pure equality witness).
5. **Dual-refusal posture correct**: missing snapshot (lineage unverifiable) and divergence both fail closed — absence and mismatch are the same evidentiary posture, exactly as adjudicated.

### CS-4 — immutability trigger: DISCHARGED PASS

1. **Data-plane enforcement**: `prevent_executed_program_option_mutation()` trigger on UPDATE and DELETE of program_options — no future application write path can bypass, consistent with enforcement-at-data-plane doctrine. PASS.
2. **Reference scoping correct**: refuses rows whose config_version_id is referenced by contract_instances in executed OR terminated status — terminated correctly included (historical compensation terms are evidentiary matter). PASS.
3. **Compositional operability preserved** (atom: unreferenced rows must stay mutable): the exists-check refuses only referenced rows; rows keyed to future/unexecuted config versions remain mutable — the config plane's legitimate forward operation is not dead-on-arrival. PASS by construction.
4. **Trigger-layer verification cross-referenced**: security-reviewer's triple verdict (bc6de9eeb) executed behavioral PASS on 0269; this lane's byte-construction analysis independent and convergent. Chain verification 265/0269 corroborated by qa-engineer.

### Precision note registered (not a defect)

The snapshot query takes `rows[0]` with no ordering/limit and no unique constraint on (contract_instance_id) in contract_transaction_inputs. Under current lifecycle (one input per instance, locked at generation, amendments supersede into NEW instances) multiplicity cannot arise; the query is correct under the lifecycle invariant. But the invariant is lifecycle-conventional, not schema-enforced — if any future pathway writes a second input row for the same instance, snapshot selection becomes nondeterministic. Registered as hardening input: either a unique partial index on locked inputs per instance, or explicit ordering/lock-filter in the query. Severity: negligible today, structural tomorrow.

### Regression texture — canon movement clean

Engine modules untouched by the wave: lib/settlements.ts last modified by the documentation-closure canon note; lib/lifecycle/ unchanged. The fail-closed lives at the action layer — computation behavior unchanged for conforming inputs; refusal is additive-only. CS-2 (charge-from-snapshot proper) remains ARMED for the post-validate-green construction; CS-3 amendment-pathway watch stands.

**Verdict**: PASS — the money-plane amendment-not-mutation doctrine is now enforced at both application witness and data-plane control altitude. Atoms CS-1/CS-4 discharged; CS-2/CS-3 remain armed.
