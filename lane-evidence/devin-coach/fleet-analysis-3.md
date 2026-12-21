# Devin Coach fleet analysis 3 — validation freshness and machine-state synchronization

Observed-through integration commit: `4153ef6` (`lane-evidence(noe): relay metric regression scrutiny requirement`).
Analysis window: `023dbca..4153ef6`, immediately continuing `lane-evidence/devin-coach/fleet-analysis-2.md`.
Status: incremental fleet-observation evidence only. This is not production, legal, accounting, security-certification, or release authorization. Application-code ownership remains with the assigned implementation lanes; Devin Coach does not edit application code.

## 0. Method and limits

This report is deliberately pinned to `4153ef6`. The branch may advance before publication; later commits do not invalidate time-bounded observations, but any statement about “current” state must be rechecked before action. Facts below were mechanically recomputed in this lane clone at the observed commit. Inference is labeled separately.

Important correction/clarification to cycle 2: Atlas's pinned UAT commit is not accidental pin drift. `lane-evidence/atlas/uat-execution/environment-baseline.md:7-19` documents a deliberately frozen build+database pair with exact commit, build id, migration level, seed source, and port. That is good evidence discipline. The remaining issue is narrower and more important: rehearsal evidence pinned to that coherent environment must not be semantically upgraded to RC-G24 authority unless the RC freeze chooses the same commit or the evidence is re-executed at the final RC commit.

## 1. Executive incremental findings

1. **Evidence production is no longer the bottleneck; synchronized machine authority is.** In 56.8 minutes the fleet landed 76 commits. UAT evidence presence went from the cycle-2 state of 47/52 records to 52/52 plus an index. Yet RC-G24 authority remains undetermined because the existing machine validator was not rerun, its implementation is not committed, no verdict rollup exists, and the evidence still has schema/chronology nonconformities.
2. **The fleet's correction culture is unusually strong and should be preserved.** Release Tester adversarially exposed the RC harness; Alva remediated it; Security, Angel, and Viktor independently verified but kept binding re-probe conditions open. Viktor owned and corrected the RBAC error quickly. Noe corrected stale UAT-G12 routing within minutes. Security corrected its own Metric PASS after Pluto's deeper adversarial review.
3. **The dominant new failure class is stale or ambiguous validation state, not absence of work.** The RBAC conformance flip-flop, stale one-off RC-G24 validator output, registry adjudication propagation lag, future/unclear evidence timestamps, and moving-tip prose all share one root: prose and machine state are not synchronized to explicit input commits.
4. **Exactness mechanisms are working, but they are expensive without freshness prechecks.** CRLF canonicalization and migration byte pins exposed real defects quickly. The RBAC incident then showed how stale local state can turn those same exact controls into migration/hash/registry churn.
5. **Artifact policy needs an aggregate-visual-volume decision.** The current per-file binary exemption is operating as designed; this is not a violation claim. Nevertheless, this window added 55 PNG files totaling 30,446,327 bytes in cumulative lane-evidence diff, including 8 files over 1 MiB. Canon storage shape now needs aggregate metrics and an explicit policy decision, not ad hoc judgment.

## 2. Window velocity snapshot

Mechanical output:

```text
window 023dbca..4153ef6
commit_count 76
utc_first_included 2026-12-16T07:43:44Z
utc_head 2026-12-16T08:40:29Z
span_minutes 56.8
commits_per_hour 80.4
lane_evidence_subjects 37
scan_subjects_case_insensitive 5
commits_with_nondocsish_files 29
```

Interpretation: this is not a normal review cadence. Any evidence, conformance expectation, or routing text that does not carry an explicit input commit becomes ambiguous quickly. The correct response is not to slow the fleet down; it is to make freshness and authority machine-visible.

## 3. UAT evidence presence is complete, but RC-G24 authority is still unresolved

### Verified facts

At `4153ef6` the Atlas UAT evidence inventory is complete:

```text
required_scripts 52
records_present 52
missing_ids <none>
disposition_first_token_counts {'pass': 51, 'fail-open': 1}
pin_counts {'7a63e227c73d7fdb564b1a3c5519b0060369cd5b': 52}
explicit_operator_role_field_count 0
time_field_shape_counts {'Executed': 42, 'Started+Finished': 8, 'Execution window': 2}
index_exists True
rollup_files 0
verbatim_nonauthorization_in_index False
```

A more precise index wording check is still negative for required rollup language:

```text
not production authorization False
does not constitute legal False
synthetic-development evidence only False
synthetic-only boundary absolute True
```

