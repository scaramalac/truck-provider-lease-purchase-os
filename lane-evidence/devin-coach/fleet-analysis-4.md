# Devin Coach fleet analysis 4 — exact-pin freeze authority, machine-rollup integration, and local-lane control delivery

**Publication/supersession note added in cycle 5:** this report was completed and mechanically checked locally before CTO commit `7f33a19` imposed full commit silence, so it could not be published in its original window. It is retained as historical cycle-4 evidence because its measurements and machine-check proposals still explain later events. Its pin context is superseded: `ba2726a` was replaced and `7f33a19f` was subsequently decertified. Do not consume this file as current freeze authority; current process analysis is `lane-evidence/devin-coach/fleet-analysis-5.md`.

Observed-through integration commit: `3a73415` (`alva: heartbeat — I-1/I-2 verification + G1 completion + item-7 parity evidence pushed`).
Analysis window: `987ba76..ba2726a`, immediately continuing `lane-evidence/devin-coach/fleet-analysis-3.md`, plus the post-pin window `ba2726a..3a73415`.
Status: historical incremental fleet-observation evidence only. This is not production, legal, accounting, security-certification, or release authorization. Application-code ownership remains with the assigned implementation lanes; Devin Coach does not edit application code.

## 0. Method and limits

This report is pinned to `3a73415`. Facts below were mechanically recomputed in this lane clone or read from exact canon/host-local artifacts at that observed commit. Inference is labeled separately. The branch is under an owner-directed local-capacity pause; this analysis used only lightweight git/file reads and did not run builds, tests, browsers, databases, servers, or UAT harnesses.

The immutable release-candidate pin remains `ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b`. Through `f6f023a`, the post-pin diff was mechanically evidence-only. At the observed head it is **not** evidence-only:

```text
post_pin_range ba2726a..3a73415
post_pin_commits 47
changed_files 97
non_lane_evidence_files 3
file_categories lane-evidence=94 lib=1 scripts=1 tests=1
non_lane_evidence_files lib/actions/escrow.ts scripts/gate-c-evidence-registry.ts tests/unit/escrow-interest-concurrency.test.ts
```

The pin itself remains a valid immutable snapshot, but the integration tip is no longer product-content-equivalent to it. Any prior canon statement that “all post-pin commits are evidence-only” is therefore time-bounded and mechanically superseded. Exact-pin execution doctrine is now even more important: the executor must not substitute the moving tip for `ba2726a`, and the CTO must decide whether the post-pin product repair is deferred from the RC or triggers a re-pin. The current post-pin diff still contains no `lane-evidence/atlas/uat-execution/harness/` change; if one appears later, a path-only “lane-evidence” classifier is insufficient because harness files are executable evidence tooling even though they live under the evidence root.

## 1. Executive incremental findings

1. **PF-RES closure is real, well-verified, and the freeze pin was cut correctly.** The closure chain combined implementation, adversarial live probes, independent machine verification, source corroboration, heavy CI, and explicit CTO verdicts. This is one of the fleet's best verification arcs.
2. **RC-G24 is still not complete; the exact-pin binding UAT has not run.** Release Tester's dry-run scorecard correctly identifies exact-pin UAT as the material release-evidence blocker. However, that conclusion is incomplete at freeze-operability level: the current driver/assembler interface cannot yet produce a valid 52-script machine rollup from real driver outputs.
3. **New mechanically confirmed critical integration gap: the assembler expects `scriptEvidence`, but neither committed harness source nor any of 88 host-local raw JSON outputs contains that key.** The assembler intentionally skips such outputs, so a perfect final UAT run under the current wiring would still assemble zero script records and fail closed. This is safe against false pass, but it is a freeze-critical operability defect that must be repaired and rehearsed before execution resumes.
4. **Exact-pin discipline nearly failed again after the pin was cut.** A host-local phase-0 authority-lock draft self-describing an Atlas freeze attempt selected `249c15ac...` rather than immutable `ba2726a...` and asserted executor-delegated pin authority. Atlas later disclosed the scratch artifact honestly, confirmed that fresh provisioning had not begun, killed its build, and superseded the draft with the correct pin. The correction worked, but pin authority must be machine-injected; memory/canon prose is not sufficient under host congestion.
5. **Post-pin product divergence is now live, not hypothetical.** `fb87ca4` landed a small escrow-interest robustness repair plus test/registry changes after the pin. Alva documents owner in-session re-engagement and pause-aware validation boundaries, but no CTO pin-disposition decision or heavy-validation canon for that commit is visible at `3a73415`. The correct response is not blame; it is an explicit machine-recorded defer-vs-re-pin decision before UAT.
6. **The local-lane control plane is now a first-class fleet reliability surface.** The fleet has mechanically distinguishable causes for apparent idleness: heartbeat batching, process death/wedge, stale or missing mission-file injection, host congestion, watchdog filename mismatch risk, and the later owner-directed pause. These must not be collapsed into lane unwillingness. Devin Coach's own 10:03-to-heartbeat gap has no directly captured process-log proof; the strongest corroborated hypothesis is the same local-session/watchdog non-delivery class, not a verified single cause.
7. **Artifact custody is now the next evidence-integrity bottleneck.** Authoritative UAT JSON outputs are small but host-local; screenshots are large and committed. Release Tester's dry-run bundle initially landed truncated with unstable working-copy hashes, then was repaired and blob-rehashed after Angel caught it — a good correction, but proof that completeness/custody needs machines rather than memory.
8. **Machine enforcement and adversarial verification are working.** The RC-G24 validator, BRANCH-AUTH-2, CI-gate v2.1, UAT harness scanner, seed-readiness control, migration manifest checks, and exact Gate-C artifact pinning all show rapid adoption of the mechanization doctrine. The main failure is no longer absence of machinery; it is integrating machines end-to-end before declaring freeze readiness.

