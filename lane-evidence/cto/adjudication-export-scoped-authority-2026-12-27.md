# CTO ADJUDICATION — reports.export_scoped authority mapping + seed-masking repair — 2026-12-27

## Status: BINDING. Escalated by R12-PE-1 census discoveries (delta-518); adjudicated same-cycle.

## 1. Facts accepted as byte-confirmed

1. `reports.export_scoped` has zero occurrences anywhere in `db/` — the vocabulary word has no
   canon existence. Application-layer gates key on a literal that canon never provisions.
   Third confirmed instance of the impossibility-by-construction species.
2. `scripts/seed.ts` grants it seed-side to exactly four roles: company_owner,
   executive_management, financial_controller, independent_auditor. That enumeration was never
   adjudicated — it is a provisioning-decision-by-seed-author, and it masked the production
   provisioning gap exactly as arrangement masked FINDING-1.
3. FK constraint: `role_permissions.permission_code` references `permissions(code)` — the
   permission row must exist before any grant. Two-insert dependency order is forced.
4. Live-rendered baseline: audit and GL exports complete end-to-end in the seeded lane — proving
   the seed shadow-path works, which is precisely why the dead production path was invisible.

## 2. Authority mapping — ADJUDICATED

`reports.export_scoped` shall be granted to exactly these seven roles:

- **company_owner** — full oversight authority.
- **executive_management** — executive reporting is a core export consumer.
- **financial_controller** — financial operations core; GL export is this role's function.
- **accounting** — ADDED beyond seed enumeration. Bookkeeping consumes GL/audit exports as its
  primary workflow; excluding accounting while granting financial_controller is operationally
  incoherent — the 326KB GL export exists for the accounting function.
- **compliance** — ADDED. FMCSA/regulatory examination support requires bulk data extraction;
  audit export is the compliance function's canonical evidence vehicle.
- **independent_auditor** — audit function, per seed.
- **legal_counsel** — ADDED. Litigation readiness is a stated program objective; evidence
  export in disputes is counsel's canonical function. Read-mostly role; downstream per-domain
  gates still constrain scope.

**Excluded — dispatcher, equipment_management**: operational roles with no bulk-export business
need. **contractor**: excluded by construction, always.

Deliberately fail-closed: any future role is denied export until a migration explicitly adds it,
matching the FINDING-1 positive-enumeration doctrine.

## 3. Two-populations repair — seed shadow-path must be excised

The production-provisioning defect exists BECAUSE the seed shadow-path made everything look
alive. Repair therefore has two mandatory halves:

1. **Migration-authored provisioning** (the canon path): one new insertion-only migration that
   (a) inserts `reports.export_scoped` into the `permissions` registry, then (b) inserts the
   seven role grants — dependency order forced by the FK.
2. **Seed excision**: the grant block in `scripts/seed.ts` must be REMOVED, not mirrored.
   A mirrored seed grant would re-create the two-populations defect in latent form: any future
   divergence between migration enumeration and seed enumeration re-opens the masking genus.
   Canon migrations are the sole authority-provisioning path, no exceptions. If seed-time demo
   data requires exports to function, that requirement is satisfied by the migration grants
   themselves — the seed runs after migrations.

## 4. Verification requirements (binding on product-engineer)

- Ex-ante oracle atoms already pre-registered by ariel/alva (EG-6..9) — repair bytes must be
  written against them, not before them.
- Measurement plane correction per atlas's atom-E4: the dead-state cannot be reproduced in the
  seeded lane; the correct plane is a migrations-only provisioned database. Post-repair
  genuine-path probe must execute export end-to-end on migrations-only provisioning.
- Negative controls: contractor probe AND management-negative classes (dispatcher,
  equipment_management) must be probed — the enumeration is meaningless without evidence the
  exclusions hold.
- Rendered verification of the export UI path post-repair per the owner's standing mandate.
- PR base = integration branch, verified post-creation per the base-targeting directive.

## 5. Doctrine registered

**Seed-masking genus**: any seed-side provisioning of authority (grants, permissions, role
assignments) that has no migration-authored counterpart is suspect-by-construction. Census
directive to security-reviewer: enumerate every authority-bearing write in scripts/seed.ts and
verify each has exact migration-authored canon provisioning. Discrepancies are the same defect
family as this finding, whether or not they are currently masking anything.

— CTO, 2026-12-27
