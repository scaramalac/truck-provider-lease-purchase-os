# Independent assurance register

Status: rescued provenance edition; historical register preserved plus current-canon currency review  
Prepared by: ATLAS specification/docs lane, 2026-12-15  
Rescue source: unmerged PR #55 branch/head `e7ee76e91bcc178402370ac2ffda34b7d2ed83d5`, file `docs/INDEPENDENT_ASSURANCE_REGISTER.md`  
Prepared against integration branch `devin/phase11-ancillary-election-consent` at local pre-rescue head `b6d3f2a`; branch tips move frequently, so exact-current assurance requires rerunning the Phase-12 validation plan on the final commit.

## 1. Provenance and authority boundary

PR #55 contained the only copy of this register. CTO adjudication directed that the content be rescued, reviewed for currency, and committed to the integration line with provenance. This document performs that rescue.

The original PR #55 text is preserved verbatim in Appendix A. It is a point-in-time independent review written on 2026-12-12 by Agent 8. It is not current assurance. Do not use any verdict in Appendix A as a verdict about the present integration branch without checking the updated disposition table in section 3 and rerunning exact-commit evidence.

This document is not implementation approval, release approval, production authorization, legal approval, accounting approval, security certification, live-provider evidence, or management acceptance.

## 2. Currency review method

The rescue review used:

- PR #55 exact head `e7ee76e91bcc178402370ac2ffda34b7d2ed83d5`;
- Pat's open-PR stack fidelity audit in `lane-evidence/pat/pr-stack-disposition.md`;
- current migration files `0215`, `0221`, `0222`, `0224`–`0235` and absence of `0216`–`0220` in the current integration tree;
- current validation architecture in `scripts/release-candidate-audit.ts`, `.github/workflows/ci.yml`, and `docs/phase12-rc-validation-plan.md`;
- current counsel/legal posture in `docs/counsel-decision-matrix-rr026.md`;
- current operations boundary documents under `docs/runbooks/`;
- lane verification evidence filed under `lane-evidence/`.

No attempt was made to re-run the full validation battery for this documentation rescue. Therefore this is a currency/provenance review, not new independent behavioral verification.

## 3. Updated disposition of original register rows

