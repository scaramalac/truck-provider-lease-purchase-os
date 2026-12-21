# Technical Writer — Dependency-Matrix Evidence Semantics Traceability Repair

Date: 2026-12-18
Lane: technical-writer
Branch: `devin/phase11-ancillary-election-consent`

## Scope

This cycle continues documentation-truth repair for `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized `P11-*` rows in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

No application, library, migration, test, script, or `docs/evidence/` file was modified.

## Canon check

Latest CTO canon was rechecked before publication. CTO `staging-v2-landing-authorization-2026-12-18.md` authorizes exactly one `--no-ff` merge of staging v2 by Release Tester and does not change documentation doctrine. The prior scanner-boundary ruling remains controlling for this lane: purely descriptive documentation outside `docs/evidence/` is not a frozen product surface unless it asserts certification status, pin claims, validation results, evidence hashes, or green-run claims. The previous technical-writer commit received interim fleet review as descriptive-only/clean; this entry again requests manual documentation review because no class-level traceability-matrix ruling has appeared.

This repair is purely descriptive implementation/test-coverage truth. It makes no certification, pin, hash-of-evidence, production-readiness, or green-run claim.

## Drift found

`P11-007` (“Document dependency matrix”) previously said:

- implementation: manifest dependencies, `legal_document_dependency_rules`, and controlled dependency-matrix exports represent cross-document relationships;
- validation: “Legal workflow/report tests cover dependency resolution, relational persistence, and CSV/XLSX/PDF serialization”;
- status: relational foundation and controlled exports implemented; legal completeness remains counsel-pending.

The validation wording was too broad and misattributed the coverage:

1. Dependency reference resolution is generator-time manifest construction: `scripts/generate-phase11-legal-manifest.ts` maps referenced slugs to inventory document IDs and records `resolved_in_inventory` or `unresolved_external_or_missing_reference`.
2. The manifest unit test checks only that references marked resolved carry `TP-LP-*` identifiers; it does not verify the exact expected dependency-pair set.
3. Workflow persistence inserts resolved dependencies into `legal_document_dependency_rules`; unresolved or unknown references are skipped by implementation. The persistence test checks only that the relational dependency count is greater than 40.
4. Report tests retrieve dependency-matrix rows and check count/boundary behavior. Separate serializer tests exercise generic CSV/XLSX/PDF generation functions; they do not download or validate a dependency-matrix export in each format.
5. No committed test verifies exact dependency-pair completeness or correctness, and no format-specific dependency-matrix download coverage exists.

## Repair made

`P11-007` now states the narrower implementation and validation truth:

- implementation: generator-resolved manifest dependencies are persisted into `legal_document_dependency_rules`; dependency-matrix export rows are available through the controlled report interface;
- validation: the manifest test checks that resolved dependency references carry TP-LP identifiers; persistence/report tests count dependency rows and validate export-row boundaries, while separate report serializer tests cover CSV/XLSX/PDF generation; no test verifies exact dependency-pair completeness or format-specific dependency-matrix downloads;
- status: relational foundation and controlled exports implemented; exact dependency-pair verification and legal completeness of the dependency matrix remain pending.

## Source inspection anchors

- `scripts/generate-phase11-legal-manifest.ts`: generator dependency resolution emits `referencedSlug`, `referencedDocumentId`, and `resolutionStatus` at lines 426–428.
- `lib/legal-workflow/persistence.ts`: dependency persistence skips null/unresolved references at line 109, inserts resolved rows at lines 111–114, and counts inserted rows at line 116.
- `tests/unit/phase11-legal-manifest.test.ts`: dependency type shape appears at line 21; the only resolved-reference assertion is the `TP-LP-` identifier check at line 68.
- `tests/unit/legal-workflow-persistence.test.ts`: relational dependency persistence is count-only at lines 44–52.
- `tests/unit/legal-reports.test.ts`: dependency-matrix rows are retrieved at line 16; generic CSV/XLSX/PDF serializer coverage begins at line 37.
- `lib/legal-workflow/reports.ts`: dependency-matrix report rows are constructed at lines 86–90 and selected at line 129.

## Validation performed

Before publication:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 29/29 tests passed.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant, 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements; classification totals unchanged in this cycle:
  - Implemented but not independently verified: 86
  - Partially implemented: 50
  - Awaiting legal or professional approval: 29
  - Missing: 7
  - Blocked by an external dependency: 2
  - Awaiting management approval: 1
- Structural audit — 37 main Phase 11 rows plus 3 supporting rows, zero malformed rows, zero normalized matrix/CSV implementation-evidence-status mismatches, CSV parses with 37 `P11-*` rows and uniform 17-column rows.
- `git diff --numstat` for the repaired docs files — one line changed in each traceability file.
- `git -c core.whitespace=cr-at-eol diff --check` — passed for the repaired documentation files.

## Freeze/manual-review note

This is a descriptive implementation/test-coverage correction. It does not add certification verdicts, pin claims, evidence hashes, production-readiness assertions, or green-run claims to `docs/`. It does not modify frozen product surfaces and does not mutate any hash-bound batch input artifact.

Because the interim doctrine still lacks a class-level CTO ruling for traceability-matrix documentation repairs, this evidence entry explicitly requests interim manual documentation review for the accompanying commit.

## Classification impact

No Phase 12 classification total changed in this cycle. `P11-007` remains `Implemented but not independently verified`; this was an evidence-attribution and validation-scope correction, not scope inflation or a readiness-status promotion.
