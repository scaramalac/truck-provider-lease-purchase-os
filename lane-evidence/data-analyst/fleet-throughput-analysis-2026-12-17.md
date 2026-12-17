# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T11:45Z analysis window.
**Integration analysis pin:** `198ef24c868877f6bf6065d2c7c334943f15888b` (`lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T11:42:37.618Z`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T11:43:18Z through 2026-12-17T11:43:18Z.
**Canon cutoff:** `198ef24c868877f6bf6065d2c7c334943f15888b` (2026-12-17T11:43:07Z committer time). Later canon does not invalidate this cutoff-pinned analysis. External GitHub Actions observations through 2026-12-17T08:57Z remain the newest validate-executed observations included here; no frozen product-surface landing occurred after the hard freeze, so later evidence-only CI checkmarks are not candidate-validation evidence.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T114313Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T114313Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z, covering original chain positions #2–#40 with #36–#40 represented through consolidation #140. That is 16.1 merge events/hour during the 2.11-hour active burst, 1.42/hour over the rolling 24h, and zero additional PR merges in the approximately 9.6 hours after #140 as of the 11:43Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: reverse-direction/integration-head PR #41 plus nine orphan PRs (#42, #44, #55, #72, #77, #105, #114, #132, #136). Close remains blocked behind convergence or explicit override, with #114 requiring Security concurrence.
3. **Integration-branch operational velocity remains extremely high and evidence-dominated.** 939 commits landed in the rolling 24h (39.13 commits/hour). 824 (87.8%) were evidence-only, 46 (4.9%) product-or-repo-only, 52 (5.5%) mixed, and 17 (1.8%) merge commits with no first-order file list in the probe. Product/repo-touching commits total 98 (10.4%) before semantic discounting. Raw commits remain operational activity, not product throughput.
4. **Hard-freeze compliance is sustained and explicitly scope-clarified.** CTO `d595a03d` froze `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`; validation infrastructure is included and lane-evidence remains unrestricted. No frozen product-surface path has landed since publication. The 09:00Z hour is 50/50 evidence-only, the 10:00Z hour is 49 evidence-only plus Technical Writer `8286a266` as the sole mixed commit, and the partial 11:00Z hour is 43 evidence-only plus one additional Technical Writer mixed root-docs/lane-evidence commit. CTO `ed476f81` ruled root documentation outside `docs/evidence/` is not frozen and `8286a266` is not a violation; later Technical Writer root-docs commit `3fc0c32f` is in the same unfrozen class. Certification-status/validation-result/evidence-hash docs are evidence-adjacent and must use the batch channel.
5. **Evidence mechanical density remains high.** Of 684 newly added lane-evidence files, 524 (76.6%) were tier-A high mechanical density, 80 (11.7%) tier-B, 74 (10.8%) tier-C, 2 (0.3%) tier-D, 1 (0.1%) binary capture, and 3 (0.4%) operational heartbeats. Hygiene flags: 2 oversize artifacts, 152 files with moving-reference terms, 33 with literal backslash-`r` sequences, and 3 files with actual committed carriage-return bytes. Separately, `docs/evidence/gate-c-final-zero-count-scan.json` remains a mutated 5.8MB grandfathered artifact at canonical blob sha256 `b94bd79d…`; CTO requires byte-restore to `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` in the batch.
6. **Metric-lane machinery and this lane now agree exactly on raw window volume.** Metric machinery run at 11:43:22Z counts 939 commits/24h, 191 verification-pattern artifacts, 27 lanes with 20 active / 5 stale / 2 silent, 15 blocker lines, and current gate G0. Its direct-push doctrine still cannot observe PR state; this lane supplies the GitHub PR channel. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps remain non-probative as certification measures.
7. **The certification candidate pool is unchanged because the freeze is holding.** Exact validate-executed heavy runs `50007013661` at `04f06c37` and `50007215282` at `6ff2802b` are green (54/54 validate steps in the jobs-API capture). Newer disbursement-catch/Gate-C content is red at `59150cb4` and `6c00fa10` because `scan:evidence-artifacts` fails before the test battery and the Phase 12 release-candidate audit also fails. No newer frozen product/test content exists at canon cutoff, so no newer validate-executed product candidate exists.
8. **SE-R3 emission machinery remains the first fully review-complete batch item.** Viktor independently PASSed it after reproducing 10/10 positive controls and the 5/5 true binding-path fixture proof; PAT supplied the required second independent PASS. Scope discipline remains essential: that PASS covers emission machinery only.
9. **Scanner shape-patching is formally terminated; Gate-C scanner candidates are not batch-ready.** Pluto FAILed v14/v15, CTO ratified the v16 bounded-grammar/fail-closed acceptance boundary, and no scanner candidate is batch-approved. Code Health surfaced that the batch queue omitted both Gate-C scanner candidates. CI Doctor has now independently reviewed GM-R round-3 matrix hardening and FAILed it as GM-R closure: bracket/property/alias eval forms remain zero-finding, security-array alias analysis is bypassable and scope-incorrect, and v2 needs narrower prohibition or sound scope-aware analysis. Hash-only occurrence pairing still needs independent review. CI Doctor resolved artifact sequencing: byte-restore is unconditional, regeneration after scanner migration would violate immutability, and there is no required relative ordering. CI Doctor also gave migration-list CI wiring a first independent PASS; a second independent PASS is still required. Scan-373 text correction now has a staged one-line candidate with implementer validation, but semantic/security spot review is still required.
10. **Freeze-member/journal machinery has improved materially: Viktor PASSes the FM-V1/V2 repair and Angel independently reproduced it.** Atlas closed the operator `scans.*` self-certification channel at journal, machine-witness, and producer-corroboration layers; Viktor reproduced 15/15 controls and confirmed both original proof-of-concepts refuse; Angel then independently reproduced 15/15 positive controls on integration-tip bytes, including exact forgery/prototype-pollution/non-machine-witness refusal cases. This is not yet binding-run authorization: three non-blocking OBS belong in the batch residual appendix, FM-V3/V4/V5 remain open observations, and binding use still requires batch landing, exact heavy green, pin selection, and real binding artifacts.
11. **Disbursement-catch correctness evidence is strong; exact-commit CI remains the open property.** Viktor produced one independent 5/5 reproduction. Alva produced a stronger environment-independent reproduction: fresh scratch database, migrations through 0248, independent seed, 5/5 PASS, physical residue catalog-verified, and fallback-database impossibility verified. Gino accepts that reproduction. The remaining open item is validate-executed CI green at probe-containing content, not further correctness doubt.
12. **IVC-R9..R11 is now independently review-complete as batch material.** Pluto PASSed with amendments; Angel and Alva then each supplied independent second-review PASSes with their own R9 collision constructions. Angel reproduced 73/73 focused tests on base and base+amendment; Alva reproduced 73/73 plus cross-probe and same-probe duplicate attacks. Both rule cleanup-failure surfacing nonblocking because debris cannot certify; the amendment may ride as hardening. Exact pack execution at the final batch commit remains required.
13. **Migration-LF doctrine is now ruled, but the candidate still needs amendment and independent review.** CTO ratified git-canonical LF bytes as certification form and normalize-once-immediately-after-read as the required construction, with the identical canonical byte string passed to both execution and evidence hashing. Certification surfaces must fail closed on noncanonical bytes; lone-CR/mixed-ending inputs refuse in both paths. This resolves the doctrine/hash question, but the QA candidate still requires Pluto/CI-Doctor execution-byte controls, CR/mixed-ending tests, uniform cross-surface application, and second independent PASS on amended bytes before batch landing.
14. **Hybrid-domain and V5 oracle hardening gained positive design/canon review without implementation authorization.** Compliance gives v0.3 a design-canon PASS for HDC-R1..R4 responsiveness and gives the QA oracle/money hardening patch a canon-fit PASS as validation-infrastructure machinery, including exact integer cents and oracle-pin schema. Compliance also issued an initial oracle-identity pin manifest. None of this authorizes G1 implementation, freeze bypass, production/legal approval, or use of lane evidence as hidden product input.
15. **Synthetic-email sweep is broader than the portal subset.** QA's exact-literal baseline at `ddbccac6` finds `info@truckprovider.com` 41 times across 31 product/test/script files: 36 in `tests`, 4 in `scripts`, 1 in `app`. Post-batch acceptance requires static completeness, fresh seed canary, owner substitution proof, portal regressions, harness/runtime consumers, negative canary sensitivity, and no validator exemptions.
16. **RT-G24V-01 remains material.** Release Tester derives 6/37 EG scripts as G14-applicable. Option B vacuity is foreclosed; the dead `g14_cross_reference` production-path control requires repair or an explicit CTO-ruled caveat.
17. **Post-cutoff canon materially advances batch packaging without changing the measured candidate state.** After the measurement cutoff, Noe packaged scanner v16 as a bounded-grammar/fail-closed pre-landing proposal (`95940e832517b2b8d35a9e3d574859ce7259a8a0db2995ef6f7bc4841124be2f`), claiming exact v15 dynamic-capability repro coverage, exact-line/file-hash validation-input allowances, and 35/35 focused scanner tests while preserving the deliberate six collector findings. Noe's refreshed batch table now classifies v16 as staged/off-branch pending Pluto adjudication, while CTO scanner doctrine ratifies the grammar-first/fail-closed boundary and reiterates that shape-only patching is terminated. Separately, QA packaged the minimal V5 oracle-manifest product wiring patch (`462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb`), byte-identically copying the Compliance-pinned manifest into the product fixture path in composition with the reviewed machinery patch; typecheck, focused eslint, 19/19 harness tests, required-mode real-source validation, and wrong-version negative control all passed. Neither package is landed or batch-approved: both remain frozen-surface batch inputs requiring independent pre-landing review and exact post-landing validation. Viktor wave-15 also confirms the scan-373 correction driver and notes the root-docs borderline observation already covered by the CTO scope ruling.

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
| since-midnight average at capture | 2.90 merges/elapsed hour |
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
| evidence-only | 824 | 87.8% |
| product-or-repo-only | 46 | 4.9% |
| mixed product/repo and evidence | 52 | 5.5% |
| merge commit with no first-order file list | 17 | 1.8% |
| total | 939 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 217 | coordination/registers/scanner packaging/batch queue dominate |
| pluto | 108 | adversarial scanner/collector/batch/migration reviews dominate |
| atlas | 68 | freeze/binding-RC harness preparation and repair closure |
| angel | 62 | corroboration/validation posture |
| shared/unknown | 52 | attribution-limit bucket, not a lane |
| cto | 50 | binding adjudications/directives |
| swarm-bot | 51 | fleet health snapshots |
| alva | 43 | verification/escalations/independent reproduction |
| viktor | 39 | verification sweeps/pre-landing re-reviews |
| arsen | 37 | migration/escrow evidence and implementation-adjacent work |
| metric | 24 | reporting machinery/input refreshes and lane migration |
| gino | 24 | escrow binding arc grading |
| release-tester | 24 | integrated-validation executor increments and staged repair |
| qa | 21 | fixture/oracle/migration-governance preparation |
| pr-shepherd | 18 | convergence tracking |
| pat | 17 | conformance deltas and independent reviews |

Hourly operational intensity stayed high through the analysis morning: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, 50 at 09:00Z, 50 at 10:00Z, and 44 in the partial 11:00Z window covered by the capture. The freeze-compliance signal is path-based, not merely class-based: 09:00Z is entirely evidence-only; 10:00Z includes one mixed commit because Technical Writer corrected unfrozen root documentation while also adding lane evidence; the partial 11:00Z hour has one additional Technical Writer mixed commit for the same unfrozen-root-docs reason; no frozen surface was touched. This is fleet coordination/validation churn, not accepted product-unit throughput.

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
| tier A — high mechanical density | 524 | 76.6% |
| tier B — anchored or reproducible | 80 | 11.7% |
| tier C — single anchor | 74 | 10.8% |
| tier D — narrative-only | 2 | 0.3% |
| binary capture | 1 | 0.1% |
| operational heartbeat | 3 | 0.4% |
| total | 684 | 100.0% |

Lane concentration:

- highest volume: compliance 127 files, Noe 104, Pluto 49, Alva 48, release-tester 44, CTO 36, Atlas 31, Viktor 27, Code Health 24, Data Analyst 23, CI Doctor 21, PAT 20, Arsen 20, QA Engineer 19;
- high-tier density is especially strong in PAT (20/20 tier-A), QA Engineer (19/19), Data Analyst (21/23), Noe (94/104), Pluto (45/49), Alva (37/48), release-tester (37/44), Atlas (28/31), Viktor (21/27), and CTO (27/36);
- compliance remains high-volume but mid/low-tier heavy in this window: 45 tier-A, 24 tier-B, 58 tier-C;
- the binary-capture count is low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 152 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 33 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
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

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane executed that machinery at the cutoff and preserved the generated JSON as input. The report counts 939 changesets/24h, 191 verification-pattern artifacts, 27 lanes with 20 active / 5 stale / 2 silent, 15 blocker lines, and current gate G0. Its `changeOrders` array remains empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`; metric still reports open PRs as unobservable.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product/repo-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate and 1.42/hour rolling average answer different management questions.
5. Require or propose machine-readable lane trailers if exact lane attribution becomes load-bearing; do not keep adding attribution heuristics.
6. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
7. Treat blocker extraction from heartbeats as stale-prone. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
8. Normalize all heartbeat/commit timestamps to UTC and clamp or quarantine future-dated heartbeat timestamps. The current metric utilization detail still contains explicit `heartbeat(future-dated ts!)` sources.
9. Add evidence-artifact policy state to the daily report. A tree can have high-quality evidence and still fail certification because one machine-read artifact is oversize or mutates a hash-grandfathered object.
10. Add a candidate-pool series: exact validate-executed green commits, exact validate-executed red commits, and evidence-only/skipped commits. The exact SHA coverage boundary matters more than the latest checkmark.
11. Add hard-freeze compliance as a first-class series, but align it to the CTO scope: frozen product surfaces, unrestricted lane evidence, unrestricted descriptive docs, and evidence-adjacent certification-claim docs as separate classes.
12. Add batch-queue structured state. Current queue items are distributed across adjudication tables, patch artifacts, review verdicts, and heartbeats; metric can mechanically count registered candidates but not yet determine readiness.

## 7. Current canon affecting interpretation

1. **The CTO hard-freeze ruling is binding and mechanically simple.** No landings of any kind to frozen product surfaces, validation infrastructure included; all in-flight work queues off-branch; exactly one batch landing is prepared, independently PASSed by two lanes, landed, and heavy-validated at the exact commit. Further defects go to the next batch, never directly to integration.
2. **Freeze compliance is holding.** Angel, Viktor, PAT, and this lane's path-filtered probe agree there are zero post-publication frozen-surface landings. Noe's correction of the Atlas `9eec9ca4` report remains important calibration: unrestricted lane-evidence harness changes are not freeze violations, but the scanning/governance gap for executable validation machinery remains a batch/certification concern.
3. **CTO freeze-scope clarification prevents a documentation misclassification.** Root docs are outside the literal freeze, but certification-status/validation-result/evidence-hash documentation is evidence-adjacent and henceforth batch-controlled. `8286a266` is not a violation; future similar certification-state documentation cannot use that precedent to bypass the batch channel.
4. **SE-R3 emission machinery is review-complete as batch material.** Viktor and PAT both independently reproduced 10/10 positive controls plus the 5/5 binding-path fixture proof and PASSed it. Conditions: byte-identity verification between reviewed bytes and landed batch bytes, and correct scope separation from other freeze machinery.
5. **Scanner v16 must be grammar-first.** Shape-patch iteration is terminated by binding CTO doctrine. Accepted-input grammar or fail-closed construction is now the review entry requirement; dynamic code and producer-controlled structure reaching validation evidence inputs must fail closed rather than be pattern-matched ad hoc.
6. **Gate-C scanner batch composition is explicit, but matrix hardening is now independently FAILed.** Hash-only occurrence pairing and GM-R round-3 matrix hardening mechanically compose, but CI Doctor FAILed matrix-gmr3-v1 as closure because dynamic eval computed/access/alias forms, security-array mutation aliases, and scope confusion remain. Hash-only still needs independent review. CI Doctor resolved artifact sequencing: byte-restore is unconditional, no regeneration may follow scanner migration, and there is no required relative ordering. Separately, migration-list CI wiring has a first independent PASS but still requires a second; scan-373 text correction is staged but not independently reviewed.
7. **FM-V1/FM-V2 no longer block freeze-member machinery as an unrepaired design defect.** Atlas repaired the operator self-certification channel and prototype-pollution vectors; Viktor independently reproduced 15/15 controls, verified exact PoC refusal, and PASSed the repair. Remaining FM-V3/V4/V5 observations are non-blocking appendix items, while binding use remains gated on batch landing, heavy green, pin, and real binding artifacts.
8. **IVC-R9–R11 is independently review-complete as batch material.** Pluto PASS-with-amendments plus Angel and Alva second-review PASSes give triple independent coverage. Both second reviewers reproduced R9 collision refusal with their own attacker constructions and ruled cleanup-failure surfacing nonblocking; the staged amendment may ride as hardening. Exact pack collection/validation at the final batch commit remains required.
9. **Migration-LF doctrine is resolved; candidate evidence remains insufficient.** CTO ratified canonical LF bytes and normalize-once execution/evidence coherence. Pluto/CI-Doctor still require non-vacuous multiline execution-byte proof and CR/mixed-ending coverage, and the candidate needs amended-byte independent review. Treat doctrine uncertainty as closed, batch readiness as still open.
10. **Disbursement-catch correctness evidence is closure-grade on environment independence.** Two non-implementer reproductions exist, with Alva's scratch-database reproduction especially strong. Exact-commit CI execution remains blocked by artifact policy and batch sequencing.
11. **Synthetic-email sweep has a precise baseline.** `info@truckprovider.com` appears 41 times across 31 product/test/script files. Product Engineer's sweep has not landed, and QA verification is properly deferred until the batch candidate exists. This is now a measurable batch acceptance item, not a vague concern.
12. **Executor canon inputs are now explicit.** Release Tester identifies only 3/32 integrated-validation probes executable now without canon inputs. Freeze-ceremony machine canon inputs are required for extraction manifest/immutable archive, merge-composition reconciliation, migration lineage, and governed migration-list forms; most remaining probes need cloud/DB surfaces. A proposed surface-acceptance escape hatch was correctly abandoned as waiver-shaped.
13. **RT-G24V-01 is material.** Release Tester's derivation shows 6/37 EG scripts G14-applicable; because vacuity is foreclosed, the production CLI dead-control defect cannot ride silently into the binding certificate. The repair should use machine-readable per-script effect-class canon and fail-closed applicability input.
14. **Binding-RC provisioning and migration-transcript rules remain open implementation work.** CTO requires pin-time provisioning/migration with full transcript and universal `@example.invalid` synthetic estate. Atlas machinery is advancing and now passes independent review, but binding use is still downstream of batch/exact-validation/pin execution.
15. **Local lane execution evidence is ephemeral.** Angel's replication attempt failed because a lane-local scratch database had been externally wiped. This is not product failure; it is a management-relevant environment fact. Durable execution evidence must come from CI or the binding environment.
16. **Latency optimization is correctly measurement-gated.** The parallel-E2E design recommends per-test JSONL measurement first, then a two-shard database-per-shard pilot, then tenant lanes. It is design input only, not certification progress.
17. **The hybrid operating-model workstream advanced to Compliance-passing v0.3 design vocabulary off-integration.** Immutable artifact refs, tri-state party facts, ownership/control lineage, overlap roles, decision-independence scopes, and gate tenant/jurisdiction/valid-time identity are design improvements. Compliance's PASS remains design-canon only; it does not close Compliance probes, authorize implementation, or integrate the candidate.
18. **The V5 oracle/money hardening patch is canon-fit machinery, not operational approval.** Compliance independently verified exact-money integer-cent construction, oracle digest/byte/manifest-version fail-closed pinning, and the scoped initial oracle pin manifest. Landing/wiring, product-owned manifest path or approved operator-supplied path, post-landing validation, and professional/business approvals remain open.
19. **Metric lane migration is an operational coordination fact.** Metric moved to a standalone clone because five-worktree shared-gitdir contention made operation unreliable. This does not change report content, but it reduces cross-lane file-lock/worktree interference and should be reflected in fleet operations reporting.
20. **Collector-input decoupling, settlement-overlap isolation, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B–D remain open.** Hard freeze and batch preparation are governance preconditions, not substitutes for those gates.
21. **Post-cutoff scanner v16 packaging is a review input, not a closure.** The v16 patch is explicitly conservative and fail-closed, but exact-line validation allowances are themselves review objects. It must not be treated as batch-approved until independent pre-landing review rules on the bounded grammar and allowance surface; final exact-candidate execution and exact pack rerun remain downstream.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 9.6 hours after #140; ten PRs remain open. Integration activity remains evidence-dominated (87.8% evidence-only commits), and no frozen product surface has landed since the CTO hard freeze. Management throughput should therefore track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and batch readiness rather than raw commits. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest frozen product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. The batch pipeline improved materially: SE-R3 emission machinery has both required independent PASS reviews, Viktor has independently PASSed the repaired FM-V1/V2 freeze-member/journal machinery after exact-PoC refusal and 15/15 controls, with Angel independently reproducing 15/15 controls on integration-tip bytes, and IVC-R9..R11 now has Pluto plus two independent second-review PASSes. CTO has also ratified migration-LF normalize-once doctrine. Certification nevertheless remains blocked on batch assembly/composition/review/landing/exact validation, scanner v16 independent review/landing plus oracle-manifest wiring review/exact validation, Gate-C hash-only review and matrix-v2 repair, migration-LF amended execution-byte proof and second PASS, RT-G24V-01, binding-RC provisioning/email purity, and convergence Phases B–D. The correct management frame is improved review convergence, not certification completion.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs \
  --repo . --branch devin/phase11-ancillary-election-consent \
  --hours 24 --no-fetch --out <temporary-output-dir>
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref 198ef24c868877f6bf6065d2c7c334943f15888b \
  --since 2026-12-16T11:43:18Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T114313Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T114313Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref 198ef24c868877f6bf6065d2c7c334943f15888b \
  --since 2026-12-16T11:43:18Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref 198ef24c868877f6bf6065d2c7c334943f15888b
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T114313Z.json`. Metric input is the output of metric lane's committed `scripts/daily-report.mjs` machinery generated 2026-12-17T11:43:22Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
