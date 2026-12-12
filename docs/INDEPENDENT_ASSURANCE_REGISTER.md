# Independent assurance register

Status: independent review register; not implementation approval, release approval, production authorization, legal approval, accounting approval, or management acceptance.

Prepared by Agent 8 — Independent Assurance Engineer. The author did not implement the reviewed application changes and must not approve this register's own pull request. All verdicts are point-in-time assessments of the exact commits listed below.

## Current controlled baseline

- Required integration baseline: `8ba5ac8d9dbdb305c01981897802660890da84b0`
- Baseline meaning: merge of PR #46 exact head `b4449b5c4d0757e4e0c5e50d781c13ea019414cc` onto prior baseline `0e00a13de73adb67287a66451a094a1b6e9596de`
- Point-in-time CI evidence status: when these reviews were performed, exact-head GitHub Actions evidence was unavailable because jobs failed before executing steps under the prior external billing/spending-limit condition. After the later GitHub Pro upgrade, exact-head jobs were queued or pending rather than completed. Local exact-head validation remains useful but provisional until a completed immutable CI artifact exists.
- Topology consequence: none of the reviewed candidate heads `2254cb2`, `b6966f9`, `7a24ab7`, `b4297ba`, `d42c61b`, `f56f77f`, `92c823c`, `7fe73c0`, or `7b89bd6` contains merge commit `8ba5ac8`. They must be rebased or otherwise topology-validated before final integration readiness is declared. PR #46 itself is already represented in `8ba5ac8` by merge topology.

## Evidence classification

- **Authoritative evidence:** immutable CI artifacts bound to the final integrated checkout, workflow run/attempt, exact migration manifest, and successful required workflow outcomes. No such artifact is currently available.
- **Provisional exact-head evidence:** locally reproduced typecheck, lint, unit, browser, lifecycle, performance, or build validation at a named commit. Useful for integration triage, not release approval.
- **Synthetic behavioral evidence:** deterministic fixture, mock-provider, lifecycle-simulation, or performance-fixture evidence. It can prove synthetic workflow behavior but cannot prove live provider compatibility, real financial correctness, legal validity, or production readiness.
- **Implementation claims:** code existence, static inventory coverage, or test references. These require behavioral evidence before requirements can be treated as verified.

## Severity scale

- **Critical:** unsafe or misleading evidence that could authorize production, financial, legal, or security outcomes without a valid control.
- **High:** integration must not proceed as claimed until corrected or explicitly narrowed; substantial control, lifecycle, or topology failure.
- **Medium:** integration may proceed only as a bounded incremental slice; material assurance or correctness gap remains open.
- **Low:** quality, clarity, or edge-case gap that should be corrected but does not control the integration decision.

## Register

