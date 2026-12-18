# Technical Writer — Generation-Artifact Determinism Semantics Traceability Repair

Date: 2026-12-18
Lane: technical-writer
Branch: `devin/phase11-ancillary-election-consent`

## Scope

This cycle continues documentation-truth repair for `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`, synchronized `P11-*` rows in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`, and the transaction-specific generation section in `docs/ARCHITECTURE-CURRENT-STATE.md`.

No application, library, migration, test, script, or `docs/evidence/` file was modified.

## Canon check

Latest CTO canon was rechecked before publication. The batch staging review is active and Pluto has FAILed the current composed-tree candidate for unrelated Gate-C/op14 reasons, but no new CTO ruling changes documentation doctrine. CTO `lane-evidence-additivity-clarification-2026-12-18.md` confirms additive lane-evidence writes do not invalidate staging. Frozen product surfaces remain `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`; purely descriptive documentation outside `docs/evidence/` remains outside the frozen product surface unless it asserts certification status, pin claims, validation results, evidence hashes, or green-run claims.

This repair is purely descriptive implementation/test-coverage truth. It makes no certification, pin, hash-of-evidence, production-readiness, or green-run claim. Interim manual documentation review is still requested because no class-level traceability-matrix ruling has appeared.

## Drift found

`P11-016` (“Transaction-specific generation”) previously said:

- implementation: `lib/contracts/generation.ts` “renders deterministic HTML/DOCX/PDF artifacts”;
- status: “Deterministic nonbinding generation implemented”;
- validation: artifact-hash coverage without any caveat about reproducibility.

That wording was too broad:

1. Stored artifacts are immutable after generation, but immutable storage is not the same as deterministic byte generation.
2. `lib/pdf-renderer.ts` constructs PDFKit documents without fixing creation-date or document-ID metadata.
3. A read-only local probe rendering the same trivial section twice more than one second apart produced different SHA-256 values; inspection showed different PDF `CreationDate` values and different document IDs.
4. Package manifests also include `generated_at: new Date().toISOString()`, so equivalent generation runs do not produce byte-identical package manifests/ZIPs.
5. Committed tests cover stored artifact hashes, duplicate/concurrent assembly behavior, and immutability controls, but they do not prove byte-for-byte reproducibility of independently generated equivalent PDF/ZIP artifacts.

## Repair made

`P11-016` now states the narrower implementation and validation truth:

- implementation: generation validates and locks transaction input, captures immutable template-version snapshots, renders HTML/DOCX/PDF artifacts, hashes/stores package ZIPs, and links generated documents into legal checklists; PDF bytes include time-varying creation metadata/document IDs and package manifests include generation timestamps, so artifacts are immutable once stored but not byte-reproducible across equivalent generation runs;
- validation: tests cover cross-document consistency, walk-away/purchase distinctions, financing disclosures, malformed input, duplicate assembly behavior, concurrent generation, locked-input immutability, stored artifact hashes, and approval evidence; no test proves byte-for-byte reproducibility of independently generated equivalent PDF/ZIP artifacts;
- status: nonbinding generation is implemented with immutable stored artifacts, but artifact bytes are not fully deterministic across equivalent renders and post-event regeneration/amendment workflows remain incomplete.

`docs/ARCHITECTURE-CURRENT-STATE.md` now removes the deterministic-generation overclaim and carries the same artifact-byte boundary.

## Source inspection anchors

- `lib/pdf-renderer.ts`: PDFKit construction at line 8 fixes title/author but not creation-date or document-ID metadata; rendering ends at line 21.
- `lib/contracts/generation.ts`: artifacts are rendered at line 194; package manifest uses `generated_at: new Date().toISOString()` at line 234; HTML/DOCX/PDF and `manifest.json` are packaged at lines 253–257.
- `lib/contracts/rendering.ts`: `renderGeneratedArtifacts` returns artifact bytes and hashes at lines 325–337.
- `lib/contracts/docx-writer.ts`: DOCX ZIP entries use a fixed deterministic document date at lines 27–30; the determinism defect is PDF/package metadata, not an assertion that every artifact format is nondeterministic.
- `tests/unit/contract-generation.test.ts`: stored PDF magic/artifact evidence appears at lines 190–191; duplicate assembly coverage appears at line 242; concurrent generation returns the original assembly exactly once at lines 259 and 316–319; immutable artifact/approval evidence appears at line 330. These tests do not independently regenerate equivalent artifacts and compare bytes.

## Validation performed

Before publication:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 29/29 tests passed.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant, 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements; classification totals remained unchanged:
  - Implemented but not independently verified: 87
  - Partially implemented: 49
  - Awaiting legal or professional approval: 29
  - Missing: 7
  - Blocked by an external dependency: 2
  - Awaiting management approval: 1
- Structural audit — 37 main Phase 11 rows plus 3 supporting rows, zero malformed rows, zero normalized matrix/CSV implementation-evidence-status mismatches, CSV parses with 37 `P11-*` rows and uniform 17-column rows.
- `git diff --numstat` for the repaired docs files — one line changed in each traceability file and two lines changed in the current-state architecture document.
- `git -c core.whitespace=cr-at-eol diff --check` — passed for the repaired documentation files.

## Freeze/manual-review note

This is a descriptive implementation/test-coverage correction. It does not add certification verdicts, pin claims, evidence hashes, production-readiness assertions, or green-run claims to `docs/`. It does not modify frozen product surfaces and does not mutate any hash-bound batch input artifact.

Because the interim doctrine still lacks a class-level CTO ruling for traceability-matrix documentation repairs, this evidence entry explicitly requests interim manual documentation review for the accompanying commit.

## Classification impact

No Phase 12 classification total changed. `P11-016` remains `Implemented but not independently verified`; this was a factual semantic repair only, not scope inflation or a readiness-status promotion.