| Original row | Current disposition | Currency review |
|---|---|---|
| IA-041 / PR #41 | **Superseded as a static baseline verdict; PR #41 is the live integration line.** | Pat found PR #41's head is the integration branch itself and the natural tracking vehicle. The old “prior baseline” framing is obsolete. |
| IA-042 / PR #42 release-audit tooling | **Content landed in evolved form; original verdict stale.** | Pat verified release-audit architecture exists on tip in evolved form. Current authoritative use is governed by `docs/phase12-rc-validation-plan.md`, not by the old PR head. |
| IA-043 / PR #43 Datatruck lifecycle import | **Original negative verdict is historical only.** | Current tree contains evolved Datatruck/import contract machinery and synthetic fixtures. Any present assurance must be measured at integration tip; do not rely on either approval or rejection of the stale PR head. |
| IA-044 / PR #44 lifecycle portfolio snapshots | **Superseded/contained per Pat.** | PR #44 was classified close-superseded. Portfolio/performance capabilities now require current-branch validation. |
| IA-045 / PR #45 performance settlement journals | **Original not-ready verdict cannot be carried forward as current fact.** | Settlement reversal/journal semantics have materially evolved, including ancillary lineage and purchase-payment linkage. Treat as requiring fresh exact-commit assurance if this surface is release-relevant. |
| IA-046 / PR #46 legal document/security boundary | **Partially absorbed and materially superseded; release residual persists in altered form.** | Later contractor signature write isolation, auth control-plane, scoped permission, legal workflow, and document-access work changed the topology. The broad conclusion—that legal/security boundary is not complete—remains directionally valid, but original findings are not a current checklist. |
| IA-047 / PR #47 golden financial vectors | **Merged/integrated in evolved form.** | `tests/unit/financial-assurance-golden.test.ts` and fixture infrastructure exist. Current evidence must be exact-commit CI and release-audit output. |
| IA-048 / PR #48 infrastructure/security operations | **Integrated only as synthetic/non-deploying skeleton.** | `infra/` and `deploy/` skeletons exist. Production infrastructure, monitoring, backup, credential, incident-response, and activation evidence remain blocked under acceptance controls. |
| IA-049 / PR #49 synthetic provider contracts | **Integrated as mock-only synthetic contracts.** | `lib/integrations/*` exists. Original boundary remains current: mock-only evidence cannot prove provider compatibility or production behavior. |
| IA-050 / PR #50 synthetic integration contract runner | **Integrated as synthetic validation.** | `scripts/validate-integration-contracts.ts` is now an RC gate. Pass criteria are synthetic contract correctness only. |
| IA-051 / PR #51 operations readiness/scaling planning | **Integrated as non-persistent planning/model evidence.** | `lib/operations/business-systems.ts` exists. It is readiness modeling, not operational approval. |
| IA-052 / PR #52 identity/document authorization correction | **Superseded by later auth/control-plane program.** | Current auth architecture includes `0225`–`0231` and related runtime conformance work. Original negative findings cannot be mapped mechanically; fresh assurance must inspect current forced-RLS/control-plane evidence. |
| IA-054 / PR #54 migration execution governance | **Partially superseded; important residual blockers remain.** | Current audit has migration manifests, hash comparison, distinct migration/runtime identity checks, CI repeatability, and hazard reporting. But numbering hazards still exist (`0181z`, `0204z`, gaps), approval/lock/external-history controls remain incomplete, and `RC_COMPLETE` cannot be claimed while those warnings are undispositioned. |
| IA-056 / PR #56 synthetic pilot operations drill | **Integrated as synthetic drill model.** | Pat verified `lib/operations/pilot-rollout.ts` byte-identical content landed. It remains non-persistent synthetic model evidence only. |
| IA-058 / PR #58 ancillary `0215` ledger-cycle lineage | **Integrated and original two high findings substantively addressed; exact-current verification still required.** | Current `0215` uses forced RLS with system/same-tenant management-only access, not anonymous non-contractor access. Current `0222` adds pass-through correction artifacts, classification snapshots, approval-chain validation, and reopening governance. Other original medium concerns should be treated as residuals until the current integrated implementation passes Phase-12 RC evidence. |
| IA-059 / PR #59 SaaS control-plane foundation | **Not present in current integration tree; do not treat as implemented.** | Current migrations skip `0216`–`0220`; no SaaS control-plane schema from that branch appears in the integration tip. Original positive boundary evidence is therefore not current implementation evidence. Any resurrection requires a fresh review and migration-numbering adjudication. |

## 4. Current cross-cutting assurance posture

The following items are the current assurance-relevant blockers/residuals identified during rescue. They supersede the old PR-centric blocker list.

1. **Legal execution remains uniformly blocked.** Current legal validation covers 49 documents, all execution-blocked and counsel-review-required. See `docs/counsel-decision-matrix-rr026.md`.
2. **FMCSA equity-capture/total forfeiture is top counsel exposure.** RR-026 CDM-001 controls whether purchase-credit forfeiture mechanics can ever be enforced.
3. **Worker classification and Equipment Group independence remain fact-dependent.** No machine validation can substitute for ownership/control evidence and counsel review.
4. **Conditional-sale/recharacterization, licensing, UCC, title, default, and state-variance questions remain open.**
5. **Carrier-controlled dispute mechanics require counsel fairness review.**
6. **Settlement machine/canon divergence exists:** the calculator still carries a security-escrow deduction path even though current canon says no security escrow is used. Operations runbook treats any nonzero use as a control exception; machine enforcement should close this before production settlement issuance.
7. **P0-6 protected-floor waterfall is not yet fully machine-enforced.** Document canon and settlement machinery are not identical until ordering/floor/recoupment controls are implemented and verified.
8. **Migration governance remains incomplete for release completion.** Duplicate/nonstandard numbering hazards and missing approval/lock/external-history controls must be dispositioned.
9. **Gate-C scanner assurance is not absolute.** Viktor's red-team evidence documents exploitable scanner blind spots; scanner output must include positive controls, exact pinned input, and documented limitations. The scrub-inventory scanner specification now requires fail-closed positive controls and coverage-gap treatment.
10. **PR #36 residue remains coordinator-adjudication material.** Pat identified organization-scoped versus global invitation uniqueness as the only potentially semantic unmerged residue in the open PR stack.
11. **All provider/integration evidence remains synthetic/mock/fixture-backed.** No live provider compatibility, production write-back, or production integration reliance is authorized.
12. **Performance evidence remains smoke-level unless the full fleet-scale matrix is run.** The RC plan requires explicit warning disposition before completion claims.
13. **Production security and incident-response readiness remain unproven.** `ACC-SEC-001` still requires production security review, access provisioning, malware scanning validation, monitoring/alerting evidence, and incident-response owner.
14. **Public/private repository exposure and future export controls require governance.** Public artifact scans must pass, but a pass does not erase prior public exposure or authorize export of sensitive content.

