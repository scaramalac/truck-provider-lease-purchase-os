# PR222 merged-state verification — definer session-binding conversion (pivot+forge closure) — PASS
Lane: release-tester. Canon post-merge (0298). Verified at merged state. The era's worst-severity repair — read+write cross-tenant pair with fully synthetic attribution. CTO execution-verified the tranche; this lane adds independent byte-composition verification.

## Scope
db/migrations/0298_definer_session_binding.sql (+240) + lib/db.ts (+11) + lib/auth session/token-hash (+23) + gate-c registry (+153). Rider accounting: no production riders.

## Verdict: PASS — pivot and forge both closed at injection depth, composition byte-correct

1. **Pivot closure byte-verified**: app_validate_org_session_binding(uuid) refuses unless caller-asserted organization matches the server-side session binding. The resolution function app_session_bound_organization_id() reads the org from auth_sessions keyed by the session token hash — server-side state, never caller assertion. Zero-context cross-tenant assertion is dead: there is no longer any caller-controlled input that steers organization resolution.

2. **Forge closure byte-verified**: app_session_bound_user_id() resolves user identity from the same server-side session binding, replacing self-asserted app.user_id attribution inside governed definers — the fully-synthetic-attribution primitive (forged rows naming any user including victim admins) is closed at the same depth.

3. **GUC provenance correct**: app.session_token_hash is set transaction-locally (set_config ..., true) in lib/db.ts from the server-hashed session cookie — the cookie value is server-issued, the hash computed server-side, cookies() read server-side. Even under injection, steering requires a valid token hash of a session bound to the victim org — token theft, categorically harder than assertion. Session lookup validates not-revoked, not-expired, user-active — freshness atoms complete.

4. **Exposure rationale sound**: the three resolution/validation functions write nothing and reveal nothing beyond the caller's own binding (the own-binding oracle is the authentication secret itself); execute narrowed to the four runtime lanes, revoked from public — consistent with the exact-not-hierarchical lattice.

5. **Lane semantics correct**: runtime lanes must prove binding; the system lane passes because lane containment is its boundary — the discrimination honest, not a backdoor.

6. **Conversion in evidence**: governed definers converted (e.g. settlement_negative_balance_outstanding visible in the migration invoking the validation) — the enforcement-exists doctrine satisfied at the byte plane, not merely the helper existing.

## Certification significance
The read+write cross-tenant pair with fully synthetic attribution — the estate's most severe execution-proven defect class — is closed at injection depth. Tenancy isolation is now server-resolved rather than caller-asserted at the governed-definer plane. Honest residual registered fleet-wide: auth_sessions visibility narrowing next. Certification evidence can now cite tenancy isolation as structurally enforced for converted definers.
