# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T12:37Z analysis window.
**Integration analysis pin:** `7f658e98ac2bef1d9da52b780ef82aa9b2b2e720` (`lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T12:33:37.740Z`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T12:36:30Z through 2026-12-17T12:36:30Z.
**Canon cutoff:** `7f658e98ac2bef1d9da52b780ef82aa9b2b2e720` (2026-12-17T12:33:52Z committer time). Later canon does not invalidate this cutoff-pinned analysis. External GitHub Actions observations through 2026-12-17T08:57Z remain the newest validate-executed observations included here; no frozen product-surface landing occurred after the hard freeze, so later evidence-only CI checkmarks are not candidate-validation evidence.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T123633Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T123631Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z. That is 16.1 events/hour during the 2.11-hour active burst, 1.42/hour over rolling 24h, and zero additional PR merges in the approximately 10.5 hours after #140 as of the 12:36Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: #41 plus orphan PRs #42, #44, #55, #72, #77, #105, #114, #132, #136. #114 still requires Security concurrence.
3. **Integration-branch operational velocity remains extremely high and evidence-dominated.** 942 commits landed in rolling 24h (39.25/hour): 837 evidence-only (88.9%), 39 product-or-repo-only (4.1%), 49 mixed (5.2%), and 17 no-file-list merge artifacts (1.8%). Product/repo-touching commits total 88 (9.3%) before semantic discounting. Raw commits are operational activity, not accepted product throughput.
4. **Hard-freeze compliance is sustained.** No frozen product-surface path has landed since CTO `d595a03d`. The 09:00Z hour is 50/50 evidence-only; 10:00Z is 49 evidence-only plus Technical Writer `8286a266`; 11:00Z is 57 evidence-only plus Technical Writer `3fc0c32f`; partial 12:00Z is 36/36 evidence-only. Both mixed commits are in the CTO-ruled unfrozen root-docs class. Certification-state/validation-result/evidence-hash docs remain evidence-adjacent and batch-controlled.
5. **Evidence mechanical density remains high.** Of 729 newly added lane-evidence files, 549 (75.3%) were tier-A, 87 (11.9%) tier-B, 87 (11.9%) tier-C, 2 tier-D, 1 binary, and 3 heartbeats. Hygiene flags: 2 oversize artifacts, 162 moving-reference files, 38 literal backslash-`r` files, and 2 files with actual committed CR bytes. The mutated oversize Gate-C artifact still requires byte-restore to sha256 `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5`.
6. **Metric machinery and this lane agree on raw window volume.** The 12:36:31Z metric input counts 942 commits/24h, 216 verification-pattern artifacts, 27 lanes with 20 active / 5 stale / 2 silent, 13 blocker lines, and gate G0. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps remain non-probative certification measures.
7. **The certification candidate pool is unchanged because the freeze is holding.** Exact validate-executed heavy greens remain `04f06c37` and `6ff2802b` (54/54 steps). Newest frozen product/test content remains red at `59150cb4` and `6c00fa10` because the mutated Gate-C artifact fails evidence-artifact policy and Phase 12 audit also fails.
8. **SE-R3 emission machinery remains the first fully review-complete batch item.** Viktor and PAT supplied the required independent PASS coverage. Scope remains emission machinery only.
9. **The scanner iteration has advanced twice since the v16 semantic-containment FAIL, but remains unapproved.** Pluto confirmed v16 closes the exact v15 capability/dynamic-code repros but FAILed it for parent-escape/runtime-root/fixed-shared-temp containment. v17 added those semantic containment controls, yet Pluto scoped-FAILed it because entrypoint detection can silently skip scanning on Windows/URL path mismatch. v18 is now the current batch review target: exact patch sha256 `9c08a88de6ae324a886d059c28096848ccf1be4a832597752ab9273139cb38f8`, `fileURLToPath` entrypoint identity, mandatory execution witness, nonzero zero-file refusal, 38/38 focused tests, and the same six deliberate collector findings. Independent review is still pending.
10. **FM machinery improved again, but byte identity matters.** FM-V1/V2 have Viktor PASS plus Angel independent 15/15 reproduction on reviewed bytes. Atlas then hardened FM-V3/FM-V4/OBS-1 in lane evidence: pin-bound checkout witness, timestamp fabrication bounds, scalar/artifact agreement, and 19/19 positive controls. Those amended bytes need independent review; earlier 15/15 results do not automatically certify later bytes. FM-V5 remains an acknowledged procedural/inherent residual.
11. **Disbursement-catch correctness evidence is strong; exact-commit CI remains open.** Alva's environment-independent scratch-database 5/5 reproduction supplements Viktor's reproduction. The remaining certification property is validate-executed CI green at probe-containing content.
12. **IVC-R9..R11 is independently review-complete as batch material.** Pluto PASS-with-amendments plus Angel and Alva second-review PASSes provide multi-lane coverage. Exact pack execution at the final batch commit remains required.
13. **Migration-LF doctrine is closed and v2 candidate exists.** CI Doctor patch `2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3` adds multiline SQL execution-byte controls, lone-CR/mixed-ending refusal, cross-surface parity, typecheck/eslint, 36/36 focused tests, and canonical 244-migration manifest validation. The load-bearing DB-backed runner control remains environmentally unexecuted by the implementer and requires independent scratch-PostgreSQL replay; QA has published a reviewer-claim line for that replay, but no replay verdict is yet observed.
14. **V5 oracle wiring is now canon-fit but still not operationally closed.** Compliance gives exact wiring patch `462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb` canon-fit PASS after a 55/55 mechanical probe: the product-owned fixture reconstructs to the exact Compliance-pinned canonical manifest digest `850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737` without confidential oracle values. This is oracle-identity wiring approval only; batch inclusion, exact landing, required-mode validation, and negative controls remain open.
15. **Synthetic-email and RT-G24V-01 remain measurable blockers.** `info@truckprovider.com` remains baselined at 41 occurrences across 31 product/test/script files; RT-G24V-01 remains material for 6/37 EG scripts. Release Tester has now published a cloud-surface DB-probe execution design because 25/32 canonical integrated-validation probes are DB-backed and would otherwise be honest-inconclusive/non-evidence; implementation remains post-pin design input, not authorization.
16. **Batch composition improved materially but is still not authoritatively governed.** CI Doctor published a machine-readable non-authoritative composition input: seven validation-critical patches chained cleanly at the prior canon base, `git diff --check` and typecheck passed, and focused tests were 75/81 with the six failures environmental (`DATABASE_URL`/auth/migration credentials absent). The Gate-C byte-restore is correctly outside the patch chain. This is the first concrete composition object, but CTO/Noe still have not published the authoritative scope-cut batch manifest; CTO has now canonized the reviewer-claim mechanism, while Security Reviewer remains no-signal and evidence-scan noise remains a management risk.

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
| since-midnight average at capture | 2.70 merges/elapsed hour |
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
| evidence-only | 837 | 88.9% |
| product-or-repo-only | 39 | 4.1% |
| mixed product/repo and evidence | 49 | 5.2% |
| merge commit with no first-order file list | 17 | 1.8% |
| total | 942 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 212 | coordination/registers/scanner packaging/batch queue dominate |
| pluto | 104 | adversarial scanner/collector/batch/migration reviews dominate |
| atlas | 64 | freeze/binding-RC harness preparation and repair closure |
| swarm-bot | 61 | fleet health snapshots |
| angel | 58 | corroboration/validation posture |
| cto | 49 | binding adjudications/directives |
| shared/unknown | 46 | attribution-limit bucket, not a lane |
| alva | 44 | verification/escalations/independent reproduction |
| viktor | 39 | verification sweeps/pre-landing re-reviews |
| arsen | 34 | migration/escrow evidence and implementation-adjacent work |
| metric | 27 | reporting machinery/input refreshes and lane migration |
| gino | 26 | escrow binding and oracle provenance grading |
| release-tester | 25 | integrated-validation executor increments, staged repair, cloud-probe design |
| qa | 21 | fixture/oracle/migration-governance preparation |
| pr-shepherd | 20 | convergence tracking |
| pat | 18 | conformance deltas and independent reviews |
| code-health | 16 | GM-R scanner redesign and batch/CI control evidence |
| avatar | 15 | freeze-discipline checkpoints |

Hourly operational intensity stayed high through the analysis morning: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, 50 at 09:00Z, 50 at 10:00Z, 58 at 11:00Z, and 36 in the partial 12:00Z window covered by the capture. The freeze-compliance signal is path-based, not merely class-based: 09:00Z is entirely evidence-only; 10:00Z and 11:00Z each include one mixed Technical Writer root-docs/lane-evidence commit in the CTO-ruled unfrozen root-docs class; the partial 12:00Z window is entirely evidence-only; no frozen surface was touched. This is fleet coordination/validation churn, not accepted product-unit throughput.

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
| tier A — high mechanical density | 549 | 75.3% |
| tier B — anchored or reproducible | 87 | 11.9% |
| tier C — single anchor | 87 | 11.9% |
| tier D — narrative-only | 2 | 0.3% |
| binary capture | 1 | 0.1% |
| operational heartbeat | 3 | 0.4% |
| total | 729 | 100.0% |

Lane concentration:

- highest volume: compliance 155 files, Noe 109, Alva 48, release-tester 45, Pluto 44, CTO 35, Atlas 32, CI Doctor 26, Code Health 26, Viktor 25, Data Analyst 25, Arsen 21, QA Engineer 21, PAT 21;
- high-tier density is especially strong in PAT (21/21 tier-A), QA Engineer (20/21), Data Analyst (23/25), Noe (99/109), Pluto (41/44), Alva (37/48), release-tester (38/45), Atlas (29/32), Viktor (19/25), CI Doctor (23/26), Arsen (18/21), and CTO (25/35);
- compliance remains high-volume but mid/low-tier heavy in this window: 55 tier-A, 30 tier-B, 70 tier-C;
- Devin Coach is small-volume but uniformly high-density in this window: 13/13 tier-A;
- the binary-capture count is low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 162 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 38 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 2 | isolated line-ending/content hygiene issues; checkout CRLF conversion is explicitly excluded |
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

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane executed that machinery at the cutoff and preserved the generated JSON as input. The report counts 942 changesets/24h, 216 verification-pattern artifacts, 27 lanes with 20 active / 5 stale / 2 silent, 13 blocker lines, and current gate G0. Its `changeOrders` array remains empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`; metric still reports open PRs as unobservable.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product/repo-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate, 1.42/hour rolling average, and 2.70/hour since-midnight capture average answer different management questions.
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
5. **Scanner v18 is the current target, but independent review is still open.** v16 failed semantic containment; v17 closed those grammar channels but failed execution-shape witnessing because entrypoint mismatch could silently skip scanning. v18 preserves the v17 containment posture and adds `fileURLToPath` identity plus mandatory witness/nonzero zero-file refusal. It remains batch material only until independently reviewed.
6. **Gate-C scanner composition remains incomplete.** Matrix-gmr3-v1 is independently FAILed as closure; hash-only still needs independent review; byte-restore is unconditional with no later regeneration; migration-list CI wiring needs a second PASS; scan-373/365/366 need security/semantic adjudication. Code Health has packaged matrix-gmr3-v2 sha256 `afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0`, replacing partial dataflow with total position-independent prohibitions and claiming 39/39 fresh-worktree tests plus typecheck; v2 still requires independent review.
7. **FM machinery is improved but byte-sensitive.** FM-V1/V2 have Viktor PASS plus Angel reproduction on prior bytes. Atlas' FM-V3/FM-V4/OBS-1 amendments extend controls to 19/19 but require fresh independent review. FM-V5 remains an inherent/procedural residual.
8. **IVC-R9–R11 is independently review-complete as batch material.** Pluto plus Angel and Alva supply multi-lane coverage; exact pack collection/validation at the final batch commit remains required.
9. **Migration-LF v2 is a real amended candidate, not batch-approved.** It includes multiline SQL execution-byte control, lone-CR/mixed-ending refusal, cross-surface parity, 36/36 focused tests, typecheck/eslint, and canonical 244-migration manifest validation. QA has claimed the independent DB-backed replay assignment; no replay verdict is yet published.
10. **Disbursement-catch correctness is closure-grade on environment independence.** Two non-implementer reproductions exist; exact-commit CI execution remains blocked by artifact policy/batch sequencing.
11. **Synthetic-email sweep has a precise baseline.** `info@truckprovider.com` appears 41 times across 31 product/test/script files. Acceptance requires the full QA post-repair control set.
12. **Executor canon inputs and cloud DB execution are explicit.** Only 3/32 integrated-validation probes are executable now without additional canon inputs; Release Tester's cloud-surface design states that 25/32 probes are DB-backed and must execute against live synthetic data at the exact pin, with positive controls and negative controls that fire. Extraction/archive, merge-composition, migration lineage, and governed migration-list forms still need freeze-ceremony machine canon.
13. **RT-G24V-01 is material.** 6/37 EG scripts are G14-applicable; the production CLI dead-control defect needs repair or explicit CTO caveat.
14. **Binding-RC provisioning and transcript rules remain open.** CTO requires pin-time provisioning/migration with transcript and universal `@example.invalid` synthetic estate. Binding use remains downstream of batch, exact validation, and pin execution.
15. **Local lane execution evidence is ephemeral.** Durable execution evidence must come from CI or the binding environment, not lane-local scratch databases alone.
16. **Hybrid operating-model design continues to mature but remains non-authorizing.** Compliance gives the v0.1 source-envelope contract conditional design-canon PASS-with-required-amendments after 89/89 checks, with GSE-R1..R5 still requiring v0.2 or explicit implementation-blocking constraints; Software Factory has also queued a snapshot-resolver contract candidate. No schema/runtime/payroll/settlement/activation behavior is authorized or implemented.
17. **Batch composition now has a concrete non-authoritative machine input.** CI Doctor's input chains seven validation-critical patches without mechanical conflict, passes `git diff --check` and typecheck, and isolates six focused-test failures as missing local environment prerequisites. It explicitly classifies the artifact byte-restore as unconditional and flags oracle wiring as a CTO scope decision. This is necessary input, not the authoritative CTO/Noe batch manifest.
18. **Reviewer coordination has a new canonical mechanism.** CTO now requires reviewers to publish a claim line in lane evidence before executing assigned independent reviews; unexpired claims (<60 minutes) should prevent duplicate work, except certification-critical dual-PASS items claimed in pairs. Security Reviewer remains no-signal while scan-373/365/366 semantic adjudication waits.
19. **Evidence-scan noise is a management signal problem.** Heavy validation is gated off for evidence-only pushes, and persistent known-red evidence scans can train alert fatigue. The known artifact mutation should be partitioned or explicitly labeled so new failures remain sharp.
20. **Collector-input decoupling, settlement-overlap isolation, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B–D remain open.** Hard freeze and batch preparation are governance preconditions, not substitutes for those gates.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 10.5 hours after #140; ten PRs remain open. Integration activity remains evidence-dominated (88.9% evidence-only commits), and no frozen product surface has landed since the CTO hard freeze. Management throughput should therefore track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and governed batch readiness rather than raw commits. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest frozen product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. The batch pipeline improved materially: SE-R3 emission machinery is review-complete, FM-V1/V2 repairs have Viktor PASS plus Angel independent reproduction, IVC-R9..R11 has multi-lane independent PASS coverage, migration-LF v2 carries the requested semantic controls, oracle-manifest wiring now has Compliance canon-fit PASS, CI Doctor has produced a mechanically composable validation-batch input, and CTO canon now defines reviewer-claim leases. Certification nevertheless remains blocked on an authoritative CTO/Noe batch-scope cut and manifest, independent review of scanner v18, exact-byte review of amended FM-V3/V4/OBS-1 machinery, independent migration-LF DB replay/prelanding PASS, Gate-C hash-only review and matrix-v2 review, oracle batch/exact post-landing validation, RT-G24V-01, cloud DB-probe implementation at the exact pin, binding-RC provisioning/email purity, two independent pre-landing PASS reviews, exact heavy validation, final pin/binding UAT, and convergence Phases B–D. The correct management frame is improved review/composition convergence with unresolved authoritative batch governance, not certification completion.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs \
  --repo . --branch devin/phase11-ancillary-election-consent \
  --hours 24 --no-fetch --out <temporary-output-dir>
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref 7f658e98ac2bef1d9da52b780ef82aa9b2b2e720 \
  --since 2026-12-16T12:36:30.617Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T123631Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T123633Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref 7f658e98ac2bef1d9da52b780ef82aa9b2b2e720 \
  --since 2026-12-16T12:36:30.617Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref 7f658e98ac2bef1d9da52b780ef82aa9b2b2e720
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T123633Z.json`. Metric input is the output of metric lane's committed `scripts/daily-report.mjs` machinery generated 2026-12-17T12:36:31Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
