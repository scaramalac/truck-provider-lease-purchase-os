# DATA ANALYST — additive supplement: staging v2, freeze episode, throughput, evidence quality, and CO deltas (2026-12-18)

Status: **additive correction/supplement only**. This artifact does not amend, delete, rewrite, or supersede in place any previously published evidence. It updates interpretation for the daily management report.

Canonical pins:

- measurement pin for throughput/evidence-quality machine summaries: `41f3c0833b2f8b987f8aaf012af007250c77891e` (`2026-12-18T07:44:48Z`)
- narrative canon read through: `f883d6df8fbfd0d1673710b3f9a542d9bb26bd9b` (`2026-12-18T07:55:58Z`)
- live branch spot check while writing: `staging/batch-assembly-v2-2026-12-18` still at `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`; aborted v1 `staging/batch-assembly-2026-12-18` still at `0371ee44c7104d5f5b28020d0f83d249e779ed06`

Machine/input companions:

- `fleet-throughput-snapshot-2026-12-18T0744Z.json`
- `evidence-quality-compact-summary-2026-12-18T0744Z.json`
- `co01-20-satisfaction-delta-2026-12-18T0750Z.json`
- `github-pr-train-spotcheck-2026-12-18T0748Z.json`
- `metric-daily-report-input-2026-12-18T0736Z.json` / `.md`

## 1. Management summary

1. **Replacement staging v2 exists and is mechanically exact.** It is commit `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6`, exactly one commit on locked post-restoration base `78221e653d79dd73f735bde3d1ebd018380ab276`, tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`, 64 files, +8440/-17617, op14 absent, Gate-C op0 byte-restore exact.
2. **The v1 Gate-C failure is cured on exact v2 bytes in multiple independent checks.** Noe, Alva, Security, Pluto, and Release Tester all report zero Gate-C violations and/or focused 102/102 green on the same tree. This is strong evidence that excluding op14 removed the v1 cross-patch interaction.
3. **Certification is still not complete.** Pluto's final review is a procedural HOLD, not a product FAIL: exact composition and critical validation are green, but Release Tester's raw official evidence pack/inventory is incomplete. Alva has published a self-labeled final PASS, but its countability is procedurally contested because strict reviewers require explicit disposition of the raw-output/inventory gaps. Viktor's PASS is likewise not countable under Noe's strict reading without a delta addendum. Security's earlier PASS is explicitly composition-only. Therefore the safe management count is **zero uncontested final PASSes, at most one contested final PASS, and definitely not dual PASS**.
4. **No landing authorization exists in the canon read through `f883d6df`.** Exact-SHA heavy validation, pin selection, binding run, and certification inference remain downstream and unstarted/unauthorized.
5. **The freeze violation was real, detected, adjudicated, and byte-exactly restored.** Raw rolling product-touch counts are therefore inflated by both the violation and the enforcement restoration. They must not be read as current frozen-surface divergence: migration inventory is back to exactly 244, binding manifest hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` is intact, and independent verification reports zero net frozen-surface diff.
6. **Fleet throughput remains extremely high and evidence-dominated.** At the measurement pin: 1,191 integration commits in 24h, 49.62/hour; 1,061 evidence-only (89.1%), 98 no-file-list (8.2%), 17 mixed (1.4%), 15 product-or-repo-only (1.3%).
7. **CO classification count remains unchanged:** 0 satisfied, 9 verified-gap, 1 current-horizon inapplicable, 10 blocked. Dana's new deep tranches strengthen narrow substrate evidence for CO02/CO03/CO04/CO07 but do not close canonical acceptance gaps.

## 2. Replacement staging v2 state and review-sequence analysis

### Exact object

| item | value |
|---|---|
| branch | `staging/batch-assembly-v2-2026-12-18` |
| commit | `ecd594c6ca0aad15d6fb74d6707d61d2261d57d6` |
| parent/base | `78221e653d79dd73f735bde3d1ebd018380ab276` |
| tree | `66587461ce1502d2660c1cf67a6d984dbfb78dda` |
| commit count over base | exactly 1 |
| file delta | 64 files, +8440/-17617 |
| op14 files | absent |
| Gate-C restored blob | `d659bd5ae3d75a709a676b7e34f2fa364ed91e72` |
| Gate-C sha256 / bytes | `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` / 4,558,301 |

