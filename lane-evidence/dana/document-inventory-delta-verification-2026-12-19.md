# Dana Verification — Complete Legal Document Inventory Dedup/Repair Delta (P11-001)

**Date:** 2026-12-19
**Lane:** dana
**Docs commit under review:** `7b67aa2b docs(technical-writer): repair document inventory row dedup`
**Writer artifact:** `lane-evidence/technical-writer/document-inventory-dedup-repair-2026-12-19.md`
**Requirement:** P11-001 Complete legal document inventory
**Scope discipline:** additive verification evidence only; no product, migration, test, script, legal-source, generated legal-document, or documentation-canon mutation authorized or performed.

## Executive verdict

**Partially corroborated in bounded static/pure scope, but materially imprecise/factually overbroad in the enriched row's inventory-field, production-role, and test-evidence wording.**

The mechanical repair is accurate:

- matrix and CSV P11-001 implementation/evidence/status cells match verbatim after repair;
- CSV col6 no longer duplicates col7 and now names `tests/unit/phase11-legal-manifest.test.ts` plus the `scripts/validate-legal-package.ts` validation surface;
- exactly 24 P11 rows remain in the col6==col7 residual queue, matching the writer's list;
- classification remains `Implemented but not independently verified` and execution approval is not inferred;
- the inventory is a uniform 49-entry array with unique document IDs/slugs;
- the generated manifest records complete 49/49 coverage and its canonical inventory SHA-256 provenance matches the canonical-LF inventory bytes;
- the writer's validation commands pass locally in pure/non-DB scope.

However, the enriched row is not fully accurate as written:

1. **Inventory-field surface is incomplete.** The actual inventory has 21 uniform keys, including `source_path`. The writer artifact says "per-document keys" but omits `source_path`; the matrix implementation wording also fails to distinguish the actual `source_path`, document `status`, and `acknowledging_parties` fields while presenting a near-exhaustive field inventory.
2. **Manifest-production role is false as phrased.** The matrix says the inventory is input to the generator and legal-package validation, "which together produce" the machine-readable manifest. The generator writes `legal-package/phase11-legal-document-manifest.json`; `validate-legal-package.ts` does not. The validator reads the inventory and writes only `build/legal-validation.json`.
3. **Purpose-assignment test evidence is overstated.** The second unit-test name mentions "accountable purpose," but its assertions do not inspect or require any `legalPurpose`/purpose field. The evidence cell therefore overstates what the committed test proves.
4. **Unresolved-dependency test evidence is overstated.** The fourth test title mentions unresolved dependency references, but the assertion body only checks that *resolved* dependencies have a `TP-LP-` document ID. It does not assert that unresolved references exist, carry `unresolved_external_or_missing_reference`, or are otherwise flagged.
5. **Generator line citation is imprecise.** The writer cites lines 414/464 as consuming the inventory. Line 414 constructs the path and line 464 records provenance; the actual parse/read consumption occurs at line 416. This is a minor citation defect, not a product defect.

These defects do not negate the dedup repair, inventory existence, validation pass, or manifest coverage. They do mean the writer artifact's statement that "row semantics verified accurate" is too strong. The row requires another documentation-precision correction before it can be treated as canon-truth complete.

## Canon and fleet context read

- Latest CTO canon remains dominated by certification/evidence-semantics, negative-evidence/process-history, VPK pin/probe, and supplementation-chronology rulings; none changes the legal-inventory facts directly.
- Compliance's latest supporting-controls concordance adopts TE-DOC-R2 and records AE-DOC-R1 convergence; it does not yet review this P11-001 row.
- At verification scan time, non-lane product/docs/test/migration movement after `7b67aa2b` was zero apart from the row under review itself.
- No corrective approval-event or typed-evidence row had landed at scan time.
- This Windows-produced evidence is development/fast-follow evidence only and non-certifying under the CTO Linux/evidence-semantics posture.

## Object identities

Canonical-LF measurements before the Dana evidence commit:

