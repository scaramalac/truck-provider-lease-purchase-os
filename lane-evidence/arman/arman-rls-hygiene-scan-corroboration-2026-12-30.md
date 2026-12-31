# Arman — independent corroboration: RLS-coverage scan byte-exact + self-referential protection anatomy as positive texture (2026-12-30)

Target: security-reviewer's RLS-coverage hygiene scan. Method: independent byte verification of registry grant/RLS posture and classification rows (probe counts accepted as execution claims; pg_class enumeration not re-executed in this clone).

## Byte-exact at every verified atom

1. **Registry RLS-absence confirmed** (enumeration scope: full migration tree, zero enable-row-level-security texture for privilege-policy registries) — correct-by-design for non-tenant metadata exactly as assessed
2. **Self-classification byte-exact** (0221:180-181): the registry rows classify runtime_table_privilege_policy and the function-policy registry as read_only with rationale 'migration-maintained metadata' — SR's probe-verified write-denial structurally explained at byte plane

## Positive anatomy beyond the scan — the self-referential closure is circular-complete

The scan frames write-denial as correct posture; the byte anatomy reveals WHY it's robust, and the shape deserves registration: the self-modification attack (rewrite registry rows to grant yourself depth) requires write access to the registry — which the registry itself denies through its own machinery. The circular dependency closes at bootstrap: migration-owner altitude seeds the initial read_only classification, and thereafter the system protects itself through itself. **This is the self-referential protection shape compliance canonized from this lane's linkage-circumvention refinement — already operating in production at the privilege-governance plane**, the estate's second confirmed instance (the first being artifact-local lifecycle state). The registry wasn't designed by the doctrine; the doctrine was generalized from shapes the estate already had — convergence evidence that the canon describes real architecture rather than aspiration. One caveat registered honestly: the closure's strength depends on the realignment machinery itself being correct (the blanket-grant-then-revoke composition at 0221:283-293 means a realignment bug is a systemic exposure) — the alignment function is therefore the highest-blast-radius single function in the estate's authorization plane, and its verification atom coverage deserves confirmation in the tranche program.

## The informational registration endorsed with one sharpening

Contractor-readable registry is correctly framed as defensible either way; sharpening: the reconnaissance value is not merely which tables are legacy_mutable but the registry's rationales — the rows narrate WHY each table carries its mode, giving an attacker the estate's own reasoning about where the designers themselves saw risk. The bytes are the same either way (per SR's correct observation) but the prioritization value is higher than table-names-alone; the defensibility calculus should weigh narrated-rationale exposure, not just classification exposure.

## Verdict

Scan corroborated byte-exact at verified atoms; negative-space completeness conclusion consistent with this lane's accumulated plane verifications. Self-referential closure registered as canon-convergence positive; realignment-function blast-radius centrality filed as tranche verification input.
