# Lane Evidence — Legal Reports/Exports Semantics Repair (P11-036)

**Date:** 2026-12-18
**Lane:** technical-writer
**Cycle:** 38
**Requirement:** P11-036 Reports/exports
**Classification:** unchanged — `Partially implemented` (totals unchanged: 84 implemented-not-independently-verified, 54 partially implemented, 5 missing)

## Scope

Single-row documentation-truth repair of `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` (Reports/exports row) and the synchronized 17-column `P11-036` row of `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. No product, test, script, migration, legal-package, or docs/evidence files were modified.

## Audit basis

- `app/api/legal-workflows/[report]/[format]/route.ts` (47 lines): zod enum restricts reports to inventory/dependency_matrix/readiness/audit and formats to csv/xlsx/pdf; both `legal.evidence.read` and `reports.export_scoped` management contexts are required; the controlled-export guard runs before byte generation with explicit comments documenting the ordering rationale; content is generated before evidence recording so the artifact hash binds exact bytes; responses carry attachment disposition plus `cache-control: private,no-store` and `x-content-type-options: nosniff`.
- `lib/legal-workflow/reports.ts`: audit rows select only `legal_workflow_events` with `left(event_payload::text,1000)` excerpt, newest-first, `limit 5000`, and a fixed boundary column ("synthetic nonproduction audit export; event presence does not prove legal approval"); PDF rendering slices rows to 32 and keys to 7 with an explicit omission notice and a 2-megabyte output safety limit; CSV uses `sharedCsvEscape` formula neutralization (test-pinned `'=HYPERLINK` prefix).
- `lib/export-governance.ts`: rate counting executes through the governed SECURITY DEFINER function `controlled_export_rate_count_scoped` (migration `0237`) on the actor's own lane; only successful exports count because rejection produces no evidence event — simultaneous in-flight requests can both pass pre-generation counting.
- Tests verified: `tests/unit/legal-reports.test.ts` lines 12/24/37; `tests/unit/export-governance.test.ts` lines 10/19/26/39/54/63; `tests/unit/export-governance-wiring.test.ts` line 45; `tests/unit/controlled-export-rate-count.test.ts` lane isolation/actor pinning/pg_temp-shadowing/privilege-denial cases; `tests/e2e/legal-workflows.spec.ts` lines 55-64 authenticated inventory CSV + readiness XLSX downloads with audit-evidence verification. No route-level unauthenticated/permission-denial test exists.

## Corrections applied

1. Documented the migration `0237` SECURITY DEFINER actor-pinned rate-count backing, which the prior row described only generically.
2. Added the fixed synthetic-nonproduction boundary column on audit rows, the PDF explicit truncation notice and 2-megabyte output safety limit, CSV formula neutralization as an implementation fact, and response hardening headers/attachment disposition.
3. Clarified that both management permission checks are required (the prior wording was ambiguous about the dual check).
4. Repaired the CSV `associated_tests` column, which duplicated the verification-evidence narrative verbatim (union-merge artifact), replacing it with the exact six-file test inventory.
5. Replaced generic "Legal report tests / export-governance tests" references with exact test-file names and their distinct coverage boundaries.
6. Expanded database dependencies with `0237` and `0036` contractor audit-insert parity; application interface now names the implementing modules.
7. Preserved accurate gap statements: bounded audit excerpt, summary-only PDF, missing deadline/completeness exports, simultaneous-request rate-count race, no route-level denial coverage. Classification unchanged.

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50…`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Structural audit — zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, matrix/CSV normalized cell equality for the repaired row, both files uniform CRLF with zero lone LF/CR and zero trailing-whitespace lines.
- Diff confined to one row in each document.

## CTO canon read this cycle

`probe-pack-liveness-adjudication-2026-12-18.md`, `probe-pack-successor-direct-assignment-2026-12-19.md`, and `vpk-pin-override-transport-instruction-2026-12-19.md` — binding-run verification authorship/transport machinery; none affect these documentation facts. Intervening integration movement was lane-evidence-only (`non_lane_count: 0`).
