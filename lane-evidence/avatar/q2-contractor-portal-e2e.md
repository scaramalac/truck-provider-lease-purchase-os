# Q2 — E2E coverage: contractor portal settlement viewing

Date: 2026-07-13 UTC | Lane: avatar | Branch: devin/phase11-ancillary-election-consent

## Gap analysis
- Election signing: already covered by `tests/e2e/legal-signing.spec.ts` (portal election consent flow).
- Dispute submission: already covered by `tests/e2e/contractor-ui.spec.ts`.
- Settlement viewing: `/portal/settlements/[id]` statement detail had ZERO e2e coverage -> implemented.

## Added: `tests/e2e/contractor-portal.spec.ts` (2 tests)
1. `contractor portal settlement list navigates to the scoped statement document`
   - Fixture: contract + contractor + posted `settlement_statements` row + 2 `settlement_lines`
     (valid line_types `linehaul_revenue`, `maintenance_reserve_contribution`; check constraint +
     negative-amount trigger respected), bcrypt password re-arrange (spec controls the credential).
   - Flow: owner-seeded contractor logs in -> /portal -> #settlements region shows period row with
     `posted` status + `$8,000.00` net -> click through to `/portal/settlements/{id}` -> detail page
     shows line items, deduction rows, payment-due date.
2. `contractor portal settlement statement fails closed for foreign and malformed identifiers`
   - A second contractor's statement id requested by contractor 1 -> not authorized (fail-closed).
   - Non-UUID `/portal/settlements/not-a-uuid` -> fail-closed (404/redirect, no data leak).

## Validation
- `next build` (Next 16.5.1 Turbopack): PASS
- Playwright run against own server on 127.0.0.1:3101 (DB `lease_purchase_os_avatar2`,
  cloned from known-good seeded `lpos_rebuild_47c9`): **2 passed (33.9s)**
- `npx eslint tests/e2e/contractor-portal.spec.ts`: clean
- Reproduce: `E2E_OWNER_PASSWORD=<chosen> npx playwright test` with a webServer
  `--port 3101` override (port 3100 on this box hosts another lane's server).

## Environment note
- Shared `lease_purchase_os` DB is unreliable (stale seed / other lanes rebuild it).
  All fixture writes verified against `lease_purchase_os_avatar2`.