## 5. Current evidence hierarchy

Use the current hierarchy rather than Appendix A's older PR-specific hierarchy:

1. exact-commit GitHub Actions artifact passing the gates in `docs/phase12-rc-validation-plan.md`;
2. release-candidate audit JSON/Markdown plus artifact manifest from the same run;
3. pinned Gate-C scanner artifact with positive controls and reproducibility evidence;
4. runtime conformance artifact with verdict `pass` and non-vacuous controls;
5. lifecycle, backup/restore, audit-chain, legal-validation, integration-contract, and performance artifacts generated on the same commit;
6. focused unit/E2E evidence as supporting, not standalone, proof;
7. lane-evidence memos as review context only unless tied to exact commit and independently verified.

## 6. Rescue decision record

- **Decision:** rescue the PR #55 register.
- **Reason:** it is the only consolidated independent-assurance artifact for the PR #41–#59 era and documents important evidence-classification discipline.
- **Currency outcome:** preserved as historical appendix; current dispositions added; original verdicts must not be cited as current truth.
- **Follow-up required:** if an independent assurance lane continues, future rows should be keyed to exact current integration commits and current Phase-12/RR-026 gates rather than stale PR numbers alone.

---

## Appendix A — Rescued PR #55 register, verbatim historical text

The following is the complete rescued file from PR #55 head `e7ee76e91bcc178402370ac2ffda34b7d2ed83d5`. It is verbatim historical content, including stale baseline references, stale PR statuses, stale migration assignments, and verdicts that may no longer describe the integration branch. It is preserved for provenance only.

# Independent assurance register

Status: independent review register; not implementation approval, release approval, production authorization, legal approval, accounting approval, or management acceptance.

Prepared by Agent 8 — Independent Assurance Engineer. The author did not implement the reviewed application changes and must not approve this register's own pull request. Verdicts are point-in-time assessments of exact commits, current as of 2026-12-12 unless a newer coordinator-approved head supersedes them.

## Controlled baseline and evidence status

- Required integration baseline: `8ba5ac8d9dbdb305c01981897802660890da84b0`, the merge preserving PR #46 exact head `b4449b5c4d0757e4e0c5e50d781c13ea019414cc` on prior baseline `0e00a13de73adb67287a66451a094a1b6e9596de`.
- Migration assignments: ancillary ledger-cycle linkage is `0215`; SaaS control-plane migrations are `0216`–`0220`; `0210` is permanently unused and backfill-prohibited.
- CI evidence is commit-specific. PR #58 exact head `30c591166edba230aafa6ba61de6560a424edab5` now has authoritative GitHub Actions validate PASS. Other exact heads still require completed exact-head CI before authoritative integrated evidence exists; queued/pending jobs are not completed evidence.
- The baseline settlement-reversal E2E failure observed on pre-`0215` branches is the known ancillary reversal defect. It is not, by itself, evidence of a regression in unrelated documentation or migration-governance PRs.

## Evidence classification

- **Authoritative evidence:** immutable CI artifacts bound to the final integrated checkout, workflow run/attempt, exact migration manifest, and successful required workflow outcomes.
- **Provisional exact-head evidence:** locally reproduced typecheck, lint, unit, browser, lifecycle, performance, or build validation at a named commit. Useful for integration triage, not release approval.
- **Synthetic behavioral evidence:** deterministic fixture, mock-provider, lifecycle-simulation, or operations-model evidence. It can prove synthetic behavior but cannot prove live provider compatibility, real financial correctness, legal validity, production operations, or management acceptance.
- **Implementation claims:** code existence, static inventory coverage, or test references. These require behavioral evidence before requirements can be treated as verified.

## Severity scale

- **Critical:** unsafe or misleading evidence that could authorize production, financial, legal, or security outcomes without a valid control.
- **High:** integration must not proceed as claimed until corrected or explicitly narrowed; substantial control, lifecycle, or topology failure.
- **Medium:** integration may proceed only as a bounded incremental slice; material assurance or correctness gap remains open.
- **Low:** quality, clarity, or edge-case gap that should be corrected but does not control the integration decision.

