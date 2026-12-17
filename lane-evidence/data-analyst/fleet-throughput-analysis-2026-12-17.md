# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T07:52Z analysis window.
**Integration analysis pin:** `edcb21887663513e87d296969acd279984d30147` (`lane-evidence(metric): daily report refresh + heartbeat — witness repair landed`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T07:43:28Z through 2026-12-17T07:43:28Z.
**Canon cutoff:** `edcb21887663513e87d296969acd279984d30147` (2026-12-17T07:39:27Z committer time). Later canon does not invalidate this cutoff-pinned analysis. One external GitHub Actions observation through 2026-12-17T07:45Z is included because it determines whether the newest validate-executed run is evidence of fitness or evidence of failure.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T074328Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T074347Z.json`
- `lane-evidence/data-analyst/github-ci-run-50002550853-ee7e8cb8-jobs.json`

## 1. Executive readout

1. **The merge-train burst remains a completed burst, not a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z, covering original chain positions #2–#40 with #36–#40 represented through consolidation #140. That is 16.1 merge events/hour during the 2.11-hour active burst, 1.42/hour over the rolling 24h, and zero additional PR merges in the approximately 5.6 hours after #140 as of the 07:43Z capture.
2. **The residual PR surface is unchanged.** 10 PRs remain open: reverse-direction/integration-head PR #41 plus nine orphan PRs (#42, #44, #55, #72, #77, #105, #114, #132, #136). PR Shepherd has close preparation/tracking evidence, but no CTO close authorization; close remains blocked behind convergence or explicit override, with #114 requiring Security concurrence.
3. **Integration-branch operational velocity is still extremely high and evidence-dominated.** 942 commits landed in the rolling 24h (39.25 commits/hour). 778 (82.6%) were evidence-only, 101 (10.7%) product-or-repo-only, 53 (5.6%) mixed, and 10 (1.1%) merge commits with no first-order file list in the probe. Product-touching commits total 154 (16.3%) before any semantic discounting. Raw commits remain operational activity, not product throughput.
4. **Evidence mechanical density improved in this window, but evidence economics remain a management risk.** Of 723 newly added lane-evidence files, 477 (66.0%) were tier-A high mechanical density, 80 (11.1%) tier-B, 100 (13.8%) tier-C, 3 (0.4%) tier-D, 58 (8.0%) binary captures, and 5 (0.7%) operational heartbeats. Hygiene flags: 10 oversize artifacts, 147 files with moving-reference terms, 30 with literal backslash-`r` sequences, and 1 file with actual committed carriage-return bytes.
5. **Metric-lane signals remain useful but require semantic discounting.** The refreshed metric input counts 942 commits/24h, 257 verification-pattern artifacts, 25 lanes with 19 active / 5 stale / 1 silent, and 14 blocker lines. Filename matches, heartbeat keyword hits, and future-dated heartbeat timestamps are not counts of independently verified behaviors or currently open blockers.
6. **Certification posture regressed even while IVC substance improved.** Exact heavy run `49991876235` at `078f7c3f` remains strong historical evidence for content through `1b2a6b1c`, but it is stale relative to later validation/product-surface commits. The only newer validate-executed runs are red: `49998623587` at `856c9a0c` failed host-path scanning after the witness tooling landing, and `50002550853` at `ee7e8cb8` failed the pinned Gate-C zero-count/positive-control step and the Phase 12 release-candidate audit even though host-path scanning had progressed. There is therefore no exact heavy green at tip-final content in this analysis window.
7. **Convergence is now operationally specified but still blocked in Phase A.** The CTO convergence runbook is binding. Arsen's A3 adjudication closes the 0138/0140 migration-divergence question, but A1 freeze residuals, A2 re-pin/binding RC, A4 collector-input decoupling, and A5 scanner closure remain open; Phase B semantic control-plane repair and Phase C/D merge execution/validation have not started.
8. **A major positive design artifact landed for the hybrid domain.** Software Factory's G1 hybrid operating-model domain contract supplies the missing canonical dimension contract and implementation sequence for CTO review. It is design-only: no schema, runtime, settlement, payroll, activation, or adapter behavior is implemented or authorized by it.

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
| since-midnight average at capture | 4.40 merges/elapsed hour |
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

- The train achieved the owner's intended break in the multi-day consolidation stall. Before 2026-12-17T00:00Z there were zero merges in the same rolling 24h window.
- #140 is a consolidation merge for the #36–#40 tail, so counting “34 PRs” overstates independently reviewable original units by one consolidation wrapper while understating logical units inside that wrapper. For management reporting, use **34 merge events**, covering original-chain positions #2–#40 with #36–#40 represented through consolidation #140.
- The CTO runbook changes the forward shape: there is no longer a sequential merge-train assumption. Future integration reaches main through one governed integration→main convergence merge after Phase A/B preconditions, with evidence exclusion, extraction manifest, semantic resolutions, and post-merge validation. Gino's restructured finance probe plan and Avatar's portal P1–P8 checklist are preparation inputs, not merge authorization.
- Merge rate must not be read as release readiness. CTO canon explicitly treats `main` as an integration surface and requires exact integrated validation before certification.

## 3. Commit velocity per lane

### Verified measurements

The probe parsed all 942 integration commits in the rolling window and classified each as evidence-only, product-or-repo-only, mixed, or no-file-list merge artifact by touched paths. Lane attribution uses explicit lane prefixes first, then exactly-one touched evidence lane; otherwise it remains `shared/unknown`. Hourly timestamps are normalized to UTC in the current probe revision.

| Lane/attribution | Total commits | Evidence-only | Product-touching* | No-file-list merge artifact |
|---|---:|---:|---:|---:|
| noe | 245 | 239 | 6 | 0 |
| pluto | 116 | 113 | 3 | 0 |
| shared/unknown | 98 | 0 | 91 | 7 |
| atlas | 83 | 71 | 12 | 0 |
| angel | 74 | 74 | 0 | 0 |
| cto | 55 | 52 | 3 | 0 |
| alva | 38 | 37 | 1 | 0 |
| viktor | 37 | 37 | 0 | 0 |
| arsen | 37 | 31 | 6 | 0 |
| qa | 23 | 13 | 10 | 0 |
| metric | 20 | 13 | 7 | 0 |
| release-tester | 16 | 10 | 6 | 0 |
| gino | 16 | 16 | 0 | 0 |
| code-health | 14 | 11 | 3 | 0 |
| pr-shepherd | 11 | 8 | 0 | 3 |
| data-analyst | 11 | 11 | 0 | 0 |
| compliance | 9 | 7 | 2 | 0 |
| devin-coach | 9 | 9 | 0 | 0 |
| product-engineer | 9 | 9 | 0 | 0 |
| pat | 7 | 7 | 0 | 0 |
| avatar | 6 | 5 | 1 | 0 |
| swarm-bot | 4 | 4 | 0 | 0 |
| rob | 2 | 0 | 2 | 0 |
| software-factory | 1 | 0 | 1 | 0 |
| latency-optimizer | 1 | 1 | 0 | 0 |

\* product-touching = `product-or-repo-only` + `mixed-product-and-evidence`. This bucket includes application code, tests, docs, scripts, workflow/configuration, and other non-`lane-evidence/` repository paths; it is not a pure runtime-feature-code count. `no-file-list` rows are mostly direct-push synchronization merge commits and should not be interpreted as either product or evidence content without first-parent diff analysis.

### Interpretation

- The highest-volume lanes remain coordination/verification lanes: Noe, Pluto, Atlas, Angel, CTO, Viktor, Alva. This is expected during G0 convergence preparation, validation-machinery repair, pin selection, and independent adversarial review.
- `shared/unknown` remains materially implementation-heavy: 91 product-or-repo-only plus 7 no-file-list merge artifacts. Implementation throughput is under-attributed by current commit metadata. It does **not** mean an unknown person wrote it; it means lane identity is not mechanically recoverable from the commit subject or evidence paths.
- Evidence-only concentration increased to 82.6% of all commits, or 83.5% when no-file-list merge artifacts are excluded. This reinforces the management-report rule: count accepted PR units, exact validated candidates, closed certification blockers, and convergence-runbook phase completion, not raw commits.
- Hourly operational intensity remains high after normalization: 67 commits in 03Z, 69 in 04Z, 51 in 05Z, 41 in 06Z, and 42 in the partial 07Z hour through 07:43Z. That is correction/adjudication/convergence-preparation load, not feature-delivery acceleration.
- New lanes are now visible in the operational surface: pr-shepherd, swarm-bot, latency-optimizer, software-factory, anomaly-watcher, and qa/qa-engineer. Their presence is coordination maturity, but it also increases evidence-production cost.

## 4. Evidence-quality distribution

### Probe definition

The probe scored 723 unique newly added `lane-evidence/` files on four mechanical dimensions, reading exact committed bytes at the analysis ref rather than the local checkout:

1. exactness — file:line reference or SHA/hash token;
2. reproducibility — command/query/output vocabulary, machine-readable artifact, or executable probe;
3. provenance/chronology — timestamps, generation/commit/database identity;
4. verdict/control result — pass/fail/verdict/count/invariant language.

This is a mechanical density heuristic. It does not validate truthfulness, independence, or semantic adequacy.

### Verified distribution

| Class | Files | Share |
|---|---:|---:|
| tier A — high mechanical density | 477 | 66.0% |
| tier B — anchored or reproducible | 80 | 11.1% |
| tier C — single anchor | 100 | 13.8% |
| tier D — narrative-only | 3 | 0.4% |
| binary capture | 58 | 8.0% |
| operational heartbeat | 5 | 0.7% |
| total | 723 | 100.0% |

Lane concentration:

- highest volume: compliance 105 files, Atlas 96, product-engineer 90, Noe 85, Pluto 62, Alva 43, CTO 39, release-tester 34, Viktor 34;
- high-tier density is especially strong in Pluto (58/62 tier A), Noe (75/85), QA Engineer (13/13), Alva (32/43), release-tester (27/34), Viktor (28/34), and CTO (28/39);
- Atlas remains high-volume but mixed: 38 tier-A, 5 tier-B, 33 tier-C, 1 tier-D, and 19 binary captures;
- compliance volume is high but more mid/low-tier in this window: 37 tier-A, 20 tier-B, 48 tier-C;
- product-engineer volume remains visually heavy: 45 tier-A but also 38 binary captures.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 10 | improved in this rolling window, but still an economic/review cost risk |
| files with moving-reference terms | 147 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 30 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 1 | isolated line-ending/content hygiene issue; checkout CRLF conversion is explicitly excluded |
| binary captures | 58 | useful visual evidence but not machine-adjudicable without linked controls |

The correct management interpretation is **higher mechanical evidence density with persistent evidence-volume economics risk**, not “bad evidence.” Correction density remains informative: many high-tier artifacts are independent FAIL reviews and reproductions. That is healthy adversarial validation behavior, but it is also direct evidence that certification is incomplete.

## 5. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane used it as input rather than duplicating it. The refreshed metric input at 07:43Z reports 942 changesets/24h, 257 verification-pattern artifacts, 25 lanes with 19 active / 5 stale / 1 silent, 14 blocker lines, and current gate G0. Its `changeOrders` array is still empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Content-analysis observations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`.
2. Add a GitHub Actions jobs-API input channel distinguishing `validate` executed versus skipped. Conclusion-only green is non-probative when the heavy job skips; in the current window it is actively dangerous because several green checkmarks followed a red validate-executed run.
3. Split throughput into at least four series: accepted PR merge units, integration-branch operational commits, product-touching commits, and no-file-list synchronization merge artifacts. Do not use total commits as a productivity score.
4. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate and 1.42/hour rolling average answer different management questions.
5. Mark `shared/unknown` lane attribution explicitly as a measurement limit. Consider requiring lane trailers or machine-readable commit metadata for implementation commits.
6. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
7. Treat blocker extraction from heartbeats as stale-prone. Several surfaced blocker lines are superseded by later CTO/train/convergence canon. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
8. Normalize all heartbeat/commit timestamps to UTC and clamp or quarantine future-dated heartbeat timestamps. The current metric utilization detail still contains explicit `heartbeat(future-dated ts!)` sources.
9. METRIC-EDGE-1 is now contract-closed in the narrow sense: trailing-window synthesis is documented and a non-vacuous regression test exists per CTO `1c148df`. That does not make the current candidate certified; the newest validate-executed run is red before completion.
10. Validation-witness machinery is strategically important but not yet legitimate certification infrastructure. It now has environment-driven psql resolution after `ee7e8cb8`, but the committed `PGPASSWORD || 'lpos'` fallback, executable identity/hash witness, minimal-child-environment, output-containment/atomicity/provenance, independent review, and freeze-disposition requirements remain unresolved.

## 6. Current canon affecting interpretation

1. **The CTO convergence execution runbook is binding.** Phase A preconditions must complete before any merge attempt; Phase B semantic control-plane repair precedes merge execution; Phase C requires immutable pre-merge evidence ref, semantic file resolution, zero `lane-evidence/**` in main, extraction manifest, overlap review, and migration disposition; Phase D requires fresh-chain validation, exact converged heavy validation, non-vacuous probes, and merge evidence record (`lane-evidence/cto/convergence-execution-runbook-2026-12-17.md`).
2. **Runbook A3 is now closed.** Arsen rules canon byte-exact 0138 wins because the enhancement is already expressed in forward migration 0238; main's 0140 `migration_data_evidence` mutation is explicitly rejected as unused/vacuous under fresh-provisioning doctrine; hash-chain lineage is documented. C2 test union must not retain main assertions that exercise rejected machinery (`lane-evidence/arsen/a3-migration-immutability-adjudication-2026-12-17.md`).
3. **Exact heavy green exists historically but not at current tip-final content.** Run `49991876235` at `078f7c3f` is green with 53 validate steps and covers product content through `1b2a6b1c`; it is strong non-final evidence. It does not cover later `2d3f950e`, `177121a2`, `71f74693`, or `ee7e8cb8` content.
4. **The current exact-validation candidate pool is empty.** Angel independently showed run `49998623587` at `856c9a0c` executed validate and failed host-path scanning plus release-candidate audit. Data Analyst jobs-API capture now shows run `50002550853` at `ee7e8cb8` also executed validate and failed `Verify pinned Gate-C zero-count scan and positive controls` plus `Run Phase 12 release-candidate audit`; 30 validate steps succeeded, 2 failed, 22 skipped (`lane-evidence/data-analyst/github-ci-run-50002550853-ee7e8cb8-jobs.json`).
5. **IVC-R5–R8 are mechanically closed but procedurally exposed.** Release Tester, Viktor, and Alva corroborate write-time containment, immutable input-byte copying, unique empty staging, and non-certifying debris quarantine. However the repair landed after CTO's forward rule requiring independent pre-landing PASS; no visible pre-landing PASS exists. Under the CTO's stated forward rule, unreviewed validation/product landings are revert-on-detection regardless of content quality. CTO disposition is therefore mandatory before treating the closure as certification-usable.
6. **Freeze procedure is now a first-order certification risk.** CTO recorded `2d3f950e` as a freeze breach but allowed repair-forward; conditionally ratified `1b2a6b1c` only because independent post-landing review verified substance; and explicitly ruled there will be no second conditional ratifications. `ee7e8cb8` repaired the host-path defect but did not remove the committed `PGPASSWORD || 'lpos'` fallback required by the CTO repair instruction, and its exact validate-executed run is red.
7. **Product/evidence scanner closure remains open.** Pluto's authoritative corrected-v7 review fails artifact hash `58349647...`: ordinary process-capability parameter/return flow, promise-shaped dynamic imports, and array-joined static evidence construction still scan as zero findings. v8 must close those classes and cannot legitimize validation-witness machinery without separate artifact-legitimacy/freeze disposition (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:672-759`).
8. **SE-R3 remains open and the newest orchestrator review is a FAIL.** Pluto reproduces malformed runId acceptance, runId traversal outside output, merging into nonempty output, direct/non-atomic emission, newest-selection semantics, missing canonical identity validation, unpinned host-local proof inputs, and missing freeze disposition. Required closure is strict UUID/driver identity, atomic staged emission, exactly-one candidate per driver, hash-pinned inputs, canon-contained manifests, and positive controls (`lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md`).
9. **Gate-C residual evasion classes remain open and are now visible in exact CI failure.** Prior Pluto canon leaves indirect/global eval and alias/dataflow-aware security-array mutation open. The newest validate-executed run fails the pinned Gate-C scan/positive-control step before later validation completes; the exact causal detail requires run-log/scanner inspection, but the management fact is that Gate-C is not merely a theoretical residual.
10. **Other Phase-A residuals remain open.** A4 collector/integrated-validation matrix input decoupling, signature-envelope SEM-R1..R3, settlement-overlap product-test isolation approval/landing, RT-G24V-01 disposition, and final controlled immutable pin execution are not closed in the canon cutoff.
11. **The hybrid operating-model domain contract is a material positive substrate.** It defines independent dimensions for operating model, observed worker relationship, classification review, compensation method/channel, asset control, operating authority, payer entity, jurisdiction, and time; it preserves LP behavior, forbids W-2 wage leakage into contractor settlement machinery, blocks high-risk observed-1099 activation pending review, and sequences G1-DOM-00..09. It is design-only and does not implement or authorize product behavior (`docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md`, `docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md`).
12. **Convergence support artifacts are maturing.** Avatar supplies portal semantic-merge checks P1–P8; Gino restructures finance probing around the single convergence merge; PR Shepherd tracks readiness as BLOCKED. These reduce execution risk but do not satisfy Phase A/B/C/D gates.

## 7. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the 5.6 hours after #140; ten PRs remain open, nine prepared for close-as-superseded but still awaiting post-convergence or explicit CTO authorization. Integration activity remains evidence-dominated (82.6% evidence-only commits), so management throughput should track accepted PR units, exact validate-executed candidates, closed certification blockers, and convergence-runbook phase completion rather than raw commits. The strongest exact heavy green remains `078f7c3f` for content through `1b2a6b1c`, but it is stale: the only newer validate-executed runs are red, including `ee7e8cb8` failing Gate-C scan/positive controls and release-candidate audit. IVC-R5–R8 substance is now independently corroborated, but certification remains blocked by freeze-procedure exposure, Gate-C/SE-R3/scanner/SEM residuals, collector-input decoupling, settlement-test disposition, final candidate selection, and controlled immutable pin execution. Convergence runbook A3 is closed; the rest of Phase A is not.

## 8. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs --repo . \
  --out C:/Users/scara/AppData/Local/Temp/da-metric-report-0742 --no-fetch
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref edcb21887663513e87d296969acd279984d30147 \
  --since 2026-12-16T07:43:28Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T074347Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T074328Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref edcb21887663513e87d296969acd279984d30147 \
  --since 2026-12-16T07:43:28Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py \
  --ref edcb21887663513e87d296969acd279984d30147
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T074328Z.json`. GitHub Actions input was captured from public run/jobs API endpoints for run `50002550853` and committed as `github-ci-run-50002550853-ee7e8cb8-jobs.json`.