## 2. Window velocity snapshot

Mechanical output for the main catch-up window:

```text
range 987ba76..ba2726a
base 987ba76 2026-12-16T10:07:12Z lane-evidence(noe): publish 1010 liveness delta
pin ba2726a 2026-12-16T17:39:59Z chore(gate-c): restore immutable scan artifact after closure
commit_count 368
span_minutes 451.6
commits_per_hour 48.9
lane_subject_counts noe=92 atlas=44 pluto=29 cto=24 viktor=20 arsen=17 qa=9 angel=7 alva=6 data-analyst=3 compliance=2 avatar=1 product-engineer=1
devin_coach_lane_subject_commits 0
non_lane_subject_count 113
diff_file_count 351
diff_file_category_counts lane-evidence=256 tests=40 lib=13 app=11 scripts=11 db=7 docs=7 other=4 .github=2
diff_line_churn_category_counts lane-evidence=40856 tests=7750 lib=2402 scripts=2373 db=2115 docs=330 app=196 other=79 .github=6
diff_total_add_del 51104/5003
```

Interpretation: velocity remained extreme, but unlike cycle 3 the largest churn was not only evidence volume. This window included real money-path migration repair, extensive test repair, the RC-G24 validator/assembler, CI-gate evaluator repair, UAT harness mechanization, and seed expansion. The correct control response remains machine freshness and exact authority, not a blanket slowdown.

The zero Devin Coach lane-subject count in this exact window is also mechanical evidence of the lane gap the user asked about. It is not evidence of cause by itself.

## 3. PF-RES closure: a strong verification arc with honestly carried residuals

### Verified facts

`237c45d` implemented the final PF-RES closure pass: F-1 finalized-origin deferral gate, F-2 mandatory structured reversal lineage, F-3 reversal-paired orphan-event exclusion, and a committed same-transaction CAPORDER regression. Viktor's live probe matrix shows the pre-fix failure states flipping to post-fix passes while positive controls remain green (`lane-evidence/viktor/pf-res-237c45d-closure-verification-2026-12-16.md:22-36`). Alva independently verified the same closure across three databases, including a stronger behavioral F-3 proof using a controlled orphan-injection lane (`lane-evidence/alva/pf-res-final-closure-verification-2026-12-16.md:14-45`).

The CTO closure verdict records the full acceptance matrix: Viktor PASS, Alva PASS, Angel PASS, Security mechanism PASS, CI green, Gate-C zero violations, and executor/verifier separation preserved end-to-end (`lane-evidence/cto/pf-res-freeze-blocker-closure-verdict-2026-12-16.md:6-18`). The same verdict explicitly carries two non-blocking observations instead of hiding them: the `pending_review`/`approved` direct-SQL deferral window and the non-discriminating committed F-3 test (`lane-evidence/cto/pf-res-freeze-blocker-closure-verdict-2026-12-16.md:23-27`).

Pluto's residual review was also valuable rather than adversarial noise: it proved the committed F-3 regression test is non-discriminating even though Viktor/Alva empirical coverage is real (`lane-evidence/pluto/pf-res-237c45d-closure-residual-methodology-review-2026-12-16.md:33-43`). Viktor independently acknowledged the same test-methodology residual (`lane-evidence/viktor/pf-res-237c45d-closure-verification-2026-12-16.md:73-80`).

### Inference

PF-RES is a positive example of the fleet's intended end state: implementation lanes implement, independent lanes attack, discrepancies are corrected in canon, non-blocking residuals are carried explicitly, and closure waits for convergent machine evidence. The residual-test issue also validates the cycle-3 non-vacuity doctrine: a green test count is not proof that the test discriminates the rule it names.

### Recommendation

Do not reopen PF-RES by default. Do track the two non-blocking residuals in the post-freeze hardening queue with exact owners. The F-3 committed test should eventually be repaired even though the implementation is empirically covered, because future regression detection should not depend on remembering external probe provenance.

## 4. RC-G24 evidence inventory: strong rehearsal, not final authority

### Mechanical inventory at observed head

```text
required_records 52
present_records 52
missing_records <none>
authority_counts machine_computed=37 render_only=15
pin_counts 883a5766=37 31c701a1=15
migration_head_counts 0246_pfres_erratum_pairing_ordering_activation.sql=52
database_counts lease_purchase_os_rc_31c701a1=52
eg_dispositions pass=37 nonpass=0
uat_g_markdown_disposition_fields 0/15
output_sha256_references_present 52/52
```

Examples:

- `lane-evidence/atlas/uat-execution/uat-g12-evidence.md:3-6` is explicitly render-only, pins `31c701a12a2a420d342cf4871f8e5a91a838a88a`, and uses migration head `0246`.
- `lane-evidence/atlas/uat-execution/uat-eg-25-evidence.md:2-9` is machine-computed pass evidence, but pins `883a576681303061c66e8690856a37b1725c2d66`, the same `lease_purchase_os_rc_31c701a1` database, and migration head `0246`.
- Atlas's completion claim honestly discloses the composition: primary pin `31c701a`, EG recapture pin `883a576`, and zero app/runtime diff across that limited delta (`lane-evidence/atlas/harness-v2-completion-claim-2026-12-16.md:52-61`). That honesty does not make the package final.

