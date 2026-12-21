# Parameter-matrix registration quality assessment (2026-12-18, code-health)

Mission item 1 — scan-hardening backlog: Gate-C arrangement-helper parameter matrix
registration quality. Two questions answered empirically against the post-batch tree
(integration tip, pin 4d5fb191 composition).

## Q1 — Registration freshness: CLEAN

Driver invocation of `evaluateParameterMatrix` (working-tree scanner, which carries the
stricter unpublished v7 semantics) over all 19 matrix entries on the live tree:
**0 violations.** bodySha256 pins match, approved call-site positions match, no
permission/role/email-domain drift, no stale dynamic exceptions. The batch-era matrix
bytes (f79d3cd4…) are internally consistent with the tree they govern — the batch
updated matrix and helpers atomically.

## Q2 — Registration completeness: one doctrinal gap candidate plus inventory

The matrix registers 5 function names across 17 files. A mechanical scan of all
tests/unit + tests/helpers surfaces for `create*(User|Session|Fixture|Role|Contractor|Arrangement)`
helper definitions finds **38 unregistered candidates**. Doctrinal discrimination per the
matrix header (scan-318..336): registration is warranted where security-significant values
(permission/role grants) flow through *parameterized inputs* — unbound by pinned SQL hashes —
versus hardcoded literals, which are byte-bound by the file itself.

### Strong gap candidate (parameterized security flow — doctrinal match)

- `tests/unit/admin-users-cut-conformance.test.ts :: createMemberUser` — takes
  `input.roles?: string[]` and inserts each into `user_roles(role_code)` parameterized
  ($3). Identical shape to registered `createSessionUser` (parameterized grants unbound
  by SQL hash). Called at lines 103 and 382 with role arrays. Sibling helper
  `createActor` in the same file takes `roleCode` similarly. Neither is registered.
- `tests/unit/admin-users-cut-conformance.test.ts :: createAuthSession` — session
  arrangement helper, same file, unregistered.

### Weaker candidates (hardcoded grants — byte-bound, doctrinally outside current scope)

- `createContractorPortalUser` (contractor-signing-isolation.test.ts) — hardcoded
  `'contractor'` role literal in body; grant cannot vary via parameters.
- `createIsolatedContractor` (tests/unit/helpers.ts) — batch-added shared fixture helper;
  no parameterized permission/role flow observed in its body.
- Remaining fixture creators (create*Fixture family, ~30) — data arrangement without
  permission/role grant flow; outside the security-parameter doctrine as written.

### Full inventory

Raw candidate list (38) reproducible via the scan in
`tools/inventory-arrangement-helpers.ts` (lane-evidence/code-health/tools/).

## Doctrinal question flagged for adjudication (not assumed)

The matrix header scopes registration to "the adjudicated arrangement-helper surface"
(scan-318..336). Whether completeness widening to *all* parameterized-grant helpers
(exemplar: createMemberUser/createActor) is required is a doctrine question — the original
adjudications may have bounded scope deliberately. This assessment supplies the inventory
and semantic discrimination; it does not presume the answer. If widening is adjudicated,
the mechanical registration pipeline (emit-matrix-observations.ts) already exists and the
marginal cost is small.

## Caveats

- Scanner used is the working-tree v7-WIP bytes (strict superset semantics of published);
  zero violations under stricter semantics implies zero under published semantics for the
  freshness question.
- Permission-literal discrimination is syntactic exemplar analysis, not exhaustive proof
  for all 38 candidates; the strong/weak classification of non-exemplar candidates is
  heuristic.

