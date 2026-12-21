# Technical Writer lane evidence — Legal Command Center semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- CTO canon read during this cycle included `lane-evidence/cto/emitter-v6-reauthorization-2026-12-18.md` and, before evidence publication, `lane-evidence/cto/v6-sequencing-adjudication-2026-12-18.md`. These concern emitter repair/review sequencing and validation-surface batching; they do not change documentation-freeze doctrine or the Legal Command Center facts documented here.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `091a00da19cdecde37145dd84f8d678048c2ae6a`.
- Remote integration tip observed immediately before this evidence write: `1dbd10a8f3a6add8e16797429e0a4fe26a72905f`.
- Diff check `091a00da..1dbd10a8` found no non-`lane-evidence/` paths.

## Row audited

`P11-019` — Management Legal Command Center.

## Findings

The prior row was directionally correct but materially under-described the implementation and missed the exception-queue gap.

Implementation inspection found:

1. `/legal-workflows` is gated by `legal.workflow.read` and renders portfolio metrics for workflows/blocked workflows, required/conditional/awaiting-information/execution-blocked documents, open exceptions, and open deadlines.
2. The dashboard also renders mandatory missing-document blockers, controlled-export links, per-contractor workflow checklist counts, and a horizontally scrolling contractor-by-document matrix. The visible cell encoding is requirement-status oriented (`REQ`, `COND`, `OPT`, `FUT`, `INFO`, `INT`, `N/A`); execution state appears only in the tooltip rather than driving the cell label.
3. `/legal-workflows/[workflowId]` renders workflow gate position and transaction facts, document/applicability checklist detail, lifecycle stages, signature-package status, at most 200 dependency rows, and at most 30 recent audit events.
4. Detail-page actions are permission-separated: recalculation requires `legal.workflow.manage`; synthetic package preparation/cancellation, carrier countersignature, and manual-evidence submission/verification require `legal.signature.manage`.
5. Neither the dashboard nor detail page implements a deadline queue or exception queue. The implementation displays counts of open rows only.
6. Validation is broader than the old row in some areas and narrower than required in others. `tests/e2e/legal-workflows.spec.ts` covers authenticated dashboard/detail rendering and drill-down, missing blockers, matrix presence, inventory CSV export access/evidence, readiness XLSX export access, recalculation event evidence, and contractor-profile linkage. Legal-signing browser tests cover preparation prerequisite errors, successful preparation, and carrier-countersignature entry. Phase 12 assurance covers malformed/unknown detail identifiers plus mobile-width overflow/accessibility. `tests/unit/legal-management-rls.test.ts` covers tenant-scoped creation/countersignature/cancellation, cross-tenant cancellation denial, and wet manual review.
7. No committed test verifies exact matrix cell values/counts across contractors, dependency/audit truncation boundaries, permission-based action hiding or read/manage denial, or any deadline/exception queue behavior.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-019` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- the dashboard is a permission-gated portfolio/workflow matrix surface with missing-document blockers and controlled-export links;
- the detail surface includes gate/facts, document/applicability detail, bounded dependency/audit slices, lifecycle stages, package state, and permission-separated management actions;
- the contractor-by-document matrix is requirement-status oriented;
- deadline and exception queues are absent even though open-row counts are displayed;
- validation evidence and missing matrix/permission/truncation coverage are explicitly separated.

Classification remains `Partially implemented` with release-candidate blocker `yes`; classification totals did not change.

## Validation performed before publication

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals remained 85 implemented-but-not-independently-verified and 51 partially implemented.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed main rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after removing markdown backticks for comparison.
- Both edited documentation files remained uniform CRLF with zero bare LF and zero lone CR.
- `git diff --numstat` showed exactly one line changed in each of the two documentation files.
- CRLF-aware whitespace check found zero trailing-whitespace additions.
- Generated `build/legal-validation.json` output was stashed locally as `cycle27 generated legal-validation artifact` and not committed.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
