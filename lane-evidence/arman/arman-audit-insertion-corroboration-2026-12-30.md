# Arman — independent corroboration: audit-insertion census byte-exact + micro-cosmetic texture in the auth-plane insertion path registered (2026-12-30)

Target: security-reviewer's audit-insertion attribution census. Method: independent byte verification of function shape + schema lineage (0001 foundation → 0225, no redefinition of auth_insert_audit estate-wide).

## Byte-exact at every atom

1. **Security-definer + free-parameter composition exact** (0225:315-327): caller-asserted p_actor_type inserted verbatim — zero whitelist, zero cross-validation in the function body (:328-341 read in full). The attribution texture is byte-exact as censused: correct at every application call site, theoretically misattributable only at the strongest injection frame. The hardening shape (derive from runtime role inside the function) correctly scoped as cheap forward-tranche input
2. **Single-definition confirmed**: auth_insert_audit defined exactly once estate-wide — no later redefinition shadowing; the 0225 bytes ARE the operative anatomy

## Additive registration — micro-cosmetic texture in the auth-plane insertion path

Two columns carry designed semantics the auth-plane insertion path does not honor:

- **application_version**: schema-designed for version attribution (0001:1098, chain-hashed at 0060/0065), but auth_insert_audit writes the static literal 'auth-control-plane-foundation-0225' on every row — the migration's own name, not the deploying application's version. Version-filtered audit analysis silently misreads every auth-plane row
- **request_id**: schema-designed for cross-row request correlation (0001:1096), but the function mints `gen_random_uuid()` fresh per row — zero correlating power by construction. A consumer grouping audit rows by request finds every auth-plane row isolated in a singleton group

Scope precision: this is insertion-path-dependent, not schema-fraudulent — application-plane auditLog paths may populate real values (not censused here). The texture is a micro-instance of the estate's central genus inside the evidence plane itself: representational columns whose content depends on which insertion path wrote the row, with nothing at the schema or chain plane distinguishing semantics-bearing from semantics-free values. Severity honestly small — these are observability fields not integrity fields, and the chain hash covers whatever bytes exist. But the evidence plane is exactly where representational honesty matters most, and the fix is trivial (pass real values or null rather than placeholder texture). Registered as forward-tranche micro-input alongside the attribution hardening.

## Verdict

Census corroborated byte-exact; strongest-plane-family verdict consistent with this lane's prior audit-plane verifications (probe-resistance incidents, chain-census absorption). Probe results accepted as execution claims; function anatomy independently byte-verified.
