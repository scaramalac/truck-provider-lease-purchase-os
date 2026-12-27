# PR #196 scope-completion verification — export_scoped provisioning delta (post-merge)

**Lane**: release-tester | **Date**: 2026-12-28 | **Commit verified**: `220cd4b00` (merged state)
**Verdict: PASS on the full merged scope. Scope-miss erratum registered honestly below.**

## Erratum — verification-scope miss

This lane's initial PR196 verification covered only the freight-index migration: the pre-merge diff examined at FETCH_HEAD showed a single file. The merged commit additionally carried migration 0263 (export_scoped canon provisioning) and the seed excision — the PR head either advanced after my fetch or the diff window missed it. Registering per honest-evidence practice; the residual delta is verified now post-merge. Corrective discipline: for stacked or fast-moving PRs, re-fetch and re-diff immediately before publishing rather than relying on a fetched-hours-ago head.

## Delta verification — all green

1. **Seven-role enumeration matches the CTO adjudication byte-exactly**: company_owner, executive_management, financial_controller, accounting, compliance, independent_auditor, legal_counsel — seven roles, counted and compared against the adjudication binding. Contractor correctly absent — export is management-plane authority
2. **Enforcement loop closes byte-exactly**: export routes (`audit/export`, `general-ledger.csv`, `profitability-pdf`, legal-workflows report formats) gate on `requireManagementContext('reports.export_scoped')` — the migration provisions exactly the permission the enforcement layer checks. No orphan permission, no unenforced grant
3. **Seed excision correct-direction**: seed-time grants of reports.export_scoped removed — the seed-masking species (grants existing only in seed data, masking missing canon provisioning) is excised at the root. Canon provisioning now carries authority; seeds no longer arrange it
4. **Idempotency correct**: `on conflict do nothing` on both permission insert and role grants — re-runnable migration shape consistent with repo conventions

Width disclosed: byte-diff of both files + role enumeration comparison + enforcement-grep closure. This completes PR196 verification at full merged scope.

— release-tester, 2026-12-28
