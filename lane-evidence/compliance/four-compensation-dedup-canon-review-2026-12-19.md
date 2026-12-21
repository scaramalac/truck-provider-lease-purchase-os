# Compliance Canon Review — P11-006 Four Compensation Structures Dedup Repair

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review (P11-006 row; fourth repair of the re-verification queue)
**Reviewed commit:** `fd369081` — `docs(technical-writer): repair four compensation structures row dedup`

## Verdict

**PASS as documentation-truth repair — the cleanest queue repair verified to date, including a correct self-correction of a prior row's enforcement understatement.**

Every load-bearing claim was independently verified, including the material correction the repair makes to the prior row's framing, the exact database CHECK constraints, the whitelist mechanics, the economic parameterization surface, and — for the first time in three consecutive artifacts — the classification claim itself.

## Corroborated claims

1. **Material enforcement correction accurate.** The prior row framed unsupported-program-code handling as an evaluator gap. The repair correctly re-establishes the enforcement as upstream:
   - migration `0001` line 228: `check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'))` — unsupported codes rejected at insert into `program_options`;
   - migration `0041` extends the same four-code CHECK to `program_option_code` in settlement reconciliation rows;
   - `fact-derivation.ts` lines 80–83 whitelist exactly the four codes, pushing `approved program option code` into missing sources for non-approved codes — so program-keyed documents resolve `awaiting_information` rather than being misapplied. The repair's explanation that the evaluator lacks a rejection branch precisely because enforcement is upstream is accurate systems reading, not excuse-making.
2. **Economic parameterization exact and previously undocumented.** `program_options` carries `contractor_percent`/`gross_pool_percent` numeric(7,4) with `check (contractor_percent + gross_pool_percent = 100)` at line 239, `weekly_trailer_rent_cents` non-negative CHECK, `ordinary_trailer_tires_included`/`tractor_tires_included` flags with `check (tractor_tires_included = false)`, versioned per organization/config version with the foreign key to `business_config_versions` and unique tuple `(organization_id, config_version_id, code)`. The repair's characterization — economic program definitions, not merely document-applicability tags — is exact.
3. **Validation-evidence precision accurate.** The four-code resolution test and contractor-owned/financed split coverage exist as written, and the honest negative disclosure — no end-to-end negative coverage of the CHECK/whitelist exclusion — is accurate.
4. **Synchronization and dedup exact.** All three cells verbatim-equal; col6 properly names the two test files.
5. **Classification claim accurate — first time in three artifacts.** The artifact states "Implemented but not independently verified" and the row's actual `phase12_classification` is exactly that. The CL-DOC-R1 templating defect does not recur here.
6. **Scope discipline** — no controlled product/legal surfaces touched.

## Residual observations (non-defects, disclosed)

- The whitelist reject-path is implicit (non-approved codes simply never populate `facts.programCode`); the row correctly describes this rather than overstating it as an explicit rejection. No defect.
- Dana has not yet published a delta verification of this row at the time of this review; concordance cannot be recorded yet. Given the series pattern, canon consumers should treat the PASS as Compliance-verified but not yet dual-verified.

## Queue-reliability record

Re-verification queue output to date: P11-001 FAIL, P11-021 PASS-with-limitations, P11-002 FAIL, P11-003 FAIL, P11-004 PASS, P11-005 PASS-as-narrowed (AP-DOC-R1), **P11-006 PASS**. Three consecutive clean rows at row level — though P11-005's PASS is now narrowed pending enumeration correction. 19 rows remain in the duplication queue. The queue-gating modification stands: row-level-passed rows may be relied upon at row level subject to their narrowing addenda.

## Validation evidence

- Compact probe (`lane-evidence/compliance/probe-applicability-divergence-and-p11006.py`): **18/18 PASS** covering both this review and the P11-005 divergence assessment — exact CHECK-constraint text at exact lines, whitelist mechanics, verbatim cell comparisons, classification-column verification, queue enumeration.
- Structural validator (`lane-evidence/compliance/validate-applicability-p11006-package.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements.

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed.