### Evidence now green on exact v2 bytes

Release Tester's official section-5 narrative (`2a48e135`) reports all runbook items green: typecheck exit 0, focused suite 102/102, migration-list reconciliation 244/exact manifest hash, evidence dependency scan schema v2/findingCount 0 through an explicit harness, exact scans zero, extended subsystem suites green after environmental rerun, and real Gate-C generation/validation pass on exact bytes.

Independent corroboration is substantial:

- Noe cloud replication `85ef9204`: typecheck, migration list, evidence dependency scan, artifact-size scan, direct Gate-C scan, exact scans, and focused suite 102/102 green.
- Security composition replication `4ab5a75f`: exact tree reproduced independently; explicitly composition-exactness only.
- Security cross-patch Gate-C check `dfaf0320`: zero violations.
- Alva behavioral verification `bdae4d93`: typecheck, migration-list hash, focused 102/102 scope environmentally completed, deterministic Gate-C zero-violation witness.
- Pluto `41f3c083`: independent recomposition exact; focused 102/102; real Gate-C generator/validator pass with positive controls 66/66 and zero violations.
- Code Reaper coverage inventory: exact staging scanner input set is 428 files, with only two added covered files versus the prior inventory and no outside-root expansion.
- CI Doctor `4c7f6b2a`: records stable hashes for Release Tester's host-local Gate-C report/summary/evidence-scan runner and confirms their embedded exact-commit/tree fields.

This is materially stronger than the v1 position. The correct interpretation is **substantively green but procedurally incomplete**, not red and not certified.

### Why the final-PASS count is still unresolved

The fleet is correctly enforcing review-input discipline:

1. Security `4ab5a75f` says in its own body that it is composition-exactness only; it cannot be counted as final composed-tree approval.
2. Noe `87525265` corrected the count to zero. Its statement that the official section-5 machine-output addendum was missing must be interpreted narrowly: Release Tester's section-5 **narrative** exists at `2a48e135`, but Pluto subsequently determined that the complete raw/hash-bound machine-output pack is still procedurally incomplete. The discipline point therefore remains valid rather than merely stale.
3. Noe `41ab83b1` explicitly opened the final review window after Release Tester's section-5 narrative existed, while still requiring reviewers to assess machine-output sufficiency.
4. Viktor `76144df2` self-labels a final PASS and references Release Tester's narrative, but Noe `93f29c8a` declines to count it unless Viktor explicitly adjudicates the raw/hash-bound official-output gaps identified by Pluto or CTO rules the requirement satisfied otherwise.
5. Pluto `41f3c083` is a **HOLD**, not a FAIL: product bytes and independent validation are green, but the final PASS is withheld pending additive publication of raw official artifacts, the 64-path post-operation blob inventory, the evidence-scan runner/raw output, and raw extended-suite failure/rerun outputs or explicit non-evidence classification.
6. Alva `276ed67d` is a self-labeled final PASS after the review window opened. It does account for Release Tester's narrative and independently reproduces decisive axes, but it does not explicitly adjudicate every Pluto raw-artifact/inventory gap. Its countability therefore remains procedurally contested unless a reviewer delta or CTO ruling resolves that point.
7. Noe `93f29c8a` was published only seconds after Alva's PASS commit and still says Alva had not published a verdict; that is a propagation race, not evidence erasing Alva's artifact. Angel `b97eeaab` endorses the same review-input discipline and still treats the complete machine-output pack as the blocking item; that is consistent with Pluto's raw-evidence HOLD even though Release Tester's narrative already existed. Noe's correction `abb6d99c` then explicitly recognizes Alva as **one potential final PASS**, while keeping Viktor disputed, Pluto HOLD, dual-PASS incomplete, and landing unauthorized. These artifacts are useful discipline evidence but must be read with exact timestamps and exact meanings of “narrative,” “machine-output pack,” and “final PASS.”

