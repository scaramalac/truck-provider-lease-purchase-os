# Parameter-matrix registration completeness — exhaustive classification supplement (2026-12-18, code-health)

Supersedes the exemplar-level analysis in `parameter-matrix-registration-quality-2026-12-18.md`
with exhaustive semantic classification of all 38 unregistered `create*` helper candidates.
Method: signature + body inspection for the doctrinal criterion (scan-318..336) — do
permission/role values flow through INPUT PARAMETERS into grants (unbound by pinned SQL
hashes)? Classification script reproducible; classifications verified by direct body reading
for every non-data-only candidate.

## Result distribution

| class | count | meaning |
|---|---:|---|
| PARAMETERIZED-SECURITY | 4 | parameterized permission/role flow into grants — doctrinal registration shape |
| hardcoded-or-noparam-security | 3 | grants exist but byte-bound literals or no parameter influence |
| data-only | 31 | no permission/role grant surface at all |

## The four PARAMETERIZED-SECURITY candidates (all verified at body level)

1. **`tests/unit/financial-scenario-lifecycle.test.ts :: createScenarioFixture`** — the most
   severe instance in the inventory. `input.permissions: string[]` is iterated verbatim into
   `insert into role_permissions(role_code,permission_code) values($1,$2)` — ARBITRARY
   permission codes flow through the parameter into grants; the role itself is even
   dynamically created (`qa_fs_${tag}`). Nothing in any pinned SQL hash constrains which
   permissions a caller may grant. If the registration doctrine covers anything beyond the
   current surface, this is the canonical case.
2. **`tests/unit/admin-users-cut-conformance.test.ts :: createMemberUser`** — `input.roles?: string[]`
   iterated into `user_roles(role_code)` inserts. Two call sites (lines 103, 382) with role arrays.
3. **`tests/unit/admin-users-cut-conformance.test.ts :: createActor`** — takes `roleCode` parameter
   (same file, sibling pattern).
4. **`tests/unit/datatruck-import-state.test.ts :: createManagementUser`** — `roleCode: string`
   parameter flows directly into `insert into user_roles(...role_code) values($1,$2,$3)`.

## hardcoded-or-noparam-security (3) — byte-bound, outside doctrine as written

- `contractor-signing-isolation.test.ts :: createContractorPortalUser` — hardcoded `'contractor'` literal
- `ancillary-charge-permission-boundary.test.ts :: createAncillaryFixture` — grant surface present but not parameter-influenced
- `cut-core-auth-conformance.test.ts :: createLoginFixture` — security-adjacent arrangement, no parameterized grants

## data-only (31) — confirmed outside scope

All fixture creators in escrow/settlement/purchase/legal/equipment/document/general-ledger
families plus helpers.ts `createIsolatedContractor` — no permission/role grant surface.
Note the legal-signature-fixture quadruple definition is one helper exported through
overloaded signatures, not duplication.

## Impact on the pending doctrinal question

The prior assessment flagged 2 strong candidates exemplar-level; exhaustive classification
raises the count to 4 and identifies `createScenarioFixture` as the severity-maximal instance
(arbitrary permission iteration plus dynamic role creation). The doctrinal question is
unchanged — whether scan-318..336 registration widens beyond the adjudicated surface — but
the adjudication input is now complete: widening covers exactly these 4 helpers in 3 files;
everything else in the inventory is verifiably out of scope. Marginal registration cost if
widening is adjudicated: 4 matrix entries, mechanically extractable with the existing
emit-matrix-observations pipeline.

## Non-authorizations

Classification evidence only — no registration performed, no doctrine presumed.