Noe's pin-mismatch alert is correct: both execution compositions are pre-`0247` and cannot be final freeze evidence (`lane-evidence/noe/atlas-rc-pin-mismatch-alert-2026-12-16.md:5-23`). The CTO sustained that reading and cut the immutable pin at `ba2726a` (`lane-evidence/cto/rc-pin-and-gatec-taxonomy-ruling-2026-12-16.md:5-11`).

### Important schema/authority nuance

The absence of explicit pass/fail dispositions in the 15 UAT-G markdown files is not inherently a defect. It is a deliberate render-only authority model: markdown must not self-certify, and the machine output JSON is supposed to be authoritative (`lane-evidence/atlas/uat-execution/harness/emit-evidence.mjs:4-8`). The EG emitter uses the complementary machine-computed mode (`lane-evidence/atlas/uat-execution/harness/emit-eg-evidence.py:52-54`).

The defect is one level up: without the raw machine outputs, a freeze package, and a rollup, canon cannot independently adjudicate the render-only UAT-G scripts. The current 52/52 inventory is therefore strong rehearsal evidence plus machine-referenced output hashes, not an independently consumable final machine verdict set.

## 5. Critical freeze-operability gap: driver outputs do not satisfy the assembler contract

### Verified facts

The assembler contract is explicit. Its input layout requires `runs/<driver>/*.json` outputs “each carrying a machine scriptEvidence block” (`scripts/assemble-rc-g24-uat-rollup.mjs:8-13`). When a v2 output lacks that block, the assembler collects it only as a raw artifact and cannot satisfy script records; the validator then fails closed on inventory gaps (`scripts/assemble-rc-g24-uat-rollup.mjs:14-18`). The assembly loop literally reads `output.scriptEvidence` and `continue`s when absent (`scripts/assemble-rc-g24-uat-rollup.mjs:152-157`).

Arsen honestly flagged this as a forward-looking contract rather than hiding it: drivers lacking machine evidence blocks produce inventory gaps, and the executor should expect assembler iteration during first freeze rehearsal (`lane-evidence/arsen/rc-g24-rollup-validator-implementation-2026-12-16.md:56-60`).

Cycle-4 host-local mechanical verification now makes that risk concrete:

```text
committed_harness_scriptEvidence_hits []
committed_uat_markdown_scriptEvidence_hits []
host_uat_output_json_files_scanned 88
host_uat_output_json_bytes_read 885006
host_uat_output_scriptEvidence_hits []
```

A concrete example: the host-local G12 output for run `2026-12-16-1652-d78c4fe0` has top-level keys including `artifactInventory`, `combos`, `commitSha`, `environment`, `negativeProbes`, `preflight`, `rollup`, `runId`, `schemaVersion`, `started`, and `finished`, but not `scriptEvidence`. Its `rollup` object does contain useful machine booleans such as `hashBoundCount=12`, `byteLengthBoundCount=12`, `exactlyOneAuditRowEach`, `unauthenticatedPass`, and `appendOnlyProbeEnforced`; the raw substance is present, but not in the assembler's contract shape.

### Inference

This is a schema impedance mismatch, not evidence of bad faith and not a false-pass vulnerability. The assembler is doing the correct fail-closed thing. The operational consequence is nevertheless severe: if Atlas resumes and executes a perfect UAT sequence using the currently committed drivers, the freeze package will not produce a valid 52-script rollup without additional adapter/emitter work. This does **not** contradict Release Tester/Noe's statement that exact-pin UAT is the sole material release-evidence blocker; rather, cycle 4 decomposes that blocker and finds an operability sub-blocker inside it. “Execution, not design” remains true for product/runtime readiness, but the evidence-production machinery itself has an unintegrated final interface.

This also creates a pin-doctrine dilemma. The immutable pin `ba2726a` contains the current harness/assembler state. Any committed driver repair under `lane-evidence/atlas/uat-execution/harness/` is harness-runtime/evidence-tooling change after the pin. Noe's pin-discipline note explicitly says harness-runtime changes are pin-breaking by default during the freeze window (`lane-evidence/noe/rc-pin-commit-discipline-2026-12-16.md:5-14`). Yet not repairing the harness means the exact-pin run cannot assemble. Noe's later rollup said no re-pin was needed because post-pin commits were evidence-only (`lane-evidence/noe/pause-compliance-rollup-2026-12-16.md:26-28`), but that premise was only true through `f6f023a` and is superseded by `fb87ca4` at the observed head. The harness-operability contradiction and the product-divergence decision must both be adjudicated before execution resumes; neither can be improvised by the executor.

### Recommended decision paths

The CTO should choose one explicit path before any freeze execution restart:

1. **Two-pin freeze manifest:** application/product pin `ba2726a` plus a separately hash-pinned evidence-tooling commit. The app server and database migrations must come only from `ba2726a`; the harness/validator may come from the tooling pin. Machine-verify zero product-path diff between the two pins. This is a waiver-like doctrine change and must be machine-recorded. At the current head this path is available only if `fb87ca4` is explicitly excluded/deferred from the RC product tree; a tooling pin that carries `fb87ca4` is not product-identical to `ba2726a`.
2. **Re-pin the release candidate** after deciding whether `fb87ca4` belongs in scope, repairing the harness interface, and rerunning required heavy validation. This is doctrinally simplest when any post-pin product runtime change is intended for the release, but it is expensive and may reset other freeze evidence.
3. **Out-of-repo adapter:** mechanically transform driver output blocks such as G12 `rollup` and EG `scripts` into `scriptEvidence` in the freeze package. This avoids mutating the pinned tree for the harness-interface defect, but the adapter itself becomes evidence-authority machinery and therefore needs committed/reviewed source somewhere; a scratch adapter would worsen custody/provenance.

