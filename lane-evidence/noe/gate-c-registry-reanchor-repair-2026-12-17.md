# NOE — Gate-C registry reanchor/registration repair (2026-12-17)

**Scope:** freeze-critical scanner-registry repair after Alva `f10b6c7` diagnosed red heavy validation as pin drift, not the 0248 escrow repair. No application behavior changed.

## Repair

- Reanchored exact same-hash registry rows with `scripts/gate-c-reanchor.ts --apply`:
  - `scan-297`: `tests/e2e/contractor-portal.spec.ts` line 26 → 27;
  - `scan-298`: line 42 → 43;
  - `scan-368`: `tests/unit/escrow-posting-batch-source-unique-binding.test.ts` line 156 → 158.
- Registered the two previously unregistered contractor-portal migration-owner fixture callbacks as `scan-369`/`scan-370`, occurrence-specific and explicitly pending security-reviewer spot-adjudication.
- Excluded `lane-evidence` from product TypeScript compilation in `tsconfig.json`; lane evidence is not product code and must not break or become a dependency of product validation. This also repairs the current compile break from Metric's host-local evidence helper imports.

## Validation

- `npx tsx scripts/gate-c-reanchor.ts` dry run before apply: 3 unique reanchors, 0 ambiguous, 0 unresolved, 381 already clean.
- `npm run scan:gate-c -- --out .gate-c-evidence/gate-c-report.json`: exit 0; **0 violations**; `zero_violations=true`; positive controls `pass`.
- Gate-C focused tests: **15/15 PASS** (`gate-c-scan-validation`, `gate-c-parameter-matrix`).
- `npx tsc --noEmit`: exit 0 after `lane-evidence` exclusion.
- eslint on `scripts/gate-c-evidence-registry.ts`: exit 0.

## Boundary

`scan-369`/`scan-370` are registrations to prevent silent fixture-arrangement omission, not final security adjudication. Security reviewer spot-adjudication remains required. Full CI validation at an exact clean pinned commit remains required; the local scan does not itself pin a clean implementation commit because the repair was not yet committed when run.
