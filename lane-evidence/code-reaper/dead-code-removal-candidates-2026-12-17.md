# Code Reaper — ranked dead-code and duplication removal candidates

Date: 2026-12-17  
Lane: `code-reaper`
Validation tip: `ca62e137308f77c625a00182858d94fcb5d0054c` (`origin/devin/phase11-ancillary-election-consent` at execution time)  
Original analysis base: `5017389b1038633aa5c62f63918d9d350e3af872` local lane base  
Freeze posture: lane-evidence only. All removal candidates are staged `.patch` files; none is landed.

## Source-tree equivalence control

The integration branch advanced 128 evidence commits while this lane was working. Before validating, Code Reaper compared the original local base with the fetched origin tip over `app/`, `components/`, `lib/`, `scripts/`, `tests/`, `db/`, `deploy/`, `infra/`, `package.json`, and `package-lock.json`:

```bash
git diff --quiet HEAD origin/devin/phase11-ancillary-election-consent -- app components lib scripts tests db deploy infra package.json package-lock.json
# observed exit 0 — no source/config drift between analysis base and validation tip
```

Therefore the stale-local-analysis/raw-scan inputs and the origin-tip validation inputs are the same product source tree, even though lane-evidence advanced.

## Validation evidence actually executed

In detached throwaway worktree `C:\Users\scara\lane-work\code-reaper-tip-verify` at `ca62e137308f77c625a00182858d94fcb5d0054c`, all five patches were applied in sequence CR-DC-001 through CR-DC-005:

| check | exact result |
|---|---|
| individual sequential `git apply --check` then `git apply` for CR-DC-001..005 | OK for all five |
| reverse `git apply -R --check` for CR-DC-005..001 after composition | OK for all five |
| `git diff --check` | OK |
| focused ESLint over exactly the 10 patched files | exit 0, empty output |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | **exit 0**, empty output |
| `node node_modules/typescript/bin/tsc --noEmit --noUnusedLocals --pretty false` | exit 2, 21 TS6133 diagnostics remaining |

Machine validation artifacts:

| artifact | sha256 |
|---|---|
| `raw/cr-dc-tip-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-tip-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-tip-tsc-no-unused-after.txt` | `046eb283875d89c3e943a7473b54e27bd4189158c400e8f6569f37f10279d2c3` |
| `raw/cr-dc-tip-validation-exits.json` | `a653650c79b9ac933231f1e2d987582ccc536a4806b08fbbd19713f969b4d60a` |

The `--noUnusedLocals` exit 2 is not a patch failure: this repo does not enable `noUnusedLocals`, and the diagnostic run intentionally exposes pre-existing dead locals. Set comparison against the baseline diagnostic file `raw/tsc-no-unused-locals.txt` showed:

- baseline diagnostics: 32
- after-patch diagnostics: 21
- removed diagnostics: exactly the 11 diagnostics targeted by CR-DC-004/005
- added diagnostics: 0
- after-patch output is a strict subset of baseline output

No unit test, database-backed test, build, or runtime UAT was executed for these candidates. The validation claim is exactly the apply/reverse/diff-check/focused-eslint/typecheck evidence above.

## Ranked staged removal candidates

### Rank 1 — CR-DC-004: remove compiler-proven unused app/component imports

Patch: `cr-dc-004-remove-unused-app-component-imports.patch`
SHA-256: `160d2b1fb51908cef54d5557e05fcd1020dd72430246bc310b7a6a04addf019a`
Shape: 4 files, 5 insertions, 5 deletions (import-list-only changes)

Removes these TS6133-proven unused imports:

- `upsertRentalEquipmentItemAction` — `app/(authenticated)/ancillary-revenue/page.tsx`
- `FileText`, `Wrench` — `app/(authenticated)/contractors/[id]/page.tsx`
- `ClipboardCheck`, `Truck`, `Wrench` — `app/(authenticated)/performance/operations/page.tsx`
- `Calculator`, `PackageSearch` — `components/shell/app-shell.tsx`

Why first: no exported API is removed; only dead import specifiers are removed. TypeScript proves non-use, the normal typecheck passes after application, and no runtime behavior is expected to change.

### Rank 2 — CR-DC-005: remove compiler-proven dead private/type-only lib definitions

Patch: `cr-dc-005-remove-unused-lib-definitions.patch`
SHA-256: `4fc65b36a05d2919259390af6ffb901a4a491465e3d1f5567266bfe4794db3f8`
Shape: 3 files, 14 deletions

Removes:

- private unused `canonicalJson` — `lib/finance/scenario-validation.ts`
- unused type import `MetricObservation` — `lib/performance/policy-backtest.ts`
- private unused integer-cents helper `cents` — `lib/settlements.ts`

Why second: all three are compiler-proven unused and none is exported. The `canonicalJson` removal also eliminates a 9-line exact clone of the live canonicalization implementation in `lib/finance/scenario-store.ts` without touching the live implementation.

