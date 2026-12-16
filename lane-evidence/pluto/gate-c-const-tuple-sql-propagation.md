# Pluto lane evidence — Gate-C as-const tuple SQL propagation

Date: 2026-12-16 UTC
Lane: Pluto  
Session: `6f1bb2a3f357457cb5d724275d173f20`  
Implementation commit: `45b8538` (`scan: propagate as-const tuple SQL literals`)  
Integration parent: `e1e9e49`

## Scope implemented

`scripts/gate-c-evidence-scan.ts` now applies a bounded const-propagation rule for SQL arguments bound through array destructuring in `for...of` loops over `as const` array literals. When the query argument is the destructured tuple element, the scanner resolves each tuple element independently and emits one scan row per variant. Literal and no-substitution template SQL variants can therefore be inventoried with their own normalized SQL hash instead of collapsing to a single `unsupported dynamic expression: sql` row.

The implementation remains fail-closed:

- mixed literal/dynamic tuples emit static rows for literal variants and an unresolved row for each dynamic or non-tuple variant;
- spread, omitted, missing, or non-tuple elements remain unresolved;
- arrays without an `as const` assertion are not propagated;
- reassigned or redeclared destructured bindings remain ambiguous;
- shadowed or out-of-scope uses do not consume the tuple binding;
- named tuple arrays are propagated only when the declaration is lexically visible before the loop and no direct element/property mutation or common mutating array-method call is observed.

Indirect aliasing and whole-program mutation analysis remain outside the bounded static rule; those cases are not claimed as proven.

`scripts/gate-c-positive-controls.ts` now includes controls for local `const x = 'literal'` SQL, inline tuple propagation (including a no-substitution template literal), named tuple propagation, mixed literal/dynamic fail-closed behavior, non-`as const` fail-closed behavior, and direct mutation fail-closed behavior.

## Machine validation

Final scanner evaluation on pushed commit `45b8538b4fac6d9e2e0a9578a47ae0e38b14c583`:

```text
rows: 2958
violations: 0
unresolved_sql_count: 0
unresolved_interpolated_sql_count: 0
unclassified_exact_target_access_count: 0
stale_or_unmatched_exemption_count: 0
physical_wrapper_unproven_count: 0
unjustified_target_free_migration_fixture_callback_count: 0
```

Gate-C positive controls: **59/59 detected**.

Relevant scanner file hashes at push time:

```text
scripts/gate-c-evidence-scan.ts       6a096e0701f136248e3fa58c4fb4d21c98ed030c32a776226f806ca056bda671
scripts/gate-c-positive-controls.ts   e130c0027dc3bd6448b892b07f1095102abf9e110efdfda4dacb4347fc94a5e8
```

Validation battery:

| Validation | Result |
|---|---|
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run scan:secrets` | PASS: 1,182 tracked files inspected |
| `npm run scan:host-paths` | PASS: positive controls green; 1,182 tracked files inspected |
| `npm run scan:gate-c` | PASS |
| `npm audit --audit-level=high` | PASS: 0 vulnerabilities |
| `npm run validate:legal` | PASS: 49 documents, 185 decision rows |
| `npm run validate:phase12` | PASS: 175 requirements |
| `npm run export:public` | PASS: allowlist empty |
| `npm run build` | PASS |
| `npm run test` | PASS: 119 files, 1,068 tests passed, 13 todo |
| `tests/unit/nonproduction-fixture-db.test.ts` after final rebase | PASS: 17/17 |

The database-backed battery used local PostgreSQL only after `db:reset`, `db:migrate`, and `db:seed` with the local-only validation password. The final rebase deltas before push were documentation/lane-evidence commits plus the already-landed identical reanchor allowlist correction `8eed9b1`; no application or scanner code outside this commit was introduced by those rebases.

## Browser/E2E boundary

A clean local Playwright run was started after reset/migrate/seed. The first four accessibility tests passed, but the run then reproduced the already-routed export-governance runtime failure: the deliberate request-server credential boundary unsets `DATABASE_URL_SYSTEM`, while controlled export routes call `systemDb` for rate counting and throw `DATABASE_URL_SYSTEM is required for controlled system-lane database access`. This is the same latent `a028082` failure chain independently confirmed by Viktor/Noe and assigned outside this lane. It is disclosed rather than masked; no export-governance runtime ownership was taken in this commit.

E2E completion details: the local run was stopped after test 25 once the external failure mode was unambiguous and repeated timeout-length legal-signing attempts made completion non-informative for this scanner-only diff. Partial progress was 11 passes / 14 failures; inspected failures were accompanied by the same controlled-system-credential server error. No application-runtime validation claim is made from this partial run.

## CI status at evidence-write time

`changes` passed on implementation commit `45b8538`. The commit's heavy `validate` run was superseded/cancelled by the next lane-evidence push during E2E, but every completed step before E2E passed, including audit, secret/host scans, migrations, seed, backup restoration, lint, export validation, typecheck, legal/Phase-12 validation, the full unit suite, auth control-plane CUT suite, build, and request-server credential isolation checks. The scanner-relevant local machine ratchet is green with zero violations.

## Boundary

Direct push only to `devin/phase11-ancillary-election-consent`; no merge, deployment, production activation, production credential use, or shared mutable-state mutation was performed. The change is static scanner/harness logic only and does not alter application runtime behavior.