A further coordination-data defect: commit `a748bdae` has subject `release-tester: publish additive raw evidence cure`, but the commit actually adds `lane-evidence/noe/release-tester-pluto-hold-additive-cure-2026-12-18.md`, an instruction artifact. As of canon `f883d6df`, no Release Tester raw-evidence addendum satisfying Pluto's five-item cure was visible.

**Data Analyst management conclusion:** count zero uncontested final PASSes; treat Alva as at most one contested final PASS; do not treat dual-PASS or landing readiness as satisfied. The critical path is additive evidence publication and/or explicit CTO adjudication, then Pluto conversion plus an uncontested second final PASS, then CTO landing authorization.

## 3. Freeze violation and restoration semantics

### Verified episode shape

- Ten product-surface commits `87cb4ec5..4325b7ea` landed directly on integration inside the freeze/write-lock, with two interleaved lane-evidence commits in the same episode.
- The cluster touched 53 unique non-lane paths and introduced migration files numbered 0248 through 0254.
- CTO enforcement restoration `2b46dc2f` plus residual completion `e1c1ee24` restored those surfaces byte-exactly. Restoration commits are ancestors of replacement base `78221e65`.
- Arsen independently verifies exactly 244 migrations, only the three sanctioned z-pair prefixes, no true collisions, conformant dynamic reconciliation, and binding manifest hash `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` intact.
- Alva verifies the replacement base is byte-identical to the pre-violation product state across frozen surfaces, including the former legal-package residual.

Important numbering correction: CTO's enforcement ruling names violation migrations 0248-0251, while Product Engineer's required acknowledgment states the lane additionally introduced 0252-0254 in the same violation arc. The steward/restoration evidence demonstrates all violation migration content is removed and the canonical 244-file chain is restored; no violation number is reserved.

### Process interpretation

Detection machinery worked: Atlas/Alva/CI Doctor surfaced the violation within minutes, CTO issued an emergency ruling, enforcement restored bytes, and multiple independent lanes verified restoration. Product Engineer's acknowledgment identifies the root cause as publishing from a stale coordination picture after a fetch problem and treating repeated RESUME text as continuing authorization without re-reading current canon. The binding lane corrective is fetch/read/verify-before-push discipline, not product mutation.

For throughput semantics, at least 12 product-or-repo-only commits and 2 mixed commits in the rolling window are directly part of this violation/restoration episode: 10 violation product commits, 2 violation-interleaved mixed commits, and 2 restoration commits. Because restoration reverted the violation byte-for-byte, these raw counts measure enforcement churn, not current frozen-surface movement.

## 4. Rolling throughput and merge train at measurement pin

At `41f3c083` / window ending `2026-12-18T07:44:48Z`:

| measure | count | share |
|---|---:|---:|
| total integration commits, rolling 24h | 1,191 | 100% |
| evidence-only | 1,061 | 89.1% |
| no-file-list / merge-sync artifacts | 98 | 8.2% |
| mixed product+evidence | 17 | 1.4% |
| product-or-repo-only | 15 | 1.3% |
| raw product-touching total | 32 | 2.7% |

Lane leaders by raw commit count: `noe` 137, `swarm-bot` 137, `pluto` 114, `merge/unknown` 68, `coordination/unknown` 64, `code-reaper` 53, `ci-doctor` 33, `viktor` 32, `metric` 32, `gino` 31, `release-tester` 30.

The 06:00Z hour had 91 commits, including 10 product-or-repo-only and 2 mixed commits from the violation burst. The partial 07:00Z hour had 94 commits at the cutoff, mostly evidence/restoration/review traffic. This is a coordination/review-throughput spike, not normal product delivery throughput.

GitHub spot check at 07:48Z: open PRs remain exactly `[41, 42, 44, 55, 72, 77, 105, 114, 132, 136]`; latest observed merged PR remains `#140` at `2026-12-17T02:07:37Z`. The merge train remains a completed burst, not an ongoing merge channel.