### Rank 3 — CR-DC-001: remove unused exported `isoDatesOrdered`

Patch: `cr-dc-001-remove-unused-isoDatesOrdered.patch`
SHA-256: `a978ff969ab62602d787508bf8dbb424d065e7eed578283928915e942605d005`
Shape: 1 file, 4 deletions

Mechanical non-use evidence:

```bash
grep -RIn --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=lane-evidence --exclude-dir=.git '\bisoDatesOrdered\b' app components lib scripts tests
# observed only:
# lib/validation-guards.ts:28:export function isoDatesOrdered(...)
```

Why third: tiny pure helper, but unlike ranks 1–2 it is exported API surface. Static export removal carries a small dynamic-consumption caveat even though repository-wide textual non-use is exact.

### Rank 4 — CR-DC-002: remove unused exported UI primitives `EmptyModule` and `NavLink`

Patch: `cr-dc-002-remove-unused-ui-primitives.patch`
SHA-256: `c67742471f8d6ef0d1dbec4361a9c8a5c7423245a613081767ec06587e77e95d`
Shape: 1 file, 9 deletions

Mechanical non-use evidence: repository-wide exact-name searches for `EmptyModule` and `NavLink` found only their definitions in `components/ui/primitives.tsx`. Removing `NavLink` also makes the now-unused `next/link` import removable; the patch includes that import removal.

Why fourth: zero-reference UI API surface, still exported and therefore slightly broader blast radius than private/compiler-only dead code.

### Rank 5 — CR-DC-003: remove unused exported contract-validation loader

Patch: `cr-dc-003-remove-unused-loadPayloadForValidation.patch`
SHA-256: `16e261bdc65c58ac336e210660d23fcdd02cf3344702de377aa793deb43115c0`
Shape: 1 file, 8 deletions

Mechanical non-use evidence: repository-wide exact-name search for `loadPayloadForValidation` found only its definition in `lib/contracts/generation.ts`.

Why last of the staged set: although mechanically dead, this is a database-reading helper in the contract workflow. Its existence may indicate an intended validation path rather than mere scaffolding. Removal is still behaviorally safe under static evidence, but semantic/product adjudication should confirm that the validation path is not an uncompleted requirement before landing.

## Composition note

The five patches are intentionally independent, one-safe-pull-request-at-a-time candidates. They are also composition-compatible in the order CR-DC-001 → CR-DC-005: exact apply, reverse-apply, diff-check, focused ESLint, and typecheck evidence above was produced for that composition. This is not a recommendation to land them as one batch item; independent sequencing remains preferable.

## Deferred compiler-visible dead locals — do not blindly reap

The remaining four `app/`/`lib/` TS6133 diagnostics are inventoried but deliberately **not** patched:

| location | symbol | reason deferred |
|---|---|---|
| `app/(authenticated)/performance/analytics/page.tsx:62` | `averageScore` | pure unused calculation, but likely indicates missing UI surfacing rather than accidental residue |
| `app/(authenticated)/performance/operations/page.tsx:11` | `percent` | unused formatting helper; may indicate incomplete operational UI |
| `lib/finance/equipment-group.ts:657` | `terminalOutstandingPrincipal` | financial semantics: computed terminal principal is unused while receivables/portfolio value are used; deletion could hide a reconciliation-defect signal |
| `lib/legal-workflow/signature-provider.ts:117` | `envelopes` | instance store unused while module-level `syntheticEnvelopeStore` is used; deletion could conceal an isolation/design defect |

These should route to performance/finance/signature owners as semantic findings. Seventeen additional TS6133 residuals exist in `scripts/` and `tests/`; they were outside this pass's `app/`/`lib` emphasis.

## Duplication analysis and disposition

Mechanical inputs:

| artifact | sha256 | result |
|---|---|---|
| `raw/scan-summary.json` | `f5c6d564df564746fc0497937430263211bf6c961a5b6b5c94b80b43fa08e7b7` | scanner inventory summary |
| `raw/clone-summary.json` | `86d7f872e0a4c2942281ad8402a595a340520fa318eeaf25c465e47014300871` | 705 raw exact-block clusters, 180 merged, 49 production-only |
| `raw/clone-blocks.tsv` | `54beb18eb084051e804b1223d11b5077781fcd4a57694946cfa3e662c926cb20` | exact clone inventory |
| `raw/dead-export-internal-uses.tsv` | `6fe1b50eab7f3866b046b59960abe7c1f236684c19a36fb556367610271e76d0` | export/internal-use inventory |

High-value duplication clusters:

1. **Performance calculation/backtest overlap** — `lib/performance/calculation-service.ts` vs `lib/performance/policy-backtest.ts`: exact clusters of 12, 11, 8, and 7 lines, confirming code-health R1.1's scoring/backtest drift concern. Not patched: semantic consolidation needs performance-domain adjudication and dedicated tests.
2. **Canonical JSON duplication** — `lib/finance/scenario-store.ts` vs `lib/finance/scenario-validation.ts`: 9-line exact clone. CR-DC-005 removes the unused validation-side copy, resolving this instance without touching live scenario-store behavior.
3. **Settlement management/portal duplication** — 15-line exact cluster across settlement pages. Not patched: management/portal surfaces cross authorization-visible UI boundaries and may intentionally diverge.
4. **Audit evidence/cut-call inventory duplication** — 15- and 11-line clusters. Not patched: scanner/security inventory semantics require scanner-owner review.
5. **DOCX/PDF route parallelism** — 10-, 7-, and 6-line clusters. Not patched: format-specific routes may intentionally remain parallel.
6. **Test scaffolding dominates raw clone volume** — longest overall exact cluster is 45 lines in performance e2e specs. Test-tier deduplication is lowest priority because some duplication is oracle independence and arrangement clarity.

The prior code-health inventory concluded migration SQL dominates jscpd duplication but is immutable structural boilerplate; meaningful production hotspots are performance calculation/backtest and action validation helpers. This scan agrees and chooses small dead-code removals before semantic consolidation.

## Reproduction commands

```bash
sha256sum lane-evidence/code-reaper/cr-dc-00{1,2,3,4,5}*.patch
sha256sum lane-evidence/code-reaper/raw/cr-dc-tip-*
cat lane-evidence/code-reaper/raw/cr-dc-tip-validation-exits.json
```

Apply/reverse checks were executed in `C:\Users\scara\lane-work\code-reaper-tip-verify` at `ca62e137308f77c625a00182858d94fcb5d0054c` as described above.

## Boundary

These candidates are not landed and must enter only through the CTO-controlled batch channel. The typecheck PASS is compiler validation of the detached patched tree, not certification evidence and not permission to land.

## Tranche 2 addendum — CR-DC-006 zero-reference runtime dependencies (2026-12-17T19:20Z)

### Rank 6 — CR-DC-006: remove zero-reference `class-variance-authority` and `tailwind-merge`

Patch: `cr-dc-006-remove-zero-reference-ui-dependencies.patch`
SHA-256: `038285cfa09e4a14dc97582e1e63738a7c9489ea2e2b659ebc3efff813129a75`
Shape: `package.json` and `package-lock.json`, 26 deletions

Mechanical evidence:

- `git grep` over `app/`, `components/`, `lib/`, `scripts/`, `tests/`, and `package.json` finds only the two dependency declarations in `package.json`; zero source imports/requires.
- Origin package-lock reverse-dependency scan finds exactly one dependent for each package: the root package only.
- `class-variance-authority` depends on `clsx`, but `clsx` is itself a direct dependency and remains.
- Patch apply check: OK; reverse-apply check: OK.
- Patched JSON invariant check: PASS — both names absent from `package.json` dependencies, lock root dependencies, and lock `node_modules/<name>` entries; lockfileVersion remains 3.
- `git diff --check -- package.json package-lock.json`: OK.

Machine artifacts:

| artifact | sha256 |
|---|---|
| `raw/cr-dc-006-zero-reference-check.txt` | `b195f643dbafbdd81404c16f06336ea762e979d15c4d983163eb3a6b31106a38` |
| `raw/cr-dc-006-validation.txt` | `0b4eca6ef569dcc875cf31dde1dc135b02d0b91211be0d6d5da7aef09e022dfa` |

Boundary: package files are outside the hard-freeze's literal enumerated source directories, but this candidate is still staged only as a patch under the lane's stricter no-product-surface posture. No `npm install`, `npm ci`, typecheck, unit test, build, or runtime test was executed for this dependency-only candidate. Because the packages are unreferenced, source typechecking is not a meaningful validation of install-graph correctness; exact composed-tree review should decide whether lockfile-only evidence is sufficient or whether an authorized clean install replay is required.

## Tranche 3 addendum — CR-DC-007 compiler-proven dead test bindings (2026-12-18T05:05Z)

Primary-batch posture: Noe's `batch-assembly-runbook-v2-2026-12-18.md` expressly excludes dead-code removal from the primary batch. CR-DC-007 is therefore a **next-batch** staged candidate only. It is not landing authorization and must not be inserted into the current controlled composition.

### Rank 7 — CR-DC-007: remove unused test import specifiers and one dead module-local UAT helper

Patch: `cr-dc-007-remove-unused-test-imports-and-uat-helper.patch`
SHA-256: `417e058141e8146e22169d3e5b5b3b880ec86282ab39f6c9f89baae4bfc0262b`
Shape: 4 test files, 4 removals, no production-surface file touched

Removes exactly the TS6133-proven dead bindings:

- type-only `Browser` import specifier — `tests/e2e/settlement-escrow.spec.ts`
- module-local unused `signInOwner` helper — `tests/e2e/uat.spec.ts`
- unused `systemDb` import specifier — `tests/unit/recipient-resolution-cutover.test.ts`
- unused `systemDb` import specifier — `tests/unit/rob-permission-resolvers-rls.test.ts`

Safety boundary beyond compiler non-use:

1. `type Browser` is type-only and erased at compile time; the same `@playwright/test` import statement retains runtime specifiers `expect` and `test`.
2. Both `@/lib/db` import statements retain runtime-imported and used `withDbContext`, so removing the unused `systemDb` specifier does not remove either module edge.
3. `signInOwner` is module-local, has zero lexical references in `tests/e2e/uat.spec.ts`, and its body never executes. Same-named helpers in other test modules are independent bindings.

Validation actually executed in detached worktree at `ca62e137308f77c625a00182858d94fcb5d0054c`:

| check | exact result |
|---|---|
| forward `git apply --check` over clean `git show HEAD` file bytes in isolated temp tree | OK |
| reverse `git apply -R --check` in patched detached worktree | OK |
| `git diff --check` | OK |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| focused ESLint over exactly the 4 patched files | exit 0, empty output |
| diagnostic `tsc --noEmit --noUnusedLocals --pretty false` | exit 2; 28 residual diagnostics |
| diagnostic set comparison against original 32-line baseline | exactly the 4 targeted diagnostics removed; 0 added |

Machine artifacts:

| artifact | sha256 |
|---|---|
| `raw/cr-dc-007-validation.txt` | `f6c52632ee97e908404a05d0f39bc17ced64f8883a57e3ce2c0107737b5691a7` |
| `raw/cr-dc-007-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-007-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-007-tsc-no-unused.txt` | `621277e9eca399c2d57cfc22726043a496d79e46e3ec501f0edb466d4f98e41a` |
| `raw/cr-dc-007-no-unused-set-comparison.txt` | `6c90f7db7e40c7377cc5b4fb86d6e4487d4bf875f0c55f5d6b2670aa133533d7` |
| `raw/cr-dc-007-postpatch-symbol-counts.txt` | `1437ed430370cd7ea43c5c4a8cd1312e6cbb76bf67562bf4b31c0e1875a5172a` |
| `raw/cr-dc-007-runtime-graph-rationale.txt` | `a406fbae02cd77e4ef3bb4e95212e9bc7b92eb11cce0979ad0895b9a6d495216` |

No unit, e2e, database-backed, build, or UAT test was executed for CR-DC-007. The validation claim is exactly the apply/reverse/diff-check/typecheck/focused-eslint/diagnostic-set evidence above. The detached verification worktree was reverse-cleaned after validation; `git diff --name-only | wc -l` was observed as 0.

### Deferred despite zero references — explicit non-candidates

`createContractorAction` and `eldGpsProjectionSurfaceFor` remain zero-reference exported surface, but Code Health's inventory adjudicates the former as governed runway requiring CTO/product wiring decision and the latter as active-runway dead-export pruning deferred until the fleet consumption graph stabilizes. Code Reaper therefore does **not** stage them. This avoids duplicating or overriding another lane's canonical disposition.

## Tranche 4 addendum — CR-DC-008 module-graph-preserving dead test imports (2026-12-18T06:58Z)

Primary-batch posture remains unchanged: dead-code removal is excluded from the active primary batch. CR-DC-008 is a **next-batch staged candidate only**, not landing authorization. It is independent of CR-DC-007 rather than stacked on it.

### Rank 8 — CR-DC-008: remove two unused runtime-test import bindings without removing module graph edges

Patch: `cr-dc-008-remove-unused-test-imports-module-graph-preserving.patch`
SHA-256: `3841256e3cc651bc64898f49674c44b717f51f12f46c582d5464a80664d8f71b`
Shape: 2 unit-test files, 2 import-specifier removals, no production-surface file touched

Removes exactly the TS6133-proven dead bindings:

- unused `integrationControlTotals` import specifier — `tests/unit/integration-provider-contracts.test.ts`
- unused `JSZip` import — `tests/unit/legal-package.test.ts`

Module-graph safety rationale:

1. `integrationControlTotals` is only a value specifier in the test import; the same test retains type/value imports from integration modules, and `lib/integrations/contracts.ts` remains runtime-imported indirectly through `lib/integrations/mock-providers.ts` in the same module graph.
2. Removing direct `jszip` loading from `tests/unit/legal-package.test.ts` does not remove `jszip` from the test runtime graph because `lib/legal-parity.ts`, imported by the same test, itself imports `JSZip` and performs ZIP comparison work.
3. No export, implementation, dependency declaration, or test assertion is changed.

Validation actually executed in detached worktree `code-reaper-tip-verify` at `ca62e137308f77c625a00182858d94fcb5d0054c`:

| check | exact result |
|---|---|
| forward `git apply --check` over clean `git show HEAD` file bytes in isolated temp tree | OK |
| reverse `git apply -R --check` during preparation | OK |
| `git diff --check` during preparation | OK |
| `node node_modules/typescript/bin/tsc --noEmit --pretty false` | exit 0, empty output |
| focused ESLint over exactly the 2 patched files | exit 0, empty output |
| diagnostic `tsc --noEmit --noUnusedLocals --pretty false` | exit 2; 30 residual diagnostics |
| diagnostic set comparison against original 32-line baseline | exactly the 2 targeted diagnostics removed; 0 non-target removed; 0 added |
| final reverse apply after validation | OK |
| verification worktree residual diff after reverse | 0 files |

Machine artifacts:

| artifact | sha256 |
|---|---|
| `raw/cr-dc-008-validation.txt` | `af719a48f28f4ba6a532582ac426e1f1cf12d79460c06bdaf400da42004367bd` |
| `raw/cr-dc-008-tsc-normal.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-008-eslint.txt` (empty) | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `raw/cr-dc-008-tsc-no-unused.txt` | `422f3ea36f0d366ecca5eab220762f420ffe08bda1fe5456a25ac6634a6e5a6d` |
| `raw/cr-dc-008-no-unused-set-comparison.txt` | `76eb9a04becd129f9107c5941ce84be532991e37d7cd009e275b4183067abd6e` |

No unit, e2e, database-backed, build, or UAT test was executed for CR-DC-008. The validation claim is exactly the apply/reverse/diff-check/typecheck/focused-eslint/diagnostic-set evidence above. This tranche is validation-complete at that stated scope, but it remains unlanded and requires the normal controlled batch/review channel.

## Post-batch addendum — CR-DC-007R supersedes CR-DC-007 (2026-12-18T09:10Z)

The first convergence batch landing modified `tests/e2e/uat.spec.ts` and `tests/e2e/settlement-escrow.spec.ts`, so original CR-DC-007 no longer applies mechanically to the landed post-batch base. CR-DC-007R is the regenerated candidate:

- patch: `cr-dc-007r-remove-unused-test-imports-and-uat-helper-postbatch.patch`
- sha256: `3ddc0df461f6034bcc95bf48760b06c305b320484f9fcda423a557c45120dcfc`
- exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
- validation report: `dead-code-crdc007r-validation-2026-12-18.md`, sha256 `a58ad888a3ab37a74d823e771482f403b67739733cd9da08732debc574861e02`

Bounded validation actually executed at exact post-batch base: forward/reverse apply and diff-check OK; normal typecheck exit 0 with empty output; focused ESLint over exactly the four patched files exit 0 with empty output; diagnostic `noUnusedLocals` set decreased from 32 to 28 lines, exactly the four targeted diagnostics removed, zero non-target removals, zero additions. The detached verification worktree was reverse-cleaned to zero residual diff.

Provenance limitation: execution was on Windows Git Bash with `core.autocrlf=true` and worktree-CRLF source files. This is honest lane-level next-batch evidence, **not** pin/binding certification evidence under CTO CRLF ruling `c454b0b1`; canonical-LF or Linux reproduction remains desirable before controlled landing if required by the reviewer. No unit, e2e, DB-backed, build, scanner, or UAT test was executed or claimed.

Original CR-DC-007 is superseded for post-batch use. CR-DC-007R remains a staged patch only and is not landing authorization.

## Provenance clarification applicable to earlier detached validations (2026-12-18T09:13Z)

The detached validations for CR-DC-001 through CR-DC-008 were executed in the same Windows Git Bash verification environment now explicitly documented for CR-DC-007R: `core.autocrlf=true`, with index-LF product blobs materialized as worktree-CRLF text files. Those reports did not claim pin, binding-run, or certification evidence, but they also did not state this provenance limitation. This clarification now applies to them: they are lane-level next-batch candidate validations only, and CRLF-mutated working-tree outputs must not be cited as heavy-validation or binding-run machine evidence under CTO ruling `c454b0b1`. Canonical-LF or Linux reproduction remains desirable before controlled landing if certification-grade provenance is required.

This clarification does not assert that the earlier typecheck/ESLint outcomes are wrong; it bounds their evidentiary class honestly. Mechanical patch generation/applicability checks that compared exact Git blob bytes remain exact-Git-object evidence rather than CRLF working-tree evidence.

## Ratified-pin applicability addendum (2026-12-18T09:43Z)

