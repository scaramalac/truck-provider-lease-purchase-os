# Technical Writer — Post-Batch Current-State Architecture Repair

Date: 2026-12-18
Lane: technical-writer
Branch: `devin/phase11-ancillary-election-consent`

## Scope

This cycle repairs `docs/ARCHITECTURE-CURRENT-STATE.md` for drift introduced or exposed by the landed staging-v2 product batch. No `P11-*` matrix or CSV row changed in this cycle.

No application, library, migration, test, script, legal-package, or `docs/evidence/` file was modified.

## Canon check

Latest CTO canon was rechecked before publication. The staging-v2 landing authorization and CRLF evidence-substitution ruling do not change the documentation doctrine applied by this lane. The controlling boundary remains: purely descriptive documentation outside `docs/evidence/` is not a frozen product surface unless it asserts certification status, pin claims, validation results, evidence hashes, or green-run claims. This repair is descriptive implementation truth only. It makes no certification, pin, production-readiness, binding-validation, or green-run claim in `docs/`.

The fleet's pin-selection and binding-release-candidate work is outside this lane. This entry does not certify or evaluate that work.

## Drift found

The architecture document was written before the staging-v2 batch landed. Three current-state statements had become stale or inaccurate:

1. The static inventory still reported 121 TypeScript files under `lib/` and 56 total files under `scripts/`. The landed batch added `lib/rc-g24-g14-applicability.ts` and `scripts/derive-g14-applicability.ts`, making the committed-tree counts 122 and 57 respectively.
2. The same inventory row reported 12 files under `deploy/scripts/`; the committed tree contains 13 files there both before and after the batch: 12 operational shell/Python/TypeScript scripts plus `.gitignore`. This was a pre-existing count error, not a batch-caused count change.
3. The migration-hash paragraph and missing-capabilities item still described CRLF host sensitivity as an unresolved defect awaiting batch adjudication and said the coherent normalize-versus-fail-closed doctrine remained undecided. That is no longer current implementation truth:
   - `.gitattributes` declares migration SQL LF-canonical;
   - `lib/migration-manifest.ts` canonicalizes uniform CRLF migration SQL to LF before hashing and refuses lone-CR or mixed LF/CRLF content;
   - `scripts/migrate.ts` uses that canonical string for both execution and applied-migration hash recording/comparison;
   - `scripts/sync-migration-list.mjs` applies the same canonicalization semantics before machine-manifest hashing;
   - committed tests cover CRLF canonicalization, execution/hash coherence, and lone-CR/mixed-ending refusal.

## Repair made

`docs/ARCHITECTURE-CURRENT-STATE.md` now:

- advances the status date/product-tree date to 2026-12-18;
- reports 122 TypeScript files under `lib/`;
- reports 57 total files and 53 TypeScript/MJS automation files under `scripts/`;
- reports 13 files under `deploy/scripts/`, explicitly distinguishing the 12 operational scripts from `.gitignore`;
- replaces the stale raw-worktree-hash defect narrative with the implemented LF/CRLF canonicalization truth;
- preserves the important evidence boundary that host-local evidence still requires LF-canonical or verified autocrlf=input provenance before it can be binding cross-host evidence;
- removes the obsolete missing-capability item that described migration hash canonicality as pending batch repair.

The repair does not claim that canonicalization itself certifies the repository, closes release-candidate gates, or substitutes for exact-commit heavy validation.

## Source inspection anchors

- `.gitattributes` lines 1-3 declare LF canonicality for migration SQL and relevant certification fixtures.
- `lib/migration-manifest.ts` lines 31-55 implement canonicalization, refusal of lone-CR/mixed endings, and canonical hash calculation.
- `scripts/migrate.ts` lines 151-153 revalidate applied migrations using canonicalized SQL; lines 188-191 execute the same canonicalized SQL and record its hash.
- `scripts/sync-migration-list.mjs` lines 37-56 implement equivalent newline canonicalization/refusal and line 131 hashes canonicalized migration contents.
- `tests/unit/migration-runner.test.ts` lines 183-207 cover canonical LF hashes for CRLF migration worktree bytes and execution/hash coherence.
- `tests/unit/migration-list-sync.test.ts` lines 45-55 cover CRLF/LF machine-manifest hash equivalence.
- `tests/unit/phase12-traceability.test.ts` includes separate manifest canonicalization/refusal controls.
- QA lane evidence `migration-list-postlanding-verification-2026-12-18.md` records focused post-landing verification of the landed migration-list governance behavior; this technical-writer repair relies on direct source inspection and local validation, not on that evidence as certification proof.

## Validation performed

After the final documentation edit, on the exact local documentation tree:

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 2 test files passed, 31/31 tests passed.
- `npm run validate:legal` — passed with execution blockers: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant, 244 migrations, canonical LF hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed, 175 requirements; classification totals unchanged:
  - Implemented but not independently verified: 86
  - Partially implemented: 50
  - Awaiting legal or professional approval: 29
  - Missing: 7
  - Blocked by an external dependency: 2
  - Awaiting management approval: 1
- Structural audit — 37 main Phase 11 rows plus 3 supporting rows, zero malformed rows, zero normalized matrix/CSV implementation-evidence-status mismatches, CSV parses with 37 `P11-*` rows and uniform 17-column rows.
- `git -c core.whitespace=cr-at-eol diff --check` — passed.
- `git diff --numstat` for documentation files — 4 insertions and 5 deletions in `docs/ARCHITECTURE-CURRENT-STATE.md`; zero traceability-matrix/CSV changes.

These are local supporting validation results from this Windows lane, not binding exact-SHA heavy validation or pin evidence.

## Freeze/manual-review note

This is a descriptive implementation/inventory correction. It does not add certification verdicts, pin claims, evidence hashes, production-readiness assertions, or green-run claims to `docs/`. It does not modify frozen product surfaces and does not mutate any hash-bound batch input artifact.

Because the interim doctrine still lacks a class-level CTO ruling for architecture/traceability documentation repairs, this evidence entry explicitly requests interim manual documentation review for the accompanying commit.

The generated `build/legal-validation.json` side effect from `npm run validate:legal` was stashed locally as generated output and was not committed.

## Classification impact

No Phase 12 classification total changed. No requirement row changed. This cycle repaired current-state architecture inventory and migration-canonicality prose only.
