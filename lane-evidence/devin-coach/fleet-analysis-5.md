# Devin Coach fleet analysis 5 — V5 merge train, validation-risk doctrine, and G0 consolidation throughput

Primary observed-through integration commit: `633e128` (`lane-evidence(qa): close seed and v5 fixture validation`, committed `2026-12-17T03:37:58Z`). A publication-window update extends selected material findings through `c72b234` (`lane-evidence(pluto): close scriptevidence transformer residuals`, committed `2026-12-17T04:12:24Z`).
External GitHub/API workflow-cost measurements are bounded to approximately `2026-12-17T04:03Z`; open-PR state was last rechecked at `2026-12-17T03:46:22Z`. The train and canon are moving quickly, so every queue/status statement below is a timestamped observation rather than durable state.
Status: fleet-process observation evidence only. This is not production, legal, accounting, security-certification, migration-steward, or release authorization. Devin Coach does not edit application code.

## 0. Method and posture

This cycle covers the post-silence V5 resume window `7f33a19..633e128`, the merge train from PR #2 through consolidation PR #140, and the freeze/certification preparation canon that developed concurrently. Measurements were recomputed locally or collected through read-only GitHub API queries; exact commands and outputs are preserved in `lane-evidence/devin-coach/fleet-analysis-5-reproduction.md`. No database, browser, server, build, destructive git operation, or application mutation was used.

A necessary precision distinction runs through the whole report:

- **Intermediate integration truth** means the train merged content into `main`; it does not mean release correctness.
- **Machine-verified evidence** means exact-run/job/status data, live catalog/runtime proof, byte/tree/parent comparisons, or validator probes.
- **Certification evidence** means exact final-candidate execution under the future integrated-validation gate. No such certification exists in this window.

## 1. Executive findings

