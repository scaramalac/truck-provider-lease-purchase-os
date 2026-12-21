# Phase 12 Release-Candidate Validation Plan

Status: ATLAS specification/docs draft  
Date: 2026-12-15  
Purpose: define the exact gates a Phase-12 release candidate must pass, the command or artifact that proves each gate, and explicit pass/fail criteria.  
Boundary: this plan validates a synthetic release candidate only. Passing every gate here does **not** authorize production use, real contractor enrollment, binding legal execution, real financing, real deductions, live integration write-back, or handling of production data.

## 1. Release-candidate verdict model

Use three separate verdicts. Do not blur them.

### 1.1 `AUTOMATED_RC_PASS`

All hard gates in sections 4–12 pass on the same exact commit and same CI run. No command may exit nonzero, no required artifact may be missing or malformed, and `scripts/release-candidate-audit.ts` must report zero `fail` checks.

### 1.2 `SYNTHETIC_BETA_ACCEPTANCE`

`AUTOMATED_RC_PASS` is achieved, warnings are enumerated and dispositioned, management accepts the synthetic beta in writing, and all non-negotiable synthetic-only boundaries remain intact. This is the maximum verdict supported by the current system.

### 1.3 `RC_COMPLETE`

`AUTOMATED_RC_PASS` is achieved and all release-candidate warnings/blockers are closed or explicitly externally blocked with management-approved disposition. In particular, missing/partial requirements, migration-numbering hazards, incomplete route coverage, smoke-only performance evidence, and professional-approval dependencies cannot be silently waived. `RC_COMPLETE` still is not production authorization.

## 2. Evidence authority and pinning rules

1. The only authoritative integrated evidence is the GitHub Actions artifact for the exact final pushed commit. The run must execute the `validate` job; a push skipped by documentation-only/heavy-validation gating is not release-candidate evidence.
2. `git rev-parse HEAD`, `CHECKOUT_SHA`/`GITHUB_SHA`, the audit report `gitCommit`, migration manifest commit, Gate-C implementation commit, and artifact names must all refer to the same 40-hex commit.
3. The scanned/tested worktree must be clean for immutable scanners that require it. Lane evidence or generated local files must not contaminate the release evidence tree.
4. Local runs are development evidence only and are non-authoritative unless explicitly labeled local.
5. Generated evidence belongs in ignored evidence directories or CI artifacts, not as hand-edited proof in the repository.
6. No evidence artifact may contain credentials, tokens, real external hostnames, real personal data, or non-synthetic production references.
7. Devin Review or human review limitations are disclosure items, never validation evidence.

### 2.1 Heavy-validation forcing under documentation-only gating

The integration-branch CI workflow gates the heavy `validate` job behind a `changes` pre-gate job executing `scripts/ci-heavy-gate.py`. Current gate semantics, verified against the script:

- non-push events always force heavy validation;
- the coverage baseline is the nearest first-parent ancestor with a completed **successful push-event** `ci` run (pull-request greens do not anchor baselines because their head SHA attests the merge-result tree, not the exact head tree);
- heavy validation is skipped only when the cumulative diff from that baseline to the pushed SHA consists entirely of documentation/evidence files outside the machine-read carve-outs (`docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv`, `docs/evidence/`, `docs/PHASE13_RUNTIME_ACTOR_IDENTITY.md`, `docs/CUT_CALL_PATH_INVENTORY.md`, `docs/PHASE13_STAGING_DEPLOYMENT.md`, `docs/signature-webhook-route-cutover-contract.md`);
- every failure or ambiguity — API failure, no baseline, empty cumulative diff, rev-list/diff failure — fails closed toward heavy validation;
- a successful docs-only skip run itself becomes a green baseline for later commits (inductive chain).

Consequence for release-candidate evidence: if the commit designated as the release candidate is classified docs-only at push time, the `validate` job never executes during that initial push run. The operator must deliberately trigger one of the forcing mechanisms below to produce heavy validation on that exact SHA — it never happens spontaneously.

Therefore the RC operator must ensure heavy validation exists for the exact final commit by one of these mechanisms:

1. **Commit selection (preferred):** designate as the release candidate a commit whose push was heavy-classified — i.e., a commit carrying non-documentation changes or machine-read documentation changes since its own green baseline. Verify in the workflow run logs that the `changes` job output `run_heavy=true` and the `validate` job executed.
2. **Empty-commit forcing:** push an empty commit (`git commit --allow-empty`) on the integration branch. The empty cumulative diff fails closed to `run_heavy=true`, so the `validate` job executes on that exact SHA. The empty commit itself then becomes the RC-pinning commit; its tree is byte-identical to the content commit, and every evidence hash pins to the empty commit's SHA.
3. **Manual dispatch (preferred manual mechanism — see mechanism 4):** the gate treats every non-push event as heavy (`non-push event always heavy` in `scripts/ci-heavy-gate.py`), so `workflow_dispatch` forces heavy validation on an arbitrary exact SHA. The CI workflow carries the `workflow_dispatch` trigger as of `3ee0de8`; see mechanism 4 for the operational details.
4. **Manual `workflow_dispatch` forcing:** trigger the `ci` workflow manually against the exact SHA/ref (GitHub Actions "Run workflow"). Because the gate returns heavy for every non-push event, the `validate` job executes on that exact SHA with no new commit required. Caveats: the dispatched run uses the workflow definition from the dispatch ref — verify it matches the version under validation; artifacts pin to the same SHA under a distinct `run_id`/`run_attempt` and `workflow_dispatch` event type, so evidence collection must record both the original push run and the dispatch run; the dispatch ref must resolve to the exact SHA intended — verify `CHECKOUT_SHA`/`GITHUB_SHA` in the run rather than assuming the ref was unmoved.