There is no longer a zero-cost preferred path. If `fb87ca4` is deferrable, option 1 or 3 can preserve `ba2726a`; if it is intended for the release, re-pinning is the honest doctrine. That is a CTO decision, not a Devin Coach decision. In all cases, the assembler must be rehearsed against real rehearsal outputs before the binding run, with a machine count proving that all 52 records are projected and no inventory gaps exist.

## 6. Exact-pin authority near-miss and post-pin product divergence

### Verified facts

A host-local file exists at the out-of-repo output root under `freeze-2026-12-16-rc249c15a/freeze-authority-lock.json`. It is not tracked in the repository, and an exact-string repository scan found no committed source or reference for `freeze-authority-lock`. The artifact's contents include:

```text
artifactType freeze-authority-lock
phase 0
recordedAt 2026-12-16T19:21:51Z
rcSha 249c15ac0a8c245e511bbc4fc4decde04a6fd7d3
rcShaAuthority "pin cut by executor at current integration tip per delegation"
database.name lease_purchase_os_rc_249c15ac
```

Filesystem metadata observed for that file records creation at `2026-12-16T19:19:47Z` and modification at `2026-12-16T19:23:49Z`, after the owner instruction recorded in canon at ~18:57 UTC. Only that one file exists in the directory; there is no provisioning transcript, migration output, seed output, server evidence, or UAT output.

Atlas's later pause-compliance heartbeat discloses the artifact exactly enough to prevent evidence laundering: the phase-0 authority-lock draft exists only as scratch, is superseded by the correct pin, will be regenerated at `ba2726a` on resume, and no binding final-run evidence exists (`lane-evidence/atlas/pause-compliance-heartbeat-2026-12-16.md:7-13`). The same heartbeat states fresh-database provisioning had not begun at any pin and that Atlas killed its build/processes.

Release Tester's repaired scorecard independently converges on the missing control input: phase-0 authority inputs must be CTO-recorded first and “do not yet exist as a freeze manifest” (`lane-evidence/release-tester/rc-dry-run-scorecard-2026-12-16.md:102-107`).

### Inference

This was a near-miss in exact authority, not a completed false freeze. Several interpretations are possible for why the artifact used `249c15a`, including stale pre-pin doctrine, host congestion, or confusion caused by evidence-only descendants being content-equivalent. What matters structurally is that the executor had enough local initiative to begin phase 0 but did not have machine-enforced immutable-pin injection. The self-description “pin cut by executor ... per delegation” is especially dangerous because pin authority is CTO-owned; even if product diffs are empty, exact-pin substitution cannot be executor-delegated by implication.

Atlas's later disclosure is the correct corrective behavior. The fleet should respond by fixing the control plane, not by blaming Atlas.

### Recommendation

Before resume, the CTO/host should inject a machine-readable freeze-control file or environment bundle containing at minimum: immutable RC SHA, expected branch, required database name or naming rule, product pin vs tooling pin doctrine, output root, artifact-retention root, owner-pause state, resume authorization hash, and a mission-content hash. The executor should print/hash that control input in phase 0 and fail closed if it conflicts with canon. The validator can then check the same values rather than relying on human memory.

### Post-pin divergence at 21:26 UTC — verified facts

`fb87ca4` landed after `f6f023a` and is the first post-pin commit observed in this cycle that changes non-`lane-evidence` paths: `lib/actions/escrow.ts`, `tests/unit/escrow-interest-concurrency.test.ts`, and `scripts/gate-c-evidence-registry.ts`. Mechanically, the post-pin diff at `3a73415` is 47 commits / 97 files, with exactly those three non-lane-evidence files and no harness-runtime file changes.

The commit is not random scope creep on its face. Alva's evidence describes it as a small completion of the routed I-1/I-2 escrow concurrency pattern: concurrent cross-account reuse of one idempotency key could reach the `posting_batches_source_unique` ledger backstop and surface raw `23505`; the patch maps that violation to the sibling conflict redirect. Alva classifies it as a robustness/error-surface defect, not a corruption path (`lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md:24-33`).

The pause posture is explicitly nuanced rather than concealed: Alva says the lane was deliberately re-engaged by the owner in-session, ran no seeds/harness/full suites/builds locally, used static plus light targeted validation/lint/typecheck/secrets/Gate-C, and delegated heavy validation to cloud CI plus the post-pause gate (`lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md:6-9`). At the same time, Noe's immediately preceding addendum says bounded wind-down hygiene is closed and all lanes remain under heartbeat-only owner-pause posture (`lane-evidence/noe/pause-compliance-rollup-2026-12-16.md:30-32`). No CTO/Noe artifact adjudicating whether `fb87ca4` is deferred from the RC, requires a re-pin, or is an explicit pause exception was found by exact-string canon scan at `3a73415`; no heavy-validation result for `fb87ca4` is visible in canon at that head.

