# Lane Evidence — Final Restrictions Semantics Repair (P11-037)

**Date:** 2026-12-18
**Lane:** technical-writer
**Cycle:** 39
**Requirement:** P11-037 Final restrictions
**Classification:** unchanged — `Implemented but not independently verified` (totals unchanged: 84 implemented-not-independently-verified, 54 partially implemented, 5 missing)

## Scope

Single-row documentation-truth repair of `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` (Final restrictions row) and the synchronized 17-column `P11-037` row of `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. This completes the repair pass across all 37 main matrix rows. No product, test, script, migration, legal-package, or docs/evidence files were modified.

## Audit basis

- `db/migrations/0225_auth_control_plane_foundation.sql` lines 342-358: `auth_assert_production_isolation()` SECURITY DEFINER raises `production authentication isolation check failed` when any active user has an `@example.invalid` email or a `synthetic`-prefixed full name.
- `lib/auth/production-isolation.ts`: preview-demo MFA bypass throws in production; assertion delegates to the governed database function. Invoked in `lib/actions/auth.ts` line 54 (login) and `lib/auth/session.ts` line 53 (session establishment); `tests/unit/auth-production-isolation.test.ts` line 38 pins server-startup dependency registration.
- `lib/actions/admin-users.ts` lines 177-189: reset URLs are exposed only when `APP_ENV !== 'production'`; production email delivery is unconfigured; `requestPublicPasswordResetAction` is a deliberate non-creating no-op. Reset paths therefore fail closed by absent delivery channel rather than by an explicit guard — a precision the prior row's "fail closed" framing blurred.
- Launch-gate/legal hard-block machinery (migrations `0007`-`0009`, `0106`, `0114`) already documented in the repaired P11-035 row; cross-referenced here rather than duplicated.
- `tests/unit/integration-provider-contracts.test.ts` line 45: mock-only capabilities without production activation or write-back; line 72: fail closed outside synthetic development use.
- `app/(authenticated)/uat/page.tsx`: every UAT step carries clearly-synthetic fixture examples and "no real … authorized" expectations; `docs/PRODUCTION_READINESS.md` line 71 prohibits real enrollment/execution/financial movement/title transfer/filing/write-back.
- `tests/unit/auth-control-plane-foundation.test.ts` lines 540-552: isolation-probe positive/negative controls — production-shaped domains pass only outside `example.invalid`.
- `tests/unit/nonproduction-fixture-db.test.ts` line 37: rejects production fixture-database use; line 42: rejects migration credentials reusing runtime roles.
- `tests/e2e/uat.spec.ts` lines 68-70: verifies credential-source instructions and absence of secret-path leakage in UAT surfaces.

## Corrections applied

1. Replaced the vague "production authentication/reset paths" framing with exact mechanics: the migration `0225` SECURITY DEFINER attestation, its synthetic-identity detection shape, login/session invocation points, startup-dependency registration, and preview-bypass production refusal.
2. Documented the reset-path distinction: fail-closed by absent production delivery channel and non-creating public reset, not by explicit guard.
3. Replaced the unverifiable "seed/feature-gate tests confirm disabled execution flags" evidence claim (no such test corpus exists) with the actual evidence: isolation-probe positive/negative controls, synthetic enforcement-flag boundary tests, fixture-database production rejection, and UAT credential-instruction/no-leakage browser assertions.
4. Documented UAT per-step synthetic-fixture instructions and the PRODUCTION_READINESS prohibition as implementation facts.
5. Repaired the CSV `associated_tests` column, which duplicated the verification-evidence narrative verbatim (union-merge artifact), replacing it with the exact eight-file test inventory.
6. Replaced vague database dependencies and application interface columns with exact migration layers and concrete modules.
7. Preserved the accurate central gap: no comprehensive technical data-classification control detects or prevents real contractor/company data entry. Classification and final status wording unchanged — both verified accurate.

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50…`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Structural audit — zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, matrix/CSV normalized cell equality for the repaired row, both files uniform CRLF with zero lone LF/CR and zero trailing-whitespace lines.
- Diff confined to one row in each document.

## CTO canon read this cycle

`vpk-pin-target-correctness-adjudication-2026-12-19.md`, `vpk-v1-analysis-adjudication-2026-12-19.md`, `vpk-v2-probefile-lf-binding-addendum-2026-12-19.md`, and `vpk-v3-delta-specification-2026-12-19.md` — binding-run probe-pack verification analysis/revision machinery; none affect these documentation facts. Intervening integration movement was lane-evidence-only (`non_lane_count: 0`).
