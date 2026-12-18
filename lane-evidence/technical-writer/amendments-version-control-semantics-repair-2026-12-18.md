# Technical Writer lane evidence — Amendments/version control semantics repair (2026-12-18)

## Lane and authority

Lane: technical-writer. Mission: documentation truth. This is additive lane evidence under CTO canon; it does not modify product, executable, migration, test, legal-package, or `docs/evidence/` surfaces.

## Canon and integration state read first

- CTO canon read during this cycle included `lane-evidence/cto/binding-host-linux-pivot-ruling-2026-12-18.md`. That ruling pivots binding certification execution to Linux because Windows host semantics are non-certifying; it governs evidence machinery and does not change documentation-freeze doctrine or the implementation facts documented here.
- Controlling documentation doctrine remains `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`: executable/product/evidence surfaces are frozen; purely descriptive documentation outside `docs/evidence/` is not frozen.
- Last technical-writer publication before this cycle: `2eb598d6032ef95d2ba52c3f8918963613869d1e`.
- Remote integration tip observed before this evidence write: `f464c08cd70875f661a442e7380bc9eefac6a020`.
- Diff check `2eb598d6..f464c08c` found no non-`lane-evidence/` paths.

## Row audited

`P11-026` — Amendments/version control.

## Findings

The prior row was materially false in both directions: it treated the area as only an unused amendment schema primitive, but it also incorrectly asserted that no material-change/version-preservation test corpus exists.

Implementation inspection found:

1. Migrations `0029` and `0030` create legal document template/version records with HTML, DOCX, PDF, source-section, and hash artifacts plus a template `current_version_id` pointer. Migration `0140` replaces the immutability function so immutable versions cannot regress `immutable` or mutate version/content/artifact/hash fields, and it makes legal approval evidence append-only.
2. `/legal-documents/[templateId]` is a permission-gated management surface that exposes version history, artifact hashes and HTML/DOCX/PDF downloads, approval history/capture, and static redline comparison links. Redline download is path-constrained, private/no-store, and controlled-export governed.
3. `legal-package/document-inventory.json` marks exactly 32 documents as superseding `unversioned 2026-12-09 generated templates`; each of those 32 slugs has both static HTML and DOCX-text redline files. The other 17 inventory entries have `none`-valued supersession metadata (only 8 explicitly spell out `none — initial controlled artifact`).
4. `lib/contracts/generation.ts` captures append-only transaction template-version snapshots, and generation reads those snapshots rather than the mutable current-version pointer. `tests/unit/contract-generation.test.ts` directly creates a replacement template version, moves the current-version pointer, and verifies generated output remains bound to the originally captured snapshot version.
5. The same contract-generation test file contains committed assertions for immutable version-artifact mutation/deletion and append-only approval evidence. `tests/unit/legal-package.test.ts` verifies imported inventory/hash completeness and current-version rendition parity. `tests/e2e/legal-documents.spec.ts` exercises workspace preview/downloads, displayed hashes, redline retrieval, and the no-comparison state. Static security/export tests cover redline path constraints, private/no-store artifact handling, and controlled-export wiring.
6. Despite that version-control foundation, there is no controlled operator workflow that creates a new legal-document version, supersedes the prior version, or populates `legal_document_versions.superseded_at` outside initial package import/seed capture. The page queries `superseded_at` but does not display it.
7. Migration `0111` creates `signature_amendment_records`, but no application workflow uses that table. No `contract_amendments` implementation table was found. There is no controlled amendment/reissue workflow for generated, executed, cancelled, expired, or otherwise terminal packages, and no invalidation/regeneration/reissue chain for dependent artifacts or recipients.
8. Validation remains incomplete for the missing operational path: no test proves operator-driven version creation/supersession, exact multi-version history or lineage values, `signature_amendment_records` behavior, or amendment/reissue effects on generated/executed/terminal packages.

## Documentation repair

Repaired exactly one semantic row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and synchronized the corresponding `P11-026` row in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`.

The repaired row now states that:

- immutable hashed template versions, current-version selection, approval evidence, version-history/redline display, and transaction template snapshots are real implemented foundations;
- 32 inventory entries have authoritative supersession metadata and paired static redlines while 17 have `none`-valued supersession metadata;
- material-version preservation is covered by committed generation/immutability tests, contrary to the prior absolute no-test claim;
- operator-controlled supersession, amendment records, and amendment/reissue execution workflows remain absent;
- validation gaps are narrowed to the actual missing operational/version-lineage/reissue behavior.

Classification changed from `Missing` to `Partially implemented` because a substantive immutable version-control foundation exists even though the controlled amendment/reissue workflow remains missing. Release-candidate blocker remains `yes`. Phase 12 totals changed from 7 missing / 51 partially implemented to 6 missing / 52 partially implemented; implemented-but-not-independently-verified remained 85.

## Validation performed before publication

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals are 85 implemented-but-not-independently-verified, 52 partially implemented, and 6 missing.
- Structural audit — 37 main matrix rows, 3 supporting rows, zero malformed rows, 37 uniform 17-column CSV `P11-*` rows, and zero normalized matrix/CSV mismatches after removing markdown backticks for comparison.
- Both edited documentation files remained uniform CRLF with zero bare LF, zero lone CR, and zero trailing-whitespace lines.
- `git diff --numstat` showed exactly one line changed in each of the two documentation files.
- Generated `build/legal-validation.json` output is a generated validation artifact and must remain uncommitted.

## Boundary statement

No `app/`, `lib/`, `db/`, `tests/`, `scripts/`, `legal-package/`, or `docs/evidence/` file was modified. This lane requests interim manual documentation review but does not claim attorney approval, production readiness, certification completion, or authorization to use real contractor/company data.
