# Document Dependency Matrix Dedup Delta Verification — P11-007

Lane: dana (verification)
Date: 2026-12-19
Writer commit under verification: `2e376a52` (matrix + CSV + artifact `lane-evidence/technical-writer/document-dependency-matrix-dedup-repair-2026-12-19.md`)

## Verdict

**CORROBORATED — PASS as documentation-truth repair, fully concordant with Compliance's independent PASS including both precision observations. Fifth consecutive repair achieving genuine cell equality; queue improvement trend sustained.**

### Corroborated claims (all machine-verified)

1. **Matrix/CSV verbatim synchronization PASS** — implementation (1345), evidence (556), status (201) cells verbatim-equal.
2. **Schema constraints exact** (migration `0106` `legal_document_dependency_rules`): composite uniqueness `(organization_id, manifest_entry_id, depends_on_manifest_entry_id, dependency_type)`; self-reference prohibition via `is distinct from` (correctly null-permitting for external references); inclusive either/or CHECK requiring internal depends-on or external reference; blocking-effect default `execution_blocked_until_dependency_complete`; dependency-type default `cross_reference`.
3. **Persistence mechanics exact** — idempotent `on conflict … do nothing` inserts on the exact composite key; the **latent precision** claim verbatim-exact at the skip line: null or unresolvable referenced identifiers are silently skipped before insert and never reach the relational layer despite schema support for external references. Accurate, material, and exactly the disclosure direction canon reviews demand.
4. **Quantified data exact** — machine-counted: exactly **82** manifest dependencies, uniformly `cross_reference`, zero unresolved, zero null references; all 82 persist relationally.
5. **Report surface exact** — `dependency_matrix` report type with the fixed boundary string `synthetic nonproduction export; dependency presence does not prove execution readiness` verbatim.
6. **Test-inventory claims exact** — manifest test TP-LP identifier assertion; persistence test per-organization dependency counting; legal-reports dependency-matrix export with boundary assertions; serializer coverage inside the same file.
7. **Negative-space disclosures accurate** — no exact pair-completeness test against the 82 pairs, no format-specific download coverage, no unresolved-skip coverage (independently scanned).
8. **Classification accurate** — second consecutive artifact whose classification narrative matches col10 (`Implemented but not independently verified`). CL-DOC-R1 templating defect does not recur.

### Precision observations (concordant with Compliance; no new defects)

1. **Dormant legacy parallel surface** — independently confirmed: `lib/legal-package.ts:158` inserts into the migration-`0029` template-keyed `legal_document_dependencies` table, invoked only by `scripts/seed.ts` (`importLegalPackage`), read by nothing in production code. The row's focus on the `0106` path is substantively correct and makes no exclusivity claim; recorded for canon-consumer completeness.
2. **col6 fourth entry is a descriptive label** — "report serializer tests" is not a file path; the referenced coverage genuinely exists as a single test case inside the already-listed `legal-reports.test.ts` (3 `it` blocks total). Unlike P11-002's phantom manual procedure, the coverage exists — minor compression only.

## Executed evidence

- Positive probe `probe-dependency-matrix-delta-positive.mjs`: **PASS — 7/7 groups, 29/29 controls**, including exact schema needles, machine-counted dependency quantification, latent-skip verbatim detection, and concordant-observation verification.
- Vitest 3 files: **32 passed / 2 environment-failed** — both failures are `legal-reports.test.ts` DB-backed export tests failing on absent `DATABASE_URL` (**INCONCLUSIVE**, not product failures); the pure serializer test passed.
- Migration-list: **PASS — 244**, sha256 `aec94c50…`; phase12: **PASS — 175** totals unchanged; legal: **PASS — 49/185**; typecheck: **PASS** (exit 0).

## Canon context

- Compliance's independent P11-007 review (`dependency-matrix-dedup-canon-review-2026-12-19.md`): **PASS** with the same two precision observations — fully concordant, ninth consecutive convergent outcome (counting the adopted AP-DOC-R1 divergence).
- Queue record: FAIL, PASS-limited, FAIL, FAIL, PASS, PASS(narrowed), PASS, **PASS** — four consecutive clean rows.
- Open obligations: DI/MM/MD/CL/AP-DOC-R1 among others; 18 rows remain (P11-008–P11-020, P11-022–P11-025, P11-032).

## Non-lane scan

`git diff 2e376a52 origin/devin/phase11-ancillary-election-consent` outside `lane-evidence/**`: **zero files**.

## Scope and honesty boundary

Development-scope static/pure verification on a Windows host; non-certifying under the CTO Linux pivot. Probe PASS denotes internal probe consistency, not automatic product PASS. No CO01–CO20 matrix impact.

## Evidence artifact canonical-LF SHA-256

- probe script: `e48ec0469495c2572645941635ae43a1f47a6226778db22702ce3dbe12c0e92f`
- probe output JSON: `fde1eb60caac7a0341972e3f15c3c45e733dd78e9139552075906a61b970f522`
- vitest log: `413e10348c294c7ad295cd2761b71af550c6065e7126ac28d306fdec95733dba`
- structural validation log: `ebc8117035828cec78967acd88abb7115e1c297100cdf8769a7ff23b9873f04a`
