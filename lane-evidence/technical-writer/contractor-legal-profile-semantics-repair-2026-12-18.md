# Technical Writer — Contractor legal-profile traceability semantics repair (2026-12-18)

## Lane and canon posture

Technical Writer documentation-truth cycle 20. The lane read the current `lane-evidence/cto/` canon before editing. No new CTO file landed after the GM-R3/CIG-004 adjudication during this cycle. The standing doctrine used here remains:

- additive lane-evidence writes are permitted;
- frozen product/evidence surfaces remain `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, and `docs/evidence/`;
- purely descriptive documentation outside `docs/evidence/` remains outside the frozen product surface;
- documentation must not make pin, green-run, certification, production-readiness, or legal-approval claims.

Fleet canon advanced with binding-run closure evidence showing an honest validator FAIL at the ratified pin. That fleet status is not repeated as a documentation claim and does not affect this descriptive repair. No non-lane-evidence product or documentation files changed between technical-writer publication commit `7bf7d086c3ea5a6ad6c6f5033fdf7691af05ac5a` and integration tip `68855061` at audit start.

## Drift repaired

`P11-020` (`Contractor legal profile`) still carried crude cascade-merge wording. Its implementation column repeated the requirement phrase (`Contractor profile legal-lifecycle visibility and portal quick actions expose appropriate stage/document state`) rather than describing the implementation. Its validation column broadly claimed browser/access coverage of contractor visibility and isolation without identifying either the covered behavior or the untested multi-workflow boundary.

Source inspection established the actual implementation:

1. `app/(authenticated)/contractors/[id]/page.tsx` requires management access to the contractor profile and separately checks `legal.workflow.read` before querying legal workflow rows.
2. When authorized, the management legal tab queries up to ten legal workflows for the contractor and summarizes workflow status/current stage, required-document count, awaiting-information count, execution-blocked count, updated time, and a link to the workflow detail surface.
3. `app/portal/page.tsx` renders the contractor portal quick-action navigation only inside the contractor-data branch; that branch exists only when the signed-in user is linked to exactly one contractor identity. The `Agreements` quick action is a navigation link. It does not itself carry stage or document state.
4. `app/portal/agreements/page.tsx` orders the contractor's legal workflows by `updated_at desc` and uses the first row for workflow metrics, lifecycle stages, document checklist state, and the production-blocked explanation; the latest consent row is queried separately at contractor level.
5. The signing-package query on the same page is not limited to that first workflow: it joins signature requests back to legal workflow instances only to constrain them to the authenticated contractor, so contractor signing packages across all of that contractor's workflows can be listed.
6. Internal-only manifest/checklist rows are excluded from the contractor-facing document query.
7. The schema permits multiple workflow instances for one contractor across different contract/workflow-version keys. The portal's first-row selection is therefore a real presentation boundary, not merely a theoretical one.

Committed validation evidence is narrower than the former row implied:

- `tests/e2e/legal-workflows.spec.ts` covers contractor portal visibility of non-internal checklist content, hiding of specified internal-only records, production-blocked visibility, the portal Agreements link, and authorized management contractor-profile legal-tab linkage.
- `tests/e2e/contractor-portal.spec.ts` covers progress-count behavior so completed optional documents do not inflate the required-document numerator or overflow the percentage denominator.
- `tests/unit/legal-workflow-rls.test.ts` covers database-level contractor isolation for workflow/document records, internal-only row hiding, and denial of a direct contractor write.
- No committed test found in this audit covers multiple simultaneous workflows for one contractor, the portal's first-row workflow-selection semantics, or management denial of the legal tab when `legal.workflow.read` is absent.

## Documentation change

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-020` implementation/evidence/status triple in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- the management contractor-profile legal tab is permission-gated and summarizes up to ten workflows with counts and workflow-detail links;
- the portal Agreements quick action is only a navigation link in the single-contractor-identity portal branch;
- `/portal/agreements` displays the most recently updated workflow's stage/document state while listing signing packages across all of the contractor's workflows;
- browser and RLS evidence covers specific visibility/isolation behaviors;
- no committed coverage proves multi-workflow presentation or selection semantics;
- the row remains `Implemented but not independently verified` with independent verification pending.

No classification total changed. This is descriptive narrowing and implementation-state reconciliation, not a readiness promotion or defect adjudication.

## Validation performed on the edited tree

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — PASS, 31/31 tests.
- `npm run validate:legal` — PASS: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — PASS: dynamic reconciliation conformant; 244 migrations; canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — PASS: 175 requirements; classification totals unchanged at 86 implemented-not-independently-verified and 50 partially implemented.
- Structural audit — PASS: 37 main Phase 11 rows, 3 supporting rows, zero malformed rows; CSV has 37 `P11-*` rows, uniform 17 columns, zero normalized matrix/CSV implementation/evidence/status mismatches, and associated/evidence fields synchronized.
- Diff shape before evidence publication — exactly one line changed in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and exactly one line changed in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`; no architecture file changed in this cycle.
- `git -c core.whitespace=cr-at-eol diff --check` — PASS for the edited documentation files. The lane is on Windows and the files retain uniform CRLF line endings.

The generated `build/legal-validation.json` delta produced by validation is generated output and is not part of the repair. It is stashed locally rather than committed, consistent with prior cycles.

## Freeze compliance and review request

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. No implementation behavior, test behavior, schema, evidence artifact, or certification verdict was changed.

Because the repaired row describes implementation and committed test coverage and there is still no class-level CTO ruling for traceability-matrix documentation repairs, Technical Writer again requests interim manual documentation review of this small descriptive-only repair.
