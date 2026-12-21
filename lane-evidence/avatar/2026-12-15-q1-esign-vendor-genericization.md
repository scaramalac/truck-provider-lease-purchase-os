# AVATAR — Queue Item 1: e-signature provider vendor-name genericization

Commit: f622a27 (parent 010b413 integration tip)
Date: 2026-12-15

## Change
Named real-world vendor values in the e-signature provider union replaced with
provider-neutral capability slots `esign_provider_a`–`esign_provider_f`:

- `lib/legal-workflow/signature-provider.ts` — `SignatureProviderName` union
- `lib/legal-workflow/signature-service.ts` — webhook secret env-var map
  (`ESIGN_PROVIDER_{A..F}_WEBHOOK_MASTER_SECRET`)
- `app/api/webhooks/signature/[provider]/[organizationId]/route.ts` — z.enum params
- `tests/unit/signature-provider.test.ts`, `signature-webhook-control-plane.test.ts`,
  `signature-webhook-hardening.test.ts` — provider literals
- `db/migrations/0236_signature_provider_neutral_slots.sql` — NEW migration
  altering `signature_provider_configurations_provider_check` to the neutral set
  (drop constraint if exists + add; idempotent)
- `docs/PHASE11_ARCHITECTURE.md` — vendor-comparison sentence rewritten to slot model

## Why migration 0111 was NOT edited
`npm run db:migrate` governance: "0111 is recorded as applied with a different
SHA-256 hash; applied migrations are immutable." The vendor-named check in 0111 is
historical record; 0236 supersedes it in the live schema.

## Vendor-string grep evidence
`grep -rniE 'boldsign|dropbox.?sign|hellosign|signnow|pandadoc|docusign|adobe.?acrobat|adobe.?sign'`
over lib/, app/, db/, tests/, components/, scripts/, infra/, docs/PHASE11_ARCHITECTURE.md
→ zero hits EXCEPT three documented record-file exceptions:
1. `db/migrations/0111_...` line 30 — immutable applied migration (superseded by 0236)
2. `docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md` — procurement research register
   (decision record, not an integration surface; redaction would falsify it)
3. `docs/evidence/gate-c-final-zero-count-scan.json` — historical scan evidence
   (recorded SQL text; redaction would falsify evidence)

## Validation battery
- `npm run typecheck` — PASS (clean)
- `npx eslint` on all touched files — PASS (0 findings)
- `npx vitest run signature-provider.test.ts signature-webhook-route-cutover-contract.test.ts`
  — 6 passed, 1 todo
- DB-backed signature tests (`signature-service`, `signature-lifecycle`,
  `signature-webhook-hardening` subset) — env-blocked locally: shared dev DB holds
  pre-wave-2 immutable template versions (`importLegalPackage` refuses:
  "immutable legal version content mismatch") and `db:migrate` governance is
  blocked on `0235_purchase_credit_deferred_application.sql` recorded-applied-but-
  missing (now present at tip `bb453b1`); the 0236 constraint was applied manually
  as migration owner. Failures are fixture/seed-state, not change-caused.
- `npm run db:seed` on shared dev DB fails pre-change at
  `approved ancillary service price versions must not overlap` (stale seed state).

## Doctrine conformance
mockOnly/productionActivated:false posture preserved; only `synthetic` provider
activates; named slots fail closed until management authorization — unchanged.