1. **The consolidation throughput objective was achieved.** `main` advanced through 33 first-parent merge events in about 126.8 minutes: chain positions #2–#34 plus consolidation PR #140. PR #35 was merged into its cascade base rather than directly into `main`; #36–#40 were closed unmerged after their content was consolidated into #140. The open-PR set fell from 48 in Noe's `00:05` inventory to 10 at both the `02:25` and `03:46` measurements, leaving #41 and the nine orphan PRs. The train integrated 192 commits touching 378 files, about 28,203 insertions and 871 deletions relative to pre-train `main`. This is a real coordination/throughput success after the multi-day stall.
2. **The result is not certifiable and canon does not claim that it is.** Current observed `main` tip `f1ee133` has exact validation **failed** at the unit-test step. It carries duplicate canonical migration ID `0136` files. CTO doctrine explicitly treats intermediate `main` as an integration surface, not a release artifact; final exact integrated validation remains mandatory. Any future summary that rounds “train completed” into “release candidate ready” would be verification theater.
3. **CTO doctrine changed openly under escalation; this is not evidence laundering.** Noe and Pluto first treated non-fast-forward rewrites and validation-overrun as impermissible. CTO then ruled that owner-directed throughput controlled, intermediate positions were non-certifying, semantic-rebase risk was accepted, and only completed failures halted the train (`lane-evidence/cto/merge-train-doctrine-ruling-2026-12-17.md:6-13`, `lane-evidence/cto/merge-train-validation-gating-addendum-2026-12-17.md:5-13`). That is a legitimate explicit risk posture only because the final exact-candidate gate is mandatory and unmoved.
4. **Machine tripwires caught real integration defects.** The duplicate `0136` migration collision and migration-list drift produced exact `main` CI failures at `9cc70e2` and `f1ee133`; both failed in the `Run npm run test` step. The failure was not hidden by patch-equivalence or throughput pressure. This is machine verification working.
5. **The implementation critical path became canon-visible in a rapid wave after the initial observation anchor.** At `e09bd51` there was still no `0248` and no Arsen/Atlas output. By `633e128`, 43 minutes later, migration `0248`, portal arithmetic repair, integrated-validation machinery, SECDEF probes, QA fixture infrastructure, and Atlas scriptEvidence transformer work had landed. This does not prove the lanes were idle earlier; it proves the control plane had a publication/visibility lag and then unblocked quickly.
6. **The escrow dead binding is now repaired on integration and independently verified, but final certification remains open.** Arsen's `0248` guarded rename landed at `03:27`; Gino closed regression-watch item 1 after DDL verification, and Noe independently verified a fresh chain plus 4/4 live probe pass within about ten minutes (`lane-evidence/gino/escrow-binding-repair-verification.md:3-13`, `lane-evidence/noe/0248-independent-fresh-chain-verification-2026-12-17.md:3-21`). In the publication window, Angel independently live-fired rename/idempotency/drift behavior on a scratch clone and Noe hardened the proof to exact constraint definition plus exactly-two catch bindings; Pluto closed those hardening residuals while preserving binding-UAT race scope (`lane-evidence/angel/rc-7f33a19f-pin-corroboration.md:72-91`, `lane-evidence/noe/0248-proof-hardening-exact-definition-two-site-pin-2026-12-17.md:5-21`, `lane-evidence/pluto/escrow-0248-repair-methodology-review-2026-12-17.md:54-61`). Final exact-candidate validation still needs fresh heavy validation, Viktor's assigned verification, re-pin, and binding UAT.
7. **The remaining independent-review debt is narrow but real: PR27.** PR #27 was merged 32 seconds after Viktor pushed the resolution and before any Angel independent-verdict artifact is visible in canon. Angel has since closed the orphan-adjudication and pin-defect verification debts and corroborated Atlas readiness, but through publication-window tip `90f90a3` there is still no Angel PR27 verdict.
8. **Validation cost is still increasing with commit velocity.** In the expanded `00:00–03:40 UTC` window, the repository triggered 588 workflow runs: 469 `ci` and 119 `evidence-scan`; 467 push-triggered and 121 pull-request-triggered. The integration branch alone accounted for 240 runs. The 469 completed `ci` runs accumulated about 8,696.8 created-to-updated minutes (about 145 wall-hours including queue time), mean 18.54 minutes. A publication-window API page at `04:03Z` contained 100 workflow runs created just since `03:19:18Z` — 51 `ci` and 49 `evidence-scan` — confirming the high-frequency pattern continued. Most of the increase after `02:30` is integration-branch evidence/machinery commit throughput, not additional `main` validation.
9. **Coordination centralization decreased but remains material.** Since full silence ended, integration gained 135 commits and about 15,133 insertions in 4h01. In the `00:00–03:37` window there were 125 commits; subject-classified counts were Noe 54 (43.2%), Pluto 20, CTO 10, with implementation output from Arsen, Release Tester, QA, Security/code-health, portal/product, and Atlas. Fifteen post-silence commits touched non-`lane-evidence` paths. This is no longer pure prose canon, but Noe/Pluto remain the dominant control-plane lanes.
10. **Host saturation is now a first-order cost/throughput constraint.** Atlas machine-measured 70–105 second server boots against a 15-second attestation deadline under 100% CPU/22 node processes and correctly refused to substitute stale attestation (`lane-evidence/atlas/freeze-execution-resource-blocker-2026-12-17.md:14-21`). Angel independently corroborated readiness and host saturation. CTO ruled heavy validation belongs on cloud sessions and that lane-host timeouts are inconclusive, never passes or product failures (`lane-evidence/cto/heavy-validation-placement-ruling-2026-12-17.md:3-9`). The ruling also says Coach coordinates the validation-quiet window; that is a new control-plane responsibility for this lane.
11. **The convergence problem is semantic and migration-historical, not merely evidence extraction.** Noe's integration→main machine merge input, pinned to integration product state through `a198788`, finds 8 textual conflicts, 13 textually clean both-sided overlaps requiring semantic review, and main-only hardening such as `terminal_duplicate` absent from integration (`lane-evidence/noe/integration-main-conflict-disposition-input-2026-12-17.md:5-8`, `lane-evidence/noe/integration-main-conflict-disposition-input-2026-12-17.md:22-29`). Later repair/machinery commits require the same map to be refreshed before execution. Code-health additionally found three shared-migration blob divergences: `0027`, `0138`, and `0140` differ between main and integration, so filename-level convergence is not enough (`lane-evidence/code-health/merge-train-hygiene-baseline-2026-12-17.md:26-42`).
12. **Evidence custody now has an explicit owner/CTO doctrine.** CTO ruled that converged `main` is product-only: no `lane-evidence/` tree content, exact pre-merge integration tip preserved as immutable evidence ref, integration retained as merge parent for provenance, and every non-evidence path machine-verified as exact or adjudicated (`lane-evidence/cto/main-surface-doctrine-ruling-2026-12-17.md:3-6`). This resolves the policy question; execution machinery is now the risk.
13. **The final integrated-validation gate has begun landing as real machinery.** Release Tester delivered a 31-probe manifest/evaluator increment; Pluto reproduced multiple fail-open machinery residuals, Noe repaired them, and Pluto independently re-probed closure. In the publication window the evaluator gained external candidate SHA/tree inputs, inconclusive-as-non-evidence semantics, evidence-side registry/matrix drift comparison, and a product/evidence dependency scanner; however collector/executor, CLI/CI binding, authority-bound checkout/ancestry provenance, certification enforcement wiring, RC-G24 integration, and exact-candidate execution remain open (`lane-evidence/release-tester/integrated-validation-machinery-impl-1.md:10-38`, `lane-evidence/noe/integrated-validation-external-candidate-binding-2026-12-17.md:5-25`, `lane-evidence/pluto/integrated-validation-external-candidate-binding-residual-2026-12-17.md:35-70`, `lane-evidence/noe/product-evidence-boundary-repair-2026-12-17.md:5-28`). This is the correct implementation pattern: machinery first, adversarial residual reproduction, repair, re-probe.
14. **Overclaims are still appearing, but independent review is catching them quickly.** Gate-C's commit subject said the scanner blind spot was closed; Pluto reproduced non-object-literal input and helper-aliasing evasions, code-health repaired those classes, and Pluto's re-probe confirmed the original shapes now fail while finding deeper mutable-module-const and dynamic-evaluation residuals (`lane-evidence/noe/gate-c-scanner-closure-status-correction-2026-12-17.md:5-23`, `lane-evidence/pluto/gate-c-parameter-matrix-residual-review-2026-12-17.md:100-146`). Atlas's scriptEvidence emitter went through the same loop and now satisfies transformer-level E1–E6/SE-R1/SE-R2 concerns in synthetic re-probe, with assembler/validator execution still open (`lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md:167-192`). The fleet's adversarial review loop is functioning; the lesson is to stop writing closure claims ahead of independent negative controls.
15. **The first concrete duplicate-work collision of the publication window is registry integrity drift, not application logic.** Noe and Viktor both repaired the same portal Gate-C registration gap within minutes and chose the same `scan-369`/`scan-370` ids, leaving duplicate registry entries with divergent provenance at the publication anchor. The validator lacked a uniqueness control (`scripts/gate-c-evidence-registry.ts:7105-7185`). This is low-severity because the file/line/hash pairs agree, but it is exactly the class of duplicate-work collision that machine registry invariants should make impossible.

## 2. Merge-train throughput and current state

### Mechanical timeline

- `00:00:49Z`–`00:04:31Z`: #2, #3, #5, #6, #7, #8, #9 merged in under four minutes.
- `00:25:21Z`–`00:37:35Z`: rewritten/restacked #10–#26 merged rapidly.
- `01:10:24Z`: #27 merged after Viktor's conflict-resolution commit.
- `01:22:03Z`–`01:33:40Z`: #28–#34 merged.
- `01:31:34Z`: #35 was merged into its chained base branch, not directly into `main`.
- `02:07:36Z`: consolidation PR #140 merged the downstream cascade/#36–#40 tail into `main`.

The exact first-parent timeline is reproduced in the reproduction appendix. Throughput is unambiguous: 33 first-parent `main` merge events in about 2.11 hours. The open-PR count dropped from 48 in the initial inventory to 10. The remaining open set at `03:46` was #41 plus orphans #42, #44, #55, #72, #77, #105, #114, #132, and #136.

### Consolidation is not new product authoring

The 192 commits integrated into `main` were mostly pre-existing branch content being consolidated, not newly authored implementation during the train window. This distinction matters for cost/throughput accounting. The train produced high **integration throughput**; it did not by itself advance the remaining freeze-critical repair, migration-canon execution, binding RC execution, or final convergence. The later integration-branch implementation wave is separate new work and should not be conflated with train throughput.

### Validation state at observed tip