| ID | PR / exact head | Owner lane | Verdict at review time | Highest severity | Topological status against `8ba5ac8` | Required disposition |
|---|---|---|---|---|---|---|
| IA-041 | PR #41 / `0e00a13de73adb67287a66451a094a1b6e9596de` | Ancillary consent / evidence primitives | Accepted into prior controlled baseline; not independently revalidated end-to-end by this register | Medium | Contained in `8ba5ac8` | Preserve as baseline; do not treat synthetic ancillary behavior as legal or production approval |
| IA-042 | PR #42 / `2254cb255e2f9e71c6c5f95019a8fe0644ce4187` | Phase 12 release audit / coordinator evidence tooling | Conditionally integration-ready as measurement tooling only | Medium | Does not contain `8ba5ac8`; requires rebase/final validation | Integrate early only after rebase; regenerate evidence after every material merge and especially after ancillary `0215` |
| IA-043 | PR #43 / stale reviewed artifact `b6966f98c7061888a038bc8a5c5c01d9e5fd0501`; coordinator-observed current head later reported as `c5d7f81` | Integration lifecycle / Datatruck import | Not integration-ready | High | Reviewed artifact does not contain `8ba5ac8` and is stale relative to both the current Phase 12 branch and current PR head | Rework after `0215`; align approval scope; implement approved revision-lineage migrations; rerun integrated lifecycle evidence at the actual current head |
| IA-044 | PR #44 / `7a24ab7262b382eb8a4e603c4d54f0af77ebdbd9` | Lifecycle simulation / portfolio analytics | Not independently integration-ready now; potentially acceptable after corrected dependencies | Medium | Does not contain `8ba5ac8`; also diverged before final PR #43 correction commits | Rebase after corrected PR #43 and `0215`; treat snapshots as synthetic/provisional only |
| IA-045 | PR #45 / `b4297ba3c7d56fb146a24d7a553ea5bebb4bc8ea` | Performance finance / settlement journals | Not integration-ready | High | Does not contain `8ba5ac8`; stale | Fix reversal/reseed contradiction and revalidate journal semantics after `0215` |
| IA-046 | PR #46 / `b4449b5c4d0757e4e0c5e50d781c13ea019414cc` | Legal document/security boundary | Integrated as bounded hardening; not completion evidence for contractor least-privilege or immutable legal signing evidence | High release residual | Represented in `8ba5ac8` by merge | Carry residual security findings as release blockers; do not duplicate merged changes |
| IA-047 | PR #47 / `d42c61b6b6bdd37b88a984509afe7b0a3ebbfe9d` | Financial assurance / golden vectors | Not integration-ready at exact head | High | Does not contain `8ba5ac8`; predates required baseline and follows an alternate migration topology | Rebase/reconcile migrations; strengthen independent oracle quality before treating vectors as financial correctness evidence |
| IA-048 | PR #48 / `f56f77f126805b440515d68fb6a584f940f3c285` | Infrastructure / security operations | Not integration-ready until role-identity validation is corrected | High | Does not contain `8ba5ac8` | Fix distinct-role enforcement, revalidate scripts, then integrate before relying on migration-history/infrastructure evidence |
| IA-049 | PR #49 / `92c823c8eb3d7cf15bd137bedc75a2b82178fb82` | Synthetic provider contracts / integrations | Conditionally integration-ready as mock-only contract definitions | Medium | Does not contain `8ba5ac8` | Rebase and final-validate; preserve mock-only production-disabled boundaries |
| IA-050 | PR #50 / `7fe73c05e5396fc93efc26cf425b6ea8dbcb0aa3` | Synthetic integration contract runner | Not integration-ready as the reviewed exact-head artifact | High evidence mismatch | Does not contain `8ba5ac8`; current PR head advanced to `6319d637` | Review the actual current head or narrow evidence claims to `7fe73c0`; do not rely on stale exact-head validation |
| IA-051 | PR #51 / `7b89bd6b1b3df8ab041dc789e67ab20052f87689` | Operations readiness/scaling planning | Integration-ready as bounded synthetic planning/readiness slice after rebase/final validation | Medium residual | Does not contain `8ba5ac8` | May integrate after rebase; must not close persistent acceptance evidence, launch-gate integration, pilot execution, or production-readiness requirements |

## Findings

### PR #42 — release audit foundation

**Validation evidence:** exact-head local validation passed: 18/18 Phase 12 traceability tests, `npm run validate:phase12`, and `npm run audit:release-candidate`. The audit completed with 28 pass, 14 warnings, and 0 failures. This is provisional local evidence, not authoritative CI evidence.

- **IA-042-F1 — Medium — warning-heavy audit success is not release readiness.** The audit exits nonzero only when hard failures exist (`scripts/release-candidate-audit.ts`, final status handling). The reproduced run still had 14 warnings, including 65 missing/partial/blocked requirements, migration governance hazards, absent lifecycle/performance evidence, empty integration/portfolio coverage, and unjournaled performance settlements. Any consumer must inspect warnings rather than treating exit zero as acceptance.
- **IA-042-F2 — Medium — pull-request CI binding is checkout/merge-commit binding, not necessarily PR-head binding.** The workflow passes `github.sha` and names artifacts with it. For `pull_request` events, that is generally the ephemeral merge checkout rather than the head SHA. This can still be valid integrated-checkout evidence, but must not be represented as exact PR-head evidence. Final authoritative evidence should come from the final integrated push/commit or explicitly bind both head and merge SHAs.
- **IA-042-F3 — Medium — route coverage is an inventory, not proof of behavior.** The design correctly discloses this limitation: static route references can miss dynamic navigation coverage and can overstate smoke-test coverage. Functional release evidence still requires behavior-level tests for high-risk financial, legal, contractor-portal, and API-contract surfaces.
- **IA-042-F4 — Medium — migration governance remains incomplete by design.** Duplicate numeric prefixes, z-suffixed files, missing sequence numbers, approval binding, destructive/long-lock classification, and externally anchored append-only migration history are detected or disclosed but not solved. The audit is useful because it exposes these hazards; it does not make migration history authoritative.
- **IA-042-F5 — Low — local audit artifacts are non-authoritative.** This is accurately documented, but reviewers must continue to distinguish committed/generated artifacts from immutable CI artifacts.