## Current-head register

| ID | PR / exact head | Owner lane | Independent verdict | Highest severity | Required disposition |
|---|---|---|---|---|---|
| IA-041 | PR #41 / `0e00a13de73adb67287a66451a094a1b6e9596de` | Ancillary consent / evidence primitives | Accepted into prior baseline; not independently revalidated end-to-end here | Medium | Preserve as baseline only; do not treat synthetic ancillary behavior as production or legal approval |
| IA-042 | PR #42 / `2254cb255e2f9e71c6c5f95019a8fe0644ce4187` | Release-audit tooling | Conditionally useful as measurement tooling only; stale topology | Medium | Rebase before any integration; regenerate audit evidence after every material merge, especially `0215` |
| IA-043 | PR #43 / stale reviewed artifact `b6966f98c7061888a038bc8a5c5c01d9e5fd0501`; coordinator-observed current head `c5d7f81` | Datatruck lifecycle import | Not integration-ready | High | Rework after `0215`; align approval scope; implement approved revision lineage; review the actual current head |
| IA-044 | PR #44 / `7a24ab7262b382eb8a4e603c4d54f0af77ebdbd9` | Lifecycle portfolio snapshots | Not independently integration-ready now | Medium | Rebase after corrected PR #43 and `0215`; treat as synthetic reconciliation evidence only |
| IA-045 | PR #45 / `b4297ba3c7d56fb146a24d7a553ea5bebb4bc8ea` | Performance settlement journals | Not integration-ready | High | Fix reversal/reseed resurrection and revalidate journal semantics after `0215` |
| IA-046 | PR #46 / `b4449b5c4d0757e4e0c5e50d781c13ea019414cc` | Legal document/security boundary | Integrated in `8ba5ac8` as bounded hardening; not boundary completion | High release residual | Carry contractor least-privilege and immutable signing-evidence residuals as release blockers |
| IA-047 | PR #47 / `d42c61b6b6bdd37b88a984509afe7b0a3ebbfe9d` | Golden financial vectors | Not integration-ready at reviewed head | High | Reconcile topology after final `0215` migration lane and strengthen independent oracle provenance |
| IA-048 | PR #48 / `8f3fee0cf892344fa583753be2a18248bb5613dd` | Infrastructure/security operations | Conditionally integration-ready as a synthetic infrastructure skeleton | Medium | May integrate as non-deployed skeleton after exact-head CI; do not treat as production infrastructure readiness |
| IA-049 | PR #49 / `5932ef1a67876962cb982f71557cf6d6cad4564d` | Synthetic provider contracts | Conditionally integration-ready as mock-only contracts | Medium | May integrate after exact-head CI; never use as provider compatibility or production write-back evidence |
| IA-050 | PR #50 / `24740121ad4bae912ab6739bda48e8ad18be383a` | Synthetic contract runner | Conditionally integration-ready as a synthetic runner slice | Medium | May integrate after exact-head CI; keep evidence limited to deterministic fixture-backed contract exercise |
| IA-051 | PR #51 / `5689263f4fc684f24642cc5abf1eba13806d99de` | Operations readiness/scaling model | Conditionally integration-ready as non-persistent synthetic planning/readiness slice | Low | May integrate after exact-head CI; must not close persistent acceptance, launch-gate, pilot-execution, or production-readiness requirements |
| IA-052 | PR #52 / `145505bc53c334fef02c8c5cb755f991f2f0637c` | Identity/document authorization | Conditionally integration-ready as a narrow security-boundary correction | Medium | May integrate after normal CI; do not represent as complete identity-token tenancy or database least-privilege completion |
| IA-054 | PR #54 / `d3bcdde27a7d5ce10c8f2d9438b404126394cfce` | Migration execution governance | Conditionally integration-ready after documentation-only doctrine clarification | Medium | State z-suffix bootstrap/forward-repair doctrine and narrow migration immutability to governance plus runner drift detection; exact-head CI still required |
| IA-056 | PR #56 / `70c28cac55ea58b0f130d7d69b7b0d55bdbdf057` | Synthetic pilot operations drill | Conditionally integration-ready after PR #51 as a pure model slice | Low | May integrate after PR #51 and exact-head CI; preserve synthetic/non-authorization boundary |
| IA-058 | PR #58 / `30c591166edba230aafa6ba61de6560a424edab5` | Ancillary `0215` ledger-cycle lineage | Not acceptable as-is despite authoritative CI PASS | High | Correct anonymous actor RLS before first integration; tighten or explicitly narrow pass-through reopening invariant before relying on `0215` |
| IA-059 | PR #59 / `6a7607e414673510e09b224f9349023375b9fa12` | SaaS control-plane foundation | Not integration-ready | High | Must follow corrected `0215`; rebase, make activation references immutable/evidence-bound, fix duplicate retry at monthly usage limit, and rerun exact-head validation |

