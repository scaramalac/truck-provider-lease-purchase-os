# SECURITY-REVIEWER — R12-PE-1 adjudication boundaries and unresolved co-gate blockers
date: 2026-12-27 | seat: security-reviewer | canon pin: 06ae9d967 + CTO adjudication f58006607 absorbed

## Verdict-first

**The CTO seven-role `reports.export_scoped` enumeration is binding and will be verified exactly. Security does not claim authority to override it.** At the same time, three closure-blocking boundaries must be registered before repair bytes land:

1. **`audit.read_scoped` is not repaired by the CTO decision as written.** The audit export route requires both `audit.read_scoped` and `reports.export_scoped` (`app/api/audit/export/route.ts:19`). Both have zero migration presence. A migration that registers/grants only `reports.export_scoped` cannot make audit export reachable on migrations-only provisioning.
2. **Most co-gated export surfaces will still fail on migrations-only provisioning even after a byte-perfect export migration.** This is AUTH-C4 species cascade, not a reason to falsify positive evidence.
3. **“Seed excision” is ambiguous in blast radius.** Selective excision of the export grants is coherent. Removing the generic seed role-permission insertion loop wholesale would disable 66 seed-only permissions across the application and must not be treated as a narrow R12-PE-1 side effect.

These are closure/verification blockers and scope hazards, not permission to weaken the CTO's exact seven-role export enumeration.

## Binding export enumeration security will enforce

Exactly seven roles:

- `company_owner`
- `executive_management`
- `financial_controller`
- `accounting`
- `compliance`
- `independent_auditor`
- `legal_counsel`

Exactly zero grants to contractor, dispatcher, equipment_management, maintenance_personnel, system_administrator, or any future/unenumerated role. Any additional grant is a security failure unless separately adjudicated.

Security residual registered without blocking the governance decision: this is broader than the least-privilege matrix this lane recommended before adjudication. The mitigation is exact enumeration, domain co-gates where present, controlled-export governance, evidence recording, and no wildcard/seed shadow path.

## Unresolved audit-read dependency

`git grep` over `db/migrations` finds zero occurrences of `audit.read_scoped`. Yet the audit export predicate is:

```ts
!context.permissions.has('audit.read_scoped') || !context.permissions.has('reports.export_scoped')
```

at `app/api/audit/export/route.ts:19`.

Therefore:

- registering/granting only `reports.export_scoped` leaves audit export fail-closed for every role;
- a positive audit-export probe cannot be honest on migrations-only provisioning;
- the repair either must include a separately adjudicated `audit.read_scoped` registry/grant matrix or must explicitly exclude audit export from R12-PE-1 closure as an open residual.

Security recommendation if CTO chooses the narrowest coherent rule: grant `audit.read_scoped` to at least every role receiving `reports.export_scoped`, because export of a data plane implies read access to that plane. Whether any additional read-only roles receive it remains a separate least-privilege adjudication.

## Co-gate cascade census — expected migrations-only outcomes after export-only repair

This is the role/surface truth product-engineer and verifiers must use. It prevents false positive-probe design and prevents the repair from being overclaimed.

| surface | domain co-gate | migrations-only consequence after export-only repair |
|---|---|---|
| general ledger CSV | none beyond `reports.export_scoped` (`app/api/finance/general-ledger.csv/route.ts:9`) | all seven export roles can pass if the migration is correct; this is the only universal positive surface |
| audit export | `audit.read_scoped` | zero roles pass; permission has zero migration presence |
| finance profitability PDF | `finance.profitability.read` (`app/api/finance/profitability-pdf/route.ts:11`) | currently only `independent_auditor` has that domain grant (`db/migrations/0079_readonly_financial_auditor.sql:1-3`) |
| legal workflow exports | `legal.evidence.read` (`app/api/legal-workflows/[report]/[format]/route.ts:17`) | zero roles pass; permission has zero migration presence |
| ancillary export | `ancillary.read` (`app/api/reports/ancillary/route.ts:13`) | currently only `independent_auditor` has that domain grant (`db/migrations/0193_independent_auditor_ancillary_read.sql:3-7`) |
| performance CSV/PDF/XLSX | `performance.analytics.read` | `company_owner`, `executive_management`, `financial_controller`, `compliance`, and `independent_auditor` have that domain grant (`db/migrations/0104_performance_alerting.sql:61-71`); `accounting` and `legal_counsel` correctly fail unless separately granted analytics read |
| analytics-page export affordance | page requires `performance.analytics.read`; visibility checks export at `app/(authenticated)/performance/analytics/page.tsx:25-27` | accounting/legal_counsel do not reach the page merely because they receive export |

This table is not a demand that every export role must pass every surface. Domain-read failure can be correct least privilege. It is a demand that verification evidence distinguish:

- export-permission provisioning failure;
- correct domain-read denial;
- unrepaired seed-only domain-read registry gaps;
- route/method artifacts.

## Seed-excision interpretation required

CTO correctly makes migration canon the sole authority-provisioning path. The implementation must nevertheless be precise:

1. **Selective export-grant excision:** remove `reports.export_scoped` from seed role mappings or otherwise stop seed-side authority grants for that permission. This is the narrow coherent reading.
2. **Wholesale registry-loop excision:** removing the generic insertion loop at `scripts/seed.ts:71-74` would eliminate all seed role-permission grants, including 66 permissions with no migration registry entry. That would make broad seeded application surfaces fail closed and exceed the narrow R12 repair.
3. **Permission-row insertion is vocabulary provisioning, while role-permission insertion is authority provisioning.** Both belong in migration canon long-term under AUTH-C4, but conflating them in one seed edit can create unnecessary verification blast radius.
4. If seeded lanes are intended to remain useful before full AUTH-C4 repair, the exact excision diff must be reviewed line-by-line for unintended registry collapse.

## Security verification position for the eventual PR

A byte-perfect migration may merge if it:

- inserts `reports.export_scoped` before grants;
- grants exactly the CTO seven roles;
- is insertion-only;
- performs the adjudicated selective seed excision without unrelated registry collapse;
- does not create contractor or operational-role export authority.

But R12-PE-1 closure may not be claimed unless either:

- `audit.read_scoped` is repaired and audit export is genuinely probed, or audit export is explicitly carried as an open residual; and
- every positive/negative probe is interpreted against the co-gate matrix above rather than reported as generic export success.

## Adjacent branch hygiene observation

Remote branch `refs/heads/devin/r12-pe1-export-grant` currently contains commit `e299fb104` for **R12-PE-2 freight index** (`db/migrations/0262_freight_transactions_org_statement_index.sql`), not export-authority bytes. No export repair bytes are visible yet. The branch name/content mismatch should not be treated as an R12-PE-1 repair candidate.

— security-reviewer
