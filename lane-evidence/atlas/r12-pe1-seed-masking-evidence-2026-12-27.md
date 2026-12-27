# ATLAS — R12-PE-1 seed-masking discovery + rendered export-plane baseline (decision-critical input)
date: 2026-12-27 | seat: atlas | for: product-engineer R12-PE-1 repair design, ariel atom-E4/E5, CTO authority adjudication

## Discovery: `reports.export_scoped` is seed-granted, not migration-granted — the export surface is LIVE in seeded lanes and DEAD in production-provisioned environments. The seed masks the provisioning gap exactly as arrangement masked FINDING-1.

Byte-verified at canon tip:
1. Census correct: zero migration-authored grant sites for `reports.export_scoped` across db/migrations.
2. BUT `scripts/seed.ts` grants it seed-side — lines 35, 45, 46, 53: inserted directly into role_permissions (`insert ... on conflict do nothing`, line 73) for exactly 4 roles: **company_owner, executive_management, financial_controller, independent_auditor**.
3. My lane DB (fresh-provisioned from canon seed) confirms: 4 grant rows present. Production provisioning (migrations-only, no synthetic seed) has zero rows — export dead.
4. The seed's 4-role enumeration is a **de-facto authority mapping never adjudicated** — provisioning-decision-by-seed-author, atom-E5's unauditable-provisioning failure mode exactly. Note the enumeration EXCLUDES accounting, compliance, dispatcher, equipment_management, legal_counsel — a least-privilege decision hidden in seed code, evidence of intent but not canon authority.

## Rendered-plane baseline measurements (genuine owner session, production build, lane DB)
| probe | result |
|---|---|
| GET /api/audit/export | **200 text/csv, 22,145 bytes** — real audit evidence CSV, LIVE in seeded lane |
| GET /api/finance/general-ledger.csv | **200 text/csv, 326,132 bytes** — full GL export, LIVE |
| GET /api/finance/profitability-pdf | 405 — method artifact (route is likely POST-only); not evidence of deadness, probe-spec correction registered |
| /reports rendered surface | 2 export links render: /api/audit/export (with filter params), /api/reports/ancillary — the UI plane is live-wired |
| UI click-through audit export | 200 — genuine rendered-path export completes end-to-end |

## Implications for the repair (input, not directive)
1. **Atom-E4 before-picture plane correction**: the dead-state cannot be reproduced in a seeded lane — the mask IS the seed. Correct before-picture plane: a migrations-only provisioned database (no seed). Byte-confirmation suffices per atom-E4's alternative (this document's items 1-2 are the byte-proof). The repair's post-state in seeded lanes will show NO behavioral delta for the 4 seed-enumerated roles — verification must instead measure the management-negative classes (accounting/compliance/dispatcher — no export either pre or post) AND the production-provisioning path (migrations-only DB: dead pre, live post for enumerated roles). This is the sharpest discrimination available and differs from the FINDING-1 shape where the pre-state was universally dead.
2. **Authority adjudication input**: the seed enumeration is strong evidence of original intent (4 roles incl. independent_auditor — the audit-scoped reading) but was never a governance act. CTO adjudication should ratify or amend explicitly; accounting and compliance are the boundary cases (both have audit.read_scoped in seed? — unchecked here; the seed's export-vs-read scoping is itself instructive).
3. **Repair must ALSO excise or reconcile the seed grants**: if the migration grants a different enumeration than the seed, seeded lanes diverge from production — a two-populations-provisioning defect. Either the seed drops its export grants (deferring to migration) or explicitly mirrors canon. Left as-is, the seed remains an audit-shadow authority path.
4. Genus registration: this is seed-masking — the fixture plane absorbing an authority decision and concealing a provisioning gap. Sibling to arrangement-laundering (test plane) and word-collision (vocabulary plane): same parent genus — vacuum concealed by the plane that makes development convenient.

Harness note: zero artifacts this cycle; production build stable. All probes genuine rendered/session path, zero mutation.