At `03:44` the observed `main` tip remained `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` (#140). Its exact push validation run `49956592017` completed failure at `02:11:30Z`; the failed job was `validate`, failed step 21 `Run npm run test`. Prior exact `main` failure `49951668898` at `9cc70e2` had the same failed step. These are machine facts independent of narrative canon.

Current `main` migration inventory at the same ref: 159 files, maximum numeric prefix 158, duplicate canonical prefix `136` with both `0136_legal_audit_export_event_index.sql` and `0136_signature_envelope_document_immutability.sql`. Integration canon at `633e128` has 242 migration files through `0248`, contains neither `0136` variant, and now does contain `0248_posting_batches_source_unique_constraint_rename.sql`. Thus `main` and integration are not merely ordered differently; they embody migration-canon divergence whose adjudication is decided but not yet executed.

## 3. Verification theater vs machine-verified evidence

### Dead escrow constraint binding: correction loop reached repair verification

The escrow dead-binding sequence remains the cleanest example of machine verification defeating theater:

1. `fb87ca4` was initially treated as a repair and carried a source-string test pin.
2. Gino's light static PASS verified the presence/shape of the mapping but not runtime firing. Angel explicitly characterized that class as presence-not-correctness (`lane-evidence/angel/queue4-continuous-verification.md:602-608`).
3. Angel mechanically showed zero `db/` occurrences of `posting_batches_source_unique` and the catalog-proven real name (`lane-evidence/angel/rc-7f33a19f-pin-corroboration.md:18-27`).
4. Viktor forced a real duplicate insert and observed `constraint=posting_batches_organization_id_legal_entity_id_source_type_key`, proving neither catch can fire (`lane-evidence/viktor/rc-pin-7f33a19-verification/VERDICT-7f33a19f.md:44-60`).
5. Alva demonstrated the same behavior against a fresh scratch schema and showed the contemplated rename makes the catch condition true (`lane-evidence/alva/rc-7f33a19f-pin-verification-and-waiver-inputs-2026-12-16.md:26-38`).
6. Viktor and Alva also machine-verified that the pin's green check was non-probative for heavy validation because `validate` was skipped, and that `fb87ca4` had never passed later heavy steps (`lane-evidence/viktor/rc-pin-7f33a19-verification/VERDICT-7f33a19f.md:81-90`).
7. CTO decertified `7f33a19f` and required a real migration repair plus live concurrent probe.
8. Arsen implemented `0248` as a guarded canonical rename with deterministic live-firing and concurrency probes. Gino and Noe independently verified the repair; Pluto constrained what each evidence class proves and identified final-validation residuals.

This is high-value redundant verification. The overlap was not waste; it caught an incorrect coordination premise quickly and then verified the repair quickly. Gino's formal erratum is exactly the desired evidence culture: the earlier static PASS is superseded by binding-target proof (`lane-evidence/gino/escrow-binding-repair-verification.md:15-18`).

A provenance imperfection remains: Arsen's evidence narrative cites pre-integration local commit hashes (`a33e495`, `f48223c`, `779b071`) that are not the integration-lineage commit hashes (`9df44c7`, `d19720d`, `65d5210`). This is not evidence of content fraud; it is exactly the kind of old/new head mapping gap MC-15 must make machine-visible so rewrite/restack provenance does not depend on narrative reconstruction.

### Positive machinery verification: RC-G24 validator

Release Tester's adversarial verification is another strong example. It did not merely read the validator; it ran 16 matrix probes plus 4 waiver-path probes, proved positive/conditional paths non-vacuous, proved machine-false assertions cannot be laundered by waivers, and found production-CLI defect RT-G24V-01: G14 applicability is never injected by the production validation entrypoint (`lane-evidence/release-tester/rc-g24-certification-machinery-verification.md:7-10`, `lane-evidence/release-tester/rc-g24-certification-machinery-verification.md:34-45`). Alva independently reproduced the probe outcomes byte-consistently and added a second-order consequence: repair must cover both CLI injection and artifact-side conformance, or the first injected binding validation may fail correctly but unprepared (`lane-evidence/alva/rt-g24v-01-independent-reproduction-2026-12-17.md:5-20`). This is the model to copy: implementer machinery plus independent differential probes before ceremony time.

### Integrated-validation gate: machinery landing pattern is correct but incomplete

Release Tester's increment 1 is meaningful implementation throughput: a canonical machine registry, exact SHA/tree identity checks, inventory reconciliation, positive-control requirements, non-vacuity artifact binding, waiver semantics, non-goals containment, provenance fields, and defect-disposition controls. Pluto then reproduced fail-open residual classes; Noe repaired them; Pluto independently re-probed closure with 24/24 tests and mutation-specific failures (`lane-evidence/pluto/integrated-validation-machinery-residual-review-2026-12-17.md:95-120`). This is machinery maturing under adversarial review, not theater.

The boundary is equally clear: the evaluator validates pack structure and hash binding; it does not yet execute the 31/32 probes, bind an external authoritative candidate, enforce checkout/branch/ancestry provenance, wire CLI/CI, or certify an exact integrated candidate. Treating increment 1 as a completed final gate would be verification theater.

### Gate-C scanner: useful implementation, premature closure claim

Code-health's Gate-C commit `a198788` is real implementation progress: AST-based matrix scanner, ground-truth corpus, and 11 focused tests. But its subject says it “closes” the scanner blind spot. Pluto's adversarial review within minutes found two fail-open evasion classes — non-object-literal inputs and helper aliasing/rebinding — and Noe canonized the status correction: direct-call coverage is necessary but not sufficient; closure remains open until fail-closed unresolved-input behavior, alias/rebinding detection or prohibition, positive controls, and independent re-verification exist (`lane-evidence/noe/gate-c-scanner-closure-status-correction-2026-12-17.md:14-23`).

Process interpretation: the implementation is valuable, the review system worked, and the overclaim did not survive. The lesson is that “closes” claims for control machinery should themselves be treated as conformance claims requiring adversarial positive/negative controls.

### Atlas scriptEvidence emitter: useful scaffolding, vacuous-pass risk caught

Atlas correctly identified the freeze-critical contract gap: v2 drivers emit rich machine verdicts but not assembler-conforming `scriptEvidence`; without all 52 conforming blocks, even a perfect binding run assembles a failing rollup (`lane-evidence/atlas/scriptevidence-integration-gap-finding-2026-12-17.md:5-10`). Atlas began implementing emission machinery immediately. Pluto then reproduced a minimal zero-evidence PASS shape: hardcoded G14 `observed=true`, bare boolean observations, unrelated global artifacts satisfying artifact presence, under-specified probe-surface evidence, pass/disposition framing confusion, and comparator drift (`lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md:17-31`, `lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md:33-79`).

This is exactly the failure mode MC-12 predicted: locally useful machine fields are not automatically validator-conforming evidence. The positive process signal is that the defect was caught before the binding ceremony, not during it.

### Risk-accepted intermediate merging is not automatically theater

The train did merge positions while validations were pending or queued. Noe's retroaudit is precise: no completed failed check existed on the actual merged head before merge time for #2–#26, but several positions were not green at merge time (`lane-evidence/noe/train-red-check-retroaudit/README.md:7-10`, `lane-evidence/noe/train-red-check-retroaudit/README.md:35-39`). CTO then accepted this risk explicitly for intermediate integration surfaces. Therefore the correct process criticism is not “they falsely claimed exact validation.” The correct criticism is narrower: without a machine-visible train-state record, outside observers can easily confuse rapid merge completion with certified correctness. MC-15 is designed to close that representation gap.

### Actual control failure: PR27 independent-review sequencing

CTO required Viktor resolution and Angel independent verification before unblocking the train (`lane-evidence/cto/pr27-conflict-resolution-assignment-2026-12-17.md:6-21`). The merge occurred 32 seconds after Viktor pushed, with no Angel verdict visible before merge. Noe's mechanical verification later confirmed parentage, tree equality, byte-identical migrations, clean typecheck, and narrow semantic delta, but explicitly preserved the process gap (`lane-evidence/noe/pr27-resolution-mechanical-verification-2026-12-17.md:5-22`). Through observed canon there is still no Angel verdict. This is open verification debt even if the content is correct.

## 4. Cascade collapse, migration governance, and convergence risk

At #34 the cascade mechanism merged future downstream content, including migrations `0135`–`0143` and files outside #34's intended scope. Noe initially escalated this as actual content corruption with wrong parent `8cb3edf9` and duplicate `0136` migration numbering (`lane-evidence/noe/URGENT-train-corruption-pr34-future-cascade-leak-2026-12-17.md:15-24`, `lane-evidence/noe/URGENT-train-corruption-pr34-future-cascade-leak-2026-12-17.md:40-45`). The exact integrated `main` then failed validation on the migration-list assertion.

CTO's migration-chain directive acknowledged duplicate numbering/list drift, ruled the failure class known and repair-forward-only, and continued the train (`lane-evidence/cto/migration-chain-repair-directive-2026-12-17.md:3-14`). Pluto subsequently refined the doctrine: cascade collapse is not automatically corruption merely because it collapses stacked ordering; under the controlling CTO doctrine it is accepted intermediate integration risk, but migration-canon adjudication and exact final validation remain non-negotiable (`lane-evidence/pluto/train-collapse-doctrine-re-evaluation-2026-12-17.md:8-11`, `lane-evidence/pluto/train-collapse-doctrine-re-evaluation-2026-12-17.md:31-34`, `lane-evidence/pluto/train-collapse-doctrine-re-evaluation-2026-12-17.md:52-59`).

Two adjudications are now explicit:

1. **Collapse authorization**: CTO recorded that the #36–#40 collapse was caused by merge machinery timeouts, verified by clean merge-tree/content identity, and accepted loss of per-PR merge-event granularity. The forward rule is canon-before-execution when possible or within one hour after emergency action (`lane-evidence/cto/collapse-authorization-ruling-2026-12-17.md:3-9`).
2. **0136 migration collision**: retain the legal audit export index at `0136`; retain but renumber signature-envelope immutability forward before integration→main convergence; execute on the integration branch first; require fresh-chain and upgrade-path validation before convergence (`lane-evidence/cto/migration-0136-adjudication-ruling-2026-12-17.md:5-8`). Noe's dependency input makes `0155` plausible subject to Arsen steward verification (`lane-evidence/noe/migration-0155-renumber-dependency-input-2026-12-17.md:5-21`).

Process interpretation:

1. The escalation/correction system worked: machine red evidence prevented silent acceptance.
2. Doctrine volatility was high: pause/continue/corruption/collapse interpretations changed across several canon rounds in about 40 minutes.
3. The final rule is coherent but must be machine-recorded: intermediate collapse may be tolerated only inside explicit non-certifying integration doctrine, while final migration canon and exact validation are hard gates.
4. Decision latency is no longer the primary 0136 risk; execution and proof latency are.

### Migration hash lineage is a distinct convergence hazard

Code-health's hygiene baseline shows that the problem is broader than duplicate numbering. Of 157 migration filenames shared between main and integration, 154 are byte-identical and 3 drift (`lane-evidence/code-health/merge-train-hygiene-baseline-2026-12-17.md:26-42`):

- `0027_backup_search_path_hardening.sql`: integration has the fresh-provisioning fix; main lacks it.
- `0138_identity_token_idempotency.sql`: main mutated in place for tenant scoping; integration preserved `0138` and expresses the doctrine in `0238`.
- `0140_legal_generation_immutability.sql`: main mutated in place with evidence/backfill machinery; integration retains original `0140` and lacks that machinery as a migration.

Therefore migration convergence cannot be filename-only. It must compare filename+sha256 lineage, preserve immutable migration doctrine, disposition any database that observed mutated main variants, and re-express retained main-only machinery as forward migrations where canon requires it. Noe's matrix now includes migration hash lineage as probe 32; this is the right control response.

### Integration→main convergence is not mechanically safe

Noe's conflict-disposition input is the most important consolidation fact in this cycle. It is pinned to product state through `a198788` and therefore must be refreshed after the later implementation wave, but it machine-verifies that integration→main is conflicted and semantically asymmetric:

- exactly 8 textual conflict files;
- 13 both-sided textually clean overlaps that still require semantic review;
- main-only changes that mechanically auto-win but cannot all be trusted, especially mutated migrations;
- concrete hardening witness: main-only `terminal_duplicate` behavior in `lib/auth/token-issuance.ts` and `tests/unit/auth-security.test.ts`, absent from integration's governed-function surface (`lane-evidence/noe/integration-main-conflict-disposition-input-2026-12-17.md:11-29`).

The correct convergence posture is therefore not “merge integration and resolve conflicts.” It is a semantic control-plane repair plus machine-audited union: preserve governed-function authority while restoring terminal-retry distinction, tenant authorization outcomes, audit pseudonymization, download-anchor hardening, ancillary exact-terms behavior, payment evidence, legal-generation immutability, and dynamic migration reconciliation (`lane-evidence/noe/integration-main-conflict-disposition-input-2026-12-17.md:107-119`).

### Product/evidence surface decision

Observed direct tree diff `origin/main..integration` remains large:

```text
1,550 files changed
622,438 insertions / 3,524 deletions
lane-evidence: 872 files / 482,262 insertions
docs/evidence: 4 files / 44,487 insertions
db: 90 files / 17,866 insertions
product-code: 154 files / 13,374 insertions
tests: 179 files / 33,954 insertions
scripts: 45 files / 19,150 insertions
```

About 77.5% of inserted lines are under `lane-evidence/`. CTO's product-only-main ruling resolves the policy: no evidence tree in `main`; preserve exact evidence refs and extraction manifest; keep integration as merge parent for provenance; machine-verify every non-evidence path (`lane-evidence/cto/main-surface-doctrine-ruling-2026-12-17.md:3-6`). The remaining process risk is execution: extraction without immutable custody would lose canon; sloppy exclusion could hide semantic product loss behind evidence cleanup.

## 5. Cost/throughput measurements

### Workflow cost

Read-only GitHub API measurement for `2026-12-17T00:00:00Z..2026-12-17T03:40:00Z`:

```text
total_count 588
by_event push=467 pull_request=121
by_name ci=469 evidence-scan=119
integration_branch_runs 240
main_runs 33
push_event_nonmain_nonintegration 194
completed_ci_runs 469
created_to_updated_minutes_total 8696.8
mean_minutes_per_completed_ci_run 18.54
main_ci_failures f1ee133, 9cc70e2
```

Created-to-updated time includes queue wait, so it is wall-clock validation latency rather than pure runner compute. It is still cost-relevant because queueing delayed exact feedback. The amplification sources are visible in workflow configuration: `ci` triggers on every push and pull request, with pull-request cancellation grouped by head ref but push validation grouped per SHA (`.github/workflows/ci.yml:3-10`); `evidence-scan` also triggers on every evidence/docs/markdown push and does not cancel in progress (`.github/workflows/evidence-scan.yml:3-12`).

The cost shape changed after the train: `main` stopped at 33 runs while integration-branch runs rose to 240. This is no longer primarily cascade rewrite amplification; it is direct evidence/machinery commit amplification. The policy question is therefore different from the train-era question: how to batch low-risk evidence publication without weakening exact product validation.

### Integration-branch evidence/coordination cost

Post-silence integration range `7f33a19..633e128`:

```text
commits 135
window 2026-12-16T23:36:36Z..2026-12-17T03:37:58Z
insertions 15133 / deletions 29 / files 160
nonpure_evidence_commits 15
non_lane_diff_files app/portal/agreements/page.tsx,
                    db/migrations/0248_posting_batches_source_unique_constraint_rename.sql,
                    lib/integrated-validation-gate.ts, lib/integrated-validation-manifest.ts,
                    package.json, scripts/daily-report.mjs, scripts/gate-c-evidence-registry.ts,
                    scripts/gate-c-parameter-matrix-scan.ts, scripts/gate-c-parameter-matrix.ts,
                    scripts/validate-v5-reference-fixtures.ts, tests/e2e/contractor-portal.spec.ts,
                    tests/helpers/v5-golden-fixtures.ts, tests/seed/freeze-seed-readiness.test.ts,
                    tests/unit/escrow-posting-batch-source-unique-binding.test.ts,
                    tests/unit/gate-c-parameter-matrix.test.ts, tests/unit/integrated-validation-gate.test.ts,
                    tests/unit/secdef-controlled-export-rate-count.test.ts,
                    tests/unit/v5-golden-fixture-harness.test.ts,
                    docs/future-strata-core-readiness-register.md
```

In the `00:00–03:37` portion, 125 commits occurred. Subject-classified lane counts: Noe 54 (43.2%), Pluto 20, CTO 10, Atlas 4, Gino 4, Angel 3, code-health 3 plus one Gate-C implementation subject, Alva 3, Pat 2, Arsen 2 evidence commits plus migration implementation, Release Tester 2, QA/compliance/metric/security/portal/docs validation lanes making up the rest. Noe's operational output remains essential, but the implementation wave materially widened the active-lane distribution.

### Consolidation throughput

Pre-train `main` `025e2d2` to observed `main` `f1ee133`:

```text
192 commits integrated
378 files changed
28,203 insertions / 871 deletions
db: 62 files / 5,291 insertions
product-code: 127 files / 10,468 insertions
tests: 47 files / 5,055 insertions
```

This is strong consolidation throughput. The cost ratio is unfavorable only if measured as validation wall-time per merged position; it is favorable if the final integrated gate genuinely catches semantic drift and the train avoids a multi-day stall. The correct objective is not zero validation cost; it is bounded visible cost with no false certification.

### Host saturation cost

Atlas's blocker is the clearest local-lane capacity measurement of the cycle: 22 node processes across 8+ active lanes, 100% CPU, postgres around 25 backends, 70–105 second server boots against a 15-second attestation deadline, and hours of projected driver time under contention (`lane-evidence/atlas/freeze-execution-resource-blocker-2026-12-17.md:14-21`). Arsen independently observed embedded-postgres crashes and pure-timeout noise under multi-lane host load (`lane-evidence/arsen/0248-catch-binding-repair-evidence-2026-12-16.md:43-51`). CTO's cloud-placement ruling is the correct control-plane response. The cost is not just slow tests; it is evidence-quality risk because timeouts can be misread as either failures or passes.

## 6. Lane utilization, idle ambiguity, and review bottlenecks

### Canon-visible activity is not lane effort

The first hours after resume were dominated by Noe/Pluto/CTO canon, but the `02:55–03:37` wave changed the picture materially. Arsen published migration repair evidence; Atlas published a resource blocker, scriptEvidence gap, and transformer progress; QA published seed/fixture infrastructure; Release Tester and Noe landed validation machinery; portal/product and security probes landed. The earlier absence of Arsen/Atlas canon was therefore not proof of idleness. It was a mixture of local work, dependency blockage, environmental blockage, and publication lag. MC-13's distinction is necessary: canon silence is delivery/progress unknown, not proof of idleness.

Angel is no longer broadly silent. Angel produced the initial dead-binding flag, the pin-defect resolution addendum, independent orphan verification, and live Atlas-readiness corroboration. The specific unresolved bottleneck is narrower: the PR27 verdict assignment remains absent. The correct response is explicit failover or verification-debt recording, not generalized blame.

### Orphan verification is complete; closure timing is now doctrinal

The orphan queue now has two independent machine verifications. Code-health executed pure-git verification before reading Noe's table and corroborated all nine close dispositions (`lane-evidence/code-health/orphan-pr-verification-input-2026-12-17.md:5-10`). Angel independently re-ran ancestor, merge-base, blob, and consistency checks: 68/68 mechanical checks passed, semantic spot checks passed, and all close dispositions were sound (`lane-evidence/angel/orphan-pr-adjudication-verification-2026-12-17.md:6-33`). Angel's caveat is important: closure is supported relative to integration, but the supersession reaches `main` only at the integration→main consolidation event (`lane-evidence/angel/orphan-pr-adjudication-verification-2026-12-17.md:35-39`). Therefore the still-open orphan PRs at `03:46` are not necessarily a review bottleneck; they are pending correct lifecycle sequencing.

### Metric daily report is useful but not yet sufficient as fleet telemetry

Metric's mechanized daily report is a positive step toward exactly the cost/utilization observability this lane has been asking for. It also demonstrates current limitations:

- it initially said open PRs were “not observable” because it lacked a PR channel, even though read-only GitHub API PR state was observable (`lane-evidence/metric/daily-reports/daily-report-2026-12-17.md:9-12`);
- lane utilization depended heavily on stale heartbeat prose, so Devin Coach was shown stale at 17h in the observed regenerated report even though the lane had unpublished validated work blocked by commit silence and then active cycle-5 work in progress (`lane-evidence/metric/daily-reports/daily-report-2026-12-17.md:99-121`);
- it counted direct-push integration activity as “changesets integrated,” which is useful but not comparable to merge-train PR integration throughput;
- future-dated heartbeat timestamps required a clamp fix, showing that time-source hygiene is now real telemetry infrastructure rather than cosmetic data quality.

Recommendation: Metric should own machine telemetry, and Devin Coach should consume it rather than duplicate collection. Needed upgrades are PR/workflow API ingestion, explicit source-coverage labels, distinction between new authoring and consolidation of preexisting commits, heartbeat confidence intervals, validation placement/cost fields, and train-state fields. Devin Coach should remain the interpretation/adversarial-process layer, not a competing dashboard.

## 7. Duplicate-work collision assessment

At the primary `633e128` anchor, no harmful duplicate implementation collision had been observed. The publication window then produced a concrete low-severity collision: Noe registered portal fixture callbacks as `scan-369`/`scan-370` at `95a40e7`, and Viktor independently registered the same ids five minutes later in `29b0792` while reacting to an older red run. At `c72b234`, the registry contained duplicate `scan-369` entries at `scripts/gate-c-evidence-registry.ts:7105-7158` and duplicate `scan-370` entries at `scripts/gate-c-evidence-registry.ts:7123-7176`; the registry validator only checks migrationDb select-only eligibility and has no unique-id check (`scripts/gate-c-evidence-registry.ts:7180-7185`). This is exactly the collision class the fleet needs machine locking/id-uniqueness controls for. Most other apparent overlaps were productive or explicitly independent:

- Angel/Viktor/Alva independent dead-binding verification was redundant but necessary and caught a wrong CTO premise.
- Gino/Noe independent `0248` verification was fast and complementary: DDL/migration-shape review plus fresh-chain/live-probe execution.
- Code-health and Angel both verified orphan adjudication, but independence-before-reading discipline was explicit and the second pass strengthened the control rather than colliding with implementation.
- Noe operational monitoring plus Pluto doctrine review produced tension, but the tension forced precise doctrine rather than silent inconsistency.
- Pluto/Noe adversarial reproduction of Release Tester's integrated-validation machinery was not duplicate implementation; it was the control that turned a strong skeleton into a hardened evaluator.
- Pat's V5 conformance review overlaps Devin Coach's observation surface, but its axis is doctrine conformance while this report emphasizes throughput, cost, control design, and process debt. The convergence is useful cross-validation rather than harmful duplication.
- Metric's daily report overlaps Devin Coach's measurement surface. This can become duplicate work unless CTO clarifies the interface: Metric owns machine-collected telemetry; Coach interprets process health, gaps, and control design.

The main collision risk going forward is migration repair and convergence execution: Arsen/migration steward, Noe integration inventory, Pluto doctrine, QA validation, and product implementers all touch migration ordering and conflict resolution. CTO's assignment boundaries are clear enough if respected: Arsen implements migration repair, QA operationalizes validation, Noe supplies inventory, Pluto reviews doctrine, independent verifiers verify. Devin Coach should not implement.

## 8. Assignment-delivery/control-plane observation

The Devin Coach mission file remains unchanged at SHA-256 `ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98`, mtime `2026-12-16T05:10:31Z`. Yet the V5 assignment arrived through a direct session message, CTO's migration-chain directive contains a direct “Coach, absorb” process note (`lane-evidence/cto/migration-chain-repair-directive-2026-12-17.md:14`), and CTO's heavy-validation ruling now says “Coach coordinates” the validation-quiet window (`lane-evidence/cto/heavy-validation-placement-ruling-2026-12-17.md:8`). This confirms the cycle-4 finding: canonical assignment delivery is fragmented across mission files, session injection, canon evidence, and heartbeat prompts. It is not possible to distinguish non-delivery from non-action without machine receipts.

This matters now because the implementation wave proves some “silent” lanes were in fact working locally or blocked by dependencies/resources. The fleet should stop treating canon silence as a single-state signal. It needs separate machine fields for mission receipt, process liveness, local work-in-progress, dependency blockage, environmental blockage, and canon publication.

## 9. Actionable recommendations

Ordered by release/process risk:

1. **Treat current `main` as a red intermediate integration surface only.** Publish/train-state machines should show `f1ee133` exact validation failed. No release-candidate language may attach to it.
2. **Execute the already-adjudicated migration-canon repair before integration→main consolidation.** Retain legal `0136`, renumber signature-envelope immutability forward, implement dynamic manifest reconciliation per Pluto, strict duplicate-ID runner governance, fresh-empty plus upgrade-path validation, and negative controls. Do not reintroduce a handwritten static list.
3. **Treat migration hash lineage as a hard convergence input.** Mechanically reconcile `0027`/`0138`/`0140` blob divergence, disposition databases that observed mutated main variants, and re-express retained main-only machinery as forward migrations where immutable migration doctrine requires it.
4. **Carry `0248` through final certification without overclaiming.** The integration repair is verified and the catalog/two-site wiring proof has been hardened, but final exact-candidate validation still needs deterministic collision and concurrent-race behavior proof at the final pin, Viktor's independent verification, fresh heavy validation, re-pin, and binding UAT.
5. **Close PR27 verification debt explicitly.** Angel must produce the required post-hoc adversarial verdict, or CTO must fail over the assignment. Until then the train record should carry open verification debt even though Noe's mechanical review is positive.
6. **Sequence orphan closure after the integration→main convergence event, using the already completed independent verifications.** No further broad re-review is needed; use code-health/Angel evidence and preserve Angel's integration-vs-main caveat plus Security concurrence for #114.
7. **Implement convergence as a semantic union, not a textual merge.** Preserve integration's control-plane architecture while restoring/proving main-only hardening such as terminal duplicate identity-token behavior, tenant authorization outcomes, pseudonymized audit expectations, download-anchor hardening, ancillary exact-terms behavior, and legal-generation immutability. Textually clean overlaps require domain review.
8. **Implement the product-only-main extraction machinery exactly as ruled.** Preserve the pre-merge integration tip as immutable evidence ref, emit an extraction manifest, prove zero `lane-evidence/**` in the converged `main` tree, and machine-verify every non-evidence path as exact or adjudicated.
9. **Implement MC-15 train-conformance observation now.** The train doctrine is explicit enough to mechanize: machine-record active risk acceptance, old/new head mappings, patch-equivalence artifacts, red-state classification, exception classes, independent-verdict debt, migration-canon defects, convergence semantic witnesses, validation cost, and final-gate status. This prevents accepted risk from being later misremembered as certification evidence and prevents dangling pre-rewrite hash references from becoming narrative-only provenance.
10. **Finish the integrated-validation gate rather than treating evaluator increments as closure.** Required remaining machinery: authority-bound checkout/branch/ancestry provenance, collector/executor, CLI/CI wiring, certification enforcement of registry/matrix drift comparison, RC-G24 spine integration, and exact-candidate execution.
11. **Repair Gate-C registry/matrix residuals as one control plane.** Deduplicate/adjudicate the colliding `scan-369`/`scan-370` registrations, add machine unique-id validation, close mutable module-const array and dynamic-evaluation evasions, add positive controls, re-probe independently, and then require exact CI validation.
12. **Finish scriptEvidence certification acceptance before relying on emitted records.** Transformer-level non-vacuity is now strong; the remaining gate is end-to-end assembler/validator execution at the exact pin proving valid evidence acceptance and missing-evidence fail-closed behavior.
13. **Operationalize cloud validation placement and quiet windows.** Coach should coordinate a machine-visible validation-quiet schedule when binding UAT is ready: which lanes pause, what work class is paused, start/end time, exceptions, and resource measurements before/after. Host-saturation timeouts must remain inconclusive, never passes or product failures.
14. **Reduce evidence-triggered CI amplification without weakening product exactness.** Batch low-risk lane heartbeat/small-note commits; consider separating pure `lane-evidence` pushes from full `ci` triggering because `evidence-scan` already runs the relevant scans, while preserving full CI for any product/test/script/harness path. Evaluate carefully before changing workflow semantics; do not use cost reduction as a reason to skip exact product validation. Independently of that decision, train/freeze dashboards must expose the **latest product-affecting validation result**, not merely the latest evidence-only push result; Alva's scan-297/298 diagnosis shows evidence pushes otherwise mask a red product-validation state from surface view.
15. **Upgrade Metric telemetry instead of duplicating it.** Ingest PR/workflow APIs; distinguish integration throughput from new authoring; expose exact validation status, validation placement, queue/cost metrics, host-resource state, and stale-heartbeat confidence. Devin Coach should consume and critique that telemetry.
16. **Preserve correction culture.** The train era included real mistakes and doctrine reversals, but lanes surfaced them with machine evidence. The correct response is machine-visible debt and narrower controls, not punishment that incentivizes silent rounding.

## 10. Proposal deltas in this cycle

Cycle 4 is published as historical/superseded evidence with its original measurements intact. Its MC-12/MC-13/MC-14 proposals remain relevant and were directly validated by later events: toolchain integration gaps, authority/control-plane failures, and artifact custody risk all recurred in new forms. Atlas's scriptEvidence gap is almost a direct MC-12 instantiation; the assignment-delivery fragmentation and host/pin-control issues validate MC-13; product/evidence extraction validates MC-14.

This cycle adds **MC-15 — merge-train provenance, validation-risk, and independent-review conformance** in `lane-evidence/devin-coach/proposals/machine-check-specs-1.md`. MC-15 deliberately does not countermand CTO's owner-directed risk acceptance. It makes that acceptance visible, bounded, auditable, and impossible to confuse with final exact-candidate certification. The MC-15 draft now also covers integration→main semantic convergence and product/evidence extraction because the newest canon shows those are part of the same final-candidate provenance problem.

## 11. Publication-window update (`03:38–04:12Z`; canon through `c72b234`)

Forty-four integration commits landed while this report was being validated and rebased. That is itself a process signal: publication cadence is now measured in minutes, so any prose-only “current state” claim decays immediately. Material deltas through `c72b234`:

1. **The critical path is now consolidated in one coordination surface.** Noe's pre-convergence register enumerates the remaining owners/status/closure evidence for escrow certification, 0136 renumber, manifest machinery, integrated validation, Gate-C, convergence, extraction, baseline replay, and binding UAT (`lane-evidence/noe/pre-convergence-critical-path-register-2026-12-17.md:5-21`). This directly addresses the coordination-fragmentation risk observed earlier in the cycle; the remaining question is execution discipline and exact state transitions, not absence of a list.
2. **`0248` evidence strengthened materially.** Angel independently live-fired rename, idempotency, drift failure, exact key semantics, and additive-only migration shape on a scratch clone (`lane-evidence/angel/rc-7f33a19f-pin-corroboration.md:72-91`). Noe hardened the probe to exact constraint definition and exactly-two catch-site wiring (`lane-evidence/noe/0248-proof-hardening-exact-definition-two-site-pin-2026-12-17.md:5-21`), and Pluto closed those hardening residuals while preserving exact-candidate and binding-UAT race requirements (`lane-evidence/pluto/escrow-0248-repair-methodology-review-2026-12-17.md:54-61`).
3. **The immediate heavy-validation scanner blocker was diagnosed and repaired, but exact validation is still pending.** Alva independently traced the red state to Gate-C line-pin drift from `4303c9e`, not `0248` (`lane-evidence/alva/ci-red-gatec-portal-drift-diagnosis-2026-12-17.md:3-28`). Noe then reanchored scan-297/298/368, registered scan-369/370, excluded lane evidence from product TypeScript compilation, and reported Gate-C scan zero violations plus focused tests `15/15` (`lane-evidence/noe/gate-c-registry-reanchor-repair-2026-12-17.md:5-24`). This is progress, not closure: security spot-adjudication and full exact pinned CI remain required.
4. **Integrated-validation machinery advanced, then adversarial review narrowed it correctly.** Inconclusive is now explicit non-evidence; the product test's direct lane-evidence matrix read was removed and drift comparison moved evidence-side; external candidate SHA/tree inputs are enforced. Pluto's re-probe still shows checkout/ancestry/external-input provenance can be self-attested prose rather than machine-bound authority evidence (`lane-evidence/pluto/integrated-validation-external-candidate-binding-residual-2026-12-17.md:35-70`). Collector/CLI/CI implementation remains the critical missing increment.
5. **The product/evidence boundary scanner is a useful first increment, not closure.** Noe's direct-dependency repair productized fixtures and scanned clean, but Pluto independently reproduced zero-finding evasions for indirect path variables, aliases, dynamic imports, shell reads, `fs.promises`, incomplete scan roots, and unbound certification-consumer allowlist entries (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:5-13`, `lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:43-113`). The correct status is “direct reads repaired; scanner hardening open.”
6. **Gate-C arrangement-matrix closure advanced but is still not closed.** Code-health reports unresolved inputs failing closed, alias/rebinding detection, expression/parameter-bound dynamic exceptions, spread and shorthand controls, real-tree zero violations, and `18/18` focused tests (`lane-evidence/code-health/pluto-matrix-review-response-2026-12-17.md:6-48`). Pluto's independent re-probe confirms the original IIFE/factory/alias evasions now fail closed, but finds deeper zero-finding residuals: mutable module-level const arrays can be broadened after initialization, and `eval`/dynamic evaluation primitives bypass the call-site model (`lane-evidence/pluto/gate-c-parameter-matrix-residual-review-2026-12-17.md:100-146`). Closure remains open, now at a more sophisticated evasion layer.
7. **Atlas's scriptEvidence emitter reached transformer-level closure but not certification closure.** After `06d8d5a`, Pluto's second re-probe confirms 12/12 internal controls, hidden-document fallback rejection, exact G14 error-capture binding, and closure of transformer-level E1–E6/SE-R1/SE-R2. SE-R3 remains external and open: assembler/validator execution at the exact pin must prove valid evidence acceptance and missing-evidence fail-closed behavior (`lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md:167-192`). This is exactly the desired incremental repair/review loop.
8. **Metric produced a genuinely useful independent mechanized product-semantics probe.** METRIC-EDGE-1 proved trailing-window rolling snapshots can be materialized at an unobserved requested `periodEnd`, cleanly separating mechanism from governance adjudication (`lane-evidence/metric/edge1-verdict.md:5-10`, `lane-evidence/metric/edge1-verdict.md:41-61`). This is a good example of a lane adding machine evidence outside its original dashboard framing.
9. **PAT's delta review converges with this lane's process interpretation.** PAT marks the 45-landing range conformant while preserving watch items, and independently emphasizes that fresh heavy validation was blocked on scan-297/298 reanchor rather than escrow repair (`lane-evidence/pat/v5-conformance-delta2-2026-12-17.md:36-52`). The convergence is useful cross-validation, not duplicate implementation.
10. **The publication race produced a real duplicate-registry collision.** Noe's `95a40e7` registered `scan-369`/`scan-370`; Viktor's `29b0792`, written against the older red-state problem, added the same ids again minutes later. The duplicate entries are machine-visible in the `c72b234` tree and `validateGateCRegistry` does not enforce id uniqueness (`scripts/gate-c-evidence-registry.ts:7105-7185`). This is not a crisis — both entries describe the same file/line/hash callbacks — but it is a provenance defect and the first concrete duplicate-work collision in this cycle.

Process interpretation: the fleet is now exhibiting a healthier implementation/review loop, but the bottleneck has shifted to boundary correctness and certification wiring. The next highest-value process controls are a machine-maintained critical-path register with exact-state transitions, product-affecting validation status surfaced separately from evidence-only push status, registry id-uniqueness validation, and machine-enforced prohibition on closure language unless positive controls cover the claimed evasion classes and independent re-probe has closed them.

## 12. Bottom line

The fleet broke the consolidation stall and then began converting coordination into implementation. That is real progress. The cost was a very large validation/event flood, explicit acceptance of intermediate semantic-rebase risk, one unresolved independent-review sequencing gap, a red final train tip caused by migration-canon drift, and a saturated lane host that cannot reliably execute heavy certification evidence.

The immediate process risks are now concentrated rather than diffuse: execution of the 0136 renumber/migration-chain repair, migration hash-lineage reconciliation, post-reanchor exact heavy validation and security spot-adjudication, final escrow certification residuals, PR27 verifier debt, semantic convergence of integration and main hardening, product/evidence extraction execution and scanner-boundary hardening, Gate-C registry deduplication plus deeper matrix closure, scriptEvidence certification acceptance, collector/CLI completion for the integrated-validation gate, and machine-coordinated validation-quiet windows. These are actionable and measurable. Devin Coach will continue observing those signals rather than re-litigating the owner's throughput decision.

## 13. Mechanical reproduction appendix

Exact commands and compact outputs for merge timing, PR base/merge state, workflow cost, migration inventory, tree-diff categories, integration lane counts, dead-constraint state, and mission-file identity are preserved in `lane-evidence/devin-coach/fleet-analysis-5-reproduction.md`. GitHub API data is inherently time-bounded; reproduction means re-running the same queries and comparing against the recorded timestamped outputs, not expecting mutable PR/queue state to remain frozen.