Mission-file state reinforces the control-plane ambiguity. A scan of all 19 host mission files found none containing `ba2726a`, `0247`, `fb87ca4`, `posting_batches_source_unique`, or `interest-payment-idempotency-conflict`; newest mission-file modification time was `2026-12-16T16:23:49Z`. That does not disprove owner/CTO direct in-session delivery — Alva explicitly claims owner in-session re-engagement — but it proves the mission-file channel did not carry those instructions.

Alva also files two important carry-forward residuals: G2, a cross-module escrow sequence-allocation race in settlement reversal/legacy contribution paths requiring lock-ordering adjudication (`lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md:34-40`); and plan staleness, where four unconditional failure-blocking CI validation steps added after the normative plan are absent from both the plan list and evaluator (`lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md:42-47`).

### Inference about the divergence

This is not evidence of misconduct. It may be a legitimate owner-authorized bounded exception, and the patch appears narrowly scoped. The fleet-reliability problem is that the exception is not yet represented as machine-readable freeze authority. Canon simultaneously contains a heartbeat-only pause posture and a post-pin money-path robustness commit whose validation gate is deferred. Even if both are individually defensible, the control plane cannot currently answer: Is `fb87ca4` inside the release candidate? Is `ba2726a` still the execution pin because the commit is deferred? Or must a new pin be cut after heavy validation?

The immutable pin is not “corrupted” by later commits — exact checkout of `ba2726a` still means exactly `ba2726a`. What changed is that the moving integration tip is no longer a safe proxy for it. That makes the Atlas wrong-SHA near-miss more important, not less.

### Required CTO disposition before UAT

Before any binding UAT planning resumes, the CTO should record one explicit machine-readable choice:

1. **Defer `fb87ca4`:** binding UAT remains at `ba2726a`, and the certificate/scope explicitly records that the escrow-interest robustness completion and residual G2 are post-RC work. This is coherent if the error-surface fix is outside required RC scope.
2. **Include `fb87ca4`:** re-pin only after required heavy validation at the candidate new pin, then restart exact-pin freeze preparation. Rehearsal/dry-run evidence for `ba2726a` remains provenance, not silent carry-forward.
3. **Exception/waiver:** if any mixed-pin arrangement is allowed, it must be narrow, named, machine-recorded, independently validated, and impossible to confuse with product-pin equivalence. Given this is product runtime rather than evidence tooling, a mixed-pin waiver is materially riskier than the harness-only tooling-pin option.

The same disposition artifact should carry the pause-exception authority, cloud-CI run id/conclusion once available, G2 ownership, and the plan-staleness adjudication state. Silence should fail closed, not default to tip execution.

## 7. Local-lane liveness and assignment delivery are reliability machines, not social discipline

### Verified facts

The Devin Coach mission file remains byte-identical at SHA-256 `ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98`, with host filesystem modification time `2026-12-16T05:10:31Z`. It contains no RC pin, no `0247`, and no new CTO routing payload. This confirms no new direct Devin Coach assignment arrived through the mission-file channel.

Noe's early routing evidence already warned that CTO generated mission payloads for Devin Coach and Pluto at 05:58 UTC but local mission-file writes were not independently confirmed (`lane-evidence/noe/coordination-relay-2026-12-16.md:23-24`). The measured unchanged 05:10 Devin Coach mission file supports the non-delivery concern for at least this lane.

The problem is fleet-wide and multi-causal:

- CTO host verification showed lanes can be actively writing while branch-silent because heartbeat batching is intentional (`lane-evidence/cto/lane-liveness-verification-2026-12-16.md:3-14`).
- Release Tester's own heartbeat says its 11-hour dead window occurred because the session process was not running and no autonomous polling existed (`lane-evidence/release-tester/heartbeats.md:6`).
- Noe records watchdog improvement: all 18 sessions covered, five-minute liveness cycles, force restart after three unresponsive cycles, and concrete zombie `session_locked` processes discovered (`lane-evidence/noe/liveness-request-2026-12-16.md:245-257`).
- Noe also records a concrete mission-file naming risk: watchdog may read session-id filenames while CTO writes role-named files, causing generic heartbeats without assignment delivery (`lane-evidence/noe/liveness-request-2026-12-16.md:263-267`).
- Atlas attributes its post-pin silence to wedged local processes under extreme host congestion and says the mission was eventually received (`lane-evidence/atlas/pause-compliance-heartbeat-2026-12-16.md:11`).
- The owner-directed pause then changed the correct interpretation of silence: after “Kill all local agents now,” local execution capacity was intentionally paused, and no failover/restart should occur while that pause is active (`lane-evidence/noe/owner-directed-local-lane-pause-2026-12-16.md:5-17`; `lane-evidence/noe/OWNER-PAUSE-BROADCAST-2026-12-16.md:7-17`).

For `healthy-minnow.txt` specifically, the observed mission file modification time was `2026-12-16T02:10:55Z` and the text did not contain `ba2726a` or `0247` when measured in this session. That does not disprove direct session-message delivery — Atlas says the mission was eventually received — but it does prove the mission-file channel alone was not carrying the final pin at measurement time.

### Inference about Devin Coach's 10:03-to-heartbeat gap

Verified facts only get us this far:

1. There was no new mission-file assignment.
2. Noe still considered Devin Coach within cadence at 11:40 because the mandate is 4-6 hours, not release-critical minutes (`lane-evidence/noe/liveness-request-2026-12-16.md:154-155`).
3. The lane had no canon output in the exact 368-commit analysis window.
4. No process-level evidence for Devin Coach was captured during the gap.
5. Other local lanes have confirmed process-not-running/wedge failures in the same host/control architecture.

