# Code Health Inventory — item 1 (audit only, no fixes)

Lane: code-health. Mission: `C:\Users\scara\lane-missions\code-health.txt` ITEM 1.
Scanned tree: `devin/phase11-ancillary-election-consent` @ `42e90b2b0ae546b4c1dbd3eaef87a84f59a9588d` (+ lane-evidence-only commits; zero source-tree delta — verified: all scan inputs come from `git ls-files` of the integration branch content at that SHA).
Scan window: 2026-12-16T05:55Z–07:00Z. Host: shared Windows lane box under heavy multi-lane load (scan times are wall-clock irrelevant; all evidence is content-based).

Reproduction: every artifact cited below is committed under `lane-evidence/code-health/raw/` and regenerable with the commands below. The oversize jscpd JSON capture is committed in gzip form as `raw/jscpd/jscpd-report.json.gz` under the CTO artifact-size policy; its exact uncompressed SHA-256 is `b8f0515e444c256ed96f5f334700e4371c12c33f5430ca3a59f81e95ce95c8ad`.

```
node node_modules/tsx/dist/cli.mjs lane-evidence/code-health/tools/scan-health.ts   # writes raw/file-metrics, oversized, type-leaks, dependency-usage, duplicate-dep-versions, export-refcounts, scan-summary
node lane-evidence/code-health/tools/scan-clones.mjs                                  # writes raw/clone-blocks.tsv, clone-summary.json
node lane-evidence/code-health/tools/verify-dead-exports.mjs                          # writes raw/dead-export-internal-uses.tsv
node node_modules/tsx/dist/cli.mjs lane-evidence/code-health/tools/scan-patterns.ts   # writes raw/pattern-*.tsv
npx jscpd@3.5.10 app components lib scripts tests db --ignore "**/node_modules/**,**/.next/**,lane-evidence/**" --min-lines 5 --min-tokens 50 --reporters json,console --output lane-evidence/code-health/raw/jscpd --silent
npm run lint                                                                          # verbatim output: raw/eslint-output.txt
```

Scan totals (verbatim `raw/scan-summary.json`): 405 tracked ts/tsx files, 79,829 lines; 15 modules >800 lines; 964 exported symbols inventoried; 31 package.json dependencies; 0 TODO/FIXME/HACK/XXX markers.

Ranking per mission directive: financial computation duplication first, security paths second, general maintainability third. Each finding marked **[VERIFIED]** (mechanically reproduced, evidence inline or in raw/) or **[INFERENCE]** (analysis judgment requiring human adjudication).

---

## R1 — Financial computation duplication (top risk)

### R1.1 Safety-ceiling fallback constants duplicated between production scoring and policy backtest [VERIFIED]

The safety-governance fallback ceilings `{ serious: 79, major: 59, critical: 39 }` are hardcoded in two independent computation paths:

- `lib/performance/calculation-service.ts:336` — production score snapshots:
  ```
  const fallback = { serious: 79, major: 59, critical: 39 }[row.gate_level as 'serious' | 'major' | 'critical'] ?? 100;
  ```
- `lib/performance/policy-backtest.ts:89` (inside `ceilingForLevel`, defined line 88):
  ```
  const fallback = { serious: 79, major: 59, critical: 39 }[level as 'serious' | 'major' | 'critical'] ?? 100;
  ```

Values are identical **today** (verified by reading both), so this is latent drift risk, not active divergence: a policy-change edit to one path silently desynchronizes backtest fidelity from production scoring — backtests are precisely the tool used to evaluate scoring-policy changes, so the divergence would be invisible exactly when it matters most. Same-file pair also duplicates the `numeric()` helper verbatim (calculation-service.ts:53–56 vs policy-backtest.ts:79–82) and the metric-definition row type shape (`DbMetricDefinitionRow` vs `DefinitionRow`).

Mechanical cross-check: `raw/clone-blocks.tsv` rows 6, 8, 11, 21 — four independent clone clusters between these two files (12, 11, 8, 7 lines).

### R1.2 Settlement deduction proration uses inconsistent mathematical bases within one pipeline [VERIFIED]

`lib/actions/settlements.ts` `createSettlementDraftAction` computes three prorated deductions with two different conventions in the same settlement:

- line 200 `trailerRentalCents: weekProratedCents(program.weekly_trailer_rent_cents, periodStart, periodEnd)` → weekly basis: `Math.round(weeklyCents * days / 7)` (`weekProratedCents` defined lines 51–53)
- line 201 `irpChargeCents: weekProratedCents(6500, periodStart, periodEnd)` → same weekly basis, hardcoded $65.00/week
- line 202 `eldChargeCents: Math.round(20000 * days * 12 / 365)` → annualized basis ($200/month-equivalent via ×12/365), hardcoded

For a 7-day period the weekly-basis items prorate exactly, while ELD yields `20000×7×12/365 ≈ 4603` cents — two different notions of "one week of charge" coexist in one settlement. Additionally the rate literals `6500`/`20000` are hardcoded in the action layer rather than config-driven, in a system whose doctrine is config-versioned financial terms (`business_config_versions`). The day-difference arithmetic `(new Date(end) - new Date(start)) / 86400000) + 1` is inlined three times in the same file (lines 52, 126, 202 — verbatim in `raw/pattern-day-ms-math.tsv`).

Severity adjudication note [INFERENCE]: whether ELD/monthly vs IRP/weekly basis differences are *intentional* product semantics is not documented at the computation site; no comment or config reference explains the divergence.

### R1.3 Copy-pasted input-validation helpers with divergent financial semantics [VERIFIED]

`integerCents` exists in two divergent variants:

- `lib/actions/escrow.ts:26–30`: rejects `value <= 0` ("must be positive integer cents"), no fallback
- `lib/actions/settlements.ts:16–22`: rejects only `value < 0` ("nonnegative integer cents"), silent `fallback = 0` on empty input

`requiredString`/`optionalString` are verbatim-copied across **5** action modules (`lib/actions/ancillary.ts`, `escrow.ts`, `governance.ts`, `settlements.ts`, `supplemental.ts` — `grep -rln "^function requiredString" lib` verbatim list). These parse money/dates in security-sensitive mutation paths; divergence means a hardening edit (e.g. Unicode/whitespace attack handling) applied to one copy will not propagate. Clone-scan evidence: `raw/clone-blocks.tsv` row "13 lib/actions/escrow.ts:13 lib/actions/governance.ts:11".

### R1.4 Spreadsheet-export helpers cloned despite an existing canonical module [VERIFIED]

`xml()`/`columnName()` implementations are byte-identical in `lib/legal-workflow/reports.ts:20–36` and `lib/performance/reports.ts:14–30` (17-line clone cluster, `raw/clone-blocks.tsv` row 3), while the canonical export module `lib/finance/exporters.ts` (imported by 4 API routes — verified live) already exports `xmlSpreadsheetText`. Worse: `lib/finance/exporters.ts:3` `spreadsheetSafeText` itself has **zero** references repo-wide (`raw/dead-export-internal-uses.tsv`), i.e. the canonical formula-injection-escaping helper is orphaned while consumers hand-roll adjacent logic. Compound maintainability/security-adjacent smell: spreadsheet formula-injection escaping is exactly the logic you do not want diverging across copies.

### R1.5 Money-presentation logic re-implemented inconsistently across surfaces [VERIFIED]

Canonical: `lib/lifecycle.ts:5–8` `formatCents` — `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`.

Local reimplementations with *different* output semantics:
- `app/(authenticated)/performance/operations/page.tsx:9` — `maximumFractionDigits: 2` only (no minimum)
- `components/ancillary/ancillary-calculator.tsx:6` — byte-identical copy of the operations-page formatter
- `components/dashboard/executive-charts.tsx:15` — compact `$…k` variant (distinct purpose; not counted as duplication)

User-visible consequence [VERIFIED by reading the three implementations]: `$1,234.50` on most surfaces vs `$1,234.5` on the two local-formatter surfaces for identical cent values. 7 tsx files inline money math (`raw/pattern-money-present-inline.tsv`).

### R1.6 Equipment-group input shape redeclared across financial modules [VERIFIED]

The 32-field equipment-group input type is declared twice: inline in `FinancialInputs` (`lib/finance/engine.ts:65–96`) and as `EquipmentGroupInputShape` (`lib/finance/equipment-group.ts:8–41`) — 32-line clone cluster, longest production clone in the scan (`raw/clone-blocks.tsv` row 1). Type-level duplication: the compiler catches drift only where the two shapes meet structurally; semantically optional fields can diverge silently. Composition (`FinancialInputs extends EquipmentGroupInputShape`-style) is the canonical fix shape — but per item-1 discipline, no fix applied.

### R1.7 Test-oracle duplication — intentional, not a defect (separating facts) [VERIFIED]