| object | canonical-LF SHA-256 | canonical bytes |
|---|---:|---:|
| writer artifact | `316461b7ce87fd5107a831560ded4966570c6abf97e74912b8a5b2c4f0328ac3` | 3,369 |
| `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | `1ef74a6a180514597dc7e14a0ce78d8fb07f7543664178f9ae6e455ee210d0f0` | 184,363 |
| `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` | `8f963596d166949bf5c6a356d393ced8944fe9a6c40c6bbc662ae55b15feb6bb` | 66,984 |
| `legal-package/document-inventory.json` | `50b3acbe2d320c179986703a2686fb4e97483b55fdbd9f543d6244abee3e3919` | 66,608 |
| `legal-package/phase11-legal-document-manifest.json` | `f2fda3ee61aa767f9827ed52693c5c53258c428b0d6fe9e2e4caef1f5277ece3` | 264,874 |
| P11-001 CSV logical row | `5559961a7304169995812d3987e5543bad02e04a6d2e11df67ee2f4e5e26320c` | 2,007 |
| P11-001 matrix logical row | `c5aba72432c59ca0d716b32ca9b49892ee96041a1cfbd98320e231f9ed089f8b` | 1,264 |

Both traceability documents are uniform CRLF in the Windows working tree with zero trailing whitespace. The inventory's raw Windows working-tree SHA-256 differs because of CRLF conversion; its canonical-LF/git-blob SHA-256 is the manifest-recorded `50b3acbe…`. This is exactly why canonical-LF rather than Windows working-tree hash provenance is binding here.

## Positive static probe

Probe artifacts:

- implementation: `lane-evidence/dana/probe-document-inventory-delta-positive.mjs`
- machine output: `lane-evidence/dana/probe-document-inventory-delta-positive-output.json`
- console run: `lane-evidence/dana/probe-document-inventory-delta-positive-run.txt`

Result: **PASS — 6/6 groups, 43/43 controls.**

Probe groups:

1. traceability consistency;
2. inventory facts;
3. test-inventory truthfulness;
4. precision-defect detection;
5. scope/missing-state honesty;
6. precision boundaries.

Important machine outputs:

- P11 rows: 37;
- matrix/CSV implementation/evidence/status mismatches: zero;
- residual col6==col7 rows: exactly 24 — `P11-002` through `P11-020`, `P11-022` through `P11-025`, and `P11-032`;
- inventory key count: 21;
- writer-unmentioned actual key: `source_path`;
- writer-claimed keys missing from inventory: none;
- committed test count in `phase11-legal-manifest.test.ts`: 4.

Probe PASS means the static probe controls, including explicit defect-detection controls, passed. It is not a PASS verdict for the row as canon-truth complete.

## Inventory and manifest implementation facts

Corroborated positive facts:

- `legal-package/document-inventory.json` is an array of 49 entries;
- every entry has the same 21 keys;
- document IDs and slugs are unique across all 49 entries;
- keys include the writer-claimed identifiers, lifecycle/review/counsel/ownership/party/reference/exhibit/supersession/scope/category/type/rendition-path fields;
- the actual additional `source_path` key exists on every uniform key shape;
- effective-date entries include `BUSINESS INPUT REQUIRED` markers;
- `generate-phase11-legal-manifest.ts` reads the inventory, derives dependency resolution and hash provenance, and writes `phase11-legal-document-manifest.json`;
- the manifest records 49 inventory documents, 49 manifest documents, complete coverage, and zero unassigned inventory IDs;
- canonical inventory hash provenance matches canonical-LF inventory bytes;
- `validate-legal-package.ts` reads the inventory, requires count 49, validates document renditions/control metadata/consistency/workbook structure, and writes `build/legal-validation.json`.

Not corroborated as written:

- the claim that generator and validator "together produce" the manifest;
- the claim that the row/artifact presents the exact full inventory key surface;
- the claim that committed tests prove purpose assignment;
- the claim that committed tests prove unresolved dependency references are flagged.

## Test-evidence precision analysis

`tests/unit/phase11-legal-manifest.test.ts` contains exactly four tests.

Accurate evidence claims:

- first test asserts 49 inventory count, 49 manifest count, complete coverage, zero unassigned IDs, 49 unique document IDs, and exact sorted inventory/manifest document-ID equality;
- third test asserts the named missing workflow document types are present, marked `missing_from_current_inventory`, and blocking;
- fourth test asserts every document contains `licensed_counsel_review_required` in `blockingExceptions` and constrains resolved dependency IDs to the `TP-LP-` shape.

Overstated evidence claims:

- second test name mentions purpose, but assertions cover lifecycle-stage membership, applicability-rule type length, pending applicability confidence, required-status shape, execution-not-approved, and attorney-pending. No `legalPurpose` or purpose field is asserted.
- fourth test name mentions unresolved dependency references, but assertions do not inspect unresolved references at all. Generator code does assign `unresolved_external_or_missing_reference` when a cross-reference is absent, but the test does not prove that behavior.

This distinction matters because the matrix evidence cell is explicitly a test-coverage claim, not merely a test-title paraphrase.

## Validation evidence

| validation | result | evidence artifact |
|---|---|---|
| positive static probe | PASS, 6/6 groups, 43/43 controls | `probe-document-inventory-delta-positive-output.json` / `-run.txt` |
| writer traceability Vitest command | PASS, 2 files, 31/31 tests | `document-inventory-traceability-vitest.txt` |
| legal validation | PASS, 49 documents / 185 decision rows, execution blockers retained | `document-inventory-legal-validation.txt` |
| TypeScript typecheck | PASS, exit 0 | `document-inventory-typecheck.txt` |
| migration-list validation | PASS, 244 migrations, manifest hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` | `document-inventory-structural-validation.txt` |
| Phase 12 structural validation | PASS, 175 requirements | `document-inventory-structural-validation.txt` |

No DB-backed test attempt was material to this row: the implementing surfaces are legal-package files, generator/validation scripts, and pure tests. Runtime database behavior is not implicated by the claimed inventory control.

## Commit-scope verification

`git show --name-only 7b67aa2b` contains exactly:

- `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`
- `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`
- `lane-evidence/technical-writer/document-inventory-dedup-repair-2026-12-19.md`

No product, test, migration, script, legal-package, or other evidence file was changed by the commit. The matrix and CSV diffs are confined to the P11-001 row.

## Residual defects and required correction direction

The documentation lane should correct the row/artifact before canon reliance:

1. enumerate all 21 actual inventory keys, including `source_path`, or explicitly state that the row is a non-exhaustive semantic summary;
2. distinguish document `status` from counsel-review status and acknowledging parties from signatory/parties where relevant;
3. correct the production-role sentence so only the generator produces the manifest and validation validates the package;
4. narrow the test-evidence cell to assertions actually present, or add tests (under proper authorization) that genuinely assert purpose assignment and unresolved-reference flagging;
5. cite line 416 as the inventory parse/consumption point if line-level evidence is retained.

No implementation change is authorized or implied by this verification report.

## CO01–CO20 impact

**None.** This is a Phase 11/12 traceability documentation repair and precision review. It does not alter the final consolidated CO01–CO20 posture and does not satisfy any blocked or verified-gap control objective.

## Lane-conduct attestation

All Dana changes are confined to `lane-evidence/dana/`. `build/legal-validation.json` was dirtied by the legal validator as expected and was not staged or committed. No force-push, product mutation, migration mutation, test mutation, or documentation-canon mutation was performed.