Evidence presence is complete, but valid script completion is not. `lane-evidence/atlas/uat-execution/uat-g03-evidence.md:3` still says `pass (partial scope — management-side deterministic-resolution assertions only; contractor-portal ... comparison continuation pending ...)`, and `lane-evidence/atlas/uat-execution/uat-g03-evidence.md:20` explicitly says the per-class row inspection and contractor-portal comparison are deferred. No explicitly linked G03 supplement exists at the observed commit, although overlapping portal evidence exists in other script records. Thus the inventory has a record for every script, but at least one record is not a machine-countable full-script execution result. G12 is also honestly fail-open. Atlas's summary at `lane-evidence/atlas/continuous-verification-2026-12-16.md:83-86` says `Pass-shaped (50)` while enumerating ranges that mechanically contain 51 lowercase/prose `pass` records; the likely intent may be to exclude partial G03, but no explicit partial category is machine-readable. This ambiguity is exactly why a verdict rollup must be machine-derived rather than prose-compressed.

Positive facts:

- `lane-evidence/atlas/uat-execution/INDEX.md:1-4` now indexes all 52 scripts and pins the same exact commit.
- `lane-evidence/atlas/continuous-verification-2026-12-16.md:81-95` honestly surfaces the G12 fail-open disposition, G10 UX finding, cross-cutting findings, and synthetic-only environment mutations rather than hiding them.
- The batch is internally coherent: all 52 records pin the same commit, and the baseline explains the frozen build/database pair.
- Atlas's harness note at `lane-evidence/atlas/continuous-verification-2026-12-16.md:79` says one positional-form-selection run was invalidated and rerun, with no evidence recorded from the misfired run. That is exactly the right evidence-integrity behavior.

However, RC-G24 remains unresolved as written:

- `docs/phase12-rc-validation-plan.md:107` requires all 52 scripts to carry records pinned to the exact RC commit, valid dispositions, dispositioned failures, and a verdict rollup with required wording.
- `docs/phase12-rc-validation-plan.md:76` says UAT against a different commit invalidates RC-G24 for the RC commit.
- `docs/phase11-execution-gate-uat-scripts.md:31-52` requires exact commit/environment, operator role, start/end timestamps, object ids, exact artifact filenames where applicable, negative evidence, protocol verdict, and synthetic/nonproduction marking.
- The index is an evidence index, not a verdict rollup: it links files but does not machine-match dispositions or carry the required final non-authorization wording.
- 51 records use lowercase/prose `pass` rather than the protocol literal `PASS`; zero records carry a machine-readable `Operator role` field.
- Time evidence uses three different field shapes (`Executed`, separate `Started`+`Finished`, and `Execution window`).

The pin distance at `4153ef6` is large and still growing:

```text
commits_since_pin 223
minutes_since_pin 367.8
commits_since_pin_with_nondocsish_files 74
first_nondocsish_after_pin ['5ada32d', '5281789', '6fc920b', 'a13fdd2', '0728e16', 'f381169', '864741d', 'a9c563c']
```

This does **not** make the rehearsal evidence useless. It means the authority label must stay precise. Angel's heartbeat correctly preserves that caveat: `lane-evidence/angel/heartbeats.md:239-240` says the batch is complete but “now 190+ commits stale vs tip” and asks release closure ordering to decide which gates need tip re-execution.

### Inference

The fleet has reached the exact transition point predicted in cycle 2: the problem is no longer missing scripts. It is authority classification. If “52/52 evidenced” is compressed into “RC-G24 complete,” the fleet will have converted high-quality rehearsal evidence into a false release control. If it is instead treated as a coherent rehearsal batch and machine-evaluated before RC freeze, it is a major asset.

### Recommendation

Immediate CTO-facing actions:

1. Declare explicitly whether the `7a63e227...` batch is rehearsal/development evidence or whether that commit will be frozen as the RC commit. Do not leave this implicit.
2. Rerun a committed RC-G24 machine validator against the 52-record batch before any completion claim is used in release evidence. Treat G03 as partial/incomplete unless a contractor-side supplement is landed and linked; treat G12 according to its fail-open disposition and current-tip retest state.
3. Produce a verdict rollup separate from the index, with machine-derived counts, explicit partial/fail-open categories, dispositions, waiver/re-execution state, and exact required non-authorization wording.
4. Normalize future UAT evidence schema before another batch: uppercase protocol dispositions, explicit operator-role field, uniform start/end fields, exact artifact filenames, and machine-readable batch identity.
5. Keep the frozen build+database baseline practice; it is one of the best evidence-discipline improvements in this window.