**Retracted mechanism — manual re-run does NOT work, documented here so the mistake is not repeated.** An earlier revision of this section (per Viktor sweep-13's plausible-but-incorrect analysis) claimed that re-running the `ci` workflow on a docs-only commit would force heavy validation, reasoning that the skip run's success makes the SHA its own green baseline and the empty `sha..sha` diff fails closed to heavy. Pat demonstrated, and CTO adjudicated correct, that this is mechanically wrong: a GitHub "re-run" is a new attempt of the **same run object**, whose status flips back to `in_progress` while the re-run executes. Because `scripts/ci-heavy-gate.py` collects only runs with `status == "completed"` and `conclusion == "success"`, the SHA's own run is excluded from `green_shas` at evaluation time — the baseline scan cannot anchor on the SHA itself, falls back to the same older ancestor as the original push, and reproduces the original docs-only skip classification. The empty-diff forcing path is never reached. Manual re-runs therefore reproduce the skip; they do not force heavy validation. Use mechanism 4 (`workflow_dispatch`) instead.

The reviewer checklist in section 10 must record which mechanism produced the heavy run for the exact RC commit.

## 3. Required execution order

Run in this order unless CI already encodes a stricter order:

1. pin exact commit and clean environment;
2. `npm ci`;
3. static supply-chain/security scans;
4. database role provisioning, migrations twice, seed, backup/restore;
5. runtime role topology/privilege verification;
6. lint, public export, typecheck, legal validation, Phase-12 traceability;
7. unit tests and production build;
8. request-server environment probe/attestation;
9. Playwright E2E;
10. lifecycle simulation twice;
11. performance smoke and audit-chain verification;
12. integration contracts, runtime conformance, Gate-C scan, frontend performance evidence as supplemental gates;
13. `npm run audit:release-candidate` in CI with workflow step outcomes;
14. artifact review and verdict recording.

RC-G24 is manual evidence and therefore cannot be produced inside the CI run. The correct sequence is: freeze the exact RC commit; execute the manual UAT scripts against that exact commit while CI heavy validation runs or after it completes; collect dispositions; then perform the final artifact review with both evidence families pinned to the same commit. UAT execution against any other commit invalidates RC-G24 for the RC commit — re-execution is required if the commit changes.

A later failure invalidates subsequent evidence only where the artifact depends on mutated database/application state. A rerun must use the same exact commit; if the commit changes, all gates restart.

## 4. Hard command gates

| Gate | Command / evidence | Pass criteria | Fail criteria |
|---|---|---|---|
| RC-G01 dependency integrity | `npm ci` in CI | exits 0 using lockfile | nonzero exit, lockfile mutation, or missing dependency cache/artifact |
| RC-G02 supply-chain audit | `npm audit` | exits 0 | any nonzero exit or unresolved vulnerability output; no silent severity waiver |
| RC-G03 secret scan | `npm run scan:secrets` | exits 0; no scanner-detected secret patterns | any finding or scanner failure. Confirmed exposed secret also triggers compromise handling |
| RC-G04 lint | `npm run lint` | exits 0 | any lint error or nonzero exit |
| RC-G05 public export boundary | `npm run export:public` | exits 0; export uses explicit allowlist and emits hash manifest; no sensitive path export | nonzero exit, unapproved export, missing manifest, or sensitive-path inclusion |
| RC-G06 type safety | `npm run typecheck` | exits 0 | any TypeScript error |
| RC-G07 legal package validation | `npm run validate:legal` | exits 0 and writes valid `build/legal-validation.json`; status may be `pass_with_execution_blockers` because execution blockers are expected | nonzero exit, malformed validation artifact, validation errors, or treating execution blockers as approval |
| RC-G08 Phase-12 matrix structure | `npm run validate:phase12` | exits 0; no structural issues in `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` | nonzero exit, missing columns, duplicate ids, invalid classification, blank required fields, or evidence inconsistency |
| RC-G09 unit/integration tests | `npm run test` | exits 0; all collected Vitest tests pass | any failed test, unexpected skip of required suite, or nonzero exit |
| RC-G10 production build | `npm run build` | exits 0 and produces `.next/BUILD_ID` | build error/type error/missing build artifact |
| RC-G11 browser regression | `npm run test:e2e` | exits 0; all Playwright tests pass | any failed/flaky-unresolved test, missing browser dependency, or nonzero exit |
| RC-G12 auth control-plane CUT suite | `npm run test:cut-auth` | exits 0; all CUT auth migration/conformance tests pass | nonzero exit or missing controlled test evidence |
| RC-G13 lifecycle simulation | `npm run simulate:lifecycle && npm run simulate:lifecycle` | both consecutive runs exit 0; `.simulation-evidence/synthetic-lifecycle-evidence.json` exists, parses, and has empty `failures` | either run nonzero, malformed evidence, nonempty failures, or idempotent replay mismatch |
| RC-G14 database performance smoke | `npm run test:performance` | exits 0; `.performance-evidence/performance-smoke.json` exists and parses with result groups | nonzero exit/malformed evidence. Pass is smoke evidence only, not scalability completion |
| RC-G15 audit-chain verification | `npm run verify:audit-chain` | exits 0; verifier reports chained events verified with no duplicate/fork/hash/sequence failures | nonzero exit or vacuous evidence accepted as success |
| RC-G16 backup/restore | `npm run test:backup-restore` | exits 0; database table fingerprints, schema fingerprints, and document archive restore hashes match; evidence JSON produced | nonzero exit, nonlocal/production-like target, fingerprint mismatch, or missing evidence |
| RC-G17 integration contracts | `npm run validate:integration-contracts` | exits 0; JSON report has `passed=true` | `passed=false`, malformed report, or nonzero exit |
| RC-G18 request-server env probe | `npm run test:request-server-env` | exits 0 after build; controlled credentials cause fail-closed behavior, no readiness, no secret leakage | readiness with controlled credentials, missing guard evidence, leaked secret, or nonzero exit |
| RC-G19 request-server attestation | `npm run attest:request-server-env` | exits 0 and writes `.deployment-attestation/request-server-environment.json` with passing evidence | nonzero exit, missing artifact, artifact proves controlled credential presence, or secret leakage |
| RC-G20 runtime conformance | `npm run test:runtime-conformance` with required scratch/role env | exits 0; artifact verdict exactly `pass`; `failures=[]` | nonzero exit, verdict `fail`, vacuous zero-row controls, RLS/projection/direct-write failure, or missing artifact |
| RC-G21 Gate-C scan | `npm run scan:gate-c` or equivalent pinned invocation | artifact reproducibility byte-identical; zero violations; externally pending registry ids empty; positive controls pass; implementation commit/tree pinned; clean scan root | any violation, unresolved required scanner target, stale/failed positive control, non-reproducible artifact, dirty/unpinned scan root, or nonzero exit |
| RC-G22 frontend performance evidence | `npm run test:frontend-performance` after production build/server setup | exits 0 and writes parseable `.frontend-performance/frontend-performance.json` for required routes/viewports/themes | nonzero exit or malformed/missing evidence. No absolute latency claim may be made without a separately approved performance budget |
| RC-G23 combined validation convenience target | `npm run validate` | exits 0 as shorthand for lint, typecheck, test, build | nonzero exit. This does not replace the individual CI step evidence |
| RC-G24 manual execution-gate UAT evidence | recorded execution evidence of `docs/phase11-execution-gate-uat-scripts.md` (15 global scripts UAT-G00..G14 + 37 execution-gate scripts EG-01..EG-37) — evidence-presence plus disposition-validity review, not re-execution | every script carries a recorded execution result pinned to the exact RC commit (script id, executor, timestamp, environment, object ids, pass/fail verdict); every failure is either (a) fixed and re-executed to pass on the same exact commit, or (b) formally waived with a named-authority written decision record stating scope, rationale, and expiry; the UAT verdict rollup carries the required non-authorization wording | any script missing execution evidence, evidence pinned to a different commit than the RC commit, undocumented failures, failures waived without named-authority decision records, missing verdict rollup, or verdict wording stronger than the required synthetic-only non-authorization form. Owner standing directive: no phase completes on builds/automated tests alone — rendered-interface and complete-workflow verification is mandatory, and these scripts are exactly that verification |

## 5. Database, migration, and runtime isolation gates

These gates are partially implemented in workflow steps and partially inside the integrated audit.

| Gate | Evidence source | Pass criteria | Fail criteria |
|---|---|---|---|
| RC-D01 clean migration application | CI `database_migrations` then `migration_repeatability` | both exit 0 on fresh ephemeral database | either run nonzero or repeated application changes/error state |
| RC-D02 seed integrity | CI `database_seed` | exits 0 with synthetic owner password supplied through masked env; required synthetic rows exist | nonzero exit or vacuous seeded database |
| RC-D03 runtime role provisioning | CI `provision_runtime_actor_roles` | exits 0; separated anonymous/management/contractor/system roles provisioned | nonzero exit or missing role |
| RC-D04 runtime privilege alignment | CI `align_runtime_database_access` and `verify_actor_runtime_privileges` | each lane privilege check exits 0 | any lane fails, privilege drift, or runtime fallback to migration identity |
| RC-D05 runtime role topology isolation | CI `verify_runtime_role_topology` | exits 0; membership/isolation matches deployment scripts | nonzero exit or unexpected membership inheritance |
| RC-D06 migration/runtime identity separation | audit check `MIG-002` | `pass`: migration database identity distinct from runtime identity | `fail` in production-like mode; warning prevents `RC_COMPLETE` because separation is not demonstrable |
| RC-D07 migration manifest/database exactness | CI `migration_list_governance` plus audit check `MIG-004` | `pass`: dynamic migration reconciliation control remains present; migration filename governance accepts the chain; applied migration filenames/hashes exactly match checkout manifest; no missing/unexpected/mismatched rows | static-list drift, planner/generator rejection, any mismatch, or missing `schema_migrations` evidence |
| RC-D08 migration numbering governance | audit check `MIG-001` | for `RC_COMPLETE`, `pass`: no duplicate prefixes, nonstandard filenames, or missing sequence numbers | warning is a disclosed blocker, not silent acceptance |
| RC-D09 migration approval/lock/external history | audit check `MIG-003` | for `RC_COMPLETE`, control implemented and pass | current warning remains release-completion blocker |
| RC-D10 forced RLS critical tables | audit check `SEC-001` plus runtime conformance | `pass`: required tenant-isolated tables exist and RLS enabled/forced; runtime probes produce zero-row/denied outcomes where required | missing table/RLS disabled/vacuous probe/unexpected visibility |
| RC-D11 audit events present | audit check `SEC-002` and `verify:audit-chain` | audit events present and chain validates | zero audit events for `RC_COMPLETE`; chain verification failure is hard fail |

## 6. Integrated release-audit checks

`npm run audit:release-candidate` must run in CI and exit 0. It exits nonzero only on `fail` checks; therefore warnings require explicit disposition. The artifact must include `phase12-release-candidate-audit.json/.md`, `migration-manifest.json`, `functional-route-coverage.json`, `workflow-step-outcomes.json`, lifecycle evidence, performance evidence, request-server environment attestation evidence, and `artifact-manifest.json`.

| Audit check | Required verdict for `AUTOMATED_RC_PASS` | Required for `RC_COMPLETE` / disposition |
|---|---|---|
| `EVID-001` exact checkout binding | not `fail`; CI artifact should be `pass` | must be `pass`; local warn is non-authoritative |
| `EVID-002` workflow outcomes | not `fail`; required CI steps report success in same job | must be `pass` |
| `RTM-001` matrix structural validity | must be `pass` | must be `pass` |
| `RTM-002` missing/partial/external counts | warning permitted only as disclosed blocker | must be dispositioned; no silent missing/partial rows |
| `MIG-001` filename hazards | warning permitted only as disclosed blocker | must be normalized or explicitly externally blocked before completion |
| `MIG-002` migration identity separation | not `fail`; warning disclosed | must be `pass` |
| `MIG-003` approval/lock/external history | warning disclosed | must be implemented before production migration authorization and before calling governance complete |
| `MIG-004` manifest/db exactness | must be `pass` | must be `pass` |
| `FUNC-001` route inventory nonempty | must be `pass` | must be `pass` |
| `FUNC-002` direct E2E references | warning disclosed | high-risk financial/legal/portal/API gaps must be closed or dispositioned |
| `FUNC-003` responsive/mobile references | warning disclosed | user-facing gaps must be closed or dispositioned |
| `FUNC-004` accessibility references | warning disclosed | accessibility gaps must be closed or dispositioned |
| `FUNC-005` error-path references | warning disclosed | high-risk negative-path gaps must be closed or dispositioned |
| `INT-*` module integration rows | no missing route/table `fail`; empty synthetic coverage warnings disclosed | high-risk modules require lifecycle coverage |
| `FIN-001` balanced journals | must be `pass` | must be `pass` |
| `FIN-002` deduction contractual basis | must be `pass` | must be `pass` |
| `FIN-003` fixture journal linkage | warning disclosed | must not confuse synthetic performance fixtures with operational posted settlements |
| `LEG-001` legal workflow foundation | not `fail`; missing envelope evidence warning disclosed | legal validation remains execution-blocked; no signature/legal approval claim |
| `SEC-001` critical RLS | must be `pass` | must be `pass` |
| `SEC-002` audit event presence | warning disclosed | must be populated for meaningful RC evidence |
| `SCR-001` scorecard fixture completeness | warning disclosed | deterministic fleet/snapshot evidence required for scorecard claims |
| `INTG-001` integration inventory/writeback | must be `pass`; production writeback disabled | must remain `pass`; no live writeback authorization |
| `DB-000` database evidence collection | must not occur; its presence is `fail` | must not occur |
| `E2E-001` lifecycle evidence | must be `pass` | must be `pass` on final commit |
| `PERF-001` performance/scalability | warning disclosed | fleet-scale matrix remains incomplete until 15/50/100/250/500/1000-truck evidence exists |
| `PUB-001` public artifact safety | must be `pass` | must be `pass` |
| `CMD-001..003` embedded command checks | each must be `pass` | each must be `pass` |

## 7. CI workflow outcome gate

The audit's workflow-outcome evaluator requires successful outcomes for these same-job steps:

`checkout`, `setup_node`, `npm_ci`, `npm_audit`, `secret_scan`, `host_absolute_path_scan`, `create_ci_database_roles`, `configure_ci_environment`, `provision_runtime_actor_roles`, `database_migrations`, `migration_repeatability`, `migration_list_governance`, `database_seed`, `backup_restore_verification`, `backup_restore_evidence_upload`, `align_runtime_database_access`, `verify_runtime_role_topology`, `verify_actor_runtime_privileges`, `runtime_conformance_scratch`, `gate_c_scan`, `lint`, `public_export`, `typecheck`, `legal_validation`, `phase12_validation`, `unit_tests`, `cut_auth_suite`, `build`, `frontend_performance`, `request_server_environment_probe`, `request_server_environment_attestation`, `request_server_environment_attestation_upload`, `playwright_install`, `e2e_tests`, `lifecycle_simulation`, `synthetic_lifecycle_evidence_upload`, `performance_smoke`, `performance_smoke_evidence_upload`, `audit_chain`, `integration_contracts`.

Pass: every listed step outcome is exactly `success`. Fail: any missing, skipped, failed, cancelled, or unreported outcome. Warning outside CI is non-authoritative. `lib/release-workflow-outcomes.ts` must match this list exactly; an implementation omission is a nonconforming evaluator, not a relaxation of this plan. Self-referential capture/audit/upload steps cannot be required inside the captured outcome set unless the capture mechanism is redesigned and independently verified.

## 8. Explicitly non-passing evidence

The following never count as passing evidence:

- local success without exact-commit CI binding, except as development evidence;
- generated artifacts copied into the repository and hand-edited;
- mock/CSV/synthetic integration success represented as live provider success;
- simulated legal, accounting, insurance, security, or management approval represented as professional approval;
- Playwright static route references represented as behavior proof;
- smoke performance represented as fleet-scale scalability proof;
- legal validation `pass_with_execution_blockers` represented as permission to execute documents;
- audit-chain success on a database with no meaningful audit events;
- zero-violation scanner output without positive controls and pinned implementation tree.

## 9. Warning disposition requirements

Each warning in the final artifact must receive one of these dispositions before `SYNTHETIC_BETA_ACCEPTANCE` or `RC_COMPLETE` is claimed:

1. fixed and rerun on same commit;
2. externally blocked with exact dependency, owner, and no-work boundary;
3. accepted for synthetic beta only, with explicit management signoff and wording that prevents production inference;
4. reclassified as a release blocker.

Warnings that cannot be honestly dispositioned block `RC_COMPLETE`.

## 10. Final release-candidate evidence review checklist

Before recording a verdict, an independent reviewer must verify:

- artifact belongs to exact final commit and branch/ref intended for release;
- the `validate` job executed rather than being skipped by documentation-only gating, and the heavy-validation forcing mechanism from section 2.1 (commit selection, empty-commit forcing, or manual workflow_dispatch — note manual re-run is retracted, see section 2.1) is recorded;
- request-server probe and attestation steps succeeded, and the attestation artifact is included in or hash-bound to the release evidence package;
- CI run attempt is the same run that produced all step outcomes;
- artifact manifest hashes match downloaded files;
- no `fail` checks exist;
- all warnings are itemized and dispositioned;
- `productionAuthorization` remains false;
- no credential-shaped material or real external host references appear;
- migration manifest hash matches the exact commit;
- public export allowlist/manifest is unchanged or separately reviewed;
- RC-G24 manual UAT evidence package is present: all 52 scripts (UAT-G00..G14, EG-01..EG-37) carry execution records pinned to the exact RC commit, every failure is fixed-and-re-executed on the same commit or formally waived with a named-authority decision record, and the verdict rollup uses the required non-authorization wording;
- final verdict wording states synthetic-only scope and remaining professional/production gates.

## 11. Required final verdict wording

Use exact wording equivalent to:

> Phase-12 automated release-candidate validation passed/failed for commit `<sha>` in CI run `<url>` as synthetic-development evidence only. This verdict is not production authorization and does not constitute legal, accounting, insurance, tax, financing, security-certification, live-provider, or management operational approval.

Any wording stronger than that is a validation failure.
