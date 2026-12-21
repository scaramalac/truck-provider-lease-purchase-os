# Technical writer lane evidence — P11-002 machine-readable manifest dedup repair

Date: 2026-12-19
Lane: technical-writer
Cycle: 45 (drift re-verification queue, row 2 of 25)

## Scope

Repaired `P11-002` (Machine-readable manifest) in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` and
`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`. No product files modified.

## Audit findings

1. Row semantics verified against implementation: generator `scripts/generate-phase11-legal-manifest.ts`
   reads `document-inventory.json` + `legal-document-assessments.json`, emits manifest with lifecycle stages,
   signatories, blockers, dependencies, coverage counts, five missing workflow document types, execution-position
   blocking statement, generation mode `deterministic; no execution approval inferred`, and inventory SHA-256
   provenance. Committed manifest covers 49/49 inventory documents, zero unassigned IDs.
2. NEW DEFECT DOCUMENTED — line-ending-dependent provenance: the recorded inventory SHA-256
   (`50b3acbe…`) matches the LF-canonical repository blob of `document-inventory.json` exactly, but the
   generator hashes raw working-tree bytes. On a CRLF checkout (Windows `core.autocrlf=true`) regeneration
   records a different hash and emits a byte-different manifest despite identical input content. Verified by
   controlled regeneration experiment in this lane: regenerated output differed from the committed manifest
   only in `deterministicGeneratedFrom` (the provenance hash); all document content identical. The inventory
   blob hash, the LF-normalized working-tree hash, and the committed recorded hash all agree at `50b3acbe…`.
   Working tree restored byte-exact after the experiment (`git checkout`); no artifact retained.
3. NEW GAP DOCUMENTED — no freshness verification: no test, validator, or CI step regenerates the manifest
   or compares it against current inputs. `tests/unit/phase11-legal-manifest.test.ts` validates the committed
   manifest structure/coverage only; content drift between inventory/assessment edits and the committed
   manifest would not be automatically detected. Manual regeneration comparison in this lane confirmed the
   committed manifest content IS current with committed inputs as of this audit.
4. Repaired CSV col6 union-merge duplication artifact (associated_tests duplicated the verification
   narrative) with the actual test/validation inventory.
5. Classification unchanged: Implemented but not independently verified. Totals unchanged (84/54/5/29/1/2).

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash aec94c50….
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Structural: matrix/CSV cell equality for repaired row; both files uniform CRLF, zero lone LF/CR,
  zero trailing whitespace; 37 uniform 17-column CSV P11 rows; diff confined to single rows in 2 files.

## Re-verification queue state

23 rows with col6==col7 duplication remain: P11-003–P11-020, P11-022–P11-025, P11-032.

Generated `build/legal-validation.json` delta stashed as `cycle45 generated legal-validation artifact`; not committed.