`tests/helpers/financial-assurance-reference.ts:24` reimplements `percentOfCents` (`(BigInt(gross) * percentBasisPoints + 5000n) / 10000n`) independently of canonical `lib/settlements.ts:56–57`. This is correct oracle-independence testing practice and is **excluded** from defect findings. Likewise `scripts/simulate-lifecycle.ts` and escrow interest paths correctly reuse the canonical `calculateExactSimpleInterestCents`/`calculateDailyPrincipalBalances` (`lib/escrow.ts:38`) and `calculateSettlement` — journal posting is fully centralized (zero direct `insert into journal_entries|journal_lines` sites outside canonical helpers, `raw/pattern-journal-inserts.tsv` empty).

---

## R2 — Security-path findings

### R2.1 Dead server-action mutation surface in financial governance [VERIFIED]

`lib/actions/financial-scenarios.ts` is a `'use server'` module imported by client component `components/finance/profitability-dashboard.tsx:16`, which consumes exactly one of its four exported actions (`saveFinancialScenarioAction`). The other three — `approveFinancialScenarioAction` (line 39), `archiveFinancialScenarioAction` (line 43), `deleteFinancialScenarioAction` (line 47) — have **zero** references anywhere in the repo (verbatim grep: `grep -rn approveFinancialScenarioAction` returns only the definition line; cross-confirmed in `raw/dead-export-internal-uses.tsv` with 0 external refs / 0 internal uses). Because the module is in the client bundle graph, all four exports are registered server-action endpoints: the financial-scenario approval/archive/delete governance transitions are deployed RPC surface with no UI. Mitigating fact [VERIFIED]: each action internally re-checks `requireManagementContext` with the correct permission, so this is dead governed surface, not an open control bypass.

Same class: `createContractorAction` (`lib/actions/master-data.ts:15`) — zero references, contractor-creation mutation surface in a module otherwise consumed by `app/(authenticated)/equipment/page.tsx`.

### R2.2 `TRUST_X_FORWARDED_FOR` trust decision duplicated verbatim in two security paths [VERIFIED]

`raw/pattern-process-env.tsv` rows 3+5: identical forwarded-IP trust logic in
- `app/api/webhooks/signature/[provider]/[organizationId]/route.ts:56`
- `lib/actions/legal-workflow.ts:61`

```
process.env.TRUST_X_FORWARDED_FOR === 'true' ? request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() : null
```

Two copies of an environment-dependent *trust* decision in webhook/evidence ingestion paths — one-line hardening mismatch away from IP-spoofable audit evidence. Both also bypass the central `lib/env.ts` validated-env pattern (11 direct `process.env` reads outside env.ts overall; several legitimate — `instrumentation.ts`, `playwright.config.ts` — but the two above are not).

### R2.3 Type-coverage leaks concentrated in financial/security paths [VERIFIED]