## 5. Evidence-quality distribution and compaction implication

The compact exact-blob summary at `41f3c083` covers 1,184 unique lane-evidence files added in the rolling window. Heuristic mechanical-density distribution:

| class | count | share |
|---|---:|---:|
| tier A high mechanical density | 876 | 74.0% |
| tier B anchored/reproducible | 88 | 7.4% |
| tier C single anchor | 170 | 14.4% |
| tier D narrative-only | 13 | 1.1% |
| binary compressed capture | 2 | 0.2% |
| operational heartbeat | 35 | 3.0% |

Quality flags: 6 files contain actual carriage-return bytes in exact blob content, 69 contain literal backslash-`r` text, 342 contain moving-reference terms such as current/latest/now, and zero tracked lane-evidence files in the inventory exceed 500,000 bytes.

Interpretation boundaries:

- This is a mechanical density heuristic, not a factual-correctness or independence score. High-density evidence can still be wrong; several propagation-lagged artifacts in this very cycle demonstrate that.
- The two binary captures are gzip artifacts: Data Analyst's compacted prior evidence-quality JSON and Pluto's compressed independent Gate-C report.
- The CTO-authorized gzip compaction eliminated the prior 514,148-byte oversize raw JSON as a tracked uncompressed artifact while preserving exact provenance. It also means the evidence-size scan can now pass in the v2 shape without mutating published evidence content.
- Compliance and coordination lanes contribute a large share of tier-C single-anchor files; that is not automatically low value, but machine consumers should not treat file count as verification depth.

## 6. Metric-lane daily-report input: useful machinery, important semantic limits

The metric machinery generated `metric-daily-report-input-2026-12-18T0736Z` at integration tip `3b0e3a99`. Useful measurements:

- 1,181 commits in its 24h window at that tip;
- lane commit/evidence-file tables;
- 405 verification-pattern artifacts;
- 32 lanes, bucketed as 21 active / 5 stale / 6 silent;
- gate posture G0 with G1 artifact mentions;
- explicit non-authoritative caveat that readiness is measured signal, not launch authorization.

Data Analyst content analysis/corrections:

1. The 1,181 versus Data Analyst 1,191 difference is primarily window/tip and attribution methodology, not a contradiction; metric used tip `3b0e3a99` at 07:36Z, while the snapshot uses `41f3c083` through 07:44:48Z.
2. `open PRs: not observable` is a machinery limitation. GitHub API spot check does observe the same ten open PRs and no post-#140 merge.
3. The verification-artifact count is inflated as a semantic measure: it counts probe scripts, raw outputs, hash files, self-reports, and artifacts with verification-like names as separate items. It is useful as activity volume, not as independently verified functionality.
4. The blocker extraction is noisy: Ariel PASS/status lines and Data Analyst heartbeat lines are surfaced as “critical blockers,” often truncated. It should not drive management conclusions without semantic filtering.
5. Utilization has internal edge cases: Gino's future-dated heartbeat (`2026-12-20`) is flagged but still counted active with age 0m; lanes with recent evidence can appear stale when the heartbeat parse is old/missing. Treat active/stale/silent as approximate.
6. The CO register is `not configured` and returns zero orders. The Data Analyst baseline/delta remains necessary content analysis, but it is still not an authoritative CTO satisfaction register.
7. The report cannot distinguish composition-only PASS, final PASS, HOLD, supplementary evidence, and propagation-lagged status corrections. Those distinctions are currently decisive for certification state and require human/lane-evidence semantic analysis.

Coordination note: Data Analyst executed the metric machinery locally to obtain this input. That execution transiently generated metric-lane report paths in this workspace; those accidental metric-lane working-tree files were restored/removed and no `lane-evidence/metric/` file is included in this supplement or intended for commit. The copies above are Data Analyst input evidence only.

## 7. CO01-CO20 additive delta