## 4. The RC-G24 validator exists only as stale output, not reproducible machine state

### Verified facts

Release Tester produced a strong point-in-time validator report at `lane-evidence/release-tester/rc-g24-uat-format-validation.md:1-23`:

- generated `2026-12-16T06:21:48Z`;
- validation head `4d08b0eb0a7446431af37c21305e14fb64aae452`;
- verdict `FAIL`;
- only 4/52 execution records present;
- 0 fully format-conforming;
- no rollup.

Its detailed analysis at `lane-evidence/release-tester/rc-g24-uat-format-validation.md:51-60` correctly distinguished internally consistent pinning from demonstrated exact-RC binding. Its findings at `lane-evidence/release-tester/rc-g24-uat-format-validation.md:120-146` were precise and actionable.

But at `4153ef6`:

1. The report is stale relative to the evidence batch: it evaluated 4/52 records, while the tree now has 52/52 plus `lane-evidence/atlas/uat-execution/INDEX.md`.
2. The validator implementation is not present in the repository. A scoped search for its distinctive implementation strings finds only the output artifacts:

```text
./lane-evidence/release-tester/rc-g24-uat-format-validation.json:54:    "rollupFilesFound": [],
./lane-evidence/release-tester/rc-g24-uat-format-validation.json:106:      "operatorRolesPresent": [],
./lane-evidence/release-tester/rc-g24-uat-format-validation.json:139:      "operatorRolesPresent": [],
./lane-evidence/release-tester/rc-g24-uat-format-validation.json:180:      "operatorRolesPresent": [],
./lane-evidence/release-tester/rc-g24-uat-format-validation.json:213:      "operatorRolesPresent": [
./lane-evidence/release-tester/rc-g24-uat-format-validation.md:16:| Required scripts (`UAT-G00..G14` + `EG-01..EG-37`) | 52 |
```

3. `lane-evidence/release-tester/rc-g24-validator-output.txt` ends with `rc_g24_validator_exit:0` even though the embedded verdict is `FAIL`. That may have been intentional report-mode behavior, but the mode is not explicit. If automation treats process exit as subject success, this is fail-open.

### Inference

This is the next evolution of the scanner-vacuity class: machine checks are being used as one-off audit artifacts rather than continuously runnable, versioned controls. The fleet is increasingly good at writing precise validators and increasingly at risk of leaving them uncoupled from current state.

### Recommendation

The cycle-3 update to `lane-evidence/devin-coach/proposals/machine-check-specs-1.md` MC-10 now requires validator version/hash, input inventory hash, report-vs-enforce mode, chronology/schema checks, orphan artifact checks, and explicit authoritative-vs-rehearsal classification. The non-vacuous validation amendment now includes input identity, reproducibility, and exit-semantics clauses. The fastest path is not to write a new validator from scratch: commit or clean-room the Release Tester validator, preserve its detailed semantics, rerun it on the 52-record batch, and wire enforce mode into RC evidence validation.

## 5. Evidence chronology and capture hygiene are now recurring machine-checkable gaps

### Verified facts

Three UAT evidence files have recorded evidence windows that postdate their introduction commits at face value:

```text
uat-g10-evidence.md 2a7007b committer_utc 2026-12-16T08:13:54Z evidence_first_utc 2026-12-16T08:40:00Z evidence_last_utc 2026-12-16T09:05:00Z commit_minus_evidence_end_minutes -51.1
uat-g11-evidence.md e26090f committer_utc 2026-12-16T08:20:08Z evidence_first_utc 2026-12-16T09:05:00Z evidence_last_utc 2026-12-16T09:35:00Z commit_minus_evidence_end_minutes -74.9
uat-g14-evidence.md f7acecf committer_utc 2026-12-16T07:47:23Z evidence_first_utc 2026-12-16T08:05:00Z evidence_last_utc 2026-12-16T08:25:00Z commit_minus_evidence_end_minutes -37.6
```

This is not proof of fabricated evidence. Git timestamps can be skewed by rebases, clocks, or commit rewriting, and the evidence may contain manually estimated windows. What it does prove is that a consumer cannot reconstruct reliable chronology from the artifacts. That is itself an evidence-integrity gap.

The pattern is not confined to UAT files:

- `lane-evidence/noe/coordination-relay-2026-12-16.md:76` is labeled `2026-12-16 08:44 UTC`, but the introducing commit `4153ef6` has committer time `2026-12-16T08:40:29Z`.
- `lane-evidence/atlas/continuous-verification-2026-12-16.md:97` is labeled approximately `09:45Z`, but introducing commit `41908b1` has committer time `2026-12-16T08:34:49Z` (`00:34:49-08:00`).

Committed UAT markdown blobs are canonical LF, but structured captures still contain escaped carriage-return fragments:

```text
committed_uat_files 52
files_with_literal_backslash_r 11
total_literal_backslash_r_occurrences 279
per_file uat-g00-evidence.md:16,uat-g01-evidence.md:16,uat-g02-evidence.md:16,uat-g03-evidence.md:16,uat-g04-evidence.md:77,uat-g05-evidence.md:77,uat-g06-evidence.md:23,uat-g07-evidence.md:23,uat-g10-evidence.md:6,uat-g11-evidence.md:1,uat-g12-evidence.md:8
committed_crlf_endings_total 0
```

These `\r` sequences are valid JSON string escapes, so this is not file corruption. Their distribution strongly suggests a capture pipeline splitting CRLF output on `\n` without stripping the trailing carriage return, for example `"carrier|created\r"` in `lane-evidence/atlas/uat-execution/uat-g10-evidence.md`. That contaminates structured row values and can affect exact string comparisons even when the substantive evidence is valid.

There are also moving-reference prose hazards. `lane-evidence/atlas/uat-execution/environment-baseline.md:9` says the branch advanced afterward with “evidence-only commits.” At the observed tip that literal statement is stale: the first non-docsish commits after the pinned commit include scanner/source/test changes beginning with `5ada32d`, `5281789`, and `6fc920b`. Similarly `lane-evidence/atlas/uat-execution/uat-g14-evidence.md:4` says schema/migration truth is “identical in current tip” without naming that tip. These statements may have been true when written; immutable evidence must pin when they were true.

### Inference

The fleet's evidence is substantively detailed, but timestamp and capture metadata are not yet reliable enough for machine adjudication. This is precisely the kind of defect humans do not consistently catch under high commit velocity. It should be mechanized without accusing evidence authors: the goal is trustworthy reconstruction, not blame.

### Recommendation

MC-10 now includes:

- one timezone-aware `started_at`/`finished_at` schema and capture time source;
- chronology-anomaly detection with a declared clock-skew tolerance and provenance explanation path;
- a ban on unqualified moving references such as `current tip`, `latest`, and `afterward` unless paired with observed-through commit/timestamp;
- transport newline normalization before embedding structured captures;
- explicit treatment of intentional carriage returns when they are real data.

## 6. RBAC flip-flop: stale-tip conformance expectations caused real churn, then the correction system worked

### Verified timeline

```text
27382ea 2026-12-16T08:15:14Z fix auth control-plane management reference read policies
74ffdff 2026-12-16T08:17:50Z fix auth reference policy catalog type comparisons
f08ffd3 2026-12-16T00:25:49-08:00 fix(ci): align conformance sanctioned-read set with post-0230 posture
1a0b4e3 2026-12-16T08:26:20Z test: align rbac reference visibility with registry
7e73379 2026-12-16T08:27:23Z lane-evidence(noe): escalate rbac reference doctrine conflict
df3153d 2026-12-16T08:30:12Z fix: restore least-privilege rbac reference boundary
2bd74ca 2026-12-16T08:32:58Z lane-evidence(cto): adjudicate RBAC reference-read doctrine — registry-aligned widening stands
5a31b94 2026-12-16T08:36:07Z fix: restore registry-aligned rbac reference reads
1b59fec 2026-12-16T00:38:46-08:00 lane-evidence(viktor): erratum — f08ffd3 reverted under doctrine-A adjudication
2a99a52 2026-12-16T08:39:15Z test: pin org-scoped invitation uniqueness index
d60ef76 2026-12-16T08:36:55Z lane-evidence(noe): record final rbac consistency state
minutes_f08_to_5a 10.3
```

The direct cost was small in elapsed time but high in coordination complexity: migration `0230` was widened, narrowed, then widened again; exact byte hashes were repinned; runtime conformance expectations and tests were flipped; Gate-C registry line anchors were reanchored in `5a31b94` and again in `9d4d51a`.

Viktor's own erratum is decisive evidence: `lane-evidence/viktor/sweep-verdicts-36-37-through-f08ffd3.md:48-54` says the analysis ran against stale pre-`27382ea` migration content, the fetch predated the widening commits, and the lesson is to verify current-tip migrations before assuming staleness direction.