### PR #43 — Datatruck lifecycle import evidence

This assessment reviews exact artifact `b6966f98c7061888a038bc8a5c5c01d9e5fd0501`, which is now a stale reviewed artifact rather than the current branch head. The coordinator later observed current head `c5d7f81`; that newer head requires separate exact-head review before integration.

**Positive evidence:** the implementation uses application-path import behavior, typed delivery-document evidence, object-storage references, review/approval separation, immutable evidence references, and no destructive freight overwrite. It is a valuable synthetic lifecycle slice.

- **IA-043-F1 — High — approval events are semantically mis-scoped under the current permission registry.** Freight submit/review/approve lifecycle actions use `approvalScope: 'evidence'` in `lib/integrations/datatruck-import.ts`. Baseline migration `0211_approval_scope_permission_registry.sql` maps evidence-scope lifecycle events to ancillary-consent permissions. After integration with the fail-closed registry, freight approval authority is therefore either denied or represented through the wrong permission domain. This must be redesigned rather than bypassed.
- **IA-043-F2 — High — correction lineage remains incomplete and lifecycle-unsafe.** The disclosed open finding is substantiated: immutable external-record mappings reject revision-scoped corrections because no approved revision-lineage schema exists. The finalization path voids only old rows still in `imported_needs_review`; already approved unsettled old revisions can remain settlement-eligible. Coordinator-approved migrations in the reserved `0320`–`0339` range or an equivalent governed design are required.
- **IA-043-F3 — Medium — topology is stale.** The exact head lacks baseline migrations `0211`–`0214` and does not contain `8ba5ac8`; exact-head evidence was produced against an outdated permission/migration state.
- **IA-043-F4 — Medium — evidence is synthetic/provisional, not live Datatruck verification.** CSV fixtures, synthetic object storage, and simulated approvals cannot prove real provider schema compatibility, production custody, or operational correctness.
- **IA-043-F5 — Low — scan/quarantine behavior is conservative but operationally incomplete.** Fail-closed behavior is preferable to silent acceptance, yet operators need a governed correction path rather than permanent dead ends.

### PR #44 — equipment financing portfolio snapshots

**Positive evidence:** snapshot assumptions are explicit, simulation replay is idempotent, and prior review findings about operating cash flow and payment-fee inclusion appear addressed. The reconciliation invariant is narrow but internally coherent.

- **IA-044-F1 — Medium — dependency topology is incomplete.** The branch diverged before final PR #43 correction commits and does not contain `8ba5ac8`; standalone exact-head validation is not evidence of integrated behavior.
- **IA-044-F2 — Medium — snapshots are synthetic/provisional, not authoritative portfolio economics.** Assumptions explicitly include zero cost of capital because the lifecycle does not model financing capital cost. The snapshot therefore cannot validate actual portfolio profitability or financing economics.
- **IA-044-F3 — Medium — snapshot storage is mutable.** `equipment_financing_portfolio_snapshots` is upserted on `(organization_id, snapshot_month, assumptions_hash)` and lacks append-only evidence controls. This is acceptable for reproducible synthetic fixtures but not immutable assurance.
- **IA-044-F4 — Low — reconciliation validates accounting identities, not business correctness.** The checked identities prove internal consistency of the synthetic fixture, not correct payment allocation, recovery/disposition treatment, or real-world financing performance.

### PR #45 — performance settlement journals

- **IA-045-F1 — High — reseeding can resurrect reversed fixture settlements.** The open reviewer finding is confirmed. `scripts/performance-seed.ts` voids correction-reference rows, then updates matching fixture settlements back to `posted`; journal posting only selects rows whose `journal_entry_id is null`. A corrected/reversed fixture can therefore remain linked to a reversed journal while again appearing posted/payable. This creates a direct statement/ledger contradiction.
- **IA-045-F2 — High — financial semantics must be revalidated after the ancillary `0215` financial-lineage redesign.** Settlement journal lines are fixture-derived and algebraically balanced, but they are not independent evidence that the redesigned financial lineage is correct.
- **IA-045-F3 — Medium — topology is stale.** The exact head does not contain `8ba5ac8` and predates substantial Phase 11/12 propagation.
- **IA-045-F4 — Medium — evidence is synthetic performance coverage only.** Even when corrected, it closes the audit's empty journal-linkage coverage gap; it does not prove accounting accuracy.

