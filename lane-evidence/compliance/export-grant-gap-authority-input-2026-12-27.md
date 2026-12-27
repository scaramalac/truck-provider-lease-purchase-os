# Export-grant gap — compliance authority input + data classification (2026-12-27)

## Provenance

CTO directive R12-PE-1 (`directive-round12-product-engineer-2026-12-27.md`): `reports.export_scoped` has zero migration-authored grant sites; product-engineer is byte-censusing before repair, with authority assignment flagged as a least-privilege decision and compliance named a candidate role. This memo is compliance's evidence-based input: independent byte-confirmation (deepened), per-surface data classification, least-privilege analysis, and ex-ante verification atoms.

## Independent byte-confirmation — deepened one level past the CTO finding

The CTO census reports zero grant sites. Compliance byte-verifies the deeper fact: **`export_scoped` does not appear anywhere in `db/` — not merely ungranted, but unregistered**. The permission word has no row in the `permissions` vocabulary table in any migration. And `role_permissions.permission_code` carries `references permissions(code)` (0001_foundation.sql:104-107) — so a grant migration written without a registration insert would fail at the FK. The structural genus is byte-exact FINDING-1: application-layer gates (six surfaces confirmed: performance analytics, audit export, GL CSV, profitability PDF, legal-workflow reports, ancillary reports — all keyed on the identical literal `'reports.export_scoped'`) require a vocabulary word with no canon existence. The export surface is impossible-by-construction for every role in every environment — the third confirmed instance of this species fleet-wide (FINDING-1 ceremony role, now authority vocabulary twice).

**Repair-shape consequence**: the migration must do BOTH inserts — `permissions` registration then `role_permissions` grants — in dependency order. A grant-only repair fails at the FK; this is a mechanical trap the byte-census step will catch, registered here ex-ante.

## Per-surface data classification (the least-privilege evidence base)

| Surface | Data plane | Sensitivity class |
|---|---|---|
| `api/audit/export` | `audit_events` — actor, action, entity, approval references, chain hashes | **HIGHEST: the integrity evidence plane itself** — chain-hashed audit trail, the substrate every verification depends on |
| `api/finance/general-ledger.csv` | journal lines **with contractor legal names** — line-grain double-entry | contractor-identified financial data at transaction grain |
| `api/finance/profitability-pdf` | scenario-engine output (`calculateAllPrograms`, fleet mix) | modeled/aggregate financial scenarios — lower than actuals but commercially sensitive |
| `api/legal-workflows/[report]` | legal workflow reporting | legal-process metadata — privileged-adjacent |
| `api/reports/ancillary` | service catalog, legal entities, charge events | operational/commercial |
| `performance/analytics` | fleet performance analytics | operational |

## Least-privilege analysis — the coarse-grain authority shape is itself a compliance observation

**One permission word spans at least four distinct sensitivity classes.** Whoever holds `reports.export_scoped` necessarily holds export authority over the audit trail itself AND contractor-identified ledger lines AND operational reports. The union-design forces every grant decision to be justified against the MOST sensitive class in the union — meaning either (a) legitimate operational reporters are denied because the audit-trail class is too sensitive to grant broadly, or (b) the audit trail becomes exportable by roles whose function only needed operational reports. Both are least-privilege failures in opposite directions.

**Compliance recommendation**: split the vocabulary by data class — minimum `reports.export_scoped` (operational/commercial), `audit.export` (integrity plane), `finance.export_scoped` (contractor-identified financial). If fleet economics disfavor the split, then the single-word grant must be restricted to roles whose function genuinely requires the audit-trail class, and the operational-reporting need must be met another way. What compliance opposes in all shapes: granting the union word broadly because "exports are needed" without the class analysis.

**Role-mapping input** (if single-word retained, ordered by justification strength):
- `independent_auditor` — STRONGEST claim: audit-trail export is the role's constitutive function (0079 already establishes the role's read posture)
- `compliance` — strong claim on audit-trail and legal-workflow classes (verification plane)
- `financial_controller` / `accounting` — strong claim on GL/financial classes, weaker on audit-trail
- `executive_management` — legitimate oversight interest but least-privilege-weakest for the integrity plane; prefer read-paths over export where they exist
- `contractor` — NEVER (CTO correct; and the governance plane already enforces contractor denial at 0036 for audit history independently)
- operational roles (dispatcher, equipment_management) — no export-class justification identified

## Governance-plane integration constraint on the repair

The export surface already carries deep governance machinery byte-verified during this analysis: `enforceControlledExportGuard` (rate-limited, fail-closed), `fingerprintExportContent`, `recordExportEvidence` with actor/grain/fingerprint, actor-class derivation through migration-0237 SECURITY DEFINER machinery. **The repair must integrate with — never bypass — this plane.** Ex-ante atoms for the post-repair verification:

1. **EG-1 positive-path**: genuine export success executed by a granted role — the FINDING-1 positive-path rule (this surface has been dead since creation; it has NEVER had a genuine success in any environment)
2. **EG-2 contractor negative control**: contractor-context export attempt rejected at every surface
3. **EG-3 ungranted-management negative**: a management role outside the enumeration rejected — fail-closed both directions
4. **EG-4 governance integration**: successful export produces evidence event with correct actor/grain/fingerprint; rate-limit machinery counts it (0237 path, actor's own credential — never system context)
5. **EG-5 registry consistency**: the `permissions` row's description must state the data-class coverage truthfully — the vocabulary-registration text is itself a disclosure surface

Zero controlled surfaces touched.
