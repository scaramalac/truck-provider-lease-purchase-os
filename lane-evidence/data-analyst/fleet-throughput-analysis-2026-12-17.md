# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T10:24Z analysis window.
**Integration analysis pin:** `7914ef4d79871a33682a923e6aadd552eb7836a2` (`noe: correct atlas freeze violation report`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T10:22:21Z through 2026-12-17T10:22:21Z.
**Canon cutoff:** `7914ef4d79871a33682a923e6aadd552eb7836a2` (2026-12-17T10:21:32Z committer time). Later canon does not invalidate this cutoff-pinned analysis. External GitHub Actions observations through 2026-12-17T08:57Z remain the newest validate-executed observations included here; no product-surface landing occurred after the hard freeze, so later evidence-only CI checkmarks are not candidate-validation evidence.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T102221Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T102221Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z, covering original chain positions #2–#40 with #36–#40 represented through consolidation #140. That is 16.1 merge events/hour during the 2.11-hour active burst, 1.42/hour over the rolling 24h, and zero additional PR merges in the approximately 8.25 hours after #140 as of the 10:22Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: reverse-direction/integration-head PR #41 plus nine orphan PRs (#42, #44, #55, #72, #77, #105, #114, #132, #136). Close remains blocked behind convergence or explicit override, with #114 requiring Security concurrence.
3. **Integration-branch operational velocity remains extremely high and even more evidence-dominated.** 935 commits landed in the rolling 24h (38.96 commits/hour). 808 (86.4%) were evidence-only, 56 (6.0%) product-or-repo-only, 54 (5.8%) mixed, and 17 (1.8%) merge commits with no first-order file list in the probe. Product-touching commits total 110 (11.8%) before semantic discounting. Raw commits remain operational activity, not product throughput.
4. **Hard-freeze compliance is now sustained, not merely initial.** CTO `d595a03d` imposed a total freeze on `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`; validation infrastructure is included and lane-evidence remains unrestricted. In this probe the full 09:00Z hour is 50/50 evidence-only and the partial 10:00Z hour is 20/20 evidence-only. Independent Angel/Viktor/PAT canon also reports zero post-publication product-surface violations. Noe additionally corrected a relayed violation claim against Atlas `9eec9ca4`: every touched path was under unrestricted `lane-evidence/`, so it is not a freeze violation even though it highlights the executable-machinery governance gap.
5. **Evidence mechanical density improved again.** Of 650 newly added lane-evidence files, 498 (76.6%) were tier-A high mechanical density, 78 (12.0%) tier-B, 67 (10.3%) tier-C, 3 (0.5%) tier-D, 1 (0.2%) binary capture, and 3 (0.5%) operational heartbeats. Hygiene flags: 2 oversize artifacts, 155 files with moving-reference terms, 30 with literal backslash-`r` sequences, and 1 file with actual committed carriage-return bytes. Separately, `docs/evidence/gate-c-final-zero-count-scan.json` remains a mutated 5.8MB grandfathered artifact at canonical blob sha256 `b94bd79d…`; CTO requires byte-restore to `dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5` in the batch.
6. **Metric-lane machinery and this lane now agree exactly on raw window volume.** Metric machinery run at 10:22:27Z counts 935 commits/24h, 191 verification-pattern artifacts, 27 lanes with 20 active / 5 stale / 2 silent, 14 blocker lines, and current gate G0. Its direct-push doctrine still cannot observe PR state; this lane supplies the GitHub PR channel. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps remain non-probative as certification measures.
7. **The certification candidate pool is unchanged because the freeze is holding.** Exact validate-executed heavy runs `50007013661` at `04f06c37` and `50007215282` at `6ff2802b` are green (54/54 validate steps in the jobs-API capture). Newer disbursement-catch/Gate-C content is red at `59150cb4` and `6c00fa10` because `scan:evidence-artifacts` fails before the test battery and the Phase 12 release-candidate audit also fails. No newer product/test content exists at canon cutoff, so no newer validate-executed product candidate exists.
8. **Batch adjudication is now reviewed and corrected, but the batch has not landed.** Noe/PAT tables converged at 12 KEEP / 1 SPLIT / 0 full REVERT. Pluto's independent review PASSed the procedural table with amendments; PAT corrected the stale IVC re-probe statement, adopted KEEP≠certification-complete, updated scanner status, and pinned the exact artifact restore hash. The batch still must assemble technical residuals, receive two independent pre-landing PASS reviews, land once, and validate green exactly.
9. **Disbursement-catch correctness evidence is now strong; exact-commit CI remains the open property.** Viktor produced one independent 5/5 reproduction. Alva then produced a second, stronger environment-independent reproduction: fresh scratch database, migrations applied independently through 0248, independent seed, 5/5 PASS, physical residue catalog-verified, and fallback-database impossibility verified. Gino accepts that reproduction. The remaining open item is validate-executed CI green at probe-containing content, not further correctness doubt.
10. **Atlas freeze-member/journal machinery is close but not binding-usable.** Viktor's independent pre-landing review FAILed it on FM-V1: operator-written `scans.*` journal facts flow into harness provenance and rollup validation gates without machine derivation, reopening the self-certification channel FM-R2 was meant to close. FM-V2 prototype pollution is an additional OBS. FM-R1..R8 repairs are real, but FM-V1/FM-V2 must be repaired before binding evidence reliance.
11. **Batch pipeline execution is materially healthier.** Release Tester staged IVC-R9..R11 as a verified 330-line patch off-branch; Pluto independently PASSed it with amendments after replay, focused 73/73 tests, typecheck, collision probes, and lawful end-to-end smoke. Atlas staged SE-R3-R13..R19 emission containment/atomicity/identity machinery with 10/10 positive controls and a rewired 5/5 fixture proof; Viktor independently reproduced the emission controls, but formal independent review/disposition remains pending. Code Health registered two Gate-C scanner candidates for the batch. QA packaged migration-LF canonicalization and a synthetic-email sweep baseline/plan. This is correct off-branch batch behavior.
12. **Synthetic-email sweep is broader than the portal subset.** QA's exact-literal baseline at `ddbccac6` finds `info@truckprovider.com` 41 times across 31 product/test/script files: 36 in `tests`, 4 in `scripts`, 1 in `app`. Post-batch acceptance requires static completeness, fresh seed canary, owner substitution proof, portal regressions, harness/runtime consumers, negative canary sensitivity, and no validator exemptions.
13. **Scanner closure remains open.** v10/v11/v12/v13 all FAILed; v14 bounded validation-input grammar is required. Separately, the hash-only Gate-C registry matching candidate has one independent PASS and needs another/batch-level review; the GM-R round-3 matrix hardening candidate has no independent review yet. Neither is batch-approved.
14. **RT-G24V-01 remains material.** Release Tester derives 6/37 EG scripts as G14-applicable. Option B vacuity is foreclosed; the dead `g14_cross_reference` production-path control requires repair or an explicit CTO-ruled caveat.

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
| since-midnight average at capture | 3.28 merges/elapsed hour |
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
| evidence-only | 808 | 86.4% |
| product-or-repo-only | 56 | 6.0% |
| mixed product and evidence | 54 | 5.8% |
| merge commit with no first-order file list | 17 | 1.8% |
| total | 935 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 226 | coordination/registers/scanner packaging/freeze correction dominate |
| pluto | 122 | adversarial scanner/collector/batch reviews dominate |
| atlas | 72 | freeze/binding-RC harness preparation |
| angel | 66 | corroboration/validation posture |
| shared/unknown | 62 | attribution-limit bucket, not a lane |
| cto | 51 | binding adjudications/directives |
| alva | 41 | verification/escalations/independent reproduction |
| viktor | 39 | verification sweeps/pre-landing reviews |
| arsen | 38 | migration/escrow evidence and implementation-adjacent work |
| swarm-bot | 35 | fleet health snapshots |
| qa | 25 | fixture/oracle/migration-governance preparation |
| metric | 23 | reporting machinery/input refreshes |
| gino | 21 | escrow binding arc grading |
| release-tester | 21 | integrated-validation executor increments and staged repair |
| pr-shepherd | 16 | convergence tracking |
| pat | 14 | conformance deltas and adjudication table correction |

Hourly operational intensity stayed high through the analysis morning: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, 50 at 09:00Z, and 20 in the partial 10:00Z window covered by the capture. The composition shift is the management-relevant fact: the full 09:00Z hour and partial 10:00Z hour are entirely evidence-only after the hard-freeze ruling. This is fleet coordination/validation churn, not accepted product-unit throughput.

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
| tier A — high mechanical density | 498 | 76.6% |
| tier B — anchored or reproducible | 78 | 12.0% |
| tier C — single anchor | 67 | 10.3% |
| tier D — narrative-only | 3 | 0.5% |
| binary capture | 1 | 0.2% |
| operational heartbeat | 3 | 0.5% |
| total | 650 | 100.0% |

Lane concentration:

- highest volume: compliance 112 files, Noe 99, Pluto 60, Alva 47, release-tester 40, CTO 36, Atlas 35, Viktor 28, Data Analyst 24, QA Engineer 21, Code Health 21;
- high-tier density is especially strong in QA Engineer (21/21 tier-A), Data Analyst (22/24), Noe (89/99), Pluto (56/60), Alva (36/47), release-tester (33/40), Atlas (27/35), Viktor (22/28), and CTO (27/36);
- compliance remains high-volume but mid/low-tier heavy in this window: 41 tier-A, 20 tier-B, 51 tier-C;
- the binary-capture count is low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 155 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 30 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 1 | isolated line-ending/content hygiene issue; checkout CRLF conversion is explicitly excluded |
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
5. Because no product-surface content changed after hard freeze, the absence of newer validate-executed runs is expected. It is evidence of freeze compliance, not evidence that the red state healed.

## 6. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane executed that machinery at the cutoff and preserved the generated JSON as input. The report counts 935 changesets/24h, 191 verification-pattern artifacts, 27 lanes with 20 active / 5 stale / 2 silent, 14 blocker lines, and current gate G0. Its `changeOrders` array remains empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`; metric still reports open PRs as unobservable.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate and 1.42/hour rolling average answer different management questions.
5. Require or propose machine-readable lane trailers if exact lane attribution becomes load-bearing; do not keep adding attribution heuristics.
6. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
7. Treat blocker extraction from heartbeats as stale-prone. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
8. Normalize all heartbeat/commit timestamps to UTC and clamp or quarantine future-dated heartbeat timestamps. The current metric utilization detail still contains explicit `heartbeat(future-dated ts!)` sources.
9. Add evidence-artifact policy state to the daily report. A tree can have high-quality evidence and still fail certification because one machine-read artifact is oversize or mutates a hash-grandfathered object.
10. Add a candidate-pool series: exact validate-executed green commits, exact validate-executed red commits, and evidence-only/skipped commits. The exact SHA coverage boundary matters more than the latest checkmark.
11. Add hard-freeze compliance as a first-class series: product-surface landings after freeze publication, batch-queue item state, staged-review count, time since last validate-executed green at newest product content, and whether the batch has landed exactly once.
12. Add batch-queue structured state. Current queue items are distributed across adjudication tables, patch artifacts, review verdicts, and heartbeats; metric can mechanically count registered candidates but not yet determine readiness.

## 7. Current canon affecting interpretation

1. **The CTO hard-freeze ruling is binding and mechanically simple.** No landings of any kind to product surfaces, validation infrastructure included; all in-flight work queues off-branch; exactly one batch landing is prepared, independently PASSed by two lanes, landed, and heavy-validated at the exact commit. Further defects go to the next batch, never directly to integration.
2. **Freeze compliance is holding.** Angel, Viktor, PAT, and this lane's path-filtered probe agree there are zero post-publication product-surface landings. Noe's correction of the Atlas `9eec9ca4` report is important calibration: unrestricted lane-evidence harness changes are not freeze violations, but the scanning/governance gap for executable validation machinery remains a batch/certification concern.
3. **Batch adjudication is auditable but not finished.** The procedural table is converged and independently reviewed with amendments. It is not a complete technical batch scope by itself; Pluto's required residual appendix is now the operative content: IVC-R9–R11, scanner v14, witness hardening, migration EOL canonicality, Gate-C artifact byte-restore/hash reconciliation, Atlas FM-V1/FM-V2, settlement-isolation disposition, synthetic-email sweep, scan-373 text correction, and RT-G24V-01 disposition.
4. **IVC-R9–R11 repair is strong batch material.** The staged patch is off-branch, hash-pinned, independently replayed, and PASS-with-amendments by Pluto. Required remaining steps: second independent pre-landing PASS on the same bytes, inclusion of exact patch sha256 in the batch manifest, no scanner allowance refresh until assembled final bytes are known, and exact pack collection/validation at the final batch commit.
5. **FM-V1 is now a primary certification-forgery blocker.** Atlas freeze-member producer/journal machinery cannot feed binding evidence while `scans.*` is operator self-certification rather than witness-derived or validator-parsed. FM-V2 prototype pollution should be fixed in the same repair. This is separate from SE-R3 emission machinery progress.
6. **SE-R3-R13..R19 emission machinery is repaired but not finally accepted.** Containment, strict UUID identity, no-merge/no-overwrite behavior, staged atomic publication, exactly-one candidate selection, input hash binding, and cross-run mixing refusal are implemented in lane-evidence harness tooling. Positive controls and fixture proof are strong, but independent adversarial review/disposition remains required before binding use.
7. **Disbursement-catch correctness evidence is now closure-grade on environment independence.** Two non-implementer reproductions exist, with Alva's scratch-database reproduction especially strong. Exact-commit CI execution remains blocked by artifact policy and batch sequencing.
8. **Synthetic-email sweep has a precise baseline.** `info@truckprovider.com` appears 41 times across 31 product/test/script files. Product Engineer's sweep has not landed, and QA verification is properly deferred until the batch candidate exists. This is now a measurable batch acceptance item, not a vague concern.
9. **Migration-LF canonicalization is a concrete batch candidate.** QA's 173-line patch implements coherent normalize-before-execution-and-hashing semantics, validates 34/34 focused tests plus typecheck/lint/diff checks, and preserves intentional failure for legacy CRLF-hashed immutable ledgers. CTO/migration-steward ratification and batch review remain required.
10. **Gate-C scanner work now has two distinct tracks.** Evidence-boundary scanner v14 remains unresolved after v10–v13 failures. Separately, hash-only registry matching and GM-R round-3 matrix hardening are registered batch candidates, neither batch-approved. Do not conflate these scanner classes.
11. **RT-G24V-01 is material.** Release Tester's derivation shows 6/37 EG scripts G14-applicable; because vacuity is foreclosed, the production CLI dead-control defect cannot ride silently into the binding certificate. The repair should use machine-readable per-script effect-class canon and fail-closed applicability input.
12. **Binding-RC provisioning and migration-transcript rules remain open implementation work.** CTO requires pin-time provisioning/migration with full transcript and universal `@example.invalid` synthetic estate. Atlas machinery is advancing, but FM-V1 blocks reliance on freeze-member evidence until repaired.
13. **Local lane execution evidence is ephemeral.** Angel's replication attempt failed because a lane-local scratch database had been externally wiped. This is not product failure; it is a management-relevant environment fact. Durable execution evidence must come from CI or the binding environment.
14. **Latency optimization is correctly measurement-gated.** The parallel-E2E design recommends per-test JSONL measurement first, then a two-shard database-per-shard pilot, then tenant lanes. It is design input only, not certification progress.
15. **The hybrid operating-model workstream advanced to v0.3 hardening off-integration.** Immutable artifact refs, tri-state party facts, ownership/control lineage, overlap roles, decision-independence scopes, and gate tenant/jurisdiction/valid-time identity are design improvements. They do not close Compliance probes or authorize implementation.
16. **SE-R3 final acceptance, collector-input decoupling, settlement-overlap isolation, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B–D remain open.** Hard freeze and batch preparation are governance preconditions, not substitutes for those gates.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 8.25 hours after #140; ten PRs remain open. Integration activity is even more evidence-dominated than before (86.4% evidence-only commits), and the post-hard-freeze hours are entirely evidence-only. Management throughput should therefore track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and batch readiness rather than raw commits. CTO's hard freeze is holding. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. The batch pipeline is now executing correctly off-branch: IVC-R9..R11 has a Pluto-reviewed staged patch, emission machinery repairs are control-verified, scanner candidates are registered, migration-LF canonicalization and synthetic-email acceptance criteria are packaged, and the batch adjudication table has survived independent review with amendments. Certification remains blocked on batch assembly/review/landing/exact validation, scanner v14, FM-V1/FM-V2, RT-G24V-01, binding-RC provisioning/email purity, and convergence Phases B–D.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs \
  --repo . --branch devin/phase11-ancillary-election-consent \
  --hours 24 --no-fetch --out <temporary-output-dir>
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref 7914ef4d79871a33682a923e6aadd552eb7836a2 \
  --since 2026-12-16T10:22:21Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T102221Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T102221Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref 7914ef4d79871a33682a923e6aadd552eb7836a2 \
  --since 2026-12-16T10:22:21Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref 7914ef4d79871a33682a923e6aadd552eb7836a2
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T102221Z.json`. Metric input is the output of metric lane's committed `scripts/daily-report.mjs` machinery generated 2026-12-17T10:22:27Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
