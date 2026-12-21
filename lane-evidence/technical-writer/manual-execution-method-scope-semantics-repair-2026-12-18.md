# Technical Writer lane evidence — manual-execution method scope semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- Latest CTO canon present at cycle start: `lane-evidence/cto/binding-run1-findings-adjudication-2026-12-18.md`, which adjudicates binding-run-1 findings and conditionally authorizes run-2 machinery; it does not change documentation-freeze doctrine.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `5dca2278fee22540c736cb4ffdbb03a20409dc77`.
- Remote integration tip observed immediately before this evidence write: `b53a845b5264e3c66af751093a55efa7dc602e0b`.
- Diff check `5dca2278..b53a845b` found no non-`lane-evidence/` paths and no new `lane-evidence/cto/` canon. Concurrent movement was lane-evidence-only.

## Row audited

`P11-025` — Wet signatures/notarization/government forms.

## Findings

The prior row was directionally correct that manual execution records, scanned evidence, pending review, and distinct management verification exist. It was materially incomplete because it did not distinguish the implemented wet-signature fallback from the merely labelled notarized/government-form alternatives.

Implementation inspection found:

1. `submitManualExecutionAction` is gated by `legal.signature.manage`, accepts `wet_signature`, `notarized`, or `government_form`, stores the uploaded received file, runs the local heuristic scanner, records scan evidence, and invokes `recordManualExecution` (`lib/actions/legal-workflow.ts`).
2. `recordManualExecution` requires the received object to be clean or scan-not-required, inserts a pending-review `manual_execution_records` row, and moves the required document to `awaiting_wet_signature`, `awaiting_notarization`, or `awaiting_provider_verification` depending only on the selected method (`lib/legal-workflow/lifecycle-operations.ts`).
3. `verifyManualExecution` rejects self-review, writes synthetic nonbinding manual-execution evidence, marks the received object immutable, and records the selected method. Schema/trigger hardening in migrations `0121` and `0124` requires submitter evidence, independent review, and active organization membership for submitter/reviewer.
4. There is no `notarization_records` implementation in `db/migrations`, `lib`, `app`, or `tests`; the only notary-adjacent schema concept found is a signature-field type. `government_form` likewise appears only as an enum/type/UI label and generic lifecycle input.
5. There is no notary identity/seal/jurisdiction evidence model, no agency/form-specific workflow, no rejection or quarantine service/action for manual execution records despite schema statuses allowing those values, and no government submission confirmation. The implementation evidence boundary itself says it is not government submission confirmation.
6. Committed browser/unit tests exercise only `wet_signature`. They cover pending state, self-review denial, distinct-reviewer verification, wet execution method, immutable object, and delivery counts. Management-RLS coverage exercises tenant-scoped manual submission/verification without system database privilege. No committed test covers inactive submitters/reviewers, unclean-scan rejection, `notarized` or `government_form` behavior, rejection/quarantine outcomes, or notary/agency evidence.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-025` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- the implementation is a permission-gated synthetic wet-signature/manual-evidence path with scan-status gating, pending review, independent active-member verification, and immutable received-object handling;
- `notarized` and `government_form` are generic method labels only, without method-specific evidence or workflows;
- validation is wet-only;
- migration `0111` is the schema foundation, with `0121`/`0124` supplying independent-review/actor hardening;
- remaining gaps include notary/seal/jurisdiction evidence, government-form/agency workflow, rejection/quarantine actions, production-grade scanning, counsel/agency approval of method-specific restrictions, and notarized/government-form coverage.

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
- Generated `build/legal-validation.json` output was stashed locally as `cycle25 generated legal-validation artifact` and not committed.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
