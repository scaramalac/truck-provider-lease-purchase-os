# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T15:35Z finalization; measurements/input captures are 14:31Z-14:39Z.
**Integration analysis pin:** `e64207e7fc171864345a24abf6b5e81fc3678bdd` (`lane-evidence(code-health): matrix-gmr3-v4 — constructor-chain channel elimination + freeze exemption deletion, sha256 6bcc8161`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T14:31:26Z through 2026-12-17T14:31:26Z.
**Canon cutoff:** `e64207e7fc171864345a24abf6b5e81fc3678bdd` (2026-12-17T14:26:55Z committer time). Later canon does not invalidate this cutoff-pinned analysis. External GitHub Actions observations through 2026-12-17T08:57Z remain the newest validate-executed observations included here; no frozen product-surface landing occurred after the hard freeze, so later evidence-only CI checkmarks are not candidate-validation evidence.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T143351Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T143202Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z. That is 16.1 events/hour during the 2.11-hour active burst, 1.42/hour over rolling 24h, and zero additional PR merges in the approximately 12.43 hours after #140 as of the 14:33Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: #41 plus orphan PRs #42, #44, #55, #72, #77, #105, #114, #132, #136. #114 still requires Security concurrence.
3. **Integration-branch operational velocity remains extremely high and evidence-dominated.** 948 commits landed in rolling 24h (39.43/hour): 853 evidence-only (90.0%), 32 product-or-repo-only (3.4%), 46 mixed (4.9%), and 17 no-file-list merge artifacts (1.8%). Product/repo-touching commits total 78 (8.2%) before semantic discounting. Raw commits are operational activity, not accepted product throughput.
4. **Hard-freeze compliance is sustained.** No frozen product-surface path has landed since CTO `d595a03d`. The 09:00Z hour is 50/50 evidence-only; 10:00Z is 49 evidence-only plus Technical Writer `8286a266`; 11:00Z is 57 evidence-only plus Technical Writer `3fc0c32f`; 12:00Z is 66 evidence-only plus Technical Writer `3a1fa28b`; 13:00Z is 53 evidence-only plus Technical Writer `fc39bf26`; partial 14:00Z is 22 evidence-only plus Technical Writer `3a01c230`. The mixed commits are descriptive root-docs corrections in the CTO-ruled unfrozen root-docs class; PAT delta21 reports zero violations and the forward semantic classifier has now been hardened. Certification-state/validation-result/evidence-hash docs remain evidence-adjacent and batch-controlled.
5. **Evidence mechanical density remains high.** Of 819 newly added lane-evidence files, 604 (73.7%) were tier-A, 104 (12.7%) tier-B, 106 (12.9%) tier-C, 2 tier-D, 1 binary, and 2 heartbeats. Hygiene flags: 2 oversize artifacts, 165 moving-reference files, 43 literal backslash-`r` files, and 3 files with actual committed CR bytes. The mutated oversize Gate-C artifact still requires byte-restore to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
6. **Metric machinery and this lane agree on raw window volume.** The 14:32:02Z metric input counts 948 commits/24h, 254 verification-pattern artifacts, 27 lanes with 20 active / 4 stale / 3 silent, 13 blocker lines, and gate G0. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps remain non-probative certification measures.
7. **The certification candidate pool is unchanged because the freeze is holding.** Exact validate-executed heavy greens remain `04f06c37` and `6ff2802b` (54/54 steps). Newest frozen product/test content remains red at `59150cb4` and `6c00fa10` because the mutated Gate-C artifact fails evidence-artifact policy and Phase 12 audit also fails.
8. **SE-R3 emission machinery remains the first fully review-complete batch item.** Viktor and PAT supplied the required independent PASS coverage. Scope remains emission machinery only.
9. **No scanner candidate is currently review-passing.** v16 failed semantic containment; v17 failed execution witnessing; v18 failed lexical-binding soundness; v19 then failed independently in two lanes. CI Doctor reproduced alias-mediated module mutation bypass, host-EOL-dependent exact-file allowances (6 findings claimed in LF vs 119 on the Windows fleet checkout), and a host-dependent entrypoint positive control; Pluto additionally FAILed namespace mutation. Noe packaged v20 (`4d57766c6c5b58f6fc11557fa3a173595cdd7859a050572734072fe493961c76`) for assignment-target/dynamic-code closure, but Pluto FAILed v20 for capability aliasing/copying/embedding of verified critical namespaces. v21 minimum is direct-use capability containment plus positive controls; v19 host byte-reproducibility/entrypoint findings must also be explicitly adjudicated because v20's published closure list does not claim those repairs.
10. **Core FM machinery is verified within scope, but canonical-name binding machinery is not binding-ready.** FM-V1/V2 had Viktor PASS plus Angel reproduction; CI Doctor independently PASSed Atlas' CI-FM-1/2/3 closure on `29f73b09`, and Viktor independently PASSed the same final bytes with 22/22 positive controls. However, CI Doctor FAILed the newer canonical-name/binding repair for unquoted generated-shell interpolation with command-substitution injection and missing end-to-end runtag/journal/driver identity binding; Viktor independently reproduced both and formally amended his PASS to FAIL. Atlas must repair and obtain independent re-review before binding-run reliance.
11. **Disbursement-catch correctness evidence is strong; exact-commit CI remains open.** Alva's environment-independent scratch-database 5/5 reproduction supplements Viktor's reproduction. The remaining certification property is validate-executed CI green at probe-containing content.
12. **IVC-R9..R11 is independently review-complete as batch material.** Pluto PASS-with-amendments plus Angel and Alva second-review PASSes provide multi-lane coverage. Exact pack execution at the final batch commit remains required.
13. **Migration-LF v2 is now mechanically and DB-backed replay-verified, subject to batch authority.** QA independently PASSed exact patch `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` with canonical-byte identity, typecheck, 36/36 focused tests, 16/16 synthetic temporary-database migration-runner tests, 244-migration manifest validation, and a scratch side-effect probe showing lone-CR/mixed inputs refuse before execution. Code Health independently PASSed the amendments with semantic probes. Whether this fully satisfies the originally Pluto-assigned doctrine/semantic lane is a batch-authority disposition, but the DB-replay blocker is materially closed.
14. **V5 oracle wiring is now canon-fit but still not operationally closed.** Compliance gives exact wiring patch `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` canon-fit PASS after a 55/55 mechanical probe: the product-owned fixture reconstructs to the exact Compliance-pinned canonical manifest digest `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` without confidential oracle values. This is oracle-identity wiring approval only; batch inclusion, exact landing, required-mode validation, and negative controls remain open.
15. **Synthetic-email remains open; RT-G24V-01 is now staged but unreviewed.** `info@truckprovider.com` remains baselined at 41 occurrences across 31 product/test/script files; Product Engineer is assigned implementation with QA verification. CTO rules RT-G24V-01 repair required and waiver rejected. Release Tester has now staged patch artifact sha256 `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb`: immutable/hash-bound applicability inputs, 20/37 applicable EG mappings, production CLI re-derivation/refusal controls, missing-input/mutated-byte positive controls, and 54/54 tests on a patch-applied LF-renormalized tree. Pluto/second-lane independent review is still required; Alva has claimed second-review execution but no verdict is observed at cutoff.
16. **Batch governance is closer in some rows and regressed in scanner/matrix rows.** CI Doctor's composition input shows validation-critical patches chain cleanly. Gate-C hash-only now has Code Health PASS plus QA second independent mechanical/semantic replay PASS with real-registry cardinality probing, so it is patch-level batch-ready. Migration-LF v2 is likewise patch-level batch-ready. Settlement isolation has first PASS plus QA second-review claim pending. Newly staged RT-G24V-01 repair needs independent review. Conversely scanner v19/v20 both failed, matrix-gmr3-v3 failed and v4 is implementer-validation only, scan-373 semantic/security adjudication and migration-list second PASS remain open, and the manifest must be refreshed immediately before composition freeze because review state is moving faster than the markdown table.
17. **Post-cutoff canon materially improves several readiness rows while scanner/matrix remain open.** Between cutoff `e64207e7` and finalization canon `a307402a`: QA PASSed the second independent settlement-isolation review; Alva PASSed RT-G24V-01 with 11/11 independent probes, byte-exact rederivation, and 54/54 regression; Atlas repaired CI-CN-1/2, Viktor re-reviewed PASS+OBS, Atlas made emission `--journal` mandatory, Viktor verified OBS closure, and Angel independently verified injection closure; Noe packaged scanner v21 sha256 `37f97b0f8368b6b1471ab696f6cb104a22c378bf24afa19387c37d536d864be2` implementing capability containment and CTO ratified that design direction, but Pluto FAILed v21 because recursive namespace mutation through `path.posix.resolve` still mutates the trusted root `path` object with zero additional findings; CI Doctor FAILed matrix-gmr3-v4 for unbounded simple-identifier dynamic keys, leaving no review-passing matrix candidate; Noe PASSed scan-373 semantic correction at patch level; Noe refreshed the batch manifest for completed reviews; Compliance gives G1 v0.2 substantial hardening-responsiveness PASS but keeps design adoption on HOLD pending DS2-R1..R5; PAT delta24 reports continued conformance and Software Factory queues the G1 acceptance probe contract. These post-cutoff facts do not alter the 14:31Z rolling-window measurements, but they supersede cutoff-only statements that settlement/RT second review is pending or CI-CN machinery remains failed. Scanner closure nevertheless remains open: v22 must close recursive-capability assignment-target mutation while preserving the narrow `process.env` arrangement exception.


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
| since-midnight average at capture | 2.33 merges/elapsed hour |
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
| evidence-only | 853 | 90.0% |
| product-or-repo-only | 32 | 3.4% |
| mixed product/repo and evidence | 46 | 4.9% |
| merge commit with no first-order file list | 17 | 1.8% |
| total | 948 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 190 | coordination/registers/scanner packaging/batch manifest dominate |
| pluto | 104 | adversarial scanner/collector/batch/migration reviews dominate |
| swarm-bot | 83 | fleet health snapshots |
| atlas | 57 | freeze/binding-RC harness preparation and repair closure |
| angel | 49 | corroboration/validation posture and verification protocol |
| cto | 42 | binding adjudications/directives |
| alva | 38 | verification/escalations/independent reproduction |
| shared/unknown | 42 | attribution-limit bucket, not a lane |
| viktor | 36 | verification sweeps/pre-landing re-reviews and PASS→FAIL amendment |
| arsen | 35 | migration/escrow evidence and implementation-adjacent work |
| metric | 31 | reporting machinery/input refreshes and lane migration |
| gino | 30 | escrow binding and oracle provenance grading |
| release-tester | 28 | integrated-validation executor increments, staged repair, cloud-probe design |
| qa | 19 | fixture/oracle/migration-governance preparation and replay |
| pat | 22 | conformance deltas and independent reviews |
| pr-shepherd | 23 | convergence tracking |
| avatar | 18 | freeze-discipline checkpoints |
| code-health | 19 | GM-R scanner redesign/review and migration-EOL review |
| compliance | 14 | machine-verifiable canon reviews |
| ci-doctor | 15 | validation/batch machinery reviews |

Hourly operational intensity stayed high through the analysis morning: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, 50 at 09:00Z, 50 at 10:00Z, 58 at 11:00Z, 67 at 12:00Z, 54 at 13:00Z, and 23 in the partial 14:00Z window covered by the capture. The freeze-compliance signal is path-based, not merely class-based: 09:00Z is entirely evidence-only; 10:00Z through 14:00Z each include one mixed Technical Writer root-docs/lane-evidence commit in the CTO-ruled unfrozen root-docs class; no frozen surface was touched. This is fleet coordination/validation churn, not accepted product-unit throughput.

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
| tier A — high mechanical density | 604 | 73.7% |
| tier B — anchored or reproducible | 104 | 12.7% |
| tier C — single anchor | 106 | 12.9% |
| tier D — narrative-only | 2 | 0.2% |
| binary capture | 1 | 0.1% |
| operational heartbeat | 2 | 0.2% |
| total | 819 | 100.0% |

Lane concentration:

- highest volume: compliance 190 files, Noe 114, CI Doctor 53, release-tester 48, Alva 44, Pluto 42, CTO 34, Atlas 33, Code Health 31, Data Analyst 29, PAT 25, Viktor 25, Arsen 24, QA Engineer 22;
- high-tier density is especially strong in PAT (25/25 tier-A), QA Engineer (21/22), Data Analyst (27/29), Noe (104/114), Pluto (39/42), Alva (33/44), release-tester (41/48), Atlas (31/33), Viktor (18/25), CI Doctor (38/53), Arsen (19/24), CTO (25/34), Angel (11/11), Devin Coach (15/15), Software Factory (8/8), and Anomaly Watcher (6/6);
- compliance remains high-volume but mid/low-tier heavy in this window: 67 tier-A, 37 tier-B, 86 tier-C;
- Devin Coach is small-volume but uniformly high-density in this window: 15/15 tier-A;
- the binary-capture count is low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 165 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 43 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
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

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane executed that machinery at the cutoff and preserved the generated JSON as input. The report counts 948 changesets/24h, 254 verification-pattern artifacts, 27 lanes with 20 active / 4 stale / 3 silent, 13 blocker lines, and current gate G0. Its `changeOrders` array remains empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`; metric still reports open PRs as unobservable.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product/repo-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate, 1.42/hour rolling average, and 2.33/hour since-midnight capture average answer different management questions.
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
5. **No scanner candidate is currently review-passing.** v19 was double-FAILed; v20 was then FAILed for capability aliasing/copying/embedding. The v21 minimum is direct-use capability containment for verified critical namespaces, with any copy/pass/embed/return/spread/dynamic access fail-closed in validation/test surfaces. The next candidate must also explicitly adjudicate v19's canonical-byte/host-EOL and entrypoint-portability findings.
6. **Gate-C scanner composition is mixed.** Hash-only is now patch-level batch-ready after Code Health PASS plus QA second independent replay PASS, including the real-registry cardinality probe. Matrix-gmr3-v2/v3 are FAILed as closure; v3 failed for constructor-chain dynamic evaluation and forged/monkeypatched `Object.freeze`; v4 (`6bcc81616e92ba4736b369f958165a1f76872f632074fae6fec4e688a1aa93a2`) deletes the freeze exemption and closes constructor-chain/literal-concat/capability-literal channels with implementer-reported 52/52 tests, but no independent exact-bytes review is observed. Byte-restore remains unconditional; migration-list CI wiring needs a second PASS; scan-373/365/366 need security/semantic adjudication.
7. **Core FM machinery is verified on final bytes within scope.** CI Doctor PASSed CI-FM-1/2/3 closure and Viktor independently PASSed 22/22 controls on the same final bytes; mandatory pin-bound `observed.headSha`, tamper-evident mandatory `createdAt`, and mandatory scan-artifact corroboration are closed; separately, canonical-name binding machinery is failed as described below. FM-V5 remains only the acknowledged inherent/procedural journal-authenticity residual.
8. **IVC-R9–R11 is independently review-complete as batch material.** Pluto plus Angel and Alva supply multi-lane coverage; exact pack collection/validation at the final batch commit remains required.
9. **Migration-LF v2 is mechanically and DB-backed replay-verified, subject to batch authority.** QA independently PASSed exact patch bytes with 16/16 synthetic temporary-database migration-runner tests, 36/36 focused tests, manifest validation, and side-effect-before-refusal probes; Code Health independently PASSed amendment closure with semantic probes. Exact composed-tree validation remains mandatory.
10. **Disbursement-catch correctness is closure-grade on environment independence.** Two non-implementer reproductions exist; exact-commit CI execution remains blocked by artifact policy/batch sequencing.
11. **Synthetic-email sweep has a precise baseline and assigned owner.** `info@truckprovider.com` appears 41 times across 31 product/test/script files. Product Engineer is assigned implementation and QA verification; acceptance still requires the full post-repair control set.
12. **Executor canon inputs and cloud DB execution are explicit.** Only 3/32 integrated-validation probes are executable now without additional canon inputs; Release Tester's cloud-surface design states that 25/32 probes are DB-backed and must execute against live synthetic data at the exact pin, with positive controls and negative controls that fire. Extraction/archive, merge-composition, migration lineage, and governed migration-list forms still need freeze-ceremony machine canon.
13. **RT-G24V-01 is adjudicated repair-required and is now staged, not accepted.** CTO accepts the minimum-certain 6/37 G14-applicability proof and rejects waiver. Release Tester's staged repair uses canon/hash-bound applicability derivation from binding eg-meta bytes, explicit 20/37 effect-class mappings, production CLI fail/pass positive controls, and 54/54 implementer tests; independent review is still required before batch inclusion can be treated as review-complete.
14. **Settlement-overlap isolation is adjudicated batch-include.** CTO rules it validation-integrity repair, not product behavior change. Pluto supplied first PASS; a second independent PASS and exact batch DB validation remain required, with the fresh-UUID-per-fixture construction proof stated in the manifest.
15. **Binding-RC provisioning and transcript rules remain open.** CTO requires pin-time provisioning/migration with transcript and universal `@example.invalid` synthetic estate. Binding use remains downstream of batch, exact validation, and pin execution.
16. **Local lane execution evidence is ephemeral.** Durable execution evidence must come from CI or the binding environment, not lane-local scratch databases alone.
17. **Hybrid operating-model design continues to mature but remains non-authorizing and incompletely adopted.** Compliance previously gave the source-envelope v0.1 conditional PASS-with-required-amendments, while snapshot/entity candidates remained adoption HOLDs. Software Factory now queues v0.2 exact-hash-pinned hardening off-integration; because it mutates the reviewed v0.1 companions, exact-artifact Compliance re-review is required. No schema/runtime/payroll/settlement/activation behavior is authorized or implemented.
18. **Batch governance has a draft manifest but not final authority/freeze, and the manifest is at continuous risk of review-state staleness.** Noe refreshed the candidate to scanner v20 before Pluto FAILed v20; Anomaly Watcher had already mechanically flagged stale rows and missing machine-manifest structure. Gate-C hash-only is now patch-level batch-ready; RT-G24V-01 repair is staged; matrix v4 is implementer-validation-only; settlement second PASS is claimed/pending; migration-list second PASS, scan-373 semantic/security adjudication, synthetic-email implementation/review, scanner v21, final CTO/Noe authoritative scope cut, two composed-tree PASSes, single landing, and exact validation remain open.
19. **Reviewer coordination has a canonical mechanism and verification runbook.** CTO reviewer-claim leases are canon; Angel has pre-positioned a six-trigger batch-landing-to-binding verification protocol so post-landing execution is mechanical rather than improvised. Security Reviewer remains no-signal while scan-373/365/366 semantic adjudication waits.
20. **Binding evidence readiness regressed in one important respect despite FM closure.** Core FM machinery is verified in scope, but Atlas canonical-name/binding machinery is not binding-ready after the independent shell-injection and runtag/journal/driver identity FAILs; repair and re-review are required. Evidence-scan noise, collector-input decoupling, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B–D remain open. Hard freeze and batch preparation are governance preconditions, not substitutes for those gates.

21. **Freeze monitoring semantics improved forward.** CTO ruled the Technical Writer docs sequence produced zero retroactive violations; the gap was classifier monitoring, not compliance. Anomaly Watcher now encodes certification-status lexical classification, treating positive pin/evidence-sha/validation/certification claims as evidence-adjacent while leaving implementation prose as manual-review hold. PAT delta21 reports zero freeze violations for roughly 5.5 hours.
22. **G1 design-suite v0.2 hardening is queued off-integration and remains non-authorizing.** Software Factory proposes shared canonical grammar plus hardened source-envelope/entity/snapshot-resolver companions with exact LF hash pinning and named probes. It mutates previously reviewed v0.1 companions, so exact-artifact Compliance re-review is required; no schema/runtime/payroll/settlement/activation behavior is authorized.

23. **Post-cutoff readiness state is materially better than cutoff state in four lanes.** Settlement isolation now has QA second independent PASS; RT-G24V-01 has Alva independent PASS with adversarial input/derivation probes; CI-CN-1/2 shell-injection/identity defects are repaired and re-reviewed, with the remaining emission-journal OBS also closed and verified; scan-373 has Noe patch-level semantic PASS. Scanner v21 is packaged and CTO-design-ratified but Pluto FAILed it for recursive `path.posix`/self-alias assignment-target mutation, so v22 is required; matrix v4 is FAILed and needs v5/defer; composed batch dual PASS, single landing, exact validation, synthetic-email implementation/review, binding-RC provisioning/email purity, cloud probes, pin/binding UAT, and convergence Phases B-D remain open.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 12.43 hours after #140; ten PRs remain open. Integration activity remains evidence-dominated (90.0% evidence-only commits), and no frozen product surface has landed since the CTO hard freeze. Management throughput should therefore track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and governed batch readiness rather than raw commits. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest frozen product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. The batch pipeline is mixed: SE-R3 emission machinery is review-complete, core FM machinery is verified in scope, IVC-R9..R11 has multi-lane independent PASS coverage, migration-LF v2 and Gate-C hash-only are patch-level batch-ready, oracle-manifest wiring has Compliance canon-fit PASS, settlement isolation is CTO-ratified batch-include, and RT-G24V-01 repair is staged with strong positive controls. At the same time, scanner v19/v20 both failed, matrix-gmr3-v3 failed and v4 is unreviewed, canonical-name binding machinery failed for shell-injection/identity-binding defects, and the batch manifest needs immediate refresh before composition freeze. Certification remains blocked on scanner v21 review, matrix v4 independent review or defer, remaining second PASSes/semantic adjudication, synthetic-email implementation/review, RT-G24V-01 independent review, final CTO/Noe authoritative scope/composition freeze, byte-restored artifact, two composed-tree pre-landing PASS reviews, one controlled landing, exact heavy validation, final pin/binding UAT, cloud DB-probe execution, binding-RC provisioning/email purity, and convergence Phases B–D. The correct management frame is active pre-assembly convergence with material scanner/binding regressions, not certification completion.

Post-cutoff management correction: since the cutoff, settlement isolation received QA second independent PASS, RT-G24V-01 received Alva independent PASS, CI-CN injection/identity machinery was repaired and re-reviewed through OBS closure, scan-373 received patch-level semantic PASS, scanner v21 was packaged/CTO-design-ratified but then FAILed by Pluto for recursive namespace mutation, matrix v4 was FAILed, and the batch manifest was refreshed. The management frame should therefore be “accelerating pre-assembly convergence with scanner/matrix still open,” while preserving the same final gates: authoritative composition freeze, composed-tree dual PASS, single landing, exact heavy validation, pin/binding UAT, cloud probes, synthetic-email purity, and convergence Phases B-D.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs \
  --repo . --branch devin/phase11-ancillary-election-consent \
  --hours 24 --no-fetch --out <temporary-output-dir>
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref e64207e7fc171864345a24abf6b5e81fc3678bdd \
  --since 2026-12-16T14:31:26.072Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T143202Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T143351Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref e64207e7fc171864345a24abf6b5e81fc3678bdd \
  --since 2026-12-16T14:31:26.072Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref e64207e7fc171864345a24abf6b5e81fc3678bdd
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T143351Z.json`. Metric input is the output of metric lane's committed `scripts/daily-report.mjs` machinery generated 2026-12-17T14:31:27Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
