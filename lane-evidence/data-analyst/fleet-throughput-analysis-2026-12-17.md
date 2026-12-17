# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T09:40Z analysis window.
**Integration analysis pin:** `a989f818fd041fdff932b8dcb6307effb6d2ca59` (`lane-evidence(metric): daily report refresh + heartbeat`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T09:39:12Z through 2026-12-17T09:39:12Z.
**Canon cutoff:** `a989f818fd041fdff932b8dcb6307effb6d2ca59` (2026-12-17T09:35:26Z committer time). Later canon does not invalidate this cutoff-pinned analysis. External GitHub Actions observations through 2026-12-17T08:57Z are included because they determine whether the newest validate-executed candidates are evidence of fitness or evidence of failure.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T093910Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T093521Z.json`
- `lane-evidence/data-analyst/github-ci-heavy-validation-postrepair-2026-12-17.json`
- `lane-evidence/data-analyst/gate-c-final-artifact-mutation-scan-2026-12-17.txt`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z, covering original chain positions #2–#40 with #36–#40 represented through consolidation #140. That is 16.1 merge events/hour during the 2.11-hour active burst, 1.42/hour over the rolling 24h, and zero additional PR merges in the approximately 7.5 hours after #140 as of the 09:39Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: reverse-direction/integration-head PR #41 plus nine orphan PRs (#42, #44, #55, #72, #77, #105, #114, #132, #136). Close remains blocked behind convergence or explicit override, with #114 requiring Security concurrence.
3. **Integration-branch operational velocity remains extremely high and even more evidence-dominated.** 933 commits landed in the rolling 24h (38.88 commits/hour). 799 (85.6%) were evidence-only, 63 (6.8%) product-or-repo-only, 54 (5.8%) mixed, and 17 (1.8%) merge commits with no first-order file list in the probe. Product-touching commits total 117 (12.5%) before semantic discounting. Raw commits remain operational activity, not product throughput.
4. **Hard freeze is now the governing management fact.** CTO `d595a03d` terminated the exact-green treadmill with a total freeze on `app/`, `lib/`, `db/`, `tests/`, `scripts/`, and `docs/evidence/`; validation infrastructure is included and lane-evidence remains unrestricted. Angel/Viktor/Anomaly Watcher report zero post-publication product-surface violations at the canon cutoff. The 09:00Z hourly bucket in this probe is 31/31 evidence-only commits, consistent with that ruling.
5. **Evidence mechanical density improved again, but evidence-artifact policy remains an exact blocker by design until batch repair.** Of 644 newly added lane-evidence files, 483 (75.0%) were tier-A high mechanical density, 79 (12.3%) tier-B, 72 (11.2%) tier-C, 3 (0.5%) tier-D, 3 (0.5%) binary captures, and 4 (0.6%) operational heartbeats. Hygiene flags: 2 oversize artifacts, 156 files with moving-reference terms, 32 with literal backslash-`r` sequences, and 1 file with actual committed carriage-return bytes. Separately, `docs/evidence/gate-c-final-zero-count-scan.json` is a mutated 5.8MB grandfathered artifact; CTO has ordered byte-restore in the batch rather than direct repair.
6. **Metric-lane signals remain useful but require semantic discounting.** Metric's 09:35Z report counts 934 commits/24h, 202 verification-pattern artifacts, 27 lanes with 21 active / 4 stale / 2 silent, and 14 blocker lines. This lane's aligned probe counts 933 commits in a window ending four minutes later. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps are not counts of independently verified behaviors or currently open blockers. Metric's cross-implementation corroboration recommends treating per-lane attribution as approximately ±3% unless lane identity becomes machine-required metadata.
7. **The certification candidate pool is real but frozen behind the batch.** Exact validate-executed heavy runs `50007013661` at `04f06c37` and `50007215282` at `6ff2802b` are green (54/54 validate steps in the jobs-API capture). Newer disbursement-catch/Gate-C content is red at `59150cb4` and `6c00fa10` because `scan:evidence-artifacts` fails before the test battery and the Phase 12 release-candidate audit also fails. Evidence-only green checkmarks after those commits do not prove product fitness when the heavy `validate` job is skipped.
8. **Batch adjudication converts procedural chaos into an auditable path.** PAT's table covers 13 freeze-window product-surface commits: 12 KEEP, 1 SPLIT, 0 full REVERT. The single split is `59150cb4`: keep the tests/scripts content but byte-restore the mutated grandfathered scan artifact. This is not yet certification; it is the audit input for the single staged batch landing that must receive two independent pre-landing PASS reviews.
9. **Binding-RC preparation now has permanent CTO rules and concrete remaining work.** A binding certification database must be provisioned or migrated forward at the pin with the complete migration transcript preserved; synthetic estates must use `@example.invalid` for every email at every tier. Atlas has added migration-transcript capture and FM-R1..R8 freeze-member/journal repairs, but that machinery is not binding-usable until independent pre-landing review or CTO disposition.
10. **Scanner closure remains open after rapid iteration.** Pluto FAILed v10, v11, v12, and v13. v13 closes the exact v12 repros but still misses `Reflect.get(process, 'env')`, property-descriptor extraction, and unresolved computed access over post-construction process-capability objects. v14 is required and must remain off-branch until the batch process.
11. **RT-G24V-01 is now materially proven, not hypothetical.** Release Tester derives 6/37 EG scripts as G14-applicable, including contract execution, settlement deduction authorization, and title transfer effects. Option B's vacuity escape is foreclosed; the dead `g14_cross_reference` production-path control requires repair or an explicit CTO-ruled caveat.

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
| since-midnight average at capture | 3.52 merges/elapsed hour |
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
- **release progress:** not measurable from PR count alone because convergence, exact validation, certification blockers, and controlled pin execution remain open.

## 3. Integration-branch commit velocity

### Verified distribution

| Commit class | Count | Share |
|---|---:|---:|
| evidence-only | 799 | 85.6% |
| product-or-repo-only | 63 | 6.8% |
| mixed product and evidence | 54 | 5.8% |
| merge commit with no first-order file list | 17 | 1.8% |
| total | 933 | 100.0% |

Top operational lanes by attributed integration commits:

| Lane/attribution | Commits | Comment |
|---|---:|---|
| noe | 231 | coordination/registers/scanner packaging dominate |
| pluto | 122 | adversarial scanner/validation reviews dominate |
| atlas | 74 | freeze/binding-RC harness preparation |
| shared/unknown | 69 | attribution-limit bucket, not a lane |
| angel | 68 | corroboration/validation posture |
| cto | 54 | binding adjudications/directives |
| alva | 40 | verification/escalations |
| viktor | 38 | verification sweeps |
| arsen | 38 | migration/escrow evidence and implementation-adjacent work |
| swarm-bot | 25 | fleet health snapshots |
| qa | 23 | fixture/oracle/migration-governance preparation |
| metric | 22 | reporting machinery/input refreshes |
| release-tester | 20 | integrated-validation executor increments |

Hourly operational intensity stayed high through the analysis morning: 67 commits in the 03:00Z hour, 69 at 04:00Z, 51 at 05:00Z, 41 at 06:00Z, 65 at 07:00Z, 66 at 08:00Z, and 31 in the partial 09:00Z window covered by the capture. The important composition shift is that all 31 commits in the 09:00Z bucket are evidence-only after the hard-freeze ruling. This is fleet coordination/validation churn, not accepted product-unit throughput.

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
| tier A — high mechanical density | 483 | 75.0% |
| tier B — anchored or reproducible | 79 | 12.3% |
| tier C — single anchor | 72 | 11.2% |
| tier D — narrative-only | 3 | 0.5% |
| binary capture | 3 | 0.5% |
| operational heartbeat | 4 | 0.6% |
| total | 644 | 100.0% |

Lane concentration:

- highest volume: compliance 112 files, Noe 97, Pluto 61, Atlas 46, Alva 46, CTO 39, release-tester 38, Viktor 29, code-health 20;
- high-tier density is especially strong in QA Engineer (16/16 tier-A), Anomaly Watcher (5/5), Pluto (57/61), Noe (87/97), Alva (35/46), release-tester (31/38), Viktor (23/29), CTO (28/39), and Data Analyst (16/18);
- compliance remains high-volume but mid/low-tier heavy in this window: 41 tier-A, 20 tier-B, 51 tier-C;
- Atlas improved markedly in this window: 31 tier-A, 6 tier-B, 6 tier-C, 1 tier-D, and 2 binary captures;
- the binary-capture count remains low because the rolling window moved past the earlier visual-evidence burst, not because visual evidence ceased to matter.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 2 | improved in this rolling evidence window, but the separate Gate-C scan artifact below remains a hard CI failure until batch byte-restore |
| files with moving-reference terms | 156 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 32 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 1 | isolated line-ending/content hygiene issue; checkout CRLF conversion is explicitly excluded |
| binary captures | 3 | useful visual evidence but not machine-adjudicable without linked controls |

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

1. The artifact-scan failure is mechanically explained: `docs/evidence/gate-c-final-zero-count-scan.json` was a hash-grandfathered oversize artifact, and `59150cb4` regenerated/mutated it. The scanner is doing exactly what the policy says.
2. Alva independently diagnosed the same failure as a machinery conflict, not a defect in the disbursement probe: validate failed at step 9 before the probe ever executed in CI. CTO has now resolved the immediate handling by ordering byte-restore of the artifact in the batch while preserving probe content in canon.
3. Viktor has independently reproduced the disbursement-catch probe 5/5 PASS, closing Angel's implementer-only separation gap at host-evidence level. The probe still lacks CI execution because the validate run fails before unit tests, and binding UAT still needs execution in the binding environment.
4. `6c00fa10` repaired duplicate Gate-C scan-371 registration but did not restore exact heavy green; it remains red on the same artifact-policy and RC-audit gates.
5. Later evidence-only pushes may show successful `ci` conclusions because the heavy gate intentionally skips `validate` for documentation/evidence-only diffs. Those checkmarks must not be reported as candidate validation.

## 6. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane used metric's committed 09:35Z report as input rather than duplicating it. That report counts 934 changesets/24h, 202 verification-pattern artifacts, 27 lanes with 21 active / 4 stale / 2 silent, 14 blocker lines, and current gate G0. Its `changeOrders` array is still empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Metric lane has published a direct cross-implementation corroboration against this lane's prior input. It found commit totals convergent within window offset and isolated a lane-attribution heuristic difference in `shared/unknown` (about 2.8% of window volume). The recommended management tolerance is approximately ±3% for per-lane attribution unless lane trailers become mandatory.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because green checkmarks can follow red validate-executed product candidates.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate and 1.42/hour rolling average answer different management questions.
5. Require or propose machine-readable lane trailers if exact lane attribution becomes load-bearing; do not keep adding attribution heuristics.
6. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
7. Treat blocker extraction from heartbeats as stale-prone. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
8. Normalize all heartbeat/commit timestamps to UTC and clamp or quarantine future-dated heartbeat timestamps. The current metric utilization detail still contains explicit `heartbeat(future-dated ts!)` sources.
9. Add evidence-artifact policy state to the daily report. A tree can have high-quality evidence and still fail certification because one machine-read artifact is oversize or mutates a hash-grandfathered object.
10. Add a candidate-pool series: exact validate-executed green commits, exact validate-executed red commits, and evidence-only/skipped commits. The exact SHA coverage boundary matters more than the latest checkmark.
11. Add hard-freeze compliance as a first-class series: product-surface landings after freeze publication, batch-queue size, staged-review count, and time since last validate-executed green at newest product content.

## 7. Current canon affecting interpretation

1. **The CTO hard-freeze ruling is binding and mechanically simple.** No landings of any kind to product surfaces, validation infrastructure included; all in-flight work queues off-branch; exactly one batch landing is prepared, independently PASSed by two lanes, landed, and heavy-validated at the exact commit. Further defects go to the next batch, never directly to integration.
2. **Freeze compliance is currently holding.** Angel and Viktor independently report zero post-publication product-surface violations; the commit composition in this probe is consistent with that. This is a material improvement in governance posture, not certification completion.
3. **Batch adjudication is auditable but not finished.** PAT classifies 12 freeze-window product-surface commits KEEP, one SPLIT (`59150cb4`), and zero full REVERT. The batch still must byte-restore the grandfathered Gate-C artifact, assemble all queued validation-infrastructure repairs, receive two independent pre-landing PASS reviews, land once, and validate green exactly.
4. **Scanner closure is the largest iterated technical blocker.** v10/v11/v12/v13 all failed pre-landing. The failure sequence is healthy adversarial iteration, but v14 must close reflective extraction, property-descriptor extraction, and unresolved computed member access over process-capability objects. Scanner work continues off-branch per the freeze ruling.
5. **Hash-only Gate-C registry migration has a strong prelanding candidate.** Code Health independently PASSed CI Doctor's amended hash-only candidate after replaying 66/66 positive controls and zero-violation scan-core evaluation. It still needs the required second independent review/CTO batch path before landing.
6. **RT-G24V-01 is material.** Release Tester's derivation shows 6/37 EG scripts G14-applicable; because vacuity is foreclosed, the production CLI dead-control defect cannot ride silently into the binding certificate. The repair should use machine-readable per-script effect-class canon and fail-closed applicability input.
7. **Binding-RC provisioning and synthetic-email rules remain open implementation work.** CTO requires pin-time provisioning/migration with full transcript and universal `@example.invalid` synthetic estate. Atlas now has transcript-capture machinery and FM-R1..R8 producer/journal repairs under independent-review request; product/QA email sweep and end-to-end canary verification remain ahead.
8. **Disbursement-catch evidence improved materially.** Viktor independently reproduced the probe 5/5 PASS, closing the implementer-only evidence gap at host level. CI execution remains blocked behind artifact-policy repair and exact validate green.
9. **Witness credential repair is technically closed.** Viktor verifies `6a0de204` PASS: no credential literal, env passthrough only, fail-loud behavior. Broader witness hardening in scanner v11+ packages remains batchqueued and unlanded.
10. **Migration artifact hygiene still matters.** Pluto flagged migration EOL canonicality residual; QA corrected migration hash canon/freeze posture. These belong in the batch queue, not direct landings.
11. **SE-R3, collector-input decoupling, settlement-overlap isolation, signature SEM residuals, final candidate selection, controlled immutable pin execution, binding UAT, and convergence Phases B–D remain open.** Hard freeze is a governance precondition, not a substitute for those gates.
12. **The hybrid operating-model workstream advanced from contract to decision packet and v0.2 hardening queue.** It remains design/governance substrate, not product implementation.

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 7.5 hours after #140; ten PRs remain open. Integration activity is even more evidence-dominated than before (85.6% evidence-only commits), so management throughput should track accepted PR units, exact validate-executed candidates, closed certification blockers, freeze compliance, and batch progress rather than raw commits. CTO has now imposed a hard freeze after repeated exact-green invalidation; compliance is holding at canon cutoff. Exact heavy green is real at `04f06c37` and `6ff2802b`, but newest product/test content remains red because the mutated oversize Gate-C scan artifact fails evidence-artifact policy and the Phase 12 release-candidate audit also fails. The next certification-critical event is not more direct repair: it is the single staged batch landing with byte-restored Gate-C artifact, queued scanner/witness/registry repairs, two independent pre-landing PASS reviews, and exact heavy validation. Scanner v14, RT-G24V-01 applicability repair, binding-RC provisioning/email-purity execution, and convergence Phases B–D remain open.

## 9. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref a989f818fd041fdff932b8dcb6307effb6d2ca59 \
  --since 2026-12-16T09:39:12Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T093521Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T093910Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref a989f818fd041fdff932b8dcb6307effb6d2ca59 \
  --since 2026-12-16T09:39:12Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref a989f818fd041fdff932b8dcb6307effb6d2ca59
npm run scan:evidence-artifacts --silent
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T093910Z.json`. Metric input is copied from metric lane's committed `lane-evidence/metric/daily-reports/daily-report-latest.json` generated 2026-12-17T09:35:21Z. GitHub Actions input was captured from public run/jobs API endpoints for runs `50007013661`, `50007215282`, `50011357610`, and `50012226920`, and committed as `github-ci-heavy-validation-postrepair-2026-12-17.json`.