### PR #46 — legal document/security boundary

**Validation evidence:** exact-head local validation passed typecheck, lint, production build, focused Vitest 8/8, and Playwright legal-signing 3/3. The PR is now merged into controlled baseline `8ba5ac8`.

- **IA-046-F1 — High release residual — contractor signing writes still execute as database `system` actor.** Consent, begin-sign, complete-sign, and decline paths bind organization/contractor/user context but use `actorType: 'system'`. Application checks exist; database least-privilege contractor writes remain incomplete.
- **IA-046-F2 — High release residual — signing completion capture is mutable.** Completion capture metadata is merged into mutable `embedded_signing_sessions.evidence`; no append-only trigger protects that table, and the immutable `signature_events` payload hash does not include the capture metadata.
- **IA-046-F3 — Medium — capture evidence has limited probative value.** The implementation records only IP presence and an unsalted user-agent SHA-256, not a validated IP/hash or keyed pseudonym. E2E coverage checks count/format but does not compare actual browser user agents or exercise trusted-proxy IP capture.
- **IA-046-F4 — Medium — negative tests bypass integrated route/action authorization.** Focused service tests are useful but do not replace end-to-end negative tests through actual server actions and permission enforcement.
- **IA-046-F5 — Medium/low — overlapping-role precedence can deny legitimate users.** A user whose roles include `contractor` is classified as contractor before management permissions are considered. This predates PR #46 but remains relevant to the touched boundary.

### PR #47 — golden financial assurance vectors

**Validation evidence:** focused golden tests passed 9/9 and typecheck/lint passed at the exact head. That evidence is not integration evidence because topology is wrong.

- **IA-047-F1 — High — migration topology is incompatible with required baseline.** The exact head descends from alternate ancillary migrations `0205`–`0208`, lacks baseline migrations `0209` and `0211`–`0214`, and does not contain `8ba5ac8`.
- **IA-047-F2 — High — disclosed full-suite failure prevents acceptance.** The PR itself discloses a failure in `ancillary-database-controls`; focused test success cannot override integrated suite failure.
- **IA-047-F3 — Medium — reference independence is limited.** The equipment-financing reference closely mirrors production scheduling and allocation logic. It is strong regression coverage but not independent authoritative financial correctness proof.
- **IA-047-F4 — Low — golden vectors need provenance and externally calculated expectations.** Values should identify derivation source, assumptions, and independent calculation provenance before being used as correctness evidence.

### PR #48 — infrastructure foundation

**Validation evidence:** shell syntax/Python compile passed; typecheck, lint, and secret scan passed at the exact head. No migrations or production activation were introduced.

- **IA-048-F1 — High — distinct database role validation is unsound.** `deploy/scripts/validate-environment.sh` compares complete URL strings rather than database role identity. A reproduced configuration using the same PostgreSQL user with different passwords passed validation even though runtime, migration, and backup credentials shared one role.
- **IA-048-F2 — High — backup execution does not itself enforce role separation.** `backup-database.sh` requires `BACKUP_DATABASE_URL` but can be invoked without first passing the validator, so direct invocation lacks the claimed isolation invariant.
- **IA-048-F3 — Medium — Terraform is a contract skeleton, not deployed infrastructure.** The module defines locals/environment contracts but no provider resources. It must not be represented as provisioned infrastructure.
- **IA-048-F4 — Medium — monitoring is undeclared intent rather than operating telemetry.** Alert definitions are provider-neutral and not deployed or validated against live infrastructure.
- **IA-048-F5 — Low — operational scripts need automated negative/positive test coverage.** Manual review and syntax checks are useful but insufficient for infrastructure acceptance.

### PR #49 — synthetic integration contracts

- **IA-049-F1 — Medium — contracts are mock-only synthetic interfaces.** They correctly fail closed outside development and expose `productionActivated: false` / `productionWritebackEnabled: false`, but they cannot prove provider compatibility or production behavior.
- **IA-049-F2 — Medium — idempotency is non-durable and non-atomic.** The in-memory development store is appropriate for a synthetic slice but cannot support real retry safety or cross-process integration correctness.
- **IA-049-F3 — Medium — contract validation is shallow in places.** Unsupported operations/entities fail closed, but cursor, limit, and record-envelope invariants need stronger validation before real provider adaptation.
- **IA-049-F4 — Low — the contracts do not yet align with the existing Datatruck lifecycle/evidence-lineage seam.** This is an integration-design gap, not an immediate synthetic-boundary violation.

