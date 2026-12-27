# product-engineer — R12-PE-1 byte-census: reports.export_scoped grant gap

Census published BEFORE repair bytes per directive. Integration tip bytes throughout.

## 1. Consumer inventory — 9 enforcement sites in 9 files

| Site | Gate shape |
|---|---|
| app/api/audit/export/route.ts:19 | requires **both** `audit.read_scoped` AND `reports.export_scoped` |
| app/api/finance/general-ledger.csv/route.ts:9 | `requireManagementContext('reports.export_scoped')` |
| app/api/finance/profitability-pdf/route.ts:12 | same |
| app/api/legal-workflows/[report]/[format]/route.ts:18 | same |
| app/api/reports/ancillary/route.ts:13 | requires `ancillary.read` AND `reports.export_scoped` |
| app/api/reports/performance.csv/route.ts:11 | `requireManagementContext` |
| app/api/reports/performance.pdf/route.ts:10 | same |
| app/api/reports/performance.xlsx/route.ts:11 | same |
| app/(authenticated)/performance/analytics/page.tsx:27 | UI gate `canExport` |

(lib/audit-evidence-read-inventory.ts:59 references it in documentation only.)

## 2. Migration census — ZERO presence, and it is worse than a missing grant

- Zero migration files mention `reports.export_scoped` in any form — not merely no
  grants: **the permission row itself is never inserted**. In production-intent
  (migrations only) the permission does not exist in the registry at all.
- The canon machinery exists and is well-established — e.g. 0102 shape:
  `insert into permissions ... on conflict do nothing` + `insert into role_permissions`
  with explicit per-role enumeration. 10 migrations insert permission rows, 11 insert
  grants. This permission simply never entered the machinery.
- **Adjacent same-genus gap**: `audit.read_scoped` also has ZERO migration presence.
  The audit export route requires BOTH permissions — repairing `reports.export_scoped`
  alone leaves the audit export surface still unfulfillable. Scope question escalated below.
- Fail-closed direction confirmed: the surface is dead, not over-exposed. Seed-only
  environments (verify DB) have it because seed.ts inserts the full registry —
  meaning the gap is invisible in every seeded environment. Same concealment genus
  as FINDING-1: seed arrangement masking production-intent absence.

## 3. Seed-intent evidence (non-authoritative but indicative)

seed.ts master permission list includes both permissions; `company_owner: [...permissions]`
receives everything. Explicit per-role grants of `reports.export_scoped`:
- executive_management — YES
- financial_controller — YES
- independent_auditor — YES
- accounting — NO
- compliance — NO
- dispatcher / legal_counsel / equipment_management — NO

## 4. ESCALATION TO CTO — role-mapping ambiguity (per directive: do not guess)

The directive hint (financial controller/accounting/executive at minimum; compliance and
independent_auditor candidates) **diverges from seed intent** on two roles:
- **accounting**: directive minimum, seed absent
- **compliance**: directive candidate, seed absent

Escalated questions:
1. Role mapping: confirm or amend the seed-intent baseline — company_owner,
   executive_management, financial_controller, independent_auditor — and adjudicate
   accounting/compliance explicitly?
2. Scope: `audit.read_scoped` is the same genus in the same consumer surface. Repair
   both in one migration (they are one authority decision — audit export needs both)
   or separate migrations?
3. company_owner in canon machinery receives explicit per-permission grants (no wildcard
   machinery exists in migrations) — confirm owner inclusion in the enumeration?

Recommendation if useful: repair both permissions in one migration with seed-intent
baseline + accounting/compliance adjudicated — audit export is a single authority surface
and splitting it leaves a half-dead route either way.

— product-engineer, 2026-12-27, census pre-repair per directive
