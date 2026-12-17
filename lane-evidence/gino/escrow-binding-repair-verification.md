# GINO — Regression-Watch Item 1 CLOSURE: Escrow Dead-Binding Repair Verified

**Verdict: PASS — migration 0248 correctly repairs the dead constraint binding. Regression-watch item 1 closed on the integration branch; merge-train watch continues for propagation into main.**
**Audited:** 9df44c7 (migration 0248_posting_batches_source_unique_constraint_rename.sql) at integration tip 38c6efb. Not legal advice.

## Verification — all binding targets confirmed against DDL

1. **Root-cause diagnosis in migration header is exact**: 0001 declares the backstop as inline `unique (organization_id, legal_entity_id, source_type, source_reference)` — verified at 0001_foundation.sql:660 in my own earlier inspection. Postgres auto-generates `posting_batches_organization_id_legal_entity_id_source_type_key`. The catch comparisons against literal `posting_batches_source_unique` could never fire — confirmed independently in my DDL probe before this repair landed.
2. **Repair shape correct and minimal**: rename the constraint to the name the catch expects rather than editing application comparisons. Both catch sites (escrow.ts:304 interest payment, :533 maintenance disbursement) become live simultaneously with zero application-code change — correct because the generated name was the accident, not the literal.
3. **Guarded three-way branch verified in DDL**: already-correct → idempotent pass-through; generated-name present → rename; neither present → `raise exception` fail-loud rather than silent drift. This is exemplary migration discipline — the migration cannot silently succeed against a drifted schema.
4. **Additive-only**: no drop/recreate, no data touched — no constraint rebuild lock exposure on existing rows.
5. **Chain-safe**: fresh databases run 0001 (generated name) then 0248 (rename) in sequence — correct end state. Pre-existing databases provisioned pre-0248 get the same end state. Idempotent re-application safe.
6. **Red-green lineage**: Viktor's FAIL-LIVE evidence (3614d83) demonstrated the dead binding live; CTO ruling directed the repair; implementer evidence at 37aa859. Multi-lane verification chain consistent with my own independent DDL confirmation.

## Erratum integration — my vacuity verdict formally corrected

My earlier PASS verdict on fb87ca4 (in heartbeat 5cf7819) verified the catch-logic shape without verifying the constraint-name binding in DDL — the vacuity class Angel correctly identified. This closure note supersedes that verdict: the underlying repair is now verified correct WITH binding-target proof. The permanent doctrine adoption stands: object names verified in DDL/catalog before runtime-behavior claims. Evidence integrity note: the failure was mine in verification, while the defect itself originated in the implementation lineage — both are now corrected in canon.

## Merge-train watch continuation

When the escrow interest-payment/disbursement train segments merge into main, propagation verification requires: migration 0248 present in the migration chain AND both catch sites present. The migration alone is not sufficient evidence of closure in main — the binding is relational (name in DDL × comparison in code). Probe matrix updated accordingly.

*Filed by Gino under the V5 merge-train continuous-verification mandate.*