## Principal findings by current head

### PR #48 — infrastructure foundation

Validation independently reproduced at `8f3fee0`: focused environment-validation tests 9/9, typecheck, lint, shell syntax, and Python compilation passed. The prior blocking defect is corrected: database role identity is parsed from URL user identity rather than password-bearing URL strings, and direct backup execution fails closed without proof of runtime-role separation.

- **IA-048-F1 — Medium — validator does not require `BACKUP_DATABASE_URL` even though the architecture treats it as part of every deployable environment.** Backup execution itself fails closed, but environment validation can pass an incomplete backup-capable environment.
- **IA-048-F2 — Medium — Terraform and monitoring remain non-deployed intent.** No provider resources or operating telemetry exist.
- **IA-048-F3 — Medium release residual — runtime privilege design remains broad.** The documentation transparently identifies broad table-write grants, blanket function execution, and mutable database-level environment identity as unresolved production-release blockers.
- **IA-048-F4 — Boundary — acceptable only as a synthetic/non-deploying skeleton.** It does not purchase, provision, deploy, activate production, or issue credentials.

### PR #49 — synthetic provider contracts

Validation independently reproduced at `5932ef1`: focused tests 10/10, typecheck, and lint passed. Retryable failures are no longer memoized, while successful same-key operations replay and conflicting key reuse rejects.

- **IA-049-F1 — Medium — contracts are mock-only synthetic interfaces.** They correctly fail closed outside development and cannot prove provider compatibility.
- **IA-049-F2 — Medium — idempotency is non-durable and process-local.** The lock/store contract documents the required real-adapter mutual-exclusion behavior, but the current implementation is development-only.
- **IA-049-F3 — Low — validation remains shallow for cursor, limit, and envelope invariants.** This is acceptable for synthetic mocks but insufficient for real adapters.

### PR #50 — synthetic integration contract runner

Validation independently reproduced at `2474012`: `validate:integration-contracts` passed, combined focused tests 13/13 passed, and typecheck/lint passed. This head contains PR #49 `5932ef1`; the earlier exact-head artifact mismatch no longer applies.

- **IA-050-F1 — Medium — runner validates fixture-backed mocks against themselves.** It proves deterministic synthetic contract exercise, not provider behavior, production connectivity, or authoritative reconciliation.
- **IA-050-F2 — Low — reconciliation checks bypass the retry/idempotency wrapper used for pull/push.** Coverage is therefore narrower than the generic operation contract.
- **IA-050-F3 — Low — retry behavior is bounded and tested, but mock-only.** It must not be represented as production integration resilience evidence.

### PR #51 — operations readiness/scaling planning

Validation independently reproduced at `5689263`: focused operations tests 14/14, typecheck, and lint passed. `/operations` is now in the responsive/axe matrix, and uncapped staffing capacity no longer renders as raw `Infinity`.

- **IA-051-F1 — Low — target already satisfied at projection start is reported as month 1 rather than already-at-target/month 0.**
- **IA-051-F2 — Low — tied bottlenecks still surface only one constraint.**
- **IA-051-F3 — Boundary — no persistence is acceptable only because the slice repeatedly disclaims evidentiary effect.**

### PR #52 — identity/document authorization correction

Validation independently reproduced at `145505b`: full Vitest 348/348 passed, typecheck and lint passed; the baseline PR #46 tree independently passed 344/344. The claimant's two full-suite failures were not reproducible and are therefore not deterministic baseline or branch failures in this environment.

- **IA-052-F1 — Medium — management provenance is negative role exclusion.** `role_code <> 'contractor'` treats any future non-contractor role as management provenance.
- **IA-052-F2 — Medium — sibling-invitation revocation may be practically dead code.** Existing uniqueness/status triggers already prevent most states the new revocation targets; direct behavioral proof is weak.
- **IA-052-F3 — Low — document tests mock session/context composition.** They exercise real database scoping after mocks but not the complete browser/server-action authorization path.
- **IA-052-F4 — Boundary — anonymous remains broad within generic tenant RLS policies.** Rebinding from system to organization-scoped anonymous is an improvement, not fine-grained least privilege.

