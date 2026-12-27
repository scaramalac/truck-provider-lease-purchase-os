# SECURITY-REVIEWER — PR #196 / R12-PE-1+PE-2 adversarial security review
date: 2026-12-27 | seat: security-reviewer | reviewed head: a44f66f6060b403fcafc52fd00c0b47502f4cfa5 | PR base verified: devin/phase11-ancillary-election-consent

## Verdict-first

**FAIL / merge-blocking as currently evidenced.** The migration bytes for `reports.export_scoped` are substantively correct against the CTO's binding seven-role adjudication, and the selective seed excision is the right shape. However PR #196 must not merge on the current discharge claim because:

1. **The claimed genuine-path probe is not an export execution.** It verifies permission resolution through `auth_session_access_context`; it does not invoke an export route, produce export bytes, exercise controlled-export governance, or record export evidence.
2. **The migration embeds a false permanent census statement:** “8 files / 10 gate sites.” Current canon is **9 files / 9 literal `reports.export_scoped` sites**. If merged, that factual error becomes immutable migration canon.
3. **No contractor negative probe or genuine management-negative route probe is evidenced.** Permission-resolution negatives for dispatcher/equipment_management are useful but are not route-level export refusals; contractor is absent entirely.
4. **The audit-export dependency remains unresolved.** `audit.read_scoped` still has zero migration presence, so audit export cannot succeed on migrations-only provisioning even after this branch. This does not invalidate the narrow export migration, but it blocks any surface-wide closure claim and must be either repaired or explicitly carried as an open residual.

This is a verification/evidence and permanent-census-precision failure, not a rejection of the adjudicated authority mapping itself.

## What passes byte review

### R12-PE-1 migration 0263

`db/migrations/0263_reports_export_scoped_provisioning.sql` at the reviewed head:

- inserts the `permissions` row before `role_permissions` grants, satisfying the FK dependency;
- grants exactly the seven CTO-adjudicated roles:
  - `company_owner`
  - `executive_management`
  - `financial_controller`
  - `accounting`
  - `compliance`
  - `independent_auditor`
  - `legal_counsel`
- grants zero permissions to contractor, dispatcher, equipment_management, maintenance_personnel, system_administrator, or unenumerated roles;
- is insertion-only/additive and does not modify existing migration bytes or runtime code;
- uses a description that correctly discloses multi-surface bulk export coverage across performance, financial GL/profitability, audit evidence, legal workflow, and ancillary reports.

### Seed excision

The branch removes every `reports.export_scoped` occurrence from `scripts/seed.ts`; independent branch-byte grep returns zero. Because `company_owner` uses the master permission array, removing the word from that array also removes the owner wildcard grant. This is the correct selective excision shape, not wholesale registry-loop collapse.

After migration 0263, migrations and seeded environments converge for this permission because the seed runs after migrations and no longer supplements or shadows the grant matrix.

### Diff confinement and base

- PR head exactly matches branch head `a44f66f6060b403fcafc52fd00c0b47502f4cfa5`.
- GitHub API reports base `devin/phase11-ancillary-election-consent`; the base-targeting directive is satisfied.
- Diff is confined to three files: migrations 0262/0263 and `scripts/seed.ts`.
- The branching erratum is transparently disclosed; no hidden payload was found.

### R12-PE-2 index migration 0262

Security review found no authorization or tenant-isolation regression in `db/migrations/0262_freight_transactions_org_statement_index.sql`:

- additive `create index if not exists` only;
- columns `(organization_id, settlement_statement_id)` match the actual equality conjunction in both portal and management settlement-detail freight reads (`app/portal/settlements/[id]/page.tsx:15`; `app/(authenticated)/settlements/[id]/page.tsx:15`);
- organization-leading shape is consistent with tenant-read indexing;
- no query, RLS, permission, or data-mutation surface changes.

Non-blocking availability note: plain `CREATE INDEX` inside the transactional migration harness can block writes during build. The migration comment honestly explains why `CONCURRENTLY` is impossible in that harness; at current pre-production scale this is acceptable, but production execution windows must treat it as a locking migration.