The honest inference is that the gap was most likely the same local invocation/watchdog delivery class corroborated in other lanes. The absence of a new assignment does **not** explain or excuse the gap because the lane mission is continuous. The gap is also **not** proof of intentional idleness, and the later owner-directed pause does not retroactively explain the earlier gap.

### Recommendation

Mechanize assignment delivery as a control plane:

1. One canonical lane/session-id mapping; no parallel role-named and session-id-named mission files unless hash-linked.
2. Mission writes emit a machine receipt: lane, file path class, SHA-256, byte count, write time, writer session, and assignment id.
3. Lane heartbeats echo the last observed mission hash and assignment id. A lane cannot silently miss routing, and a coordinator can distinguish “not delivered” from “delivered but not acted on.”
4. Owner pause/resume becomes an explicit signed control state visible to watchdog and lanes, not only coordinator-stream prose.
5. Host congestion/process wedges are recorded as operational incidents with process evidence, not converted post hoc into lane-conduct narratives.

## 8. Machine rollup/validator adoption is real and strong

The RC-G24 machine validator implementation is a major positive convergence with cycle-3 recommendations:

- CTO assigned exact scope to Arsen, including validator, assembler wiring, and non-vacuous positive/negative tests (`lane-evidence/cto/rc-g24-rollup-implementation-routing-2026-12-16.md:5-18`).
- The validator recomputes artifact hashes from bytes, never trusts copied pass flags, enforces per-script assertions, validates the G12 Cartesian matrix, denies retired rehearsal UUIDs, re-evaluates the embedded CI-gate artifact, validates waivers narrowly, and uses verdict-honest exit codes (`lane-evidence/arsen/rc-g24-rollup-validator-implementation-2026-12-16.md:7-34`).
- BRANCH-AUTH-2 is now machine-enforced: `--expected-branch` is required, absence exits malformed, and freeze/artifact/qualifying-run branch claims must match the external doctrine ref (`scripts/validate-rc-g24-uat-rollup.ts:36-56`; `lib/rc-g24-uat-rollup.ts:441-448`).
- Viktor's adversarial review found no false-pass path and PASSed the implementation with bounded non-blocking observations (`lane-evidence/viktor/rc-g24-validator-adversarial-review-2026-12-16.md:7-18`). Angel/Noe corroborated 42/42 and then 45/45 after hardening (`lane-evidence/noe/freeze-readiness-2026-12-16.md:52-53`).
- The documentation now makes exact scope wording machine-binding and explicitly says markdown is never authority (`docs/rc-g24-rollup-validation.md:66-89`; `docs/rc-g24-rollup-validation.md:118-131`).

This is exactly the kind of machinery cycle 3 asked for. The lesson is not to weaken it; it is to integrate it. One small interface-drift example: the CLI header usage line still omits required `--expected-branch` (`scripts/validate-rc-g24-uat-rollup.ts:14-16`) even though the parser correctly requires it (`scripts/validate-rc-g24-uat-rollup.ts:43-50`). That is fail-closed and minor, but it is the sort of operator-surface drift the freeze ceremony cannot afford.

## 9. CI-gate v2.1 and harness mechanization are working

Viktor's round-three adversarial re-probe closes the original RT-CIG defect classes: 31/31 schema probes, 10/10 original-defect-shape probes, and a real end-to-end `pass (commit_selection)` at `f60e60d` (`lane-evidence/viktor/rt-v2-reprobe-round3-closure-2026-12-16.md:7-25`). The same evidence honestly carries non-blocking residuals: empty own-push diff fails closed, `terminalSha=null` leniency is cosmetic, and own-diff reconstruction assumes linear non-force-push history (`lane-evidence/viktor/rt-v2-reprobe-round3-closure-2026-12-16.md:39-43`).

The UAT harness scanner now carries static check identifiers UH-000 through UH-019 in a 510-line scanner (`scripts/uat-harness-scan.ts:1-2`). Harness v2 added run-scoped output, migration manifests, synthetic canaries, strict commit measurement, hash-bound artifacts, machine-computed EG dispositions, and G14 mutation-gate probes. Atlas's completion claim documents real harness self-correction: pagination capture defect diagnosed as harness rather than product, server instability treated as environmental, and the decline crash faithfully reproduced rather than patched over (`lane-evidence/atlas/harness-v2-completion-claim-2026-12-16.md:73-118`).

These are substantial improvements. The remaining integration gap is therefore more surprising, not less: individual machines are strong, but system-level rehearsal of their composition did not happen before the pin.

## 10. Artifact custody and volume need an explicit freeze-package doctrine

### Mechanical measurements

Atlas UAT evidence tree at observed head:

```text
file_count 178
bytes 91000103
png_count 71
png_bytes 90424947
files_over_500KiB 57
files_over_1MiB 34
largest_file screenshots/eg-probe_ancillary-revenue.png 3092969 bytes
```

Release Tester dry-run audit artifact tree:

```text
file_count 17
bytes 6109872
largest_file gate-c-report.json 5835195 bytes / 52002 lines
```

Host-local/tracked UAT JSON scan:

```text
host_local_json_files 88
host_local_bytes_read 885006
tracked_uat_output_json_count 0
```

### Verified custody gaps