### PR #50 — synthetic integration contract runner

**Validation evidence:** at exact head `7fe73c0`, combined integration tests passed 9/9, `validate:integration-contracts` passed, and typecheck/lint passed.

- **IA-050-F1 — High — exact-head artifact mismatch.** Reviewed exact head `7fe73c0` does not contain `lib/integrations/retry-executor.ts` or retry execution tests even though the current PR body describes them. Those belong to newer head `6319d637`. Exact-head evidence therefore does not support the PR's current claims.
- **IA-050-F2 — Medium — runner validates mocks against themselves.** Fixture-backed mocks exercising fixture-backed contracts prove deterministic contract execution, not provider behavior or compatibility.
- **IA-050-F3 — Medium — idempotency/retry evidence is development-only and non-durable.** It cannot support production write-back readiness.
- **IA-050-F4 — Low — exact-head review must be repeated at the actual head selected for integration.** `6319d637` or a later coordinator-approved head needs independent review before merge.

### PR #51 — operations readiness/scaling planning

**Validation evidence:** final exact head `7b89bd6` passed 13/13 focused tests, typecheck, lint, and production build; the build emitted `/operations`.

- **IA-051-F1 — Medium — no automated responsive/accessibility route coverage.** `/operations` is absent from the hardcoded responsive/axe management-route matrix.
- **IA-051-F2 — Low — zero-workload staffing capacity can render as raw `Infinity`.** This is mathematically understandable but operationally unclear.
- **IA-051-F3 — Low — target already satisfied at start is reported as month 1.** It should be represented as already-at-target/month 0.
- **IA-051-F4 — Low — bottleneck output reports one tied constraint.** Simultaneously binding onboarding/equipment/staffing constraints are not all surfaced.
- **IA-051-F5 — Boundary control — no persistence is acceptable only because the slice repeatedly disclaims evidentiary effect.** It must not close persistent acceptance-evidence, launch-gate, pilot-execution, or production-readiness requirements.

## Recommended integration order

This ordering assumes all branches are first rebased onto or topology-validated against `8ba5ac8`, with migration numbering controlled by the coordinator. Agent 3 ancillary linkage remains `0215`; Agent 7 SaaS remains `0216`–`0220`.

1. **PR #48 after correction** — fix database role-identity enforcement first because migration/runtime/backup credential separation affects the reliability of subsequent infrastructure and audit evidence.
2. **PR #42 after rebase** — integrate release-audit tooling early as measurement infrastructure, with no release-readiness claim.
3. **PR #49 after rebase** — acceptable as mock-only provider contract definitions if synthetic boundaries remain explicit.
4. **PR #50 only after exact-head refresh** — review the actual current head, likely `6319d637` or later, rather than integrating stale evidence for `7fe73c0`.
5. **PR #51 after rebase** — acceptable as a non-persistent synthetic planning/readiness slice.
6. **Ancillary `0215` financial-lineage redesign** — land before financial, settlement, portfolio, or lifecycle evidence is treated as current.
7. **PR #43 after redesign/rework** — align approval scope with the permission registry and implement governed revision lineage before integration.
8. **PR #44 after corrected PR #43** — rebase and rerun lifecycle twice; use only as synthetic reconciliation evidence.
9. **PR #45 after `0215` and reversal fix** — correct fixture resurrection/reversal behavior, then revalidate journal semantics.
10. **PR #47 after migration reconciliation and preferably after `0215`** — rebase onto the final financial topology and strengthen oracle independence before relying on vectors as financial assurance.

## Cross-cutting release blockers

1. Complete exact-head GitHub Actions or equivalent immutable CI evidence before authoritative release evidence can exist; queued/pending jobs are not completed evidence.
2. Rebase all active candidates onto `8ba5ac8` and rerun exact integrated-head validation.
3. Complete the ancillary `0215` financial-lineage redesign before relying on financial, settlement, portfolio, or lifecycle evidence.
4. Resolve migration numbering/governance hazards without opportunistically renumbering applied migrations.
5. Correct PR #48 database role separation before treating infrastructure/migration evidence as strong.
6. Complete contractor database least-privilege writes and immutable legal signing evidence before closing the legal/security boundary.
7. Keep all provider, lifecycle, performance, and operations evidence classified as synthetic until externally provisioned production-like validation and explicit management acceptance exist.