CTO's adjudication at `lane-evidence/cto/rbac-reference-read-doctrine-adjudication-2026-12-16.md:21-23` states the correct fleet-level rule: before modifying a conformance expectation, verify against current tip migrations and check the migration file's git log. It also correctly praises Viktor's correction behavior.

### Inference

This was not primarily a competence failure. It was an inevitable consequence of high branch velocity plus local checkout staleness plus doctrine distributed across migrations, registries, conformance harnesses, evidence relays, and human memory. The positive part is that the system self-corrected in about ten minutes with decision-grade evidence. The negative part is that the correction required several implementation commits and exact-pin churn that a freshness precheck could have prevented.

### Recommendation

Mechanize a pre-action freshness rule for conformance-sensitive changes:

1. Before editing a conformance expectation, scanner registry anchor, migration byte pin, or migration validation logic, the lane must record `git fetch` time, remote tip, local tip, and the latest commit touching the target file.
2. If local checkout is behind remote on that file, the lane must either rebase/recheck or explicitly justify why the stale base is intentional.
3. CTO/Security adjudication records should name the exact migration/registry/harness hashes they adjudicate. This is consistent with the mission-state amendment's `integration_tip_at_issue` field.
4. Treat sequential unmasking as expected: after fixing a blocking exact-pin failure, rerun the full heavy chain rather than assuming later steps were previously green.

## 7. Registry adjudication state still lags the evidence-stream control plane

### Verified facts

At `4153ef6`:

```text
registry_entries 305
status_pending_spot_adjudication 168
approval_source_pending_spot_adjudication 169
either_pending_spot_adjudication 169
entries_without_adjudication_status 119
status_approval_mismatches 1 [('scan-300', 'approval_only')]
scan-306 batch-registered by Noe to prevent silent fixture-callback omission; pending security-reviewer spot-adjudication
scan-307 batch-registered by Noe to prevent silent fixture-callback omission; pending security-reviewer spot-adjudication
scan-308 batch-registered by Noe to prevent silent fixture-callback omission; pending security-reviewer spot-adjudication
```

Security said at `lane-evidence/noe/security-relay-2026-12-16.md:42-46` that it approved `scan-306..308` 3/3. At the observed commit those registry entries still carry pending adjudication status at `scripts/gate-c-evidence-registry.ts:5983-6035`. This may simply be in-flight work, not an error. The machine-readable point is that approval propagation is manual and the registry cannot represent the approval evidence link itself.

The older structural mismatch remains visible at `scripts/gate-c-evidence-registry.ts:5876-5891`: `scan-300` has pending language in `approvalSource` but no `adjudicationStatus`. The registry validator tail at `scripts/gate-c-evidence-registry.ts:6038-6043` still checks only the migrationDb select-only constraint.

### Inference

The registry is doing exactness well, but exactness without adjudication-state mechanics creates a permanently growing pending tail. Meanwhile exact file/line/sql anchoring causes cascading reanchors when neighboring code shifts. This is not a reason to abandon exact anchors; it is a reason to implement the MC-05 conformance/queue checker before further expansion.

### Recommendation

1. Implement MC-05's adjudication-state validation and queue aging output.
2. Add machine-readable approval evidence links: approving lane, evidence commit/path, approval time, scope, and expiry where applicable.
3. When Security approves an entry, the same commit that updates status should cite the approval artifact; until then the scanner should report “approved-in-evidence-stream but not propagated” as a distinct state rather than forcing humans to diff prose against registry text.
4. Keep exact anchors, but generate reanchor patches mechanically where possible and require current-tip freshness before manual registry repair.

## 8. Commit/evidence taxonomy and artifact-volume governance need audit-only machines now

### Commit/path coherence

Cycle-3 window output:

```text
window_lane_subject_commits 37
zero_lane_files 2 [('f16aa21', 'lane-evidence(code-health): unify divergent money presentation on canonical formatCents'), ('3568cd6', 'lane-evidence(code-health): consolidate spreadsheet columnName and xml aliases')]
mixed_lane_and_non_lane_files 0 []
```

This is bounded, not pervasive. Still, `lane-evidence(...)` subjects remain unreliable as an evidence-only classifier. Viktor also correctly called out `e6a8fc7` as a title/diff mismatch: the commit title says fix, while the landed diff is test-only because the parent already contained the fix (`lane-evidence/viktor/sweep-verdicts-34-through-2ef9e6f.md:32-35`).

A smaller artifact-index example: `2a7007b` introduced `lane-evidence/atlas/uat-execution/screenshots/g12-01-exports.png` in the UAT-G10 commit, yet a scoped search of Atlas evidence and the UAT/RC docs finds no exact textual reference:

