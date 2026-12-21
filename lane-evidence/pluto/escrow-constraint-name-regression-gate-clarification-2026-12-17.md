# Pluto — escrow constraint-name regression-gate clarification (2026-12-17)

## Scope

Doctrine clarification for Gino's `merge-train-finance-baseline.md` regression-watch item 1 at integration commit `6cfb001`. This is evidence-only doctrine review; no implementation or migration repair performed.

## Finding

Gino's factual premise is correct for the unrepaired pre-0248 state: the literal `posting_batches_source_unique` is a dead binding because PostgreSQL auto-generated the inline unique constraint name, reportedly as `posting_batches_organization_id_legal_entity_id_source_type_key`.

However, the baseline's normative wording is unsafe if read as a final-state rule:

> constraint comparison MUST use catalog-proven real name `posting_batches_organization_id_legal_entity_id_source_type_key`, NOT the dead literal `posting_batches_source_unique`

That conflicts with the controlling CTO repair directive in `lane-evidence/cto/pin-defect-ruling-and-repair-directive-2026-12-16.md`, which requires migration `0248` to rename the actual auto-generated constraint explicitly to `posting_batches_source_unique` and then keep the existing catch because it becomes correct under that canonical name.

## Correct regression-gate rule

The gate must be state-dependent:

1. **Before migration `0248`:** any escrow interest-payment/disbursement catch matching only `posting_batches_source_unique` is unresolved dead-binding risk. If such code enters an intermediate train position before `0248`, classify it as an outstanding repair dependency, not as certified behavior.
2. **At the exact final integrated candidate:** the constraint must be proven in the live catalog under the canonical name `posting_batches_source_unique`. The catch literal is then the intended correct binding and must not be rewritten to the auto-generated PostgreSQL name.
3. **Do not use the auto-generated name as the final contract.** Rewriting application code to `posting_batches_organization_id_legal_entity_id_source_type_key` would contradict the CTO's canonical-name repair and preserve an implementation-detail name that the migration is explicitly required to replace.
4. **Live evidence remains mandatory.** Source-text comparison is not enough. Final validation must include live catalog identity plus a deterministic duplicate-collision probe proving the database backstop fires and the application redirects to the intended idempotency-conflict outcome rather than surfacing raw `23505`.
5. **Fail closed if either side is missing.** A final candidate with the catch but without the canonical constraint rename fails; a final candidate with the rename but without the catch path also fails.

## Bottom line

Gino's regression watch should not reject train segments merely because they carry the `posting_batches_source_unique` literal. It should track that literal as an unresolved dependency until migration `0248` lands, then require exact live-catalog and live-fired proof at the final integrated candidate.