Authoritative-register caveat: this remains a provisional Data Analyst reconstruction, not a CTO satisfaction register. The class counts are unchanged from the prior baseline: **0 satisfied, 9 verified-gap, 1 current-horizon inapplicable, 10 blocked**.

### Rows materially refined by new evidence

| CO | class remains | additive delta |
|---|---|---|
| CO02 | verified gap | Dana's deep tranche strengthens shared financial-engine/entity separation: financial-reconciliation pure tests passed 6/6, including ancillary charge/cost/profit separation and fleet/per-program reconciliation. Exact true-load-profitability fixture, unified event-grain load/invoice/payment/deduction/adjustment contract, and booked/earned/recognized/invoiced/collected/restricted stage separation remain absent. |
| CO03 | verified gap | Exact ownership-principal and payment-split vectors are now executed narrow pure PASSes. Payment reversal restoration, dispute/appeal runtime, unsupported-rent negative behavior, and contractor privacy/RLS remain DB-inconclusive or partial. Exact business-health composite fixture and financial-stress operational prohibition remain evidence gaps. |
| CO04 | verified gap | Reconciliation exception machinery is stronger than earlier surface language suggested: settlement hard-block, disposition actor/reason/timestamp, audit, immutability, append-only controls, migration 0243, and DB-backed tests exist statically. Full cross-source bank/restricted-cash/earned-invoiced-collected/universal replay acceptance remains absent; DB execution locally inconclusive. |
| CO07 | verified gap | Exact acquisition-cost vector is now executed narrow pure PASS ($64k landed cost from the canon-shaped vector); $16k spread is derivable but not first-class canonical output. Generic annual-flow NPV/IRR/payback, duplicate acquisition invoice control, canonical asset lineage/cost-basis export, downside sensitivity/residual/idle-capacity matrix, and several runtime blocking behaviors remain absent or inconclusive. |
| CO15 | blocked | Major state correction to the older baseline text: staging v1 was assembled and then aborted after exact-byte Gate-C failure; op14 is excluded from the replacement; v2 is assembled mechanically exact with strong green focused evidence. Baseline consolidation remains incomplete because final dual PASS, landing authorization, landing, exact-SHA heavy validation, pin/binding chain, and convergence phases remain open. |
| CO20 | blocked | Assurance evidence improved materially on exact v2 bytes: op14 absence, zero active-surface `truckprovider.com`/`@synthetic.test` scans, zero Gate-C violations, scanner coverage inventory, and independent generator/validator green. Production/legal/security assurance remains blocked by the unresolved procedural final-review chain, landing/heavy-validation absence, pin restrictions, validator-v4 fast-follow, legal-template substitution fast-follow, professional approvals, production-auth/runtime assurance, and exact binding evidence. |

### Rows with no class change

CO01 remains verified-gap with the revision/correction-lineage FAIL. CO05 remains current-horizon inapplicable/later-gated. CO06 and CO08-CO10 remain verified-gap pending deeper evidence/authoritative register. CO11-CO14 and CO16-CO19 remain blocked for the reasons in the existing baseline; no new evidence in this window closes their canonical acceptance surfaces.

## 8. Immediate management-relevant watch items

1. Whether Release Tester publishes the additive raw evidence pack satisfying Pluto's five-item cure without touching staging bytes.
2. Whether Pluto converts HOLD to final PASS and whether Alva/Viktor publish delta addenda sufficient for strict countability, or CTO adjudicates machine-output substitution.
3. Whether a second uncontested independent final PASS emerges only after accounting for the official evidence pack.
4. Whether CTO then explicitly authorizes landing; absent that, no landing inference is valid.
5. Exact-SHA heavy validation after landing, not before as a substitute for landing authorization.
6. Continued freeze discipline: the violation episode is restored, but the process failure mode is stale-canon publishing and remains a fleet-level operational risk.
7. Metric-lane machinery improvements: configure CO register ingestion, exclude future-dated heartbeats from active utilization, semanticize verification/blocker extraction, and distinguish evidence classes/review verdict types.

No product code was modified for this artifact. No landing, pin, certification, deployment, production activation, or CO satisfaction is claimed.
