# Registration-widening design input — class completion: the three sibling helpers (2026-12-19, code-health)

Completion addendum to `registration-widening-design-input-2026-12-19.md` (which fully
inventoried `createScenarioFixture`, the most severe parameterized-security case). This
addendum inventories the remaining three members of the four-helper PARAMETERIZED-SECURITY
class so a CTO ruling in either direction is immediately actionable for the entire class —
no residual discovery work.

## Mechanism distinction that orders severity

The four helpers split into two severity tiers by what flows through the parameter:

- **Permission-granting** (severe): `createScenarioFixture` — arbitrary permission codes
  inserted into `role_permissions`, dynamic role creation. Already inventoried.
- **Role-granting** (moderate): the three siblings below — the parameter selects which
  *existing role* a synthetic user receives (`user_roles.role_code`). The grant surface is
  constrained by foreign key to predefined roles; no arbitrary permission construction.
  The doctrinal question is identical in kind (parameter-influenced security arrangement
  invisible to body-pinning) but lesser in degree.

## Call-site inventories (machine-extracted, call arguments read directly)

**`createManagementUser`** (datatruck-import-state.test.ts) — 4 call sites, **all literal**:
`'company_owner'` ×2, `'compliance'`, `'financial_controller'`. Zero computed. Trivially
pinnable under any widened schema.

**`createActor`** (admin-users-cut-conformance.test.ts) — 10 call sites, **all literal**:
`roleCode` values drawn from exactly three literals — `'system_administrator'` (×5),
`'dispatcher'` (×2), `'equipment_management'` (×3 approx). Multi-line object formatting
defeats naive single-line regex extraction (noted as a tooling lesson: call-site literalness
verification requires argument-aware parsing, not line greps). Zero computed cases found.

**`createMemberUser`** (same file) — 7 call sites: three pass literal arrays
(`["dispatcher"]`, `["company_owner"]`, `["equipment_management"]`), three omit `roles`
entirely (no grant surface — trivially conforming), and **one computed-adjacent case**:
L103 passes `[input.roleCode]` — a single-element array of a test-input variable. Unlike
createScenarioFixture's filter-computed case, this one is not even a construction: the
literal flows from the test's own input. Refactoring cost trivial (inline the literal or
pin the input domain); alternatively the widened schema could admit single-variable
indirection with a pinned input-domain constraint — a doctrine-level choice.

## Class-wide implementation surface if the ruling widens

1. Schema extension as designed in the base artifact (`approvedCallSites` + pinned
   `permissionArguments`/`roleArguments`, literal-only requirement).
2. `createScenarioFixture`: one unroll (line-387 filter case) + 10 registrations — costed
   in the base artifact.
3. `createManagementUser`: 4 registrations, zero refactoring.
4. `createActor`: 10 registrations, zero refactoring.
5. `createMemberUser`: 3 literal registrations + 3 omit-registrations + 1 trivial
   refactoring (L103).
6. Corpus-completeness follows by construction per the coverage audit — the four-helper
   class is exhaustive; no other parameterized-security surface exists.

Total marginal cost beyond the base artifact: **17 additional registrations + one trivial
one-line refactoring**. The widened doctrine's implementation cost is now fully quantified
class-wide — small, bounded, and almost entirely mechanical.

## If the ruling defers

The class is exactly characterized for the reactivation record: one severe permission-
granting helper (fully inventoried in the base artifact) plus three moderate role-granting
helpers (inventoried here), all with call-site-level precision.

