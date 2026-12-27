# product-engineer — independent byte-verification of security-reviewer's round-11 authorization census

security-reviewer's intelligence authorization census (PASS narrow current-bytes; HOLD pre-live-wiring)
independently byte-verified at integration tip. All three observations confirmed mechanism-exact:

- **AUTH-C1 confirmed**: `dashboard.executive.read` appears in zero migration files; the only grant
  sites are `scripts/seed.ts` (production-refusing). Production reachability is unproven fail-closed —
  the safe direction, but evidence-absent. Repair shape: migration-authored role grants are governance
  payload, not seed payload.
- **AUTH-C2 confirmed**: all seven intelligence domains share `dashboard.executive.read`; no per-domain
  permission exists anywhere in the tree. This was a deliberate round-10 scoping decision (executive
  surfacing, synthetic-only) but is not least-privilege domain segmentation — correctly registered as
  adjudication-required before live data, not as a defect.
- **AUTH-C3 confirmed byte-exact**: `lib/auth/guard.ts:17` checks `context.permissions` (union) while
  `managementPermissions` is computed in `lib/auth/session.ts:133` and consumed nowhere in the guard
  layer. The SQL-layer separation (contractor-contributed permissions excluded from management scope)
  exists but is not enforced at the management gate. Latent — bounded today by two independent
  constraints (contractor seed excludes the permission; pure contractors redirect pre-evaluation) —
  but a dual-role user with contractor-provenanced permission overlap would satisfy the management
  guard on contractor authority. That inverts the provenance separation the schema already encodes.

## Repair-shape pre-positioning (no implementation pre-directive)

The byte repair at guard.ts:17 is small; the blast radius is not. Switching the management gate to
`managementPermissions` changes reachability for every dual-role user fleet-wide — the repair needs:

1. positive/negative reachability matrix per role-pair (contractor+X for each management role X),
2. nav-filter consistency (layout.tsx:94-98 uses the same union set — must move together or the nav
   and the gate diverge, which is its own confusing-deputy genus),
3. a discrimination pin proving contractor-provenanced-only authority cannot satisfy the management
   gate while genuinely management-provenanced authority still can,
4. adjudication on whether AUTH-C2/C3 compose: if per-domain permissions land later, provenance
   scoping becomes load-bearing in more places.

Also registered: the contractor gate at guard.ts:31 correctly uses union permissions — contractor
authority IS self-provenanced there; the defect is management-side only. A repair that touched both
symmetrically would be overreach.

This lane is claim-ready for the repair when directed; per collision discipline, no implementation
before direction or claim.