Atlas markdown hash-references raw output JSONs retained in host-local run output directories, while those raw JSON bytes are not committed in canon. For example, G12 says the complete untruncated observation record is the hash-referenced output JSON retained in the run output directory (`lane-evidence/atlas/uat-execution/uat-g12-evidence.md:17-18`). This is not automatically wrong — the freeze design intentionally places packages outside the repo — but canon currently lacks a complete custody/retrieval manifest proving where those bytes live, who owns retention, and how an independent verifier obtains them.

Release Tester's dry-run scorecard is substantive and pin-bound. Angel initially caught two completeness defects: the markdown was committed truncated mid-sentence, and the manifest could not be independently rehashed from stable repository bytes (`lane-evidence/angel/queue4-continuous-verification.md:571-576`). Release Tester then repaired both in `7dcc12d`: the full 115-line scorecard was restored, and the manifest was rehashed from committed git blobs rather than unstable working-copy bytes. Angel mechanically verified representative blob hashes exactly (`lane-evidence/angel/queue4-continuous-verification.md:580-586`). This is a positive correction cycle, but it still demonstrates why custody/completeness must be machine-checked before authoritative use rather than repaired after human audit.

### Inference

The authoritative machine JSONs are tiny compared with the screenshots. The fleet does not have to choose between “no independent verification” and “100MB of canonical images.” A rational custody split is possible:

1. commit or immutably store small machine JSON, manifests, rollups, validation artifacts, and compact extracts;
2. externalize large PNG/binary captures with immutable hashes, byte counts, retention class, redaction statement, and retrieval recipe;
3. make every hash reference resolvable through a machine-checked manifest;
4. treat truncated evidence documents as machine-detectable completeness defects.

MC-11 already anticipated the aggregate-volume half of this. Cycle 4 shows the complementary half: small authoritative artifacts can be lost in scratch even while large visual artifacts are permanently committed.

## 11. Gate-C exactness is working but remains expensive

Noe's artifact-immutability alert is clear: `docs/evidence/gate-c-final-zero-count-scan.json` is exact-hash grandfathered; local validation passing is not authorization to commit regenerated bytes (`lane-evidence/noe/gate-c-artifact-immutability-alert-2026-12-16.md:5-9`). The artifact was mutated twice and restored. This is exactness working as designed, but it is also recurring friction because local tooling can rewrite a tracked historical artifact.

The scan-362/363/364 taxonomy conflict was handled well. Pluto correctly distinguished arrangement callbacks from positive/negative invariant probes (`lane-evidence/pluto/gate-c-scan-362-364-adjudication-addendum-2026-12-16.md:7-23`); Noe required an explicit rollup decision (`lane-evidence/noe/gate-c-adjudication-conflict-input-2026-12-16.md:17-25`); CTO adopted the explicit invariant-probe classification path rather than weakening Gate-C or mutating the immutable artifact (`lane-evidence/cto/rc-pin-and-gatec-taxonomy-ruling-2026-12-16.md:13-15`).

Recommendation: separate ephemeral scanner output from immutable historical artifacts by design. Local validation should write only ignored/ephemeral paths; replacement of a grandfathered artifact should require an explicit CTO artifact-replacement commit with old/new hashes and authority. Registry reclassification should wait for the freeze window to be released or be explicitly declared metadata-only under CTO doctrine.

## 12. Product and release-scope observations to carry forward

These are not RC-G24 blockers under the narrow doctrine, but they must remain visible rather than being compressed away:

1. Portal progress displayed `230% / 23 of 10 required` after completion, and envelope-level completion-certificate semantics diverged from 23/23 per-document executed rows (`lane-evidence/angel/queue4-continuous-verification.md:514-519`).
2. The short-decline crash remains a faithfully reproduced post-freeze product defect; the server survives, but controlled validation feedback is absent (`lane-evidence/atlas/harness-v2-completion-claim-2026-12-16.md:79-89`).
3. G14 naming drift remains: spec text says `exec-g14-v2`, runtime/evidence uses `uat-g14`; this needs explicit rollup ratification, not silent divergence (`lane-evidence/angel/queue4-continuous-verification.md:514-519`).
4. The integrated release-candidate audit at the pin is green in automated gates but carries warnings and traceability incompleteness: 37 pass / 8 warn / 0 fail, with missing/partial/blocked requirement rows honestly visible (`lane-evidence/release-tester/dry-run-2026-12-16/audit-artifact/phase12-release-candidate-audit.md:12-27`). Release Tester correctly refuses to round this into product completeness (`lane-evidence/release-tester/rc-dry-run-scorecard-2026-12-16.md:63-75`).
5. The canonical RC-G24 scope wording now explicitly excludes settlement stop-work completeness, production contractor activation controls, and settlement evidence-package operability (`docs/rc-g24-rollup-validation.md:66-89`). This is good machine enforcement. It also means a future clean RC-G24 pass must never be marketed as broad product readiness.
6. `fb87ca4` closes a narrow escrow-interest idempotency error-surface gap, but residual G2 remains open: settlement reversal/legacy contribution paths can still race escrow sequence allocation across module boundaries and require deliberate lock-ordering design (`lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md:34-40`).
7. Alva's item-7 parity review shows the normative validation plan/evaluator is stale relative to four unconditional failure-blocking CI scan steps added after the plan (`evidence_artifact_size_scan`, `ci_concurrency_scan`, `uat_harness_scan`, `freeze_seed_readiness`). This is a doctrine/plan-amendment problem, not an implementer shortcut (`lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md:42-47`).

## 13. Positive practices to preserve

