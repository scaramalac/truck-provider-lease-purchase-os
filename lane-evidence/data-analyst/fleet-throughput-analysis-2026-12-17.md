# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T02:55Z (manual analysis of machine outputs).  
**Integration analysis pin:** `origin/devin/phase11-ancillary-election-consent` = `dfd1b8fa38d2da7475cd768843290a093f701bfe` (`lane-evidence(code-health): orphan PR independent verification input — all 9 close dispositions corroborated`).  
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0` after consolidation PR #140.  
**Window:** rolling 24h ending at the GitHub/API capture, effectively 2026-12-16T02:29:53Z through 2026-12-17T02:30:36Z.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T023036Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T023027Z.json`

## 1. Executive readout

1. **Merge throughput is now real and high, but it is consolidation throughput, not certification throughput.** 34 PRs merged to `main` in the rolling 24h, all after the merge train started at 2026-12-17T00:00Z. That is 1.42 merged PRs/hour over 24h and 13.55 merges/elapsed hour during the first 2.51 train hours.
2. **The original chain bottleneck is substantially cleared.** Merge order was #2–#28, then #35, #29–#34, and consolidation #140 for the #36–#40 tail. The first hard stall was #27 (33.95 minutes maximum inter-merge gap), matching the CTO-designated conflict checkpoint.
3. **The remaining merge surface is small but not done.** 10 PRs remain open: reverse-direction/integration-head PR #41 (`base=devin/phase11-evidence-approval-primitives`, `head=devin/phase11-ancillary-election-consent`) plus nine orphan PRs. Noe's machine adjudication marks all nine orphans `CLOSE-AS-SUPERSEDED`; code-health's latest tip subject says all nine close dispositions were independently corroborated. CTO still owns the actual close decision.
4. **Raw integration-branch velocity remains evidence-dominated.** 798 commits landed in 24h (33.23/hour). 634 (79.4%) were evidence-only, 128 (16.0%) product-or-repo-only, and 36 (4.5%) mixed. Do not interpret 798 commits as product throughput.
5. **Evidence density is mechanically strong, but evidence economics and capture hygiene remain risk.** Of 718 newly added lane-evidence files, 60.2% were tier-A high mechanical density and only 1 file was tier-D narrative-only by the lane's heuristic. However 40 artifacts exceeded the probe's oversize threshold, 112 files were binary captures, and moving-reference terms appear in 121 files. These are hygiene flags, not proof of bad evidence.
6. **Metric-lane verification volume needs semantic discounting.** The machinery counted 308 verification-pattern artifacts. That is a useful activity signal, but it is not 308 independently verified behaviors; it includes scripts, probes, reviews, and artifacts whose filenames match validation patterns.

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
| train window measured | 2026-12-17T00:00:00Z–2026-12-17T02:30:36Z |
| train merges in that elapsed window | 34 |
| train merge rate | 13.55 merges/elapsed hour |
| first train merge | #2 at 2026-12-17T00:00:50Z |
| last observed train merge | #140 at 2026-12-17T02:07:37Z |
| median inter-merge gap | 0.683 minutes |
| mean inter-merge gap | 3.842 minutes |
| maximum inter-merge gap | 33.95 minutes |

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
- The ordering anomaly (#35 before #29–#34) is consistent with the cascading conflict-resolution shape documented in CTO/Noe canon, not a measurement error.
- #140 is a consolidation merge for the #36–#40 tail, so counting “34 PRs” overstates the number of independently reviewable original units by one consolidation wrapper while understating the number of logical units contained in that wrapper. For management reporting, use both counts: **34 merge events**, covering original-chain positions #2–#40 with #36–#40 represented through consolidation #140.
- Merge rate must not be read as release readiness. CTO canon explicitly treats `main` as an integration surface during G0 and requires exact integrated validation before certification (`lane-evidence/cto/merge-train-validation-gating-addendum-2026-12-17.md`).

## 3. Commit velocity per lane

### Verified measurements

The probe parsed all 798 integration commits in the same rolling window and classified each as evidence-only, product-or-repo-only, or mixed by touched paths. Lane attribution uses explicit lane prefixes first, then exactly-one touched evidence lane; otherwise it remains `shared/unknown`.

| Lane/attribution | Total commits | Evidence-only | Product-touching* |
|---|---:|---:|---:|
| noe | 200 | 200 | 0 |
| shared/unknown | 109 | 0 | 109 |
| angel | 87 | 87 | 0 |
| atlas | 77 | 64 | 13 |
| pluto | 59 | 59 | 0 |
| cto | 49 | 47 | 2 |
| viktor | 39 | 36 | 3 |
| arsen | 30 | 23 | 7 |
| alva | 28 | 27 | 1 |
| code-health | 20 | 11 | 9 |
| gino | 16 | 16 | 0 |
| metric | 12 | 5 | 7 |
| release-tester | 11 | 11 | 0 |
| qa | 11 | 11 | 0 |
| qa-engineer | 11 | 3 | 8 |
| data-analyst | 10 | 10 | 0 |
| devin-coach | 10 | 10 | 0 |
| product-engineer | 9 | 9 | 0 |
| compliance | 5 | 3 | 2 |
| rob | 3 | 1 | 2 |
| avatar | 2 | 1 | 1 |

\* product-touching = `product-or-repo-only` + `mixed-product-and-evidence`. This bucket includes application code, tests, docs, scripts, workflow/configuration, and other non-`lane-evidence/` repository paths; it is not a pure runtime-feature-code count.

### Interpretation

- The top commit-volume lanes are coordination/verification lanes, not implementation lanes: Noe, Angel, Atlas, Pluto, CTO, Viktor. This is expected during G0 consolidation and integrated-validation design.
- `shared/unknown` is entirely product-or-repo-only in this probe. That means implementation throughput is materially under-attributed by current commit metadata. It does **not** mean an unknown person wrote it; it means lane identity is not mechanically recoverable from the commit subject or evidence paths.
- Evidence-only commit concentration is extreme: 79.4% of all integration commits. This supports the V5 gameplan warning that management throughput must count independently accepted deliverables rather than raw commits or self-reported completion.
- During the live train hours 00:00–02:00Z, integration-branch volume dropped sharply relative with earlier periods: 21 commits at 00Z, 24 at 01Z, 10 in the partial 02Z hour, mostly evidence-only. The fleet shifted from high-volume concurrent correction toward train monitoring/adjudication.

## 4. Evidence-quality distribution

### Probe definition

The probe scored 718 unique newly added `lane-evidence/` files on four mechanical dimensions, reading exact committed bytes at the analysis ref rather than the local checkout. That distinction matters on this Windows host because `core.autocrlf=true` would otherwise manufacture hundreds of false carriage-return flags:

1. exactness — file:line reference or SHA/hash token;
2. reproducibility — command/query/output vocabulary, machine-readable artifact, or executable probe;
3. provenance/chronology — timestamps, generation/commit/database identity;
4. verdict/control result — pass/fail/verdict/count/invariant language.

This is a mechanical density heuristic. It does not validate truthfulness, independence, or semantic adequacy.

### Verified distribution

| Class | Files | Share |
|---|---:|---:|
| tier A — high mechanical density | 432 | 60.2% |
| tier B — anchored or reproducible | 80 | 11.1% |
| tier C — single anchor | 85 | 11.8% |
| tier D — narrative-only | 1 | 0.1% |
| binary capture | 112 | 15.6% |
| operational heartbeat | 8 | 1.1% |
| total | 718 | 100.0% |

Lane concentration:

- highest volume: Atlas 184 files, product-engineer 90, release-tester 69, Noe 58, Pluto 48, compliance 47;
- high-tier density is especially strong in Noe (47/58 tier A), Pluto (46/48), Viktor (33/37), release-tester (56/69);
- Atlas has high volume but a mixed shape: 74 tier A, 72 binary captures, 34 lower-tier text artifacts;
- code-health has the largest low-tier text count in this window: 20 tier-C/D files, mostly raw `.tsv` inventories. Those may still be useful inputs, but they are not self-adjudicating evidence.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 40 | mostly Atlas binary/screenshot/capture volume plus release-tester raw output; economic/review cost risk |
| files with moving-reference terms | 121 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 41 | broad flag; many hits are legitimate regex/scanner/escaped-data text, so not a defect count |
| text artifacts containing actual carriage-return bytes in committed blobs | 1 | isolated line-ending/content hygiene issue in `lane-evidence/arsen/rc-g24-rollup-validator-implementation-2026-12-16.md`; checkout CRLF conversion is explicitly excluded from the measurement |
| binary captures | 112 | useful visual evidence but not machine-adjudicable without linked controls |

Devin Coach's earlier qualitative finding remains consistent with this baseline: evidence is substantively detailed, but timestamp/capture metadata and moving references are not yet reliable enough for machine adjudication. The correct management interpretation is **high evidence-production volume with uneven machine-evidence economics**, not “bad evidence.”

## 5. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` is useful backbone machinery. This lane used it as input rather than duplicating it. Recommended metric-lane enhancements, based on this analysis:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is no longer sufficient for G0 because the train is merging real PRs into `main`.
2. Split throughput into at least three series: accepted PR merge units, integration-branch operational commits, and product-touching commits. Do not use total commits as a productivity score.
3. Mark `shared/unknown` lane attribution explicitly as a measurement limit. Consider requiring lane trailers or machine-readable commit metadata for implementation commits.
4. Downgrade “verification artifacts” wording to “verification-pattern artifacts” unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
5. Add evidence-quality dimensions from this probe only as heuristics, not as quality truth: exactness, reproducibility, provenance, verdict clarity, size, binary ratio, and moving-reference frequency.
6. Treat blocker extraction from heartbeats as stale-prone. Several surfaced blocker lines were already superseded by later CTO/train canon. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.

## 6. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs --repo . \
  --out C:/Users/scara/AppData/Local/Temp/data-analyst-daily-report \
  --v5-docs C:/Users/scara/v5-docs --hours 24 --no-fetch
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref dfd1b8fa38d2da7475cd768843290a093f701bfe \
  --since 2026-12-16T02:29:53.491Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T023027Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T023036Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref dfd1b8fa38d2da7475cd768843290a093f701bfe \
  --since 2026-12-16T02:29:53.491Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T023036Z.json`.

## 7. Post-snapshot canon affecting interpretation

The measurements above remain pinned to the 02:30Z snapshot. Before the first baseline evidence push completed, integration advanced to `541fd48fcbd804df43c0c247ebcd758ceab01737` (2026-12-17T04:36:54Z). Later canon facts do not change the measurements but materially change their management interpretation:

1. Migration 0248 escrow catch-binding repair is implemented and its verification arc is complete for the repair itself. Viktor verified migration idempotency, exact catalog rename/definition, live forced 23505 error identity, and Arsen's non-vacuous suite; Angel independently replicated the forced-23505 canonical-constraint identity on a fresh scratch clone (`lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md:3-14`, `lane-evidence/angel/rc-7f33a19f-pin-corroboration.md:93-101`). The remaining evidentiary residual is final live-race/binding-UAT coverage at the re-pin, not absence of the repair (`lane-evidence/pat/v5-conformance-delta2-2026-12-17.md:45-52`).
2. Migration 0136/0155 implementation is validated at first-implementer level but not finally closed. Noe reports exact-post-rebase cloud validation at `19f022b` with planner count 244, fresh-chain apply PASS, seed PASS, focused legal lifecycle 8/8 PASS, dynamic database-foundation 42/42 PASS, typecheck PASS, and Gate-C reanchor scan zero (`lane-evidence/noe/0136-signature-immutability-renumber-implementation-2026-12-17.md:23-43`). Pluto independently verified byte-identical hash lineage, ordering/dependency shape, and probe methodology while leaving exact final-candidate and upgrade-path validation open (`lane-evidence/pluto/migration-0155-renumber-review-2026-12-17.md:5-18`, `lane-evidence/pluto/migration-0155-renumber-review-2026-12-17.md:78-96`). Data Analyst independently reproduced the same byte hashes: legal `0136` `7901887b63f51154d6159dc7f738da3929d073c65e7af6c9639decc094f7b2d5`; signature `0155` `d07178fb6f6f183b756ed52d06d076f09faf88617abb4fc683b9955731b00266`.
3. Upgrade replay is now substantively understood but unresolved. Noe's strict replay from pre-collision baseline `1599026^` applies the 117-file baseline then fails closed on pre-existing `0027_backup_search_path_hardening.sql` immutability drift; a canon-normalized reconstruction upgrades cleanly through 127 additional migrations to final count 244 with both 0136 and 0155 present. That normalized result is ordering evidence, not strict historical proof; CTO/migration steward must canonize the baseline/immutability-drift disposition (`lane-evidence/noe/0136-upgrade-path-replay-input-2026-12-17.md:5-10`, `lane-evidence/noe/0136-upgrade-path-replay-input-2026-12-17.md:44-52`).
4. Migration-list machinery is present but has a governance residual. The integration test already uses dynamic `readdirSync` reconciliation, and both Pluto and Data Analyst independently ran `node scripts/sync-migration-list.mjs --check` to exit 0/no-op in that end state (`lane-evidence/pluto/migration-list-generator-residual-review-2026-12-17.md:9-25`, `tests/unit/database-foundation.test.ts:62`). Pluto also proved the transitional generator can canonize an undocumented z-suffix collision because duplicate detection does not group by numeric prefix or allowlist only legacy z files; certification use requires repair and positive controls (`lane-evidence/pluto/migration-list-generator-residual-review-2026-12-17.md:27-53`).
5. Alva's heavy-validation-green report is factually real but stale for the convergence candidate. The two cited GitHub validate runs were 52/52 green at `ee9e9d5` and `95a40e7`, but both predate `19f022b`/`aa70d34`; they executed 242 migrations rather than the current 244-migration chain and did not execute the renumbered immutability migration/probe. Pluto's correction controls: exact-candidate heavy validation remains open until a run or controlled cloud validation executes the post-renumber tree with database-isolation/interference evidence (`lane-evidence/pluto/heavy-validation-green-staleness-correction-2026-12-17.md:5-41`).
6. Integrated-validation collector/CLI/validator skeleton has landed with honest inconclusive semantics, but Pluto's residual review still controls: IVC-R1 artifact path traversal, IVC-R2 authority/matrix provenance not evaluator-enforced, IVC-R3 shallow/ancestry/fetch binding open, and IVC-R4 output-contamination boundary open. No domain probe executors exist yet and CI binding is not wired (`lane-evidence/release-tester/integrated-validation-machinery-impl-2.md:9-56`, `lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md:5-62`).
7. Product/evidence direct dependencies were removed and product-owned certification fixtures/scanner scaffolding landed, but Pluto independently found scanner evasions PB1–PB7; it is a first increment, not certification-grade product/evidence separation (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:5-10`, `lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:43-109`).
8. ScriptEvidence machinery advanced beyond transformer-internal controls: Atlas demonstrates end-to-end driver-output → emitter → freeze-package → rollup-assembler → validator execution on explicitly fixture-labeled data. Valid evidence is accepted (52/52 script records, 232 artifacts hash-recomputed, zero mismatches) and missing evidence fails closed rather than producing pass-shaped artifacts (`lane-evidence/atlas/se-r3-end-to-end-machinery-proof-2026-12-17.md:5-28`). Data Analyst independently reran the current emitter self-test: **12/12 positive controls passed**. Binding execution remains open because chain capture probes are coded but unexecuted, G12 capture gaps remain, boundary scan production is not implemented, EG probe-surface applicability needs adjudication, and real member/fresh-driver evidence is still required (`lane-evidence/atlas/se-r3-end-to-end-machinery-proof-2026-12-17.md:29-37`).
9. Gate-C immediate registry drift was repaired convergently and `ee9e9d5` closes the original IIFE/factory/alias/dynamic-exception evasions. Scanner closure is still not complete: Pluto/Noe/Viktor carry GM-R1 mutable module-const arrays plus local-shadowing misresolution and GM-R2 lexical-eval/dynamic-evaluation bypasses as remaining zero-violation evasions (`lane-evidence/noe/gate-c-scanner-closure-status-correction-2026-12-17.md:37-44`, `lane-evidence/pluto/gate-c-parameter-matrix-residual-review-2026-12-17.md:100-146`).
10. Validation environment doctrine tightened: CTO requires cloud execution for heavy validation, Pluto requires exact database-instance/role identification plus machine exclusion of administrative cancellation/restart/external kill interference, and Avatar reports host database instability plus fresh-rebuild cost as a runtime-verification constraint (`lane-evidence/cto/heavy-validation-placement-ruling-2026-12-17.md`, `lane-evidence/pluto/heavy-validation-database-isolation-input-2026-12-17.md:15-34`, `lane-evidence/avatar/merge-train-regression-watch-2026-12-17.md:21-40`).
11. Noe's pre-convergence register now includes the 0136 backup implementation and upgrade-replay disposition requirement, but it still predates the SE-R3 fixture machinery proof and migration-generator residual review. This analysis reconciles those newer artifacts rather than silently editing Noe's register. Unambiguous remaining pre-convergence items include exact-candidate heavy validation, upgrade-baseline/immutability-drift disposition, generator/scanner residuals, real probe executors/CI, collector residuals, binding-run evidence inputs, pin re-cut, evidence/product extraction, RT-G24V-01 disposition, and final binding UAT/validation (`lane-evidence/noe/pre-convergence-critical-path-register-2026-12-17.md:9-21`).

## 8. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply after train authorization: 34 PR merge events reached main in 2.1 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. Ten PRs remain open, nine with machine-corroborated close-as-superseded adjudications awaiting CTO decision. This is consolidation progress, not release certification. Integration-branch activity remains evidence-dominated (79.4% evidence-only commits); management throughput should track accepted PR units and validated deliverables, not raw commits.