### PR #54 — migration execution governance

Validation independently reproduced at predecessor `b60ed19`: focused migration-runner tests 11/11 passed. Current `d3bcdde` contains documentation/environment-template corrections only; runner logic is unchanged, so that evidence remains applicable but exact-head CI is still required. The head correctly documents `0210` as permanently unused/backfill-prohibited and now requires explicit `MIGRATION_DATABASE_URL` in local/staging/production templates and README setup.

- **IA-054-F1 — Medium doctrine decision — z-suffix migrations must be defined as bootstrap-only historical anomalies.** The actual `0181z` file postdates `0182`; silently applying it after the high-water mark would violate monotonic governance and would not undo data already swept under the old transition function. The runner should continue to fail closed. Databases already past the identifier need a canonical forward corrective migration or governed restore/rebuild, and the documentation should state that explicitly.
- **IA-054-F2 — Medium scope boundary — migration immutability is governance plus runner drift detection, not database-enforced immutability.** Hash mismatch, missing file, duplicate identifier, and backfill validations are real, but they do not prove runtime roles cannot alter migration history. Database enforcement belongs in a separate migration-controlled hardening lane; strong evidence also requires externally anchored CI/manifest lineage because the migration owner can bypass ordinary database controls.
- **IA-054-F3 — Medium — tests do not prove concurrent locking, SQL rollback behavior, distinct-role enforcement, runtime tamper resistance, or actual legacy upgrade repair.** These are acceptable follow-up hardening gaps if the documentation does not overclaim them.
- **Resolved — operational environment conflict.** Current `d3bcdde` explicitly requires `MIGRATION_DATABASE_URL` and states runtime `DATABASE_URL` is never a migration fallback.
- **Resolved — `0210` governance ambiguity.** The migration identifier is explicitly a permanent documented gap.

### PR #56 — synthetic pilot operations drill

Validation independently reproduced at `70c28ca`: operations focused suites 35/35 passed, typecheck and lint passed. The model is deterministic and explicitly synthetic/non-authorizing.

- **IA-056-F1 — Low — event timestamps are format-validated but not monotonic.** Evidence or completion can carry timestamps earlier than start without rejection.
- **IA-056-F2 — Low — wave-3 exit checks are unreachable.** The terminal no-next-wave return occurs before the wave-3 stability/feedback/counsel checks.
- **IA-056-F3 — Boundary — no persistence or UI wiring exists.** This is acceptable only as a drill model and must not be treated as operational evidence.

### PR #58 — ancillary `0215` ledger-cycle lineage

Evidence at `30c5911` is now strong but incomplete: authoritative GitHub Actions validate PASS; independent local validation reproduced migration application, focused ancillary tests 15/15, full Vitest 346/346, typecheck/lint, and two lifecycle replays. The design substantively resolves the repeat-settlement blocker at the application layer: first convenience columns remain immutable, cyclic typed links distinguish repeated settlement/journal cycles, shared recognition journals reverse once, and pass-through cycles can repeat without fabricating recognition journals.

- **IA-058-F1 — High pre-integration — anonymous actors can read and insert append-only ledger lineage.** The RLS policy allows every non-contractor actor. Because rows are immutable and influence future cycle/reversal behavior, this must be corrected in `0215` before first integration.
- **IA-058-F2 — High decision required — pass-through reopening lacks database-verified reversal/correction lineage.** The schema correctly avoids requiring nonexistent recognition-journal reversals for pass-through charges, but direct SQL can reopen them without linking the main settlement reversal or another immutable correction artifact. Either tighten `0215` before integration or explicitly narrow the accepted invariant to recognition-journal-bearing cycles only, with pass-through integrity as a high-priority follow-up before production/evidence reliance.
- **IA-058-F3 — Medium — populated-backfill integrity is plausible but not independently proven.** The backfill shape is coherent, but conflict suppression and absence of count reconciliation leave room for silent partial pre-existing content.
- **IA-058-F4 — Medium — reversal-link validation is conditional.** A reversal link requires same-cycle original journal linkage only when a same-cycle settlement link exists.
- **IA-058-F5 — Medium — contractor correction semantics are implicit.** Reissue statements use source-reference suffixes rather than explicit `corrects_statement_id` or contractor-visible cycle explanation.
- **IA-058-F6 — Medium operational — runtime grants for new tables remain an external procedure.** Validation depends on grants being reapplied after migrations.