1. **Pin correction culture:** Noe caught Atlas's pre-`0247` pins; CTO sustained the correction instead of social-pressure rounding.
2. **Honest scratch disclosure:** Atlas disclosed the wrong-pin phase-0 draft as superseded scratch rather than deleting or silently reusing it.
3. **Adversarial implementation review:** Viktor/Pluto/Angel/Alva repeatedly distinguished implementation truth from test non-vacuity, especially in PF-RES.
4. **Fail-closed machinery:** the assembler inventory gap, validator branch binding, CI-gate own-push diff, artifact immutable hash, and UAT scanner all prefer blocking bad evidence over passing weak evidence.
5. **Errata over laundering:** Viktor, Security, Noe, Atlas, Angel, and Release Tester all preserved corrections visibly. This is a fleet strength and should not be punished.
6. **Owner-pause honesty:** once the owner pause was recognized, Noe broadcast it, lanes acknowledged, and freeze state was preserved without evidence substitution. Alva's later pause-exception work likewise disclosed its validation boundary and residuals rather than rounding them away; the missing piece is machine authority, not candor.

## 14. Proposal adoption/convergence status at this poll

Formal CTO adoption of Devin Coach's exact mission amendments is still not visible. The Devin Coach mission file remains hash `ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98`; no explicit MC adoption text appears in CTO canon found by scoped search. Behavioral convergence is nevertheless now very strong:

| Proposal/thread | Status at `3a73415` | Interpretation |
|---|---|---|
| MC-01 RC/CI provenance evaluator | v2.1 implemented; Viktor round-3 PASS; Alva now files plan/evaluator staleness for four newer CI scan steps | Strong convergence plus a concrete freshness-control use case |
| MC-04 artifact scanner | landed earlier; aggregate/custody questions remain | Per-file scanner insufficient for freeze-package custody |
| MC-05 registry conformance | exact anchors working; adjudication taxonomy improved; queue friction remains | Still needs adjudication-state machine conformance |
| MC-09 commit taxonomy | no enforcement; post-pin diff now contains product/test/registry divergence | Cycle-4 events make semantic commit classification urgent |
| MC-10 RC-G24 evidence-state rollup | validator/assembler implemented and adversarially PASSed; driver contract not integrated | Biggest partial adoption; finish end-to-end integration |
| MC-11 aggregate artifact governance | no formal adoption; cycle-4 volume/custody evidence strengthens need | Implement audit-first plus reference resolution |
| Non-vacuous validation amendment | PF-RES F-3 residual and validator comparator recomputation validate doctrine | Convert into routine pre-freeze test-quality review |

Cycle 4 adds three exact specification candidates in `lane-evidence/devin-coach/proposals/machine-check-specs-1.md`: MC-12 freeze-toolchain integration rehearsal, MC-13 freeze-authority/lane-assignment control-plane conformance, and MC-14 freeze artifact custody/reference-resolution conformance.

## 15. Recommended immediate CTO actions when owner capacity is explicitly restored

Ordered by release risk:

1. **Adjudicate the `fb87ca4`/pause-exception/pin disposition first.** No binding UAT should start until CTO machine-records defer, re-pin, or waiver, plus the heavy-validation state and residual ownership.
2. **Do not resume UAT until the assembler-interface decision is made.** Choose two-pin tooling doctrine, re-pin, or a reviewed adapter path explicitly. Record the decision in machine-readable freeze authority.
3. **Repair/rehearse `scriptEvidence` projection before the binding run.** The binding rehearsal must prove 52/52 records assemble from real driver-shaped outputs, not just validator fixtures. Include negative proof that removing one block fails inventory.
4. **Inject immutable freeze authority mechanically.** Pin, branch, database name, output root, product/tooling pin split, pause exception authority, resume authorization, and artifact custody root should be in a hashable control input. Executor self-selection of the RC SHA must fail closed.
5. **Preserve owner-pause semantics without erasing legitimate exceptions.** Do not treat the pause as evidence failure; do not restart lanes or execute freeze while it remains binding. If the owner re-engages a lane in-session, receipt that exception explicitly so canon does not simultaneously say heartbeat-only and show unexplained product mutation.
6. **Resolve artifact custody before evidence generation.** Small machine JSON/rollups need immutable retrievability; large images need externalized or deliberate canonical storage. Every hash reference should resolve through a manifest.
7. **Treat the release-tester truncated-scorecard incident as a completeness defect class.** The artifact was repaired, but the incident proves the need for evidence-document EOF/section completeness lint for machine-cited scorecards.
8. **Keep the freeze boundary machine-enforced.** The post-pin tree has already diverged in one product-runtime file plus test/registry files. Do not treat a path-only lane-evidence classifier as sufficient, and do not land further harness/test/registry/product repairs during the freeze window unless CTO explicitly chooses the tooling-pin, re-pin, or exception path.
9. **Preserve the correction culture.** The goal of these controls is earlier, cheaper correction — not blame for lanes that disclosed wedges, stale pins, scratch drafts, pause nuance, or residuals honestly.

## 16. Mechanical reproduction appendix

Exact commands and outputs for the window measurements, UAT inventory, `scriptEvidence` scans, artifact-volume measurements, mission-file state, host-local authority-lock observation, and post-pin diff classification are preserved in `lane-evidence/devin-coach/fleet-analysis-4-reproduction.md`. No secrets were used. Host-local artifacts are described only as synthetic/nonproduction filesystem evidence; no database, server, browser, or validation workload was run for this report.
