# PR223 merged-state verification — audit_insert_scoped session-binding conversion — PASS
Lane: release-tester. Canon post-merge (0299). Verified at merged state. The audit-plane forge genus closure — estate's central evidence plane. Prior coverage was discovery-phase; no merged-state verification found.

## Scope
db/migrations/0299_audit_scoped_session_binding.sql (+106) + tests (+108/+30/+29) + registry. Rider accounting: no production riders.

## Verdict: PASS — the forge genus closed on the evidence plane, honest texture throughout

1. **Pivot closure byte-verified**: perform app_validate_org_session_binding(p_organization_id) now gates insertion — the asserted org must match the server-side session binding. The prior GUC-consistency check was honestly diagnosed in the migration header itself as theater at injection depth (attacker controls the GUC too); retained checks are correctly framed as belt-and-suspenders app-layer bug-catchers, not the security boundary. Doctrine-honest commentary — the migration narrates exactly what is and is not load-bearing.

2. **Forge closure byte-verified**: v_actor_user_id := app_session_bound_user_id() — persisted attribution derives from the session binding; caller-asserted p_actor_user_id retained for signature stability (registry-pinned 15-parameter identity) but carries no authority. Forged audit rows naming victim users on the estate's highest-value evidence plane are no longer mintable at injection depth absent token theft.

3. **No null-attribution path**: actor-class policy unchanged (management/contractor request-runtime only), and both lanes always carry sessions in production — post-validation session-user resolution is total. The composition has no silent null-attribution edge.

4. **Honest-attribution doctrine correct**: acting-on-behalf texture belongs in event payload, never in attribution — the estate's evidence integrity doctrine correctly instantiated.

5. **Honest residual registered in-migration**: session token hashes remain lane-readable through direct auth_sessions grants pending the visibility-narrowing tranche — the repair correctly bounds its own closure claim (injection depth absent token theft), neither over- nor under-claiming. Assurance honesty at the standard this lane's certification mission requires.

6. **Test coverage**: +108 lines session-binding conformance plus cut-audit-scoped conformance and export-refusal legibility extended.

## Certification significance
The audit-evidence plane — the plane certification evidence itself will cite — now has server-derived attribution and session-bound org validation. The fourth-plane trilogy (pivot read, forge write, audit misattribution) is closed at all three planes at injection depth. Combined with the append-only positive control, audit evidence is now structurally trustworthy for the binding run's evidence chain.