Mechanical exact-Git-blob probe at ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` is published in `post-pin-mechanical-inventory-2026-12-18.md`, sha256 `345e7cfd72906d81483b79f219913fb05f4da5e9214a439e65788d535a0ebcea`.

Result: CR-DC-001 through CR-DC-006, CR-DC-007R, and CR-DC-008 pass `git apply --check` against exact pin target blobs. Original CR-DC-007 and both scan-365/366 registry candidates remain superseded/conflicted. This is applicability evidence only; it is not canonical-LF/Linux revalidation and not typecheck, ESLint, test, scanner, build, DB, binding-run, or UAT evidence.

## Tranche 5 addendum — CR-DC-009 certification-scan-tooling dead wrapper duplicates (2026-12-18T10:31Z)

Patch: `cr-dc-009-remove-dead-scan-tooling-wrapper-duplicates.patch`
SHA-256: `5df72244b426cbea22d2b0a77a709996ee02375c949825751cd303a36f3158d0`
Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Validation report: `dead-code-crdc009-validation-2026-12-18.md`, sha256 `0823f7b1e3f726e099c7acb88f08a4ed1016105b6c6caa74305a146f465d547f`

Removes two zero-reference exported wrapper duplicates from `scripts/gate-c-evidence-scan.ts`:

- `scanQueryText`, a thin `.rows` wrapper over live `analyzeQueryText`
- `scanRepository`, a thin `scanProjectAnalyses(analyzeRepository(...))` wrapper

Deadness was independently verified by Code Health (`85006565`) and mechanically reproduced by Code Reaper: each symbol has exactly one repository-wide word-boundary occurrence at the pin, its export declaration. Live scanner consumers use `analyzeQueryText`, `analyzeRepository`, and `evaluateGateCRepositoryScan`; those remain unchanged.

Bounded validation actually executed at exact post-pin bytes in a canonical-LF materialization: forward/reverse apply OK; patched/restored target bytes exact; normal typecheck exit 0 with empty output; focused ESLint exit 0 with empty output; focused Gate-C positive-control harness exit 0 with 66/66 controls passing. This is lane-level next-batch evidence only, not binding/certification evidence. Full scanner artifact generation/reproducibility, unit tests, e2e tests, DB-backed tests, build, migration tests, binding-run steps, and UAT were not executed or claimed.

Because the target is certification-critical scanner implementation, CR-DC-009 is a high-review-sensitivity candidate despite its small shape. It remains a staged patch only and requires scanner-owner/security review through the future controlled batch channel.

## Tranche 6 addendum — CR-DC-010 dead migration-directory wrapper (2026-12-18T11:20Z)

Patch: `cr-dc-010-remove-dead-planMigrationDirectory-wrapper.patch`
SHA-256: `13bf88dfc475ced185ea943d45343dd5c43bbe5a70c21cb2dddc5e08b580c40c`
Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Validation report: `dead-code-crdc010-validation-2026-12-18.md`, sha256 `e8eef8059c592dc507e4819fd6c1dae1ed9f80855cd9fe865d42744e112fee13`

Removes one zero-reference exported wrapper from `scripts/migrate.ts`:

- `planMigrationDirectory`, a thin wrapper over `planMigrationFilenames(fs.readdirSync(migrationDir))`

Deadness was independently classified by Code Health (`85006565`) and mechanically reproduced by Code Reaper at the ratified pin: exactly one repository-wide word-boundary occurrence exists, the export declaration. Migration filename ordering/governance, database execution, immutable-hash validation, runtime-role alignment, and CLI behavior are unchanged; the live migration path uses `planMigrationFilenames` directly.

Bounded validation actually executed at exact post-pin canonical-LF bytes: forward/reverse apply OK; patched/restored target bytes exact; normal typecheck exit 0 with empty output; focused ESLint exit 0 with empty output; focused non-DB Vitest filters passed (`migration filename planning`: 5 passed/11 skipped; `migration CLI directory selection`: 2 passed/14 skipped). This is lane-level next-batch evidence only, not binding/certification evidence. DB-backed migration execution tests, full unit/e2e tests, build, migration-list validation, scanner execution, binding-run steps, and UAT were not executed or claimed.

Because the target is certification-adjacent migration tooling, CR-DC-010 requires migration/tooling-owner review through the future controlled batch channel. It remains a staged patch only.

## Tranche 7 addendum — CR-DC-011 dead classification-confirmation fixture (2026-12-18T11:48Z)

Patch: `cr-dc-011-remove-dead-classification-confirmation-fixture.patch`
SHA-256: `3c2f2ac12c35047231433f1a58e9b94dfbe1e371018e977fe594fcea31d9ad4b`
Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Validation report: `dead-code-crdc011-validation-2026-12-18.md`, sha256 `30a8c018086b7f576a6fd98c97fc426071c88494f108a9899bf9f4ba778710be`

Removes one zero-reference exported test-fixture helper from `tests/unit/pass-through-correction-test-helper.ts`:

- `createClassificationConfirmationApprovalFixture`

Deadness was independently classified by Code Health (`85006565`) and mechanically reproduced by Code Reaper at current origin: exactly one repository-wide word-boundary occurrence exists, the export declaration. The only direct consumer of the helper module imports the live sibling `createPassThroughCorrectionApprovalFixture` only; all imports and the sibling fixture remain unchanged.

Bounded validation actually executed at exact post-pin canonical-LF bytes: forward/reverse apply OK; patched/restored target bytes exact; normal typecheck exit 0 with empty output; focused ESLint exit 0 with empty output; tsx module-import smoke exit 0 with only the live sibling fixture exported among fixture functions. This is lane-level next-batch evidence only, not binding/certification evidence. DB-backed tests, full unit/e2e tests, build, migration validation, scanner execution, binding-run steps, and UAT were not executed or claimed.

Because the target is a private test-helper module and the removed function is unreferenced, CR-DC-011 is lower production risk than product-surface candidates, but it remains a staged patch only and requires normal controlled-batch review.

## Tranche 8 addendum — CR-DC-012 dead validation-date ordering helper (2026-12-18T12:15Z)

Patch: `cr-dc-012-remove-dead-isoDatesOrdered-validation-helper.patch`
SHA-256: `a978ff969ab62602d787508bf8dbb424d065e7eed578283928915e942605d005`
Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Validation report: `dead-code-crdc012-validation-2026-12-18.md`, sha256 `630868db5622df8b3e09ed4f3dc8a04a0487d9eaae71552e3b344563e2bfde76`

Removes one zero-reference exported helper from `lib/validation-guards.ts`:

- `isoDatesOrdered`

Deadness was independently classified by Code Health (`85006565`) and mechanically reproduced by Code Reaper at current origin: exactly one repository-wide word-boundary occurrence exists, the export declaration. All live validation guards and all module consumers remain unchanged.

Bounded validation actually executed at exact post-pin canonical-LF bytes: forward/reverse apply OK; patched/restored target bytes exact; normal typecheck exit 0 with empty output; focused ESLint exit 0 with empty output; tsx module-import smoke exit 0 with expected live exports and pure-guard boolean checks. This is lane-level next-batch evidence only, not binding/certification evidence. DB-backed validation-guard action tests, full unit/e2e tests, build, migration validation, scanner execution, binding-run steps, and UAT were not executed or claimed.

Because the target is production validation-library surface, CR-DC-012 requires validation-owner review through the future controlled batch channel even though the removed symbol is unreferenced. It remains a staged patch only.

## Tranche 9 addendum — CR-DC-013 dead UI primitives EmptyModule/NavLink (2026-12-18T12:45Z)

Patch: `cr-dc-013-remove-dead-ui-primitives-emptymodule-navlink.patch`
SHA-256: `c67742471f8d6ef0d1dbec4361a9c8a5c7423245a613081767ec06587e77e95d`
Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Validation report: `dead-code-crdc013-validation-2026-12-18.md`, sha256 `a14322a52376e49a95c1a1f1962a27d2917ace8b21137ed176cb8db2ac0b9d50`

Removes two zero-reference exported UI primitives from `components/ui/primitives.tsx`:

- `EmptyModule`
- `NavLink`
- plus the consequentially unused `next/link` import

Deadness was independently classified by Code Health (`85006565`) and mechanically reproduced by Code Reaper at current origin: each symbol has exactly one repository-wide word-boundary occurrence, its export declaration. Live primitives and class-name exports remain unchanged.

Bounded validation actually executed at exact post-pin canonical-LF bytes: forward/reverse apply OK; patched/restored target bytes exact; normal typecheck exit 0 with empty output; focused ESLint exit 0 with empty output; tsx module-import smoke exit 0 with expected live exports present and removed exports absent. This is lane-level next-batch evidence only, not binding/certification evidence. Component render tests, browser/accessibility tests, full unit/e2e tests, Next.js build, migration validation, scanner execution, binding-run steps, and UAT were not executed or claimed.

Important adjudication caveat: these are generic reusable UI primitives, so zero current use is weaker evidence of permanent deadness than for private helpers. CR-DC-013 is staged as mechanically dead code requiring explicit UI-owner adjudication, not asserted as obviously correct design-system direction. It remains a staged patch only.

## Tranche 10 addendum — CR-DC-014 dead contract-generation payload loader (2026-12-18T13:11Z)

Patch: `cr-dc-014-remove-dead-loadPayloadForValidation.patch`
SHA-256: `e45dc24ae8377f46b54de536d9be6682df10b58fa7b2f6ce99276420c908a8fa`
Exact validation base: `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`
Validation report: `dead-code-crdc014-validation-2026-12-18.md`, sha256 `da89281d15628fe9dbcedd50117a63830cb400d18ae69885dd8ee1c21d8ec654`

Removes one zero-reference exported database helper from `lib/contracts/generation.ts`:

- `loadPayloadForValidation`

Deadness was independently classified by Code Health (`85006565`) and mechanically reproduced by Code Reaper at current origin: exactly one repository-wide word-boundary occurrence exists, the export declaration. Direct module consumers import only the live generation APIs; the helper performed no validation despite its name.

Bounded validation actually executed at exact post-pin canonical-LF bytes: forward/reverse apply OK; patched/restored target bytes exact; normal typecheck exit 0 with empty output; focused ESLint exit 0 with empty output; tsx module-import smoke exit 0 with expected live exports present and removed export absent. This is lane-level next-batch evidence only, not binding/certification evidence. DB-backed contract-generation tests, full unit/e2e tests, build, legal-package validation, scanner execution, binding-run steps, and UAT were not executed or claimed.

Because the target is legal/contract-generation surface, CR-DC-014 is high-review-sensitivity despite its small mechanical shape. It remains a staged patch only and requires explicit legal/contracts-owner review through the future controlled batch channel.

## CR-DC-015 — remove dead dependencies `class-variance-authority` and `tailwind-merge` (staged 2026-12-18, low sensitivity)

Patch: `cr-dc-015-remove-dead-deps-cva-tailwind-merge.patch` — SHA-256 `66e70bdd4a02f93ef5abd0f6dd1f75d6676e9bdb4998457d22caa882cff228d9`. Validation: `dead-code-crdc015-validation-2026-12-18.md`.

Removes two zero-reference leaf dependencies from `package.json`/`package-lock.json` (26 deletions, no unrelated lockfile churn; mutation produced mechanically by npm, not hand-edited). Deadness evidence: zero textual references repository-wide outside the manifests, and zero transitive consumers — proven mechanically by the packages' complete disappearance from the npm-regenerated lockfile. `postcss` is explicitly contrasted as textually zero-reference but alive via the build-pipeline plugin host.

Validation actually executed at exact pin bytes (canonical LF): forward/reverse apply exact, `git diff --check` exit 0, `tsc --noEmit` exit 0 empty output with patched manifests in place. Not executed/not claimed: `npm ci` clean-install verification (network-dependent; batch-time obligation), unit/e2e/DB tests, build, scanner execution, binding-run steps, UAT. Windows-host lane-level evidence only per `f464c08c`. Requires dependency/build-owner review through the controlled batch channel.

## CR-DC-016/017/018 — zero-reference type-export removals (staged 2026-12-18)

Patches and validation: `dead-code-crdc016-017-018-validation-2026-12-18.md`; analysis: `redundant-export-and-dead-type-partition-2026-12-18.md`.

- CR-DC-016 `LegalReportFormat` (legal-workflow/reports.ts) — patch sha256 `ce5e6eeb…` — legal-owner review.
- CR-DC-017 `IntegratedValidationWaiver` (integrated-validation-manifest.ts) — patch sha256 `e4a0a3b7…` — certification-machinery, controlled batch.
- CR-DC-018 `RollupWaiver` (rc-g24-uat-rollup.ts) — patch sha256 `abd01539…` — certification-machinery, controlled batch.

Each symbol has exactly one repository-wide occurrence at pin — the declaration. Type-only, zero runtime semantics. Validated: per-patch apply/reverse exact, combined-state tsc exit 0 empty, focused ESLint exit 0 empty, reverse-restore exact. Six zero-reference integration projection types in `lib/integrations/contracts.ts` deliberately NOT patched (integration-runway deferral precedent). The 98-row redundant-export class (zero external, internally used) is partitioned for owner adjudication — no unilateral pruning patches.

## INVENTORY RECONCILIATION CORRECTION (2026-12-18T16:00Z) — read before batch planning

See `inventory-reconciliation-and-applicability-reverification-2026-12-18.md`. CR-DC-012/013/014/015 duplicate removals already staged as CR-DC-001/002/003/006 (root cause: missing cross-check against this inventory; process correction adopted). Canonical IDs for batch planning: **CR-DC-012, CR-DC-013, CR-DC-014, CR-DC-015** (pin-exact provenance); CR-DC-001/002 are byte-identical aliases; CR-DC-003/006 are superseded pre-batch generations. Unique active candidates: **14** (004, 005, 007R, 008, 009–018 inclusive). All target blobs byte-identical pin-vs-origin at `cae7e6be`; all canonical patches pass `git apply --check` at origin.

## CR-DC-019 — remove dead `G14_CROSS_REFERENCE_EFFECTS` constant (staged 2026-12-18, certification-machinery)

Patch: `cr-dc-019-remove-dead-g14-cross-reference-effects-constant.patch` — sha256 `492f2b13…`. Validation: `dead-code-crdc019-validation-2026-12-18.md`. Unblocked by Code Health's signal-resolution artifact (canon relocation without cleanup; superseded predecessor of the schema-pinned canon JSON; dual-authority drift hazard while both exist). Validated: apply/reverse exact at pin, composition-compatible with CR-DC-018 (same file, non-overlapping regions), tsc exit 0 empty, ESLint exit 0 empty. Controlled validation-infrastructure batch channel only. Unique active candidates now: **15**.