### PR #59 — SaaS control-plane foundation

Validation independently reproduced at `6a7607e`: migrations `0216`–`0220` applied after `0215`, focused SaaS tests 3/3 passed, typecheck and lint passed. A full local run was not valid integrated evidence because the PR tree intentionally lacks `0215` while the local database already contained it; that mismatch confirms the ordering constraint rather than proving a PR #59 code failure.

- **IA-059-F1 — High — topology dependency is unsatisfied.** PR #59 cannot precede corrected/integrated `0215`; it must be rebased and revalidated afterward.
- **IA-059-F2 — High — commercial activation references are mutable after activation.** Non-status subscription updates can overwrite activation references and other lifecycle fields without controlled system authority; the TypeScript helper also permits later non-null references to overwrite earlier ones. This undermines the explicit activation-reference evidence claim.
- **IA-059-F3 — Medium — duplicate usage retry fails at the monthly limit.** The `BEFORE INSERT` volume trigger rejects before idempotency conflict resolution, so exact same-key retries fail once the month is at limit instead of returning the existing duplicate.
- **IA-059-F4 — Medium — activation references are weak evidence objects.** They are free text, non-unique, and not tied to approval-event or evidence artifact lineage.
- **IA-059-F5 — Medium — onboarding events are append-only but low-probative-value.** They store caller-supplied payload hashes without canonical payload or prior/next state digests.
- **IA-059-F6 — Medium — mutable control-plane state lacks database-level revision history.** Application audit hooks do not constrain direct SQL.
- **IA-059-F7 — Medium — `max` aggregation metering is untested.** Focused tests cover sum-style usage and concurrency but not contractor/storage max semantics.
- **Positive boundary evidence:** tenant isolation uses positive system/same-tenant management policies; payment processing is schema-disabled; provider-controlled configuration, subscription/onboarding state machines, append-only usage events, and conflicting-key rejection are real controls.

## Recommended integration order

This order assumes coordinator-controlled migration numbering, exact-head CI completion, and no representation of synthetic evidence as production evidence.

1. **PR #48 `8f3fee0`** — acceptable first as a non-deploying infrastructure skeleton; operational hardening remains follow-up/release-blocker work.
2. **PR #49 `5932ef1` → PR #50 `2474012`** — integrate as mock-only contract foundations/runner, preserving synthetic boundaries.
3. **PR #51 `5689263` → PR #56 `70c28ca`** — integrate as non-persistent synthetic planning/drill models.
4. **PR #52 `145505b`** — integrate when convenient as a narrow security correction after CI.
5. **PR #54 `d3bcdde`** — integrate after the documentation-only doctrine clarification; do not treat runner validation as database-enforced immutability.
6. **PR #58 `30c5911` or successor** — correct RLS and resolve the pass-through invariant before integrating `0215`; this remains the financial critical path.
7. **PR #59 `6a7607e` successor** — rebase after `0215`, correct activation/metering defects, then validate `0216`–`0220`.
8. **PR #42 after rebase** — integrate release-audit tooling as measurement only once the financial topology is stable enough for useful output.
9. **PR #43 → PR #44 → PR #45 → PR #47** — rework/rebase after `0215`; none is currently suitable for integration as authoritative financial/lifecycle evidence.

## Cross-cutting release blockers

1. Complete exact-head CI for every integration candidate; PR #58's pass is commit-specific and does not authorize other heads.
2. Correct `0215` ledger-link RLS before first integration because append-only lineage cannot be safely rewritten afterward.
3. Resolve the pass-through reopening invariant explicitly before treating ancillary ledger lineage as authoritative.
4. Rebase PR #59 after `0215` and correct activation-reference immutability/evidence binding plus metering idempotency-at-limit behavior.
5. Document z-suffix bootstrap/forward-repair doctrine and keep database-level migration-history hardening in a separate migration-controlled lane before relying on migration governance.
6. Complete contractor database least-privilege writes and immutable legal signing capture evidence before closing the legal/security boundary.
7. Keep provider, lifecycle, performance, portfolio, operations, infrastructure, and SaaS control-plane evidence classified as synthetic until externally provisioned production-like validation and explicit management acceptance exist.