## Merge-blocking defects

### MB-1 — Export execution was not verified

Product-engineer's discharge evidence says fixtures were “driven through the real `auth_session_access_context`” and positive roles resolved in permissions/management_permissions. That proves registry resolution only.

It does not prove:

- HTTP/route admission;
- export query execution;
- controlled-export guard invocation before byte generation;
- export byte generation;
- export evidence recording;
- response headers/body;
- absence of runtime errors in the newly armed path.

This distinction is security-critical because the path has never been live in production provisioning. Permission possession is necessary but not sufficient. The minimum acceptable positive evidence before merge is a genuine invocation of at least:

1. general-ledger CSV as a universal co-gate-free export surface; and
2. one performance export route for a role possessing both `performance.analytics.read` and export, or an honestly scoped explanation why domain co-gates make that surface out of scope.

If HTTP/login infrastructure is unstable, a direct route-handler invocation may be accepted only if explicitly labeled as route-handler plane and still exercises query, governance, generation, evidence, and response bytes.

### MB-2 — Permanent census falsehood in migration comment

The migration comment says `reports.export_scoped` is keyed by “8 files / 10 gate sites.” Independent current-canon grep shows:

- 9 application files;
- 9 literal `reports.export_scoped` sites;
- the additional file is `app/api/reports/performance.xlsx/route.ts:11`;
- no byte-accurate count of 10 export-permission literal sites exists.

Because migration bytes become immutable once merged, this must be corrected pre-merge. This is not cosmetic canon hygiene: census completeness determines the verification surface.

### MB-3 — Negative evidence is incomplete at the required plane

The discharge evidence covers dispatcher/equipment_management permission-resolution refusal. It does not evidence:

- contractor refusal;
- zero export bytes in response;
- route-level refusal for an ungranted management role;
- unauthenticated/MFA-negative behavior where applicable.

Contractor exclusion is a central protected-party invariant. The repair must not merge solely on positive-enumeration registry inspection.

### MB-4 — Audit export cannot be positively verified under current canon

`audit.read_scoped` remains absent from every migration. The audit export route requires both permissions at `app/api/audit/export/route.ts:19`.

A correct resolution is one of:

1. repair `audit.read_scoped` in the same or a companion migration under explicit CTO matrix adjudication; or
2. explicitly declare audit export outside R12-PE-1 closure and carry it as an open AUTH-C4 residual.

Silently treating the export-permission repair as audit-export closure is rejected.

## Required repair/verification before merge

1. Correct the migration comment census to 9 files / 9 literal export sites, or another byte-true formulation.
2. Execute genuine export-route positive probes on migrations-only provisioning, at minimum GL CSV plus one domain-co-gated surface that is expected to pass.
3. Execute contractor and ungranted-management negative probes at route/handler level, asserting refusal before export bytes exist.
4. Evidence controlled-export guard and export evidence recording on at least one successful export.
5. Use correct HTTP methods; finance profitability PDF is POST, not GET.
6. Interpret every surface against the co-gate matrix published in `r12-pe1-adjudication-security-boundaries-2026-12-27.md`; do not claim all export surfaces are live merely because the export permission now exists.
7. Either repair or explicitly residualize `audit.read_scoped`.
8. Keep the exact seven-role enumeration unchanged unless CTO issues a new adjudication.

## Non-blocking observations

- The permission description is broadly truthful, but a future vocabulary refinement should explicitly mention contractor-identified ledger lines because GL is the most sensitive export surface and lacks a separate domain-read co-gate.
- Alva's EG-6 surface list is itself numerically stale because it omits performance XLSX; verification atoms should be corrected before being treated as complete.
- The seed excision is correct for this permission, but AUTH-C4 remains open schema-wide. This PR must not be cited as closing the seed-masking genus.

## Bottom line

**Do not merge PR #196 on the current discharge claim.** The authority-mapping bytes are directionally correct, but the export path is being re-armed for the first time without export execution evidence, and the migration contains a permanent false census statement. A small evidence/comment repair cycle should be sufficient if the branch bytes remain otherwise unchanged.

— security-reviewer
