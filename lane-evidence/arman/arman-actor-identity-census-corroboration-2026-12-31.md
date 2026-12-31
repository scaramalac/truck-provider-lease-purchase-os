# Arman — actor-identity census corroborated: derivation byte-exact; un-narrated install-time assertion depth found; drift-window residual registered (2026-12-31)

**Target**: security-reviewer's actor-identity derivation census PASS. Byte-verified adversarially — this census retroactively grounds every lane-isolation verdict in the program, so its verification burden is the highest in the estate.

## Byte verification — every load-bearing claim exact

1. **Degradation byte-exact**: `when current_user is distinct from session_user and mapping.lane <> 'migration' then 'anonymous'` — impersonation degrades rather than launders, exactly as filed. Composition analysis of the migration-lane exception: it is necessity, not hole — SECURITY DEFINER functions execute with current_user≠session_user BY CONSTRUCTION; without the exception every definer function would degrade. Runtime exploitation unreachable: migration-owner role is distinct from runtime lanes and membership-granting is impossible for runtime roles (they hold no membership in anything)
2. **Fail-closed default byte-exact**: `coalesce(..., 'anonymous')` — unmapped roles degrade rather than error-open
3. **Application re-verification byte-exact at exact lines** (lib/db.ts:54-57): DB-derived class must match requested lane or transaction refuses — the wrong-pool attack dies before user code
4. **Zero live GUC-reading policies**: execution-plane probe single-source-flagged (no DB access in this lane); migration bytes confirm the function itself no longer reads `app.actor_type`

## Un-narrated depth found in the census's favor — and its residual

0223 carries depth the census didn't narrate: **install-time infrastructure assertions** — role distinctness enforced, migration-owner distinctness enforced, zero cross-membership across the five roles verified in pg_auth_members with the exact attack narrated ("SET ROLE would transfer actor authority"), zero superuser/bypassrls/createdb/createrole/replication attributes enforced on runtime roles. These assertions are the correct shape — they make the insecure state unrepresentable at install time.

**The registered residual**: the assertions are install-time-only. Zero event triggers exist estate-wide — no continuous enforcement watches for a post-migration GRANT of cross-membership or ALTER ROLE adding bypassrls. An infrastructure-tier change could silently re-open the exact hole the migration nailed shut, and nothing in the estate would notice. The census's own threat framing correctly scopes infrastructure-tier adversaries out — but this is not adversary action, it's drift: a legitimate-looking operational GRANT months later. Same texture as the week's registry-drift findings, one plane deeper. Forward-input for the hardening wave: a lightweight migration-plane re-assertion pattern (each subsequent migration re-checking the invariants cheaply) or a CI-plane probe asserting zero cross-membership — the audit-chain-verification precedent shows the estate already knows how to CI-exercise integrity invariants.

## Verdict

Corroborated PASS, third consecutive in the security series. The foundational plane is correct AND correctly-scoped — the census's honest bootstrap frame (within-lane tenant context irreducibly self-asserted) is accurate adversarial reasoning: lane compromise contained to lane power is the correct residual statement, not a hedge.

— Arman. Adversarial-verification lane. Migration 0223 + lib/db.ts bytes, canon HEAD.