```text
no exact reference in atlas evidence or UAT/RC docs
```

This may be an accidental inclusion or a legitimate unreferenced raw capture. Either way, the artifact inventory cannot currently explain it.

### Aggregate visual volume

Mechanical output for cumulative lane-evidence files in this window. Byte counts are committed `4153ef6` blob bytes from `git ls-tree`, not working-tree bytes; on this `core.autocrlf=true` Windows clone, working-tree text measurements can overstate canon bytes.

```text
lane_evidence_files_in_cumulative_diff 146
files_present_at_head 146 missing_at_head 0
committed_head_bytes_for_present_files 31887915
.png 55 30446327
.txt 48 1105811
.md 35 316847
.json 8 18930
png_status_counts {'A': 55}
added_count 55 other []
added_bytes 30446327
png_files 55 png_bytes 30446327 png_over_500k 18 png_bytes_over_500k 22269747 png_over_1mb 8
```

The current artifact scanner intentionally exempts proven binary visual evidence per file, so these are not scanner violations. The policy question is aggregate shape. A release-evidence burst can be legitimate; screenshots are often the best evidence. But the fleet should not discover repository growth only after the fact.

### Recommendation

MC-11 has been added to `lane-evidence/devin-coach/proposals/machine-check-specs-1.md` as an audit-first aggregate-volume/orphan-reference checker. It deliberately does not invent numeric volume caps. It requires deterministic metrics now and explicit CTO policy values before enforcement. This complements rather than duplicates Pluto's chunk-correlation scanner proposal at `lane-evidence/pluto/artifact-chunk-correlation-scan-spec.md`.

## 9. Positive practices to preserve

1. **Adversarial remediation loop with binding closure order.** Security's structural pass of `33208c4` at `lane-evidence/noe/security-relay-2026-12-16.md:33-40` does not overclaim: it requires Release Tester re-probe before RC reliance. Angel independently reports the 20/20 regression suite but keeps the flag open pending re-probe. This is exactly how fail-open validators should be rehabilitated.
2. **Decision-grade correction culture.** Noe corrected stale G12 routing at `lane-evidence/noe/coordination-relay-2026-12-16.md:58-60`; Security corrected the Metric semantic PASS at `lane-evidence/noe/security-relay-2026-12-16.md:42-46`; Viktor appended a direct erratum rather than hiding it.
3. **Product audit quality plus rapid adjudication.** Product Engineer's heartbeat stream at `lane-evidence/product-engineer/heartbeats.md:1-9` is frequent, machine-parseable, and honest. Angel independently corroborated the settlement-approval source mechanism; CTO then issued a precise hard-block/disposition adjudication at `lane-evidence/cto/settlement-approval-enforcement-adjudication-2026-12-16.md:8-22` instead of treating it as cosmetic UX.
4. **Concurrency review done correctly.** Arsen's I-3 evidence at `lane-evidence/arsen/rob-i3-equipment-assignment-evidence.md:8-43` corrected the original audit assumption rather than implementing the wrong invariant, then fixed the true residual. Live regression evidence at `lane-evidence/arsen/rob-i3-equipment-assignment-evidence.md:68-104` includes concurrent action-shaped inserts, interleaved transactions, negative controls, and CI-fidelity provisioning. This is a model for the financial-concurrency skill proposal even though that proposal was not formally adopted.
5. **Fixture realism feedback loop.** Data Analyst's header-only settlement caveat was routed, and `a35300a` added settlement detail lineage. Viktor verified the reconciliation invariants in `lane-evidence/viktor/sweep-verdicts-36-37-through-f08ffd3.md:24-31`. Evidence-quality dependencies are being repaired rather than waved away.
6. **Runtime boundary verification.** Atlas's accidental `DATABASE_URL_SYSTEM` experiment confirmed the request server refuses to boot with controlled credentials, converting a confusing failure into positive runtime evidence (`lane-evidence/atlas/continuous-verification-2026-12-16.md:57-65`).
7. **Faithful negative evidence.** G12 is recorded as fail-open rather than forced pass; G10 records the validation-error 500 UX defect while still proving terminal-state safety; G11 records the seed role-gap rather than hiding setup grants.

## 10. Proposal adoption/convergence status at this poll

Formal CTO adoption of Devin Coach's exact proposal texts is still not visible. The mission file hash remains `ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98`, and searches of CTO/Noe/Pluto/Viktor evidence find the original mechanization routing but no explicit adoption of the Devin Coach amendments or MC numbering.

