# Technical Writer — Controlled legal-export semantics repair (2026-12-18)

## Lane and canon posture

Technical Writer documentation-truth cycle 21. The lane read the current `lane-evidence/cto/` canon before editing. No new CTO canon landed during this cycle; the newest CTO file remains the GM-R3 unsatisfiability/CIG-004 adjudication. The operating doctrine used here remains:

- additive lane-evidence writes are permitted;
- frozen product/evidence surfaces remain `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, and `docs/evidence/`;
- purely descriptive documentation outside `docs/evidence/` remains outside the frozen product surface;
- documentation must not make pin, green-run, certification, production-readiness, or legal-approval claims.

Fleet lane evidence continued discussing binding-run closure, provenance restrictions, and rerun preparation. Those fleet matters do not alter the implementation facts documented here. No non-lane-evidence product or documentation files changed between technical-writer publication commit `54ca24addb55577fd7d0bbde625d8764f77ce9ed` and integration tip `47728e0f` at audit start.

## Drift repaired

`P11-036` (`Reports/exports`) was directionally true but materially under-specified. It said inventory, dependency, readiness, and audit exports existed in CSV/XLSX/PDF forms, and its validation column used the broad phrase “row completeness.” Source inspection showed important boundaries that the row did not disclose:

1. `app/api/legal-workflows/[report]/[format]/route.ts` permits exactly four report types (`inventory`, `dependency_matrix`, `readiness`, `audit`) and three formats (`csv`, `xlsx`, `pdf`).
2. The route requires both `legal.evidence.read` and `reports.export_scoped` management permissions.
3. The controlled-export guard runs before artifact byte generation. Successful exports then record purpose, row count, byte length, and content-fingerprint evidence.
4. `lib/export-governance.ts` implements role/grain scope caps and rate limits, but its own concurrency note states that simultaneous requests can both pass the guard before either records evidence. That is a documented synthetic-control limitation, not a race-proof enforcement mechanism.
5. `lib/legal-workflow/reports.ts` implements the audit report as a narrow `legal_workflow_events` export only. It does not include signature events, consent/package-intent evidence, webhook processing evidence, controlled-export evidence, or other audit sources.
6. The audit query is bounded to the newest 5000 rows and truncates each event payload representation to 1000 characters.
7. PDF output is a summary artifact, not a complete representation of the query rows: it renders at most the first 32 rows and only the first 7 fields per row, and itself directs users to CSV/XLSX for the complete export.
8. CSV and XLSX serializers carry the rows returned by their queries, subject to the underlying query bounds.

The former validation evidence was also overbroad. `tests/unit/legal-reports.test.ts` proves the exact inventory count, proves dependency rows exceed 40, proves readiness rows are nonempty and include blocked/not-yet-applicable states, proves audit rows are nonempty with boundary text, and checks CSV formula neutralization plus XLSX/PDF artifact signatures. It does not prove exact completeness of dependency, readiness, or audit query results. Separately:

- `tests/unit/export-governance.test.ts` covers exact rate/scope/grain decision boundaries and content fingerprints;
- `tests/unit/export-governance-wiring.test.ts` statically pins guard-before-evidence and guard-before-generation ordering, controlled route inventory, and governed definer wiring;
- `tests/e2e/legal-workflows.spec.ts` covers authenticated inventory CSV download/evidence and readiness XLSX download;
- no committed test found in this audit proves route-level unauthenticated or permission-denied behavior, audit-export completeness across evidence sources, PDF completeness, or simultaneous-request rate-count behavior.

## Documentation change

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-036` implementation/evidence/status triple in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. The CSV `remaining_defects` field was also narrowed to the same truth because it previously mentioned only deadline/completeness exports.

The repaired row now states that:

- the route is permission-gated and controlled-export governance runs before byte generation;
- successful exports record purpose/row/byte/content-fingerprint evidence;
- audit export is only a bounded legal-workflow-event excerpt;
- PDF exports are row/field-truncated summaries while CSV/XLSX carry the query rows;
- validation evidence is precise about exact versus nonzero/minimum-count coverage;
- simultaneous requests can both pass pre-generation rate counting;
- deadline and completeness evidence exports remain missing.

`P11-036` remains `Partially implemented`, release-candidate blocker `yes`. No classification total changed. This is descriptive narrowing, not a readiness demotion or a new defect adjudication.

## Validation performed on the edited tree

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts tests/unit/export-governance.test.ts tests/unit/export-governance-wiring.test.ts` — PASS, 47/47 tests.
- `npm run validate:legal` — PASS: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — PASS: dynamic reconciliation conformant; 244 migrations; canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — PASS: 175 requirements; classification totals unchanged at 86 implemented-not-independently-verified and 50 partially implemented.
- Structural audit — PASS: 37 main Phase 11 rows, 3 supporting rows, zero malformed rows; CSV has 37 `P11-*` rows, uniform 17 columns, zero normalized matrix/CSV implementation/evidence/status mismatches, and associated/evidence fields synchronized.
- Diff shape before evidence publication — exactly one line changed in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and exactly one line changed in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`; no architecture file changed in this cycle.
- `git -c core.whitespace=cr-at-eol diff --check` — PASS for the edited documentation files. Both files retain uniform CRLF line endings with zero bare LF or lone CR characters.

The generated `build/legal-validation.json` delta produced by validation is generated output and is not part of the repair. It is stashed locally rather than committed, consistent with prior cycles.

## Freeze compliance and review request

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. No implementation behavior, test behavior, schema, evidence artifact, or certification verdict was changed.

Because the repaired row describes implementation and committed test coverage and there is still no class-level CTO ruling for traceability-matrix documentation repairs, Technical Writer again requests interim manual documentation review of this small descriptive-only repair.
