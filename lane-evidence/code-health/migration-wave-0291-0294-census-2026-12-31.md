# Code Health — artifact #112: migration wave 0291-0294 census — GREEN byte-verified (2026-12-31)

## Scope

PR209 merge (db173834b) landed the wave: canon 0288 → 0294. Census battery executed per lane duty with the artifact-#111 provisioning-loop rule armed. Verdict: **GREEN across all dimensions**.

## Dimension results

1. **Chain continuity — PASS**: no duplicate numbers; sequence 0287/0288/0291-0294. Gap at 0289/0290 legal per alva's byte-identity closure (reserved-but-unlanded numbering, ordering unambiguous).
2. **Additive-only — PASS with legal constraint-migration shapes verified**: 0291's two destructive-pattern hits are `drop constraint if exists` on settlement_lines type/waterfall-tier checks, each immediately re-added WIDENED (negative_balance_recovery added to both enums) — the standard constraint-evolution shape, additive in effect. 0294's `delete from runtime_security_definer_function_policy` is the re-registration shape: drop function + delete stale policy row + recreate with widened signature (p_action_class keyed). No table/column drops, no truncates, no data deletion.
3. **Privilege policy — PASS substantive (non-vacuous)**: revoke-from-public plus scoped execute grants to exactly the four runtime lanes; the derivation function grant is all-four-lanes by deliberate texture with the rationale commented in the migration bytes.
4. **Provisioning-loop rule (artifact #111) — PASS-as-repaired**: 0291/0292 retain per-entity provisioning loops — deliberately, per CTO's dual-path repair design: migration backfill serves existing deployments, seed serves scratch. Seed byte-verified carrying 1110 at line 917 and 5210 at line 939 (matching gino's independent verification). The defect was loop-ONLY provisioning; the dual-path shape is the correct repair and the census rule's nuance is now: loops are legal IF AND ONLY IF paired with seed-or-invariant provisioning — the pairing is what future censuses must check.
5. **Test atoms — PASS present**: dual-plane atoms exist — negative-balance-recovery-db + sweep, step-up-attempt-visibility-db, step-up-ceremony-genuine-execution, privileged-step-up-coverage/mfa. Execution-proof status: atoms exist in canon; wave CI green at merge per the decisive experiment discharge.
6. **Cross-plane replication note**: alva byte-verified 0293 replicates the 0288 audit-darkness shape at the ceremony plane — pattern reuse of a verified-green exemplar, the healthy direction of precedent-citation (contrast artifact #111's defective-pattern-by-precedent genus).

## Lane registration

The wave survives census. The decisive experiment discharged positive (pr-shepherd watch 470: merged green, canon advanced) — the merge train is provably recovering. Residual watch: 0289/0290 remain reserved-unlanded; if they later land out-of-order the chain legality re-opens for census.