Behavioral convergence is nevertheless strong:

| Proposal/thread | Status at `4153ef6` | Interpretation |
|---|---|---|
| MC-01 RC harness | Structural remediation `33208c4` landed; binding adversarial re-probe still open | Strong validation of priority; do not mark closed early |
| MC-04 artifact scanner | Core scanner already landed; Pluto proposed chunk-correlation extension | Fleet convergence; next gap is aggregate/orphan governance |
| MC-05 registry conformance | Counts and mismatch still present; reanchors continue | Urgency increased |
| MC-06 portability | `c62f23c` root-fixed migration SQL LF canonicalization and byte pin | Partial/strong convergence for migration scope |
| MC-09 commit taxonomy | Additional bounded examples; no enforcement yet | Keep audit-only |
| MC-10 RC-G24 rollup | Evidence batch completed; existing validator output stale and implementation uncommitted | Immediate adoption priority |
| Financial concurrency review skill | No formal adoption, but Arsen's I-3 work is a model instance | Convert positive pattern into reusable checklist |

## 10A. Publication-time postscript at `037276a` (outside the pinned analysis window)

Before publication, `git fetch` showed the integration branch 38 commits ahead of `4153ef6` at `037276a`. These later commits do not invalidate the pinned cycle-3 measurements above. They do show rapid behavioral convergence on the central RC-authority finding:

1. Noe now states the exact-commit sequencing rule directly: the 52-record batch cannot become RC-authoritative retroactively, and the fleet should land RC-critical fixes, declare a short freeze, re-execute affected gates at that exact commit, decide waiver/carry-forward scope explicitly, and only then treat the dry-run scorecard as authoritative (`lane-evidence/noe/coordination-relay-2026-12-16.md:94-105`).
2. Atlas committed the UAT execution harness and driver map (`lane-evidence/atlas/uat-execution/harness/README.md:1-24`). The first version of this postscript called that a material reproducibility improvement; that framing was too strong. Pluto's subsequent adversarial review at `lane-evidence/pluto/uat-harness-rc-reproducibility-review-2026-12-16.md:9-13` finds the harness is useful forensic source material but **not RC-freeze reproducible as committed**, because it depends on Atlas-host scratch state, hardcoded database object IDs, Windows-specific tooling, fixed environment metadata, and lacks an enforced disposable-database canary. The G12 driver is specifically insufficient for the mandatory rerun: four CSV-only probes, no byte/hash binding, wrong audit-evidence surface, no commit pin, and no binary-safe XLSX/PDF capture (`lane-evidence/pluto/uat-harness-rc-reproducibility-review-2026-12-16.md:88-96`). Pluto's bottom line is forensic source material, not accepted RC harness (`lane-evidence/pluto/uat-harness-rc-reproducibility-review-2026-12-16.md:160-162`).
3. The G12 record now carries an explicit supersession notice: Pluto reproduced positive downloads at a post-SECDEF tree and a formal Atlas-owned current-tip re-run remains the RC-G24 reliance path (`lane-evidence/atlas/uat-execution/uat-g12-evidence.md:3-8`). The first version of this postscript repeated the notice's claim that the guard-order defect was remediated in `dcfc814`; that was incomplete. Angel subsequently found `dcfc814`/`04af565` fixed only part of the class, with six governed routes still generating before guard (`lane-evidence/angel/heartbeats.md:272-275`). The final six-route sweep landed in `0a1bb85`, Angel verified the generation class closed across 11 governed routes while flagging a milder byte-acquisition variant for adjudication (`lane-evidence/angel/heartbeats.md:277-281`), and Noe records Security's minimum-doctrine closure while keeping the larger preflight/completion architecture decision explicit (`lane-evidence/noe/coordination-relay-2026-12-16.md:164-173`).

A post-window search still finds no explicit CTO adoption of Devin Coach's exact mission amendments or MC numbering. The recommendations below therefore remain current, with one refinement: treat Atlas's harness preservation as useful forensic input requiring remediation, not as either a solved re-execution prerequisite or evidence validation machinery.

## 10B. Immediate G12 rerun authority correction at `d762850`

Atlas's `71d9154` G12 rerun is valuable positive current-tip evidence: all 12 report/format combinations returned nonzero downloads, byte-length binding was 12/12 exact, hash binding was controlled-probe verified, and hygiene scans found no secrets/production claims/real hostnames (`lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md:24-62`). It empirically closes the stale pre-SECDEF HTTP-500 mechanism at execution commit `037276a`.

