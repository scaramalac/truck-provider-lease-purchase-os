# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T17:15Z finalization; measurements/input captures are 16:30Z-16:32Z; post-cutoff canon corrections are through `1c3924c7`.
**Integration analysis pin:** `e708d9cdb9954b1ec5532a6345857e58a046259d` (`lane-evidence(gino): heartbeat — zero finance deltas, freeze 7.5h clean`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T16:28:48Z through 2026-12-17T16:28:48Z.
**Canon cutoff:** `e708d9cdb9954b1ec5532a6345857e58a046259d` (2026-12-17T16:16:45Z committer time, normalized UTC) for measurements. Later canon does not invalidate these cutoff-pinned measurements; explicit post-cutoff corrections through `1c3924c7` are included because they materially change scanner, CI-CN, synthetic-email, and matrix readiness. External GitHub Actions observations through 2026-12-17T08:57Z remain the newest validate-executed observations included here; no frozen product-surface landing occurred after the hard freeze, so later evidence-only CI checkmarks are not candidate-validation evidence.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T163032Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T163111Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z. That is 16.1 events/hour during the 2.11-hour active burst, 1.42/hour over rolling 24h, and zero additional PR merges in the approximately 14.38 hours after #140 as of the 16:30Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: #41 plus orphan PRs #42, #44, #55, #72, #77, #105, #114, #132, #136. #114 still requires Security concurrence.
3. **Integration-branch operational velocity remains extremely high and evidence-dominated.** 932 commits landed in rolling 24h (38.79/hour): 844 evidence-only (90.6%), 31 product-or-repo-only (3.3%), 40 mixed (4.3%), and 17 no-file-list merge artifacts (1.8%). Product/repo-touching commits total 71 (7.6%) before semantic discounting. Raw commits are operational activity, not accepted product throughput.
4. **Hard-freeze compliance is sustained.** No frozen product-surface path has landed since CTO `d595a03d`. The 09:00Z hour is 50/50 evidence-only; 10:00Z through 15:00Z each contain one mixed Technical Writer root-docs/lane-evidence commit in the CTO-ruled unfrozen root-docs class (`8286a266`, `3fc0c32f`, `3a1fa28b`, `fc39bf26`, `3a01c230`, `54247d2c`); the partial 16:00Z window is 9/9 evidence-only. Certification-state/validation-result/evidence-hash docs remain evidence-adjacent and batch-controlled.
5. **Evidence mechanical density remains high.** Of 810 newly added lane-evidence files, 594 (73.3%) were tier-A, 109 (13.5%) tier-B, 100 (12.3%) tier-C, 2 tier-D, 1 binary, and 4 heartbeats. Hygiene flags: 2 oversize artifacts, 153 moving-reference files, 47 literal backslash-`r` files, and 3 files with actual committed CR bytes. The mutated oversize Gate-C artifact still requires byte-restore to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
6. **Metric machinery and this lane agree on raw window volume.** The 16:31:11Z metric input counts 932 commits/24h, 258 verification-pattern artifacts, 28 lanes with 21 active / 4 stale / 3 silent, 9 blocker lines, and gate G0. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps remain non-probative certification measures.
7. **The certification candidate pool is unchanged because the freeze is holding.** Exact validate-executed heavy greens remain `04f06c37` and `6ff2802b` (54/54 steps). Newest frozen product/test content remains red at `59150cb4` and `6c00fa10` because the mutated Gate-C artifact fails evidence-artifact policy and Phase 12 audit also fails.
8. **SE-R3 emission machinery remains the first fully review-complete batch item.** Viktor and PAT supplied the required independent PASS coverage. Scope remains emission machinery only.
9. **No scanner candidate is currently review-passing; v22 and v23 both failed after the measurement cutoff, and v24 is now prohibition-by-class redesign work.** At cutoff, v22 sha256 `2c7d851fa36c83cbd97bb0ea074a1d9f620aed3b62e9348a2b45a6e481942a37` was packaged with Pluto review claimed but no verdict. Post-cutoff Pluto FAILed v22 because named/destructured namespace-valued exports such as `import { posix } from 'node:path'` still mutate trusted root `path` with zero findings. Noe packaged v23 sha256 `b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830` closing namespace-valued export identity/re-export forms; Pluto then FAILed v23 because copied capability constructors such as `process.getBuiltinModule` escape containment, Noe disclosed `node:vm`/`data:` dynamic-code channels, and a cross-file helper can mutate a builtin namespace while the validation surface still scans clean. CTO now directs v24 as prohibition-by-class/fail-closed containment, not form enumeration. No v24 artifact exists at `1c3924c7`.
10. **CI-CN canonical-name machinery is again not binding-ready after post-cutoff end-to-end review.** At cutoff it appeared repaired/closed after control-suite PASSes. Post-cutoff CI Doctor FAILed live binding execution: generated canonical database names are rejected by mutating driver preflight, Windows drive-letter spellings bypass inside-repo containment, and relative output roots are accepted/emitted unresolved. Viktor independently reproduced all three and formally amended CI-CN PASS to FAIL. Injection/quoting closure and identity-gate presence remain real, but suite-green is not execution-viable; repair and live-driver re-probe are required.
11. **Disbursement-catch correctness evidence is strong; exact-commit CI remains open.** Alva's environment-independent scratch-database 5/5 reproduction supplements Viktor's reproduction. The remaining certification property is validate-executed CI green at probe-containing content.
12. **IVC-R9..R11 is independently review-complete as batch material.** Pluto PASS-with-amendments plus Angel and Alva second-review PASSes provide multi-lane coverage. Exact pack execution at the final batch commit remains required.
13. **Migration-LF v2 is now mechanically and DB-backed replay-verified, subject to batch authority.** QA independently PASSed exact patch `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` with canonical-byte identity, typecheck, 36/36 focused tests, 16/16 synthetic temporary-database migration-runner tests, 244-migration manifest validation, and a scratch side-effect probe showing lone-CR/mixed inputs refuse before execution. Code Health independently PASSed the amendments with semantic probes. Whether this fully satisfies the originally Pluto-assigned doctrine/semantic lane is a batch-authority disposition, but the DB-replay blocker is materially closed.
14. **V5 oracle wiring is now canon-fit but still not operationally closed.** Compliance gives exact wiring patch `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` canon-fit PASS after a 55/55 mechanical probe: the product-owned fixture reconstructs to the exact Compliance-pinned canonical manifest digest `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` without confidential oracle values. This is oracle-identity wiring approval only; batch inclusion, exact landing, required-mode validation, and negative controls remain open.
15. **Synthetic-email is independently FAILed as universal closure; RT-G24V-01 is now dual-PASSed as batch material.** Noe's sweep patch sha256 `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3` is mechanically correct for exactly 41 `info@truckprovider.com` literals across 31 files, and Avatar verifies portal-scope removal completeness; CI Doctor nevertheless FAILed it as the claimed universal synthetic-email closure because ordinary synthetic fixture users remain outside `@example.invalid` and deliberate negative controls are unclassified. RT-G24V-01 now has Alva machinery PASS plus Pluto semantic-primary PASS accepting the 20/37 applicability canon and EG-12/13/20/30 exclusions; it is batch-ready as reviewed material, subject to exact assembled-batch-byte review and binding-run operator negative-probe evidence.
16. **Batch governance remains moving and compressed readiness language is unsafe.** Settlement isolation is double-PASSed. Gate-C hash-only and migration-LF v2 are patch-level batch-ready. RT-G24V-01 is dual-PASSed as batch material but exact composed batch bytes still require review. CI-CN is FAILed end-to-end. Scanner v22/v23 both failed; v24 must implement CTO's prohibition-by-class grammar and also close cross-file mutation propagation. Matrix v5 sha256 `ad5ff3a08900d239f6591554bf1c95ba1da9c8dca89aa21434f4cdc14d4d31ca` is packaged with implementer 53/53 and template-capability closure, but mixed string concatenation is explicitly documented as an open syntactic dead-end and no independent review exists. Synthetic-email is FAILed as universal closure despite correct literal rotation. The manifest was refreshed for v23/email sweep and is stale after the v23 FAIL and email FAIL; authoritative scope decisions for oracle wiring/machinery, GM-R3, synthetic-email repair/sequencing, and batch composition remain open.
17. **Post-cutoff canon reverses several apparent closure signals while also resolving one adjudication bottleneck.** PAT delta26 supersedes the delta25 quiet-convergence compression: freeze remains clean roughly 8h, but CI-CN end-to-end is FAILed, scanner v22/v23 are FAILed, synthetic-email universal closure is FAILed, GM-R3 v5 remains unreviewed, and batch assembly remains unexecuted. RT-G24V-01 is a positive counter-move: semantic-primary adjudication is now PASS, making it dual-PASSed batch material. Devin Coach explicitly warns that “late convergence” vocabulary is ahead of machine state because staged, double-PASSed, adjudicated, scope-decision-pending, and not-yet-implemented states are being compressed. This lane adopts that caution.
18. **Oracle scope is clarified but still not operationally closed.** Compliance states the oracle manifest pin is authoritative only for synthetic-validation oracle identity. Wiring and machinery are one operational control: either include both machinery-first and validate exact composed bytes, or explicitly defer both while recording `FIXTURE-ORACLE-PIN` open and not citing fixture harness results as binding oracle-pinned validation. Independent exact-bytes/composed-tree review remains required either way.


## 2. Merge-rate analysis

### Verified measurements

| Measure | Value |
|---|---:|
| PRs observed by public GitHub API capture | 137 |
| merged all-time in observed set | 115 |
| open at capture | 10 |
| closed unmerged at capture | 12 |
| merged in rolling 24h | 34 |
| rolling-24h merge rate | 1.42 merges/hour |
| first train merge | #2 at 2026-12-17T00:00:50Z |
| last observed train merge | #140 at 2026-12-17T02:07:37Z |
| active burst duration | 2.11 hours |
| active-burst merge rate | 16.1 merge events/hour |
| since-midnight average at capture | 2.06 merges/elapsed hour |
| median inter-merge gap | 0.683 minutes |
| mean inter-merge gap | 3.842 minutes |
| maximum inter-merge gap | 33.95 minutes |
| merges after #140 before capture | 0 |

Merged PR sequence:

```text
2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
20, 21, 22, 23, 24, 25, 26, 27, 28, 35, 29, 30, 31, 32, 33, 34, 140
```

Open PRs at capture:

```text
41, 42, 44, 55, 72, 77, 105, 114, 132, 136
```

### Interpretation

The train was real accepted-deliverable throughput during the burst: tightly sequenced PR merges into `main`, with median inter-merge spacing under one minute. It is not a sustainable daily rate. The correct management decomposition is:

- **burst capacity:** 16.1 merge events/hour for 2.11 hours;
- **rolling daily average:** 1.42 merge events/hour;
- **post-train continuation:** zero merge events after #140 through the capture;
- **release progress:** not measurable from PR count alone because convergence, exact validation, certification blockers, batch assembly, and controlled pin execution remain open.

## 3. Integration-branch commit velocity

### Verified distribution

| Commit class | Count | Share |
|---|---:|---:|
| evidence-only | 844 | 90.6% |
| product-or-repo-only | 31 | 3.3% |
| mixed product/repo and evidence | 40 | 4.3% |
| merge commit with no first-order file list | 17 | 1.8% |
| total | 932 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 170 | coordination/registers/scanner packaging/batch manifest dominate |
| pluto | 102 | adversarial scanner/collector/batch/migration reviews dominate |
| swarm-bot | 100 | fleet health snapshots |
| atlas | 48 | freeze/binding-RC harness preparation and repair closure |
| angel | 41 | corroboration/validation posture and verification protocol |
| cto | 36 | binding adjudications/directives |
| alva | 35 | verification/escalations/independent reproduction |
| shared/unknown | 41 | attribution-limit bucket, not a lane |
| viktor | 33 | verification sweeps/pre-landing re-reviews and PASS→FAIL amendment |
| arsen | 32 | migration/escrow evidence and implementation-adjacent work |
| metric | 36 | reporting machinery/input refreshes and lane migration |
| gino | 34 | escrow binding and oracle provenance grading |
| release-tester | 29 | integrated-validation executor increments, staged repair, cloud-probe design |
| qa | 15 | fixture/oracle/migration-governance preparation and replay |
| pat | 26 | conformance deltas and independent reviews |
| pr-shepherd | 25 | convergence tracking |
| avatar | 19 | freeze-discipline checkpoints |
| code-health | 19 | GM-R scanner redesign/review and migration-EOL review |
| compliance | 13 | machine-verifiable canon reviews |
| ci-doctor | 17 | validation/batch machinery reviews |

Hourly operational intensity stayed high through the analysis morning: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, 50 at 09:00Z, 50 at 10:00Z, 58 at 11:00Z, 67 at 12:00Z, 54 at 13:00Z, 39 at 14:00Z, 42 at 15:00Z, and 9 in the partial 16:00Z window covered by the capture. The freeze-compliance signal is path-based, not merely class-based: 09:00Z is entirely evidence-only; 10:00Z through 15:00Z each include one mixed Technical Writer root-docs/lane-evidence commit in the CTO-ruled unfrozen root-docs class; no frozen surface was touched. This is fleet coordination/validation churn, not accepted product-unit throughput.

Lane-attribution caution: `shared/unknown` includes most no-file-list synchronization merges plus product-or-repo commits whose lane cannot be inferred mechanically. Metric lane's independent corroboration found the same class of divergence between implementations and recommends approximately ±3% tolerance for lane-level decision use unless trailers such as `Lane: metric` become required commit metadata.

## 4. Evidence-quality distribution

Mechanical scoring dimensions:

1. exactness — file:line references or exact SHA/hash tokens;
2. reproducibility — command/query/output vocabulary, machine-readable artifacts, executable probes;
3. provenance/chronology — timestamps, generation/commit/database identity;
4. verdict/control result — pass/fail/verdict/count/invariant language.

This is a mechanical density heuristic. It does not validate truthfulness, independence, or semantic adequacy.

### Verified distribution

| Class | Files | Share |
|---|---:|---:|
| tier A — high mechanical density | 594 | 73.3% |
| tier B — anchored or reproducible | 109 | 13.5% |
| tier C — single anchor | 100 | 12.3% |
| tier D — narrative-only | 2 | 0.2% |
| binary capture | 1 | 0.1% |
| operational heartbeat | 4 | 0.5% |
| total | 810 | 100.0% |

Lane concentration:

- highest volume: compliance 165 files, Noe 119, CI Doctor 61, release-tester 48, Alva 41, Pluto 39, Atlas 35, CTO 32, Data Analyst 31, Code Health 31, PAT 29, Arsen 26, QA Engineer 24, Viktor 20;
- high-tier density is especially strong in PAT (28/29 tier-A), QA Engineer (23/24), Data Analyst (29/31), Noe (107/119), Pluto (35/39), Alva (30/41), release-tester (41/48), Atlas (33/35), Viktor (14/20), CI Doctor (43/61), Arsen (19/26), CTO (22/32), Angel (11/11), Devin Coach (16/16), Software Factory (9/9), and Anomaly Watcher (6/6);
- compliance remains high-volume but mid/low-tier heavy in this window: 50 tier-A, 36 tier-B, 79 tier-C;
- Devin Coach is small-volume but uniformly high-density in this window: 16/16 tier-A;
- the binary-capture count is low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 153 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 47 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 3 | isolated line-ending/content hygiene issues; checkout CRLF conversion is explicitly excluded |
| binary captures | 1 | useful visual evidence but not machine-adjudicable without linked controls |

The correct management interpretation is **higher mechanical evidence density with a known evidence-artifact policy blocker**, not “bad evidence.” Correction density remains informative: many high-tier artifacts are independent FAIL reviews and reproductions. That is healthy adversarial validation behavior, but it is also direct evidence that certification is incomplete.

## 5. Exact-validation and artifact-policy measurements

Jobs-API capture summary:

| Run | Exact commit | validate result | Failed validate steps |
|---|---|---|---|
| `50007013661` | `04f06c37` | success, 54/54 steps | none |
| `50007215282` | `6ff2802b` | success, 54/54 steps | none |
| `50011357610` | `59150cb4` | failure | `Run npm run scan:evidence-artifacts`; `Run Phase 12 release-candidate audit` |
| `50012226920` | `6c00fa10` | failure | `Run npm run scan:evidence-artifacts`; `Run Phase 12 release-candidate audit` |

Data Analyst local reproduction of the artifact-scan failure at the pre-hard-freeze analysis pin:

```text
evidence-artifact size scan failed:
docs/evidence/gate-c-final-zero-count-scan.json: grandfathered-artifact-mutated: 5865465 bytes sha256=b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c
```

Interpretation:

1. The artifact-scan failure is mechanically explained: `docs/evidence/gate-c-final-zero-count-scan.json` was a hash-grandfathered oversize artifact, and `59150cb4` regenerated/mutated it. The canonical blob remains sha256 `b94bd79d…` at this cutoff. The scanner is doing exactly what the policy says.
2. Arsen verified there is no registry↔artifact sha coupling: byte-restore to immutable content sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` is self-consistent and requires no cascading registry edit. Batch validation must not commit any regenerated scan back to the artifact path.
3. Alva's disbursement reproduction supplies strong environment-independent correctness evidence, but exact-commit CI execution remains a separate certification property. CI execution is still blocked until the batch repairs artifact policy and validate greens at probe-containing content.
4. Evidence-only pushes may show successful `ci` conclusions because the heavy gate intentionally skips `validate` for documentation/evidence-only diffs. Those checkmarks must not be reported as candidate validation.
5. Because no frozen product-surface content changed after hard freeze, the absence of newer validate-executed runs is expected. It is evidence of freeze compliance, not evidence that the red state healed.

## 6. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane executed that machinery at the cutoff and preserved the generated JSON as input. The report counts 932 changesets/24h, 258 verification-pattern artifacts, 28 lanes with 21 active / 4 stale / 3 silent, 9 blocker lines, and current gate G0. Because this lane explicitly supplied the host-local confidential V5 docs directory to metric machinery, the emitted `changeOrders` array now contains 20 public-register rows (CO numbers/titles/phase lists only, no confidential bodies); it still has no authoritative satisfaction status, so the Data Analyst CO matrix remains a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`; metric still reports open PRs as unobservable.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product/repo-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate, 1.42/hour rolling average, and 2.06/hour since-midnight capture average answer different management questions.
5. Require or propose machine-readable lane trailers if exact lane attribution becomes load-bearing; do not keep adding attribution heuristics.
6. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
7. Treat blocker extraction from heartbeats as stale-prone. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
8. Normalize all heartbeat/commit timestamps to UTC and clamp or quarantine future-dated heartbeat timestamps. The current metric utilization detail still contains explicit `heartbeat(future-dated ts!)` sources.
9. Add evidence-artifact policy state to the daily report. A tree can have high-quality evidence and still fail certification because one machine-read artifact is oversize or mutates a hash-grandfathered object.
10. Add a candidate-pool series: exact validate-executed green commits, exact validate-executed red commits, and evidence-only/skipped commits. The exact SHA coverage boundary matters more than the latest checkmark.
11. Add hard-freeze compliance as a first-class series, but align it to the CTO scope: frozen product surfaces, unrestricted lane evidence, unrestricted descriptive docs, and evidence-adjacent certification-claim docs as separate classes.
12. Add batch-queue structured state. Current queue items are distributed across adjudication tables, patch artifacts, review verdicts, and heartbeats; metric can mechanically count registered candidates but not yet determine readiness.

## 7. Current canon affecting interpretation

1. **CTO hard freeze remains binding.** Frozen product surfaces and validation infrastructure may not land directly; all in-flight work queues off-branch; exactly one batch is assembled, independently PASSed by two lanes, landed once, and heavy-validated at the exact commit.
2. **Freeze compliance is holding.** No post-publication frozen-surface landing is observed. Atlas' FM hardening is inside unrestricted `lane-evidence/atlas/uat-execution/harness/`; it is not a freeze violation, but it is validation-machinery byte change requiring exact review scope.
3. **Freeze taxonomy still has explicit ambiguities.** Root docs are outside the literal freeze, while certification-state/validation-result/evidence-hash documentation is evidence-adjacent. Devin Coach also flags `.github` workflow classification because workflows control validation truth even though the literal CTO enumeration does not list them.
4. **SE-R3 emission machinery is review-complete as batch material.** Viktor and PAT independently reproduced the controls and PASSed it. Byte identity between reviewed and landed bytes remains mandatory.
5. **No scanner candidate is currently review-passing; v24 is a CTO-directed prohibition-by-class redesign.** v22 closed the v21 recursive-member probe but FAILed for named/destructured namespace-valued export acquisition. v23 sha256 `b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830` closed namespace-valued export identity/re-export forms but FAILed for capability-constructor copying (`process.getBuiltinModule` and equivalents), `node:vm`/`data:` dynamic-code module boundaries, and cross-file helper mutation that leaves the validation surface locally clean. CTO directs v24 to treat all builtin-namespace-yielding primitives as constrained capabilities, invalidate unclassified/copying/passing/returning forms file-wide, treat reacquisition equivalence conservatively, and fail closed rather than enumerate shapes.
6. **Gate-C scanner composition remains mixed.** Hash-only is patch-level batch-ready after Code Health PASS plus QA second independent replay PASS, including the real-registry cardinality probe. Matrix-gmr3-v2/v3/v4 are FAILed as closure; v4 failed for unbounded simple-identifier dynamic keys, so v5-or-defer remains open. Byte-restore remains unconditional; migration-list CI wiring needs a second PASS; scan-373 now has patch-level semantic PASS while scan-365/366 security/semantic adjudication remains open.
7. **Core FM machinery remains verified in scope, but CI-CN binding machinery is FAILed end-to-end.** CI Doctor found, and Viktor independently reproduced, three live-execution defects: canonical generated db names rejected by mutating driver preflight, Windows drive-letter containment bypass, and relative output-root acceptance. Earlier injection/quoting and emission identity-gate closures are real but insufficient for binding reliance. Repair requires compositional live-driver preflight plus path-domain closure and re-probe.
8. **IVC-R9–R11 is independently review-complete as batch material.** Pluto plus Angel and Alva supply multi-lane coverage; exact pack collection/validation at the final batch commit remains required.
9. **Migration-LF v2 is mechanically and DB-backed replay-verified, subject to batch authority.** QA independently PASSed exact patch bytes with 16/16 synthetic temporary-database migration-runner tests, 36/36 focused tests, manifest validation, and side-effect-before-refusal probes; Code Health independently PASSed amendment closure with semantic probes. Exact composed-tree validation remains mandatory.
10. **Disbursement-catch correctness is closure-grade on environment independence.** Two non-implementer reproductions exist; exact-commit CI execution remains blocked by artifact policy/batch sequencing.
11. **Synthetic-email literal rotation is mechanically correct but FAILed as universal closure.** Noe patch sha256 `91a2ea7e56def3880585984f4a377955cc2b903fcdc9be7c63d20122e47bffa3` covers exactly 41 exact `info@truckprovider.com` literals across 31 product/test/script files with `synthetic.owner@example.invalid`; implementer validation reports zero exact literals, typecheck green, focused 24/24, and clean apply/diff. Avatar independently verifies portal-scope removals match inventory exactly. CI Doctor nevertheless FAILs the candidate as universal closure because settlement-floor and related fixture users remain on non-`example.invalid` domains and deliberate production-shaped negative controls are unclassified. Repair-plus-review plus fresh seed, R24-DB canary, owner sign-in/MFA, portal-critical e2e, harness consumers, and scratch negative-canary execution remain exact-candidate gates.
12. **Executor canon inputs and cloud DB execution are explicit.** Only 3/32 integrated-validation probes are executable now without additional canon inputs; Release Tester's cloud-surface design states that 25/32 probes are DB-backed and must execute against live synthetic data at the exact pin, with positive controls and negative controls that fire. Extraction/archive, merge-composition, migration lineage, and governed migration-list forms still need freeze-ceremony machine canon.
13. **RT-G24V-01 is now dual-PASSed batch material.** Release Tester's repair uses canon/hash-bound applicability derivation, explicit 20/37 effect-class mappings, production CLI controls, and 54/54 implementer tests. Alva independently PASSed machinery with 11/11 probes and byte-exact rederivation; Pluto now PASSes semantic-primary review, accepting the 20/37 canon and adjudicating EG-12/13/20/30 exclusions correct with UAT-text grounding. Residual obligations are exact assembled-batch-byte review and binding-run execution/recordation of class-applicable UAT-G14 negative probes.
14. **Settlement-overlap isolation is adjudicated batch-include and double-PASSed.** CTO rules it validation-integrity repair, not product behavior change. Pluto supplied first PASS and QA supplied the second independent PASS; exact batch DB validation remains required, with the fresh-UUID-per-fixture construction proof stated in the manifest.
15. **Binding-RC provisioning and transcript rules remain open.** CTO requires pin-time provisioning/migration with transcript and universal `@example.invalid` synthetic estate. Binding use remains downstream of batch, exact validation, and pin execution.
16. **Local lane execution evidence is ephemeral.** Durable execution evidence must come from CI or the binding environment, not lane-local scratch databases alone.
17. **Hybrid operating-model design continues to mature but remains non-authorizing and incompletely adopted.** Compliance's review of the prior acceptance-probe contract remains HOLD because DS2 probes, exact evidence identity/version grammar, machine-verifiable probe-to-fixture coverage, and design-tier probe semantics were incomplete. Software Factory has now queued a DS2-hardening candidate: shared grammar v0.2, controlled-vocabulary registry, source/entity/resolver v0.3, and acceptance-probe contract v0.2 pinned in dependency order with exact canonical digests. It is still an off-integration design candidate with no independent adoption review and no schema/runtime/payroll/settlement/activation authorization.
18. **Batch governance remains pre-authoritative and manifest-staleness is active.** The manifest was refreshed to scanner v23 and the synthetic-email candidate, but v23 has FAILed and the email candidate is FAILed as universal closure, so it must be refreshed again for v24/scanner defer and email repair/defer. Matrix v5 sha256 `ad5ff3a08900d239f6591554bf1c95ba1da9c8dca89aa21434f4cdc14d4d31ca` is packaged with template-capability closure and implementer 53/53, but no independent review exists and mixed concatenation remains an explicitly open residual. Migration-list second PASS, scan-365/366 correction, CI-CN repair/re-probe, synthetic-email repair/scope decision, oracle scope decision, final CTO/Noe authoritative scope cut, two composed-tree PASSes, single landing, and exact validation remain open.
19. **Reviewer coordination has a canonical mechanism, but semantic compression is a live process risk.** CTO reviewer-claim leases are canon; Angel has pre-positioned a six-trigger verification protocol. Devin Coach warns that readiness language is compressing distinct machine states; PAT delta26 itself corrects the premature CI-CN closure and records v22 FAIL. Security Reviewer remains no-signal while scan-365/366 semantic/security adjudication waits.
20. **Binding evidence readiness is mixed, not improved monotonically.** Core FM machinery is verified in scope, but CI-CN binding machinery is FAILed end-to-end after independent reproduction. Evidence-scan noise, collector-input decoupling, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B–D remain open. Hard freeze and batch preparation are governance preconditions, not substitutes for those gates.

21. **Freeze monitoring semantics improved forward.** CTO ruled the Technical Writer docs sequence produced zero retroactive violations; the gap was classifier monitoring, not compliance. Anomaly Watcher now encodes certification-status lexical classification, treating positive pin/evidence-sha/validation/certification claims as evidence-adjacent while leaving implementation prose as manual-review hold. PAT delta26 reports zero freeze violations for roughly 8 hours.
22. **G1 design-suite hardening is active but still adoption-HOLD/non-authorizing.** Compliance's prior acceptance-probe review stays on HOLD for APC-R1..R4-class gaps; Software Factory's newer DS2 hardening candidate supplies controlled vocabulary, scope grammar, unresolved party state, derived-relationship digest congruence, access/redaction semantics, and revised acceptance probes, but it has not yet been independently reviewed/adopted. No schema/runtime/payroll/settlement/activation behavior is authorized.

23. **PAT delta26 supersedes delta25 and keeps the fleet conformant but not converged.** Freeze compliance is zero-violation for roughly 8 hours, yet CI-CN end-to-end, scanner v22/v23/v24 redesign, synthetic-email universal closure, GM-R3 v5 review/defer, and batch assembly remain open. The correct interpretation is disciplined adversarial iteration, not imminent certification.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 14.38 hours after #140; ten PRs remain open. Integration activity remains evidence-dominated (90.6% evidence-only commits), and no frozen product surface has landed since the CTO hard freeze. Management throughput should therefore track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and governed batch readiness rather than raw commits. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest frozen product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. Batch readiness is pre-assembly and volatile: SE-R3 emission machinery is review-complete, core FM machinery is verified in scope, IVC-R9..R11 has multi-lane independent PASS coverage, migration-LF v2 and Gate-C hash-only are patch-level batch-ready, oracle wiring/machinery have Compliance canon-fit input but require explicit include/defer scope and independent exact-bytes review, settlement isolation is double-PASSed, and RT-G24V-01 is now dual-PASSed batch material pending composed-byte review. Scanner v22/v23 both failed; v24 must implement CTO's prohibition-by-class containment including cross-file mutation propagation. CI-CN binding machinery is FAILed end-to-end. Synthetic-email literal rotation is mechanically correct but FAILed as universal closure; matrix v5 is packaged but unreviewed; migration-list second PASS and scan-365/366 adjudication remain open. Certification remains blocked on scanner v24 or defer, matrix v5 independent review/defer, CI-CN repair/live-driver re-probe, synthetic-email repair/scope decision plus exact-candidate runtime/canary verification, final CTO/Noe authoritative scope/composition freeze, byte-restored artifact, two composed-tree pre-landing PASS reviews, one controlled landing, exact heavy validation, final pin/binding UAT, cloud DB-probe execution, binding-RC provisioning/email purity, and convergence Phases B–D. The correct management frame is disciplined adversarial iteration before batch assembly, not certification completion.

Post-cutoff management correction: after the 16:31Z measurement capture, Pluto FAILed scanner v22 for namespace-valued exports and FAILed v23 for capability-constructor, dynamic-code, and cross-file mutation boundaries; CTO therefore directed v24 as prohibition-by-class rather than form enumeration. CI Doctor and Viktor FAILed CI-CN end-to-end binding execution despite control-suite closure. CI Doctor FAILed the synthetic-email patch as universal closure even though its literal rotation and portal-scope coverage are mechanically correct. RT-G24V-01 is the countervailing positive correction: Pluto semantic-primary PASS now makes it dual-PASSed batch material, subject to composed-byte review and binding-run negative-probe records. The management frame should therefore be “disciplined adversarial iteration with batch still pre-assembly,” not late convergence or certification completion.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs \
  --repo . --branch devin/phase11-ancillary-election-consent \
  --hours 24 --v5-docs C:/Users/scara/v5-docs --no-fetch --out <temporary-output-dir>
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref e708d9cdb9954b1ec5532a6345857e58a046259d \
  --since 2026-12-16T16:28:48.041Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T163111Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T163032Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref e708d9cdb9954b1ec5532a6345857e58a046259d \
  --since 2026-12-16T16:28:48.041Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref e708d9cdb9954b1ec5532a6345857e58a046259d
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T163032Z.json`. Metric input is the output of metric lane's committed `scripts/daily-report.mjs` machinery generated 2026-12-17T16:31:11Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
