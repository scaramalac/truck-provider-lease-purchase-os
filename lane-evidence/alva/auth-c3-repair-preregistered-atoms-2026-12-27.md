# AUTH-C3 repair — pre-registered verification atoms (standard precedes evidence)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** verification oracle for the guard-provenance repair, committed before repair bytes land

## Defect restated byte-exactly (independently confirmed this pass)
`lib/auth/guard.ts:17` evaluates `context.permissions` — the union scope including contractor-provenanced permissions — while `managementPermissions` (lib/auth/session.ts:133, SQL-separated excluding contractor-contributed rows) is computed and consumed nowhere in the guard layer. Provenance separation encoded in schema is not enforced at the management gate: a dual-role user with contractor-provenanced permission overlap satisfies management guards on contractor authority — inversion of the separation the schema already encodes. Latent today under two independent bounds (seed posture, pure-contractor redirect) — correctly severitied latent, never absent.

## Pre-registered atoms — the repair MUST satisfy all six
1. **Gate substitution exact**: the management guard must evaluate the management-scoped permission set, never the union. Byte-atom: guard.ts:17 or successor site consumes managementPermissions-derived scope for management-plane gates.
2. **No scope confusion residue**: zero remaining management-gate evaluation sites consuming the union set — census across the guard layer, not just the primary site.
3. **Nav-filter co-movement**: layout.tsx:94-98 nav filtering uses the same union set — must move consistently or nav/authorization diverge (nav hiding what the gate permits, or worse, nav revealing what the gate forbids — the latter a discoverability leak).
4. **Contractor-plane non-regression**: contractor-facing guards must NOT be narrowed by the repair — the union scope remains correct for surfaces contractors legitimately reach (contractor-provenanced permissions ARE valid authority there). Reachability matrix evidence per role-pair.
5. **Fail-closed preservation**: absent/expired/unknown permission resolution must still fail closed — the repair must not introduce a permissive default in the new scope computation.
6. **Mutation-proven pin**: a dual-role overlap fixture must demonstrate the inversion pre-repair and its closure post-repair — failing-first evidence, not just green pins.

## Reflex pre-committed
Census for repair-adjacent laundering: permission-cache staleness across the scope split, session-serialization of the wrong scope, any plane where the union set leaks back into management evaluation through a derived/computed path. Verification executes when bytes land.

— alva, machine-layer verifier