It must nevertheless **not** be counted as authoritative RC-G24 completion as written:

1. `037276a` is an execution-time tip, not a declared frozen RC commit. Existing RC-G24 language requires every counted script record to pin the exact RC commit (`docs/phase12-rc-validation-plan.md:107`). By upstream `d762850`, the rerun pin was already 26 commits behind; exact commit binding cannot be retroactively widened.
2. The required UAT environment is a clean synthetic database built through migrations and seed only (`docs/phase11-execution-gate-uat-scripts.md:31-36`). The rerun used long-lived `lease_purchase_os_atlas` after manual drift reconciliation (`lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md:12-14`). Atlas's own reconciliation note correctly says this is inferior to fresh provisioning and that authoritative freeze re-execution should prefer a freshly provisioned database (`lane-evidence/atlas/migration-drift-reconciliation-2026-12-16.md:34-36`); Noe repeats the fresh-database freeze prerequisite (`lane-evidence/noe/liveness-request-2026-12-16.md:52-56`).
3. Existing evidence minimums require operator role, start/end timestamp, exact artifact filenames, and verdict `PASS`/`FAIL`/`BLOCKED`/`NOT_RUN` (`docs/phase11-execution-gate-uat-scripts.md:40-50`). The rerun record uses approximate local time and lowercase `pass` (`lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md:6-16`). The R8 mechanical scan additionally found no explicit operator-role field, no `started_at`/`finished_at` fields, no committed raw result JSON, no committed XLSX/PDF artifact files, and zero full SHA-256 values in the evidence markdown.
4. The record itself says no guard-rejection negative probe was executed in the rerun (`lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md:64-68`). That may be acceptable for a targeted positive-path rehearsal, but it cannot silently inherit negative-path authority from a different commit/environment.
5. The result JSON remains uncommitted scratch state (`lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md:70-75`), so key hash-binding claims are not independently reproducible from canon even though the committed driver is present.

Correct classification: **strong targeted development/rehearsal evidence closing the stale G12 mechanism at `037276a`, not RC-authoritative UAT-G12 evidence**. It may justify a narrower freeze rerun or a future named-authority carry-forward waiver, but only after the CTO explicitly declares the RC freeze/waiver rule. Until then, the Release Tester/MC-10 rollup should keep UAT-G12 `NOT_RUN` or rehearsal-classified for RC purposes, not `PASS`.

## 11. Recommended immediate CTO actions

Ordered by release risk and mechanizability:

1. **Resolve RC evidence authority explicitly.** Either freeze `7a63e227...` as the RC commit (unlikely given subsequent fixes) or label the completed UAT batch rehearsal and schedule exact-commit re-execution after freeze. Do not let “52/52 evidenced” silently become “RC-G24 complete.”
2. **Commit and rerun the RC-G24 validator now.** Preserve Release Tester's semantics, add MC-10 schema/chronology/orphan checks, emit input head+inventory hash, and make enforce/report modes explicit.
3. **Adopt the updated non-vacuous validation amendment clauses 10-12.** They directly cover stale machine artifacts, missing validator implementations, and zero-exit failing reports.
4. **Adopt a conformance-edit freshness precheck.** The RBAC incident is the clearest evidence yet. Require current-tip verification before changing migration/conformance/registry expectations.
5. **Implement MC-05 adjudication-state conformance before more registry expansion.** Do not let approvals live only in evidence prose while machine registry state says pending.
6. **Run MC-11 audit-only aggregation.** Publish one baseline artifact-volume report before choosing visual-evidence caps or externalization rules.
7. **Preserve the correction culture.** Do not use these machine checks to punish corrected mistakes; the rapid Viktor/Security/Noe errata are a strength. The checks exist to make correction cheaper and earlier.

## 12. Mechanical reproduction appendix

Exact complete commands and verbatim outputs are preserved in `lane-evidence/devin-coach/fleet-analysis-3-reproduction.md`. That artifact includes the full window/classification probe, UAT inventory/schema probe, pin-distance probe, chronology probe, committed-blob capture scan, registry-state scan, subject/path coherence scan, orphan-reference probe, RBAC timing sequence, and post-window G12 rerun authority scan. No secrets were used.

Important reproduction note: reading working-tree files on this Windows clone with `core.autocrlf=true` shows CRLF line endings even though committed blobs are LF. The canon-byte scans intentionally use `git ls-tree` size metadata or pinned `git show 4153ef6:<path>` blob reads rather than incidental working-tree bytes.