Strict tsconfig (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` — verbatim tsconfig.json) is systematically circumvented by **1,888 non-null assertions**, of which **837** (44%) are in financial/security-tagged paths (`lib/finance`, settlements, escrow, lifecycle, performance, auth, audit, export-governance — awk count over `raw/type-leaks.tsv`, reproducible with the command in the artifact header). Dominant pattern: `rows[0]!` after queries whose row-existence is not guaranteed by the type system — in money math (e.g. `lib/actions/settlements.ts:157` `activeScheduleCount.rows[0]!.count`) a missing row becomes a thrown TypeError mid-transaction rather than a governed error. `as any` is nearly absent (1 occurrence, in `tests/unit/database-foundation.test.ts:804` — verified clean discipline); `as unknown as` double-casts: 18 (`raw/type-leaks.tsv` kind=double_cast), all but one in scripts/tests. The notable production one:

- `app/api/documents/[documentId]/download/route.ts:20` — `Readable.toWeb(...) as unknown as BodyInit` — DOM/Node type-punning in the controlled document-download path (low severity: type-system friction, not input validation).
- `lib/contracts/document-selection.ts:11` — `manifestJson as unknown as LegalManifest` — unvalidated cast of the legal-document manifest [INFERENCE downgrade: the JSON is a build-time bundled repo artifact, not runtime input; validation exists in `scripts/validate-legal-package.ts`, so residual risk is schema-drift silent failure at build time].

### R2.4 Orphaned validation guard [VERIFIED]

`isoDatesOrdered` (`lib/validation-guards.ts:28`) — zero references repo-wide (verbatim: `grep -rn isoDatesOrdered` → definition line only). A date-ordering validator existing but unused while action modules hand-roll date validation (`settlementDate` in actions/settlements.ts) is a control-surface inconsistency [INFERENCE: cannot exclude intentional library-ahead-of-use; zero consumers is nonetheless mechanical fact].

---

## R3 — General maintainability

### R3.1 Dead code inventory [VERIFIED mechanically; classification INFERENCE-reviewed]

Method: `scan-health.ts` inventories 964 exported symbols; a symbol is dead-certain when zero files outside its module reference even its name textually, and `verify-dead-exports.mjs` confirms zero internal uses. Framework-consumed exports (Next.js page/layout/route conventions, config files) excluded from scanning.

**Truly dead runtime exports (0 external refs, 0 internal uses) — 13, verbatim `raw/dead-export-internal-uses.tsv` rows with trailing 0:**

| file | symbol | note |
|---|---|---|
| lib/actions/financial-scenarios.ts | approveFinancialScenarioAction, archiveFinancialScenarioAction, deleteFinancialScenarioAction | R2.1 |
| lib/actions/master-data.ts | createContractorAction | R2.1 |
| components/ui/primitives.tsx | EmptyModule, NavLink | dead UI components |
| lib/contracts/generation.ts | loadPayloadForValidation | dead contract-validation path |
| lib/integrations/eld-gps-reference-mapping.ts | eldGpsProjectionSurfaceFor | dead integration mapping |
| lib/validation-guards.ts | isoDatesOrdered | R2.4 |
| scripts/gate-c-evidence-scan.ts | scanQueryText, scanRepository | dead scanner exports |
| scripts/migrate.ts | planMigrationDirectory | dead migration planner |
| tests/unit/pass-through-correction-test-helper.ts | createClassificationConfirmationApprovalFixture | dead test fixture |

**Redundant exports (0 external refs but used internally) — 67** (`raw/dead-export-internal-uses.tsv` rows with internal_uses>0): concentrated in `lib/finance` (12 — incl. `separatelyModeledCosts`, `WEEKS_PER_YEAR`, `INDIANA_RELOCATION_NOT_USED`, `fixedProgramEquipmentPricing`), `lib/legal-parity.ts` (6 — `extractPdfText`/`extractDocxText`/`normalizeLegalText` cluster), `lib/performance` (5 — incl. `gradeForScore`, `classificationForGrade`, oddly, though `scoring.ts` is the canonical scoring module). Inflated public surface obscures real consumption graphs; export-keyword removal is the zero-risk fix shape.

**Zero-ref type/interface exports — 190** (`raw/export-refcounts.tsv` kind type/interface with ref count 0): e.g. 8 consecutive type exports in `lib/cut-call-path-inventory.ts`. Lower severity (types evaporate at compile) but contributes to inventory noise.

Caveat documented for reviewers: static textual reference counting cannot rule out dynamic/indirect consumption (string dispatch, reflection). All 13 truly-dead entries were additionally spot-verified by direct grep (R2.1/R2.4 verbatim above).

### R3.1b Orphaned modules and unreachable-code posture [VERIFIED with documented corrections]

Method: `scan-orphans.mjs` resolves every static/dynamic/side-effect import specifier across all 181 non-framework modules and counts consumers per module (`raw/module-consumers.tsv`). Scanner precision corrections applied during the audit — documented here because they changed verdicts: (i) side-effect imports (`import './load-env'`) initially unmatched; (ii) multi-line imports and dynamic `await import()` initially unmatched; (iii) npm/CI entry-point invocations initially uncounted for `scripts/`. Residual limitation: barrel re-export chains counted as consumption one hop deep only.

**Zero true orphaned production modules exist.** Verdicts after correction:

- `scripts/generate-legal-package-documents.ts` and `scripts/generate-phase11-legal-manifest.ts` — zero automated consumers, **but both are documented canonical generators**: `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md:8` names the latter "deterministic generator"; `docs/FINAL_ACCEPTANCE_AUDIT_CORRECTIONS.md:12` (ACCEPT-002 row) names the former as the regeneration tool for the 37-document legal package. Verdict: manually-invoked tooling, **not dead**.
- Test-only consumption cluster (production modules whose only consumers are test files): `lib/operations/pilot-rollout.ts` + `lib/operations/pilot-operations.ts` (last touched 2026-12-13), `lib/performance/ingestion.ts` (2026-12-12), `lib/integrations/eld-gps-reference-mapping.ts` + `lib/integrations/tms-reference-mapping.ts` (both 2026-12-15, day of scan — verified by `git log` per file), `lib/audit-evidence-read-inventory.ts` (2026-12-15). [INFERENCE]: the integration mappings and audit inventory are same-day runway implementations with verification lanes actively landing adjacent work; the 2–3-day-old pilot/ingestion modules are likely ahead-of-wiring runway given the active controlled-pilot build-out — classification as "unwired runway, re-review if still unwired at next audit cycle" rather than dead code. Mechanical fact stands independent of classification: zero production consumers for all six.
- Unreachable branches: honest scoping — no reliable mechanical detector exists in-repo: `tsc` reports unreachable statements at compile time only in trivial cases (and `npm run typecheck` status was not re-run in this audit window — see open items), and the lint ruleset has no reachability/coverage instrumentation. No unreachable-branch instances were mechanically confirmed; not the same as none existing.



### R3.2 Oversized modules (>800 lines) mixing concerns [VERIFIED inventory; mixing classification INFERENCE]

Verbatim `raw/oversized-modules.tsv` — 15 files. Production-code offenders with concern analysis:

| file | lines | concern mixing evidence |
|---|---|---|
| lib/actions/settlements.ts | 1,174 | 7 exported actions spanning freight import, draft generation, approval, posting, reversal, plus pass-through-correction AND ancillary-classification approvals (two non-settlement concerns embedded) — `grep "^export async function"` verbatim list in analysis notes |
| lib/actions/ancillary.ts | 826 | 18 exported symbols — catalog admin, pricing versions, elections, charge lifecycle, consent workflows in one module |
| lib/cut-call-path-inventory.ts | 935 | 20 exported symbols — inventory types, scanners, classifiers mixed |
| lib/integrations/mock-providers.ts | 860 | multiple provider simulations in one file |
| scripts/gate-c-evidence-registry.ts | 5,954 | largest file in repo; scanner+registry+artifact generation monolith (scripts tier) |
| scripts/simulate-lifecycle.ts | 1,864 | lifecycle simulation monolith (scripts tier) |
| scripts/seed.ts | 1,064 | seed monolith |
| tests tier | — | legal-parity.test.ts 1,542; database-foundation.test.ts 886; settlement-tractor-payment-linkage.test.ts 880 |

### R3.3 Dependency hygiene [VERIFIED]

- `class-variance-authority` (^0.7.1, runtime dep): **zero references** anywhere in the repo — `grep -rn class-variance-authority` over all sources returns nothing (excluding node_modules/package-lock); verified both by scanner (`raw/dependency-usage.tsv` ref_count 0) and direct grep.
- `tailwind-merge` (^2.5.5, runtime dep): zero references, same method. The pair is shadcn-scaffolding residue; no `cn()` utility exists in the repo (`grep -rn "export function cn"` empty).
- Duplicate-version risk (`raw/duplicate-dep-versions.tsv`): 20 packages at multiple versions — all dev/transitive tooling chains (worst: `eslint-visitor-keys` at 3 versions; `axe-core` at 4.11.4+4.14.1 — accessibility test dependency divergence; `semver` 6.3.2+7.8.6). Zero duplicates in production runtime deps (next/react/pg/zod clean) [VERIFIED by inspection of the artifact].
- Missing-type-packages: none — every untyped runtime dep has a `@types/` counterpart installed (cross-check `raw/dependency-usage.tsv`).
- Scanner-correction notes (false positives excluded): `postcss`/`autoprefixer`/`tsx`/`eslint`/`typescript` are runner/build-time deps legitimately absent from import graphs; `tsx` row in dependency-usage.tsv shows a spurious "config ref" (the string `tsx` inside tailwind content globs) — corrected manually here.

### R3.4 Lint/format debt [VERIFIED]

- `npm run lint` exits 0 — verbatim `raw/eslint-output.txt` (`eslint exit: 0`). Zero violations repo-wide.
- The debt is **coverage thinness**, not violations: `eslint.config.mjs` (verbatim below) extends only `eslint-config-next/core-web-vitals` — no `typescript-eslint` type-aware rules, no `no-restricted-imports` layering enforcement, no import-cycle detection, no unreachable-code rules beyond base, no formatting enforcement (no prettier in dependency tree — `raw/dependency-usage.tsv`):
  ```
  import { defineConfig, globalIgnores } from 'eslint/config';
  import nextVitals from 'eslint-config-next/core-web-vitals';
  export default defineConfig([
    ...nextVitals,
    globalIgnores(['.next/**','node_modules/**','test-results/**','playwright-report/**','dist/**'])
  ]);
  ```
  Corollary [INFERENCE]: findings R1.x/R3.x survive lint-clean CI precisely because the ruleset cannot see them (duplication, dead exports, non-null assertion density all require type-aware or dedicated rules).
- eslint-disable suppressions: only 4 repo-wide (`raw/pattern-eslint-disable.tsv`) — low suppression debt.
- console.log/debug in production paths: 0 (`raw/pattern-console-in-prod.tsv` empty) — clean.
- TODO/FIXME/HACK/XXX: 0 repo-wide (`raw/todo-inventory.tsv` empty).
- Whitespace/line-ending posture [VERIFIED]: zero files with tab indentation or trailing whitespace across the 405-file tree (scanner count, working-tree measurement is whitespace-identical to blobs); repo blobs are pure LF — `git cat-file blob HEAD:lib/kpi.ts | tr -cd '\r' | wc -c` → `0`, same for `lib/settlements.ts` and `app/(authenticated)/dashboard/page.tsx` — so no mixed-ending debt in-repo (CRLF observed in Windows working trees is a checkout artifact, not repo state). `.gitattributes` pins only one CSV fixture; enforcement is by convention, not tooling.

### R3.5 Copy-paste clone pressure (mechanical baseline) [VERIFIED]

Two independent detectors committed:
- Custom exact-block scanner (`raw/clone-blocks.tsv`): 150 merged clone clusters repo-wide; 45 production-only (tests excluded); longest production cluster 32 lines (R1.6).
- jscpd@3.5.10 (`raw/jscpd/jscpd-report.json.gz`, uncompressed SHA-256 `b8f0515e444c256ed96f5f334700e4371c12c33f5430ca3a59f81e95ce95c8ad`): 452 clones over 685 sources; 10,709 duplicated lines ≈ **11.76%** of scanned lines — but note the numerator is dominated by `db/migrations` SQL (migrations are immutable append-only artifacts; their boilerplate duplication is structural, not defect — top jscpd rows 180L/178L/164L are migration policy-scaffolding repeats). Migration-adjusted hotspot concentration [VERIFIED by tsv inspection]: test-suite scaffolding (rob-*, ancillary, purchase-credit test families clone test harness arrangement blocks — tests tier, lowest risk), performance calculation/backtest (R1.1), actions form-helpers (R1.3).

---

## Ranked summary

| rank | finding | severity driver |
|---|---|---|
| 1 | R1.1 safety-ceiling duplication production-vs-backtest | scoring governance drift invisible exactly during policy evaluation |
| 2 | R1.3 integerCents divergent validation copies | financial input validation divergence in security-sensitive actions |
| 3 | R1.2 proration basis inconsistency + hardcoded deduction amounts | money math inconsistency inside one settlement pipeline |
| 4 | R2.1 dead governed mutation endpoints (financial scenario approve/archive/delete, contractor create) | deployed RPC surface implementing governance transitions without UI or review surface |
| 5 | R2.2 TRUST_X_FORWARDED_FOR duplication | IP-trust security decision drifting across webhook/evidence paths |
| 6 | R1.4 orphaned canonical export escaping + cloned report helpers | injection-escaping logic divergence |
| 7 | R2.3 837 non-null assertions in financial/security paths | systematic strictness circumvention; crash-vs-governed-error in money paths |
| 8 | R1.5 inconsistent money presentation | user-visible financial display inconsistency |
| 9 | R1.6 equipment input-shape redeclaration | financial model type drift |
| 10 | R3.1 dead exports (13 true / 67 redundant / 190 type) | consumption-graph noise; dead validation/control surface |
| 11 | R3.2 oversized modules | change-blast-radius concentration |
| 12 | R3.3 two zero-reference runtime deps + 20 duplicate dep versions | install hygiene, supply-chain surface |
| 13 | R3.4 thin lint ruleset (violations zero) | detection-gap root cause for ranks 1–12 persisting |

Item-1 discipline note: **no fixes applied** — repository source tree untouched (only `lane-evidence/code-health/**` added). Item-2 execution order should follow the rank table, smallest-blast-radius first per mission text — candidates: unused-dep removal (rank 12) and dead-export pruning (rank 10) before semantic consolidations (ranks 1–3).

## Addendum A — corrections and item-2 dispositions (2026-12-16, post-fix-pass)

### A.1 Correction to R1.3 — the cents-validation variant matrix is wider than initially inventoried [VERIFIED]

During fix execution, mechanical re-scan (`grep -rn "^function \(cents\|moneyCentsField\|centsValue\|nonnegativeCents\|integerCents\)" lib/actions/`) surfaced **six** distinct FormData cents-validation implementations, not two. Full semantic matrix at pre-fix state:

| variant | location | absent/empty input | invalid input | negative |
|---|---|---|---|---|
| `integerCents` (escrow) | lib/actions/escrow.ts:26 | throw | throw | throw |
| `integerCents` (settlements) | lib/actions/settlements.ts:16 | fallback 0 | throw | throw |
| `nonnegativeCents` | lib/actions/supplemental.ts:22 | 0 via `'0'` default | throw (identical message to settlements variant) | throw |
| `cents` | lib/actions/ancillary.ts:27 | fallback 0 | **redirect** to `/ancillary-revenue?error=invalid-*` | **redirect** |
| `centsValue` | lib/actions/equipment-group.ts:15 | fallback 0 | throw via zod schema | zod-dependent |
| `moneyCentsField` | lib/actions/contracts.ts:28 | per textField contract | returns `NaN` | regex-rejected — parses dollar-decimal input, a different format contract |

Adjudication: supplemental's variant was an **exact semantic duplicate** of the settlements variant (merged in fix 6). The escrow/settlements divergence (positive-required vs nonnegative-optional) is a genuine domain difference now made explicit by naming (fix 1). ancillary's redirect error channel, equipment-group's zod raw-value shape, and contracts' dollar-decimal parsing are **distinct contracts** — deliberately not merged; merging them would change user-facing error behavior or input format acceptance. This correction does not weaken the original finding; it strengthens it: the copy-paste cluster was larger than scanned because the initial scan keyed on the function name `integerCents` only.

### A.2 Item-2 fix dispositions (one commit per fix, execution order and evidence)

| fix | finding addressed | commit evidence (subject line prefix `lane-evidence(code-health):`) | behavior delta |
|---|---|---|---|
| 1 | R1.3 escrow/settlements integerCents divergence | "unify divergent integerCents validation into shared helper" | zero — per-site semantics preserved, now explicitly named |
| 2 | R1.1 safety-ceiling fallback duplication (rank 1) | "deduplicate safety-ceiling resolution into scoring.ts" | zero — canonical `safetyCeilingForGateLevel`, both sites migrated |
| 3 | R1.2 day-count duplication portion (rank 3 partial) | "deduplicate settlement day-count/proration math" | zero — oracle-pinned equivalence; **rate-period inconsistency deliberately retained** pending domain adjudication |
| 4 | R1.6 equipment input-shape redeclaration (rank 9) | "compose FinancialInputs from EquipmentGroupInputShape" | zero — compile-time only; the one divergent field (`equipment_recovery_remarketing_cost_annual`, a P&L input not a projection input) stays inline by design |
| 5 | R1.3 requiredString/optionalString 5-module copies | "deduplicate requiredString/optionalString across 5 action modules" | zero — byte-identical copies verified before removal |
| 6 | R1.3/A.1 supplemental nonnegativeCents exact duplicate | "merge supplemental nonnegativeCents into shared validator" | zero — input-class equivalence verified analytically |

Open findings not yet dispositioned: R1.2 rate-period inconsistency + hardcoded deduction amounts (needs domain adjudication — flagged, not silently "fixed"); R1.4 spreadsheet-helper clones; R1.5 money presentation; R2.1 dead governed endpoints; R2.2 TRUST_X_FORWARDED_FOR duplication; R2.3 non-null assertion triage; R2.4 orphaned validation guard (becomes moot if consumed or pruned); R3.1 dead exports; R3.2 oversized modules (intrinsically large blast radius — recommend CTO scheduling decision); R3.3 dependency hygiene; R3.4 lint ruleset thinness.

Verification posture: every fix commit carries its own vitest regression evidence (oracle-pinned where arithmetic is involved); full `tsc --noEmit` exit 0 corroborated over the fix-1–4 tree (`raw/typecheck-fix1-4.txt`) with a fix-5–6 corroboration run in flight at addendum time.

### A.3 Second correction pass and deferral rationales (fix execution, fixes 7–9)

**R1.5 correction — money-presentation surface is wider than inventoried.** Mechanical re-scan during fix 9 found **nine** modules defining local `money` formatters (`grep -rln "const money = \|function money(" app components`): ancillary-revenue, escrow-reserves, performance/operations, reports, settlements pages plus ancillary-calculator, executive-charts, profitability-dashboard, settlement-statement components — and additional inline `.toLocaleString`/`toFixed(2)` variants (e.g. compliance/page.tsx:85 currency-style). The variants differ in output shape genuinely: canonical two-decimal, missing-minimum-fraction, `style:'currency'`, compact-`k`, and nullish-em-dash compositions. Adjudication: only the two byte-identical divergent copies (operations page, ancillary calculator) were unified in fix 9; the remainder need a design-system decision on nullish placeholders and compact formats — mechanical forced unification would destroy intentional presentation distinctions. **[deferred — design decision, not mechanical dedup]**

**R2.1 adjudication change — governed dead actions are runway, not deletable surface.** `approveFinancialScenarioAction`/`archiveFinancialScenarioAction`/`deleteFinancialScenarioAction` implement the spec'd scenario governance lifecycle: the RBAC permissions `finance.scenario.approve/archive/delete` are migration-seeded (docs/REQUIREMENTS_TRACEABILITY.md DR-039 references the scenario permission migrations), REQ-036 lists management approval of assumptions as a pending operational gate, and the actions are permission-gated and audit-logged. Deleting them would strand the seeded permissions and create a spec gap. The security observation stands but is reframed: unreachable-via-UI is not ungoverned — the remediation is wiring or a product decision, not code-health deletion. Same reasoning for `createContractorAction` (contractor.write-gated lifecycle surface). **[deferred — runway; CTO/product wiring decision]**

**R3.1 dead-export pruning — deferred as a class.** The non-governance dead exports (UI primitives `EmptyModule`/`NavLink`, validation guard `isoDatesOrdered`, script internals `scanQueryText`/`scanRepository`/`planMigrationDirectory`, test fixture helper) are trivially deletable but deletion value is marginal in an active fleet where parallel lanes continuously wire new consumers; `eldGpsProjectionSurfaceFor` specifically sits in a module with same-day upstream commits (active runway). Re-verified at fix-time HEAD: all eight non-governance candidates still show exactly one reference (definition site). **[deferred — re-review at fleet completion when consumption graph stabilizes]**

**R3.3 dependency removal — deferred with re-verification.** `class-variance-authority` and `tailwind-merge` re-verified zero-reference at fix-time HEAD (`grep -rn` across lib/app/components/scripts/tests — no hits). However both are the shadcn-standard `cn()` utility combination and UI lanes are actively building; removal now invites immediate re-addition churn, and lockfile surgery in this lane's junction-node_modules setup risks shared-install damage. **[deferred — same re-review point as pruning]**

### A.4 Final item-2 disposition additions

| fix | finding | behavior delta |
|---|---|---|
| 7 | R2.2 TRUST_X_FORWARDED_FOR duplication (rank 5) | zero — canonical `trustedForwardedFor` in lib/trusted-forwarded-for.ts; both security paths migrated; trust matrix pinned 7/7 |
| 8 | R1.4 spreadsheet helper clones (rank 6) | zero — escaping was never divergent (aliases delegated canonically); `spreadsheetColumnName` canonicalized, alias indirection removed; oracle-pinned 0–1999 |
| 9 | R1.5 money presentation, exact-duplicate subset (rank 8 partial) | **externally visible, deliberate**: operations/ancillary surfaces now render consistent two-decimal cents; formatCents contract pinned including `$-5.00` negative wart as-is |

Verification posture at addendum close: fixes 1–4 corroborated by `tsc --noEmit` exit 0 (`raw/typecheck-fix1-4.txt`); fixes 5–6 corroborated exit 0 (`raw/typecheck-fix5-6.txt`); fixes 7–9 corroboration run in flight (`raw/typecheck-fix7-9.txt` — result appended to heartbeats when complete). All pushes rebased onto integration tip. Item-2 fixed ranks: 1, 2 (partial — day-count only), 5, 6, 8 (partial — exact duplicates), 9. Open: rank 3 rate-period semantics + hardcoded amounts (domain adjudication), rank 4 wiring decision, rank 7 non-null assertion triage (epic-scale, needs targeted campaign), rank 10–12 deferred per A.3, rank 13 lint-ruleset hardening (config decision for CTO).
