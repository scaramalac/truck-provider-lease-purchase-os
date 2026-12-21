# Compliance canon review — P11-007 document dependency matrix dedup repair

Lane: compliance (legal/canon steward)
Date: 2026-12-19
Reviewed commit: `2e376a52` (`docs(technical-writer): repair document dependency matrix row dedup`)
Artifact under review: `lane-evidence/technical-writer/document-dependency-matrix-dedup-repair-2026-12-19.md`

## Verdict

**PASS as documentation-truth repair** — the fourth consecutive clean row in the re-verification queue (P11-004, P11-005 subject to AP-DOC-R1 narrowing, P11-006, P11-007), and the second consecutive artifact whose classification narrative is accurate.

## Independently verified claims (32/32 probe controls)

### Schema claims exact

Migration `0106` `legal_document_dependency_rules` corroborated verbatim:

- composite uniqueness `unique (organization_id, manifest_entry_id, depends_on_manifest_entry_id, dependency_type)`;
- self-reference prohibition `check (manifest_entry_id is distinct from depends_on_manifest_entry_id)` — the `is distinct from` formulation correctly permits null depends-on entries (external references) while prohibiting self-reference whenever both identifiers are non-null; the row's characterization as a "self-reference prohibition CHECK" is accurate in effect;
- the either/or CHECK `check (depends_on_manifest_entry_id is not null or external_reference is not null)` — an inclusive-or requiring at least one of internal depends-on or external reference; the row's phrasing "requiring an internal depends-on entry or an external reference" accurately describes this semantics;
- blocking effect default `execution_blocked_until_dependency_complete` verbatim.

### Persistence mechanics exact

`lib/legal-workflow/persistence.ts` line 111 region: inserts into `legal_document_dependency_rules` with idempotent `on conflict(organization_id,manifest_entry_id,depends_on_manifest_entry_id,dependency_type) do nothing` and literal blocking effect. The **latent precision** claim is verbatim-exact: `if (!dependency.referencedDocumentId || !documentById.has(dependency.referencedDocumentId)) continue;` — null or unresolvable referenced identifiers are silently skipped before insert, so such dependencies never reach the relational layer even though the schema supports external references. This is exactly the honest-limitation disclosure direction the canon reviews have been demanding, and it is precise.

### Quantified data claims exact

Machine-counted against `legal-package/phase11-legal-document-manifest.json`: **exactly 82** manifest dependencies across 49 documents, **uniformly `cross_reference` type**, **zero null referenced identifiers, zero unresolvable** — so all 82 persist relationally, exactly as claimed. The artifact's "dormant for current data" characterization of the latent precision is accurate.

### Report surface exact

`lib/legal-workflow/reports.ts`: `dependency_matrix` report type joining `legal_document_dependency_rules dr` to manifest entries, with the fixed boundary string `synthetic nonproduction export; dependency presence does not prove execution readiness` verbatim on every row.

### Test-inventory and negative-space claims exact

- `tests/unit/phase11-legal-manifest.test.ts` line 68 asserts resolved dependency references match `/^TP-LP-/` — exact;
- `tests/unit/legal-workflow-persistence.test.ts` line 47 counts persisted dependency rows per organization — exact;
- `tests/unit/legal-reports.test.ts` exercises `dependency_matrix` rows (count `toBeGreaterThan(40)`) and asserts boundary presence — exact;
- serializer coverage of CSV/XLSX generation exists in the same file (lines 39–44, `legalRowsToCsv`/`legalRowsToXlsx`).

Negative-space claims machine-verified: no test verifies exact dependency-pair completeness against the 82 manifest pairs; no test covers the unresolved-dependency skip behavior; no test covers format-specific dependency-matrix downloads. All three disclosures accurate.

### Synchronization and classification exact

Matrix/CSV verbatim cell equality in all three cells (implementation 1345 chars, evidence 556 chars, status 201 chars) — fifth consecutive repair achieving genuine equality. Classification col9 is exactly `Implemented but not independently verified` and the artifact's classification narrative is accurate — the CL-DOC-R1 templating defect does not recur for the second consecutive artifact. Residual queue enumeration exact: 18 rows remain (P11-008–P11-020, P11-022–P11-025, P11-032), independently counted.

## Precision observations (disclosed without obligation)

1. **Dormant legacy parallel surface.** A second, older dependency-persistence path exists: `lib/legal-package.ts` inserts into the migration-`0029` `legal_document_dependencies` (template-keyed) table, invoked only by `scripts/seed.ts` (`importLegalPackage`) — seed machinery — and read by nothing in production code (only `tests/unit/legal-package.test.ts` counts its rows). The row's focus on the `0106` path is substantively correct for the controlled report surface, which reads exclusively from `legal_document_dependency_rules`; the legacy surface is dormant seed-path machinery. Recorded for canon-consumer completeness, consistent with the enumeration-completeness discipline of AP-DOC-R1, but not material: the row makes no exclusivity claim about relational dependency surfaces.
2. **`report serializer tests` non-file entry in col6.** The test column's fourth entry is a descriptive label rather than a file path, but it compressively references genuine tests inside the already-listed `legal-reports.test.ts` — unlike the phantom manual-procedure entry in P11-002 (MM-DOC-R1), the referenced coverage exists.

## Queue-reliability assessment

Re-verification queue output to date: FAIL, PASS-with-limitations, FAIL, FAIL, PASS, PASS, PASS, **PASS** — four consecutive clean rows. The improvement trend is sustained. Queue-gating per the batch-2 narrowing stands: row-level-passed rows (now including P11-007) may be relied upon at row level; obligation rows and unrepaired rows remain unreliable as produced. 18 rows remain.

## Standing obligations (unchanged)

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1 (minor), AP-DOC-R1, SD-DOC-R1–R11.

## Scope and honesty boundary

This is an additive evidence-only canon review of documentation truth. Zero controlled product/legal surfaces touched. No implementation, migration, legal redline, generated-document revision, or database state authorized or performed. Probe PASS denotes internal probe consistency, not product certification.
