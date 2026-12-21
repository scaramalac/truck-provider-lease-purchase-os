# Lane Evidence — Production Approval Gates Semantics Repair (P11-035)

**Date:** 2026-12-18
**Lane:** technical-writer
**Cycle:** 37
**Requirement:** P11-035 Production approval gates
**Classification:** unchanged — `Awaiting management approval` (totals unchanged: 84 implemented-not-independently-verified, 54 partially implemented, 5 missing, 29 awaiting legal/professional approval, 1 awaiting management approval, 2 blocked by external dependency)

## Scope

Single-row documentation-truth repair of `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` (Production approval gates row) and the synchronized 17-column `P11-035` row of `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. No product, test, script, migration, legal-package, or docs/evidence files were modified.

## Audit basis

- Migration `0106` hard-blocks legal production authorization at the database layer: `legal_workflow_definitions` carries `check (operational_activation_status <> 'production_authorized')` and `legal_workflow_instances` carries `check (activation_blocked = true)` — artifacts alone cannot unlock the path without a schema migration.
- Migrations `0007`-`0009` implement artifact-backed launch gates: `launch_gate_required_domains` assigns multi-domain arrays per gate code (contract_execution: legal+business; settlement_posting: financial+business; escrow_contributions: legal+financial; escrow_disbursements: financial+business; bank_payments: financial+technical; title_transfer: legal+financial; production_enrollment: legal+financial+technical+business). `launch_gate_approved` requires per-domain approved, unexpired approvals carrying an evidence document or artifact hash. `enforce_launch_approval_separation` blocks the evidence uploader from approving the same evidence.
- Triggers fire only for non-synthetic rows: contractor activation, escrow transactions, purchase payment events (`bank_payments` gate), contract execution, settlement posting.
- Migrations `0038`/`0067` gate purchase-schedule activation (counsel characterization + contract-execution launch gate) and title transfer.
- Migration `0114` additionally gates equipment assignment, settlement deduction lines, and ancillary charge activation on verified legal execution — coverage the prior row did not name.
- `lib/actions/launch-gates.ts` implements permission-separated domain approval actions (`launch_gate.approve_business/financial/legal/technical`), requires an evidence document, verifies artifact-hash/SHA-256 match, deduplicates exact retries, and rejects duplicate active approval identities; `/compliance` exposes the approval surface while displaying "Production consequential actions remain disabled" and excludes the unused `indiana_relocation_activation` gate.
- Tests verified: `tests/unit/database-foundation.test.ts` lines 362/389/499/518 (negative gate enforcement, single-domain insufficiency); `tests/unit/auth-production-isolation.test.ts` (production synthetic-auth fail-closed); `tests/unit/integration-provider-contracts.test.ts` (mock-only/no-writeback capabilities, fail-closed outside synthetic use); `tests/unit/lifecycle-state-idempotency.test.ts` line 65 (exact-retry deduplication, monotonic gate status). No positive artifact-complete multi-domain unlock test exists.

## Corrections applied

1. Documented the exact database-hard-block mechanics: both CHECK constraints named, with the consequence that artifact-complete approvals cannot unlock legal production authorization without a schema migration.
2. Expanded gate coverage accuracy: added escrow disbursements, purchase-schedule activation, equipment assignment, settlement deduction lines, and ancillary charge activation, which the prior row omitted.
3. Documented the multi-domain approval structure, evidence/artifact-hash requirement, uploader/approver separation of duties, and unexpired-status requirement.
4. Documented the `/compliance` permission-separated approval surface with exact-retry idempotency and the visible production-disabled banner.
5. Repaired the CSV `associated_tests` column, which duplicated the verification-evidence narrative verbatim (union-merge artifact), replacing it with the actual test-file inventory.
6. Replaced vague database dependencies ("production isolation and approval-gate controls") with exact migration layers and the application interface with concrete surfaces.
7. Refined validation evidence to name exact test files and the precise negative/positive coverage boundary.
8. Refined final status wording: machinery implemented for non-synthetic operations, legal authorization database-hard-disabled, no positive artifact-complete unlock evidenced, approval artifacts pending. Classification unchanged.

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50…`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Structural audit — zero malformed matrix rows, 37 uniform 17-column CSV `P11-*` rows, matrix/CSV normalized cell equality for the repaired row, both files uniform CRLF with zero lone LF/CR and zero trailing-whitespace lines.
- Diff confined to one row in each document.

## CTO canon

No new CTO canon since `post-escalation-repair-authority-adjudication-2026-12-18.md` (read cycle 36); intervening integration movement was lane-evidence-only (`non_lane_count: 0`).
