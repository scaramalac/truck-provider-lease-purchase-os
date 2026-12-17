# TECHNICAL WRITER — traceability/current-state drift follow-up (2026-12-17)

Lane: Technical Writer (`achieved-apple`)
Branch: `devin/phase11-ancillary-election-consent`
Integration HEAD reviewed before publication: `7fee1c7c0d524ae0676728f8bbc31686cc23c9bf` (`7fee1c7c`)
Reviewed tree hash: `24729654ab8900b578930f9d3fcad7a173544488`
Status: documentation-only follow-up; no product runtime/schema/test behavior changed.

## Canon reread before work

Read or re-read current CTO canon including:

- `lane-evidence/cto/revert-forward-enforcement-clarification-2026-12-17.md`
- `lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md`
- `lane-evidence/cto/convergence-execution-runbook-2026-12-17.md`
- `lane-evidence/cto/main-surface-doctrine-ruling-2026-12-17.md`
- `lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md`
- `lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md`

Also reviewed current fleet escalation context in:

- `lane-evidence/anomaly-watcher/escalation-postforward-validation-landings-2026-12-17.md`
- `lane-evidence/swarm-bot/early-warnings-current.md`

No new CTO directive assigned additional technical-writer repair scope. The freeze/procedural canon was treated as a constraint: this lane changed only `docs/` and `lane-evidence/technical-writer/`; it did not touch `app/`, `lib/`, `db/`, `tests/`, or `scripts/`.

## Drift found after the prior publication

The prior semantic Phase 11 matrix repair remained structurally sound, but the follow-up audit found three residual documentation-truth defects:

1. `docs/ARCHITECTURE-CURRENT-STATE.md` inventory counts were imprecise/stale at the current integration tree:
   - actual `lib/` count is 121 TypeScript files, not 120;
   - actual unit count is 161 `.test.ts` files, with 165 total files under `tests/unit/` because 4 helper files are not test files;
   - actual Playwright count is 21 `.spec.ts` files, with 22 total files under `tests/e2e/` because 1 helper file is not a spec;
   - `scripts/` contains 56 total files, of which 52 are TypeScript/MJS automation files; the remainder are Python/fixture/configuration files;
   - `deploy/scripts/` contains 12 files.
2. The architecture document did not mention the newly landed synthetic exact-commit validation executor machinery in `lib/integrated-validation-executors.ts` / `scripts/integrated-validation-collect.ts`, even though those files affect the `lib/`/`scripts/` inventory and are relevant to understanding validation infrastructure versus product runtime.
3. All 37 `P11-*` consolidated-RTM rows still carried the repeated audit-note phrase `cascade-merge evidence fragments removed`. That was intended as a repair note, but it is meta-debt wording rather than requirement truth and needlessly preserves cascade terminology in the matrix. The notes now read as semantic reconciliation plus pending independent verification, without cascade wording.
4. `docs/PHASE11_ARCHITECTURE.md` could still be misread as an implemented-state document because several sections describe required end-state/design intent in imperative language. Its status line now explicitly directs readers to `docs/ARCHITECTURE-CURRENT-STATE.md` and `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` for implementation truth.

## Current inventory used for the correction

Machine-counted at the reviewed tree:

| Surface | Count |
|---|---:|
| `app/**/page.tsx` / page-route files | 47 |
| `app/**/route.ts` route handlers | 17 total: 16 under `app/api` plus contractor statement CSV route |
| `lib/**/*.ts(x)` | 121 |
| `tests/unit/**/*.test.ts(x)` | 161 |
| total files under `tests/unit/` | 165 |
| `tests/e2e/**/*.spec.ts(x)` | 21 |
| total files under `tests/e2e/` | 22 |
| total files under `scripts/` | 56 |
| TypeScript/MJS files under `scripts/` | 52 |
| files under `deploy/scripts/` | 12 |
| SQL migrations | 244 |

Migration facts remain unchanged and were rechecked: numeric span 1–248; gaps `210`, `216`, `217`, `218`, `219`, `220`, `232`; z-suffix exceptions `0158z`, `0181z`, `0204z`; last migration `0248_posting_batches_source_unique_constraint_rename.sql`.

## Intentional file changes in this follow-up

1. `docs/ARCHITECTURE-CURRENT-STATE.md`
   - corrected exact inventory counts and helper/test distinctions;
   - clarified script-count composition;
   - added a validation-map note that integrated exact-commit validation collector/executor machinery is synthetic certification infrastructure, not production runtime behavior or branch certification.

2. `docs/PHASE11_ARCHITECTURE.md`
   - expanded the status note to distinguish design intent/required end-state from implemented fact and point readers to the current-state architecture and Phase 11 traceability matrix.

3. `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`
   - rewrote the repeated `P11-*` audit note from `Semantically refreshed ... cascade-merge evidence fragments removed ...` to `Semantically reconciled to the repaired current-state Phase 11 matrix. Independent Phase 12 verification remains pending unless separately evidenced.`
   - preserved the existing CRLF working-tree convention; the large line-ending-only diff was avoided.

No change was made to the substantive `P11-*` classifications in this pass. The semantic row repair from `27e82bf5` still matches the implementation evidence reviewed here.

## Validation performed after the edits

```text
npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts
Test Files  2 passed (2)
Tests       29 passed (29)
```

```text
npm run validate:legal
legal package validation passed with execution blockers: 49 documents, 185 decision rows
```

```text
node scripts/sync-migration-list.mjs --check
sync-migration-list: dynamic reconciliation conformant (244 migrations)
sync-migration-list: manifest count=244 sha256=91f6f01e0b59e9e311dc38b7db63ab522af7701f9f7bbf700939bcf942dd324b
```

```text
npx tsx scripts/validate-phase12-traceability.ts
phase 12 traceability validation passed: 175 requirements (Awaiting legal or professional approval: 29; Awaiting management approval: 1; Blocked by an external dependency: 2; Implemented but not independently verified: 87; Missing: 7; Partially implemented: 49)
```

Additional structural check results:

```text
main_rows 37
supporting_rows 3
malformed_rows 0
p11_csv_rows 37
41/41 md False csv False
cascade-merge evidence fragments removed md False csv False
longer-row-wins md False csv False
```

`git diff --check` for the CSV must be run with `core.whitespace=cr-at-eol` because the repository's existing CSV working-tree convention is CRLF; otherwise Git reports every changed CRLF row as trailing whitespace. This is a line-ending policy artifact, not a newly introduced whitespace defect.

`npm run validate:legal` again rewrote the generated `build/legal-validation.json` artifact as a side effect; that generated artifact was restored before publication because it is not a technical-writer deliverable.

## Non-claims

- No full heavy database validation, Playwright suite, production deployment, or binding release-candidate certification was run.
- The integrated-validation executor machinery is documented as existing infrastructure; this lane does not certify its procedural status or resolve the pending CTO pre-landing/post-landing dispositions.
- No legal, accounting, security, provider, management, or production approval is claimed.
- Historical documents that accurately describe then-current states were not rewritten merely because later inventory counts changed.
