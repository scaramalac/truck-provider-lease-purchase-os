# Data Analyst — fleet throughput and evidence-quality analysis

**Generated:** 2026-12-17T06:30Z analysis window.
**Integration analysis pin:** `71f06d49b59e04af6c93810161dfbff8f449061e` (`lane-evidence(metric): EDGE-1 scale re-measurement — 4.3x speedup, bit-identical output on v2 dataset`).
**Main pin:** `f1ee1337501dbfedb87116c0111a8ea04c7d33d0`, consolidation PR #140; main is still an integration surface, not a certified release surface.
**Rolling measurement window:** 2026-12-16T06:16:42Z through 2026-12-17T06:16:42Z.
**Canon cutoff:** `71f06d49b59e04af6c93810161dfbff8f449061e` (2026-12-17T05:41:30Z committer time). Later canon does not invalidate this cutoff-pinned analysis.

This is content analysis over metric-lane machinery, not a replacement for that machinery. Machine outputs are preserved in:

- `lane-evidence/data-analyst/fleet-throughput-2026-12-17.json`
- `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json`
- `lane-evidence/data-analyst/github-pr-inventory-2026-12-17T061642Z.json`
- `lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T061838Z.json`

## 1. Executive readout

1. **The merge-train burst was real, but it is finished burst throughput rather than a sustained merge rate.** 34 PR merge events reached `main` between 00:00:50Z and 02:07:37Z, covering original chain positions #2–#40 with #36–#40 represented through consolidation #140. That is 16.1 merge events/hour during the 2.11-hour active burst, 1.42/hour when averaged over the rolling 24h, and zero additional PR merges in the approximately 4.15 hours after #140 as of the 06:16Z capture.
2. **The original chain bottleneck remains substantially cleared, but the residual PR surface is unchanged.** 10 PRs remain open: reverse-direction/integration-head PR #41 plus nine orphan PRs. The inventory payload is unchanged except for an `updated_at` touch on #41; there were no new merges or closures since the 02:30Z capture. Noe/code-health adjudications still support close-as-superseded for the nine orphans, while CTO owns the actual close decision.
3. **Integration-branch operational velocity increased further.** 924 commits landed in the rolling 24h (38.5 commits/hour), up from 798 in the 02:30Z analysis window. 749 (81.1%) were evidence-only, 125 (13.5%) product-or-repo-only, and 50 (5.4%) mixed. Raw commits remain operational activity, not product throughput.
4. **Evidence density remains mechanically strong, with persistent economics/hygiene risk.** Of 793 newly added lane-evidence files, 482 (60.8%) were tier-A high mechanical density, 88 (11.1%) tier-B, 111 (14.0%) tier-C, 2 (0.3%) tier-D, 106 (13.4%) binary captures, and 4 (0.5%) operational heartbeats. Hygiene flags: 34 oversize artifacts, 139 files with moving-reference terms, 38 with literal backslash-`r` sequences, and 1 file with actual committed carriage-return bytes.
5. **Metric-lane verification volume requires semantic discounting.** The refreshed metric input counts 340 verification-pattern artifacts, 14 active lanes, 5 stale lanes, 1 silent lane, and 13 blocker lines. These are useful activity signals, but filename matches and heartbeat keyword hits are not counts of independently verified behaviors or currently open blockers.
6. **Certification posture improved materially but remains blocked at final-candidate selection.** Exact heavy validation is green at `e0c1fe1`, `a0f1b66`, `4ce7e70`, and `a5592a3`; however Pluto's controlling correction is that exact green is necessary evidence, not sufficient final-candidate certification. IVC, SE-R3, Gate-C residual evasions, scanner-surface doctrine, signature-envelope residuals, settlement-test isolation, freeze disposition, final candidate selection, and controlled immutable pin-ref execution remain open.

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
| since-midnight average at capture | 5.42 merges/elapsed hour |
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
- The ordering anomaly (#35 before #29–#34) is consistent with the cascading conflict-resolution shape documented in CTO/Noe canon, not a measurement error.
- #140 is a consolidation merge for the #36–#40 tail, so counting “34 PRs” overstates the number of independently reviewable original units by one consolidation wrapper while understating the number of logical units contained in that wrapper. For management reporting, use both counts: **34 merge events**, covering original-chain positions #2–#40 with #36–#40 represented through consolidation #140.
- The merge burst has not continued after consolidation. A daily report should say **burst consolidation completed through #140; no subsequent PR throughput yet**, not “the fleet is merging 16 PRs/hour.”
- Merge rate must not be read as release readiness. CTO canon explicitly treats `main` as an integration surface during G0 and requires exact integrated validation before certification.

## 3. Commit velocity per lane

### Verified measurements

The probe parsed all 924 integration commits in the rolling window and classified each as evidence-only, product-or-repo-only, or mixed by touched paths. Lane attribution uses explicit lane prefixes first, then exactly-one touched evidence lane; otherwise it remains `shared/unknown`.

| Lane/attribution | Total commits | Evidence-only | Product-touching* |
|---|---:|---:|---:|
| noe | 245 | 239 | 6 |
| pluto | 110 | 107 | 3 |
| shared/unknown | 105 | 0 | 105 |
| atlas | 84 | 72 | 12 |
| angel | 79 | 79 | 0 |
| cto | 55 | 52 | 3 |
| arsen | 37 | 30 | 7 |
| viktor | 35 | 35 | 0 |
| alva | 32 | 31 | 1 |
| code-health | 22 | 12 | 10 |
| metric | 20 | 12 | 8 |
| release-tester | 13 | 9 | 4 |
| gino | 12 | 12 | 0 |
| data-analyst | 12 | 12 | 0 |
| qa | 12 | 12 | 0 |
| devin-coach | 11 | 11 | 0 |
| qa-engineer | 11 | 1 | 10 |
| product-engineer | 9 | 9 | 0 |
| compliance | 8 | 6 | 2 |
| pat | 5 | 5 | 0 |
| avatar | 5 | 3 | 2 |
| rob | 2 | 0 | 2 |

\* product-touching = `product-or-repo-only` + `mixed-product-and-evidence`. This bucket includes application code, tests, docs, scripts, workflow/configuration, and other non-`lane-evidence/` repository paths; it is not a pure runtime-feature-code count.

### Interpretation

- The highest-volume lanes remain coordination/verification lanes: Noe, Pluto, Atlas, Angel, CTO, Viktor, Alva. This is expected during G0 consolidation, validation-machinery repair, and pin preparation.
- `shared/unknown` remains entirely product-or-repo-only. Implementation throughput is materially under-attributed by current commit metadata. It does **not** mean an unknown person wrote it; it means lane identity is not mechanically recoverable from the commit subject or evidence paths.
- Evidence-only concentration increased slightly to 81.1%. This reinforces the management-report rule: count accepted PR units, exact validated candidates, and closed certification blockers, not raw commits.
- Recent hourly volume remained high through the freeze/validation-repair period: 37 commits in the 03Z hour, 36 in 04Z, and 29 in 05Z. That is correction/adjudication load, not feature-delivery acceleration.

## 4. Evidence-quality distribution

### Probe definition

The probe scored 793 unique newly added `lane-evidence/` files on four mechanical dimensions, reading exact committed bytes at the analysis ref rather than the local checkout:

1. exactness — file:line reference or SHA/hash token;
2. reproducibility — command/query/output vocabulary, machine-readable artifact, or executable probe;
3. provenance/chronology — timestamps, generation/commit/database identity;
4. verdict/control result — pass/fail/verdict/count/invariant language.

This is a mechanical density heuristic. It does not validate truthfulness, independence, or semantic adequacy.

### Verified distribution

| Class | Files | Share |
|---|---:|---:|
| tier A — high mechanical density | 482 | 60.8% |
| tier B — anchored or reproducible | 88 | 11.1% |
| tier C — single anchor | 111 | 14.0% |
| tier D — narrative-only | 2 | 0.3% |
| binary capture | 106 | 13.4% |
| operational heartbeat | 4 | 0.5% |
| total | 793 | 100.0% |

Lane concentration:

- highest volume: Atlas 179 files, compliance 93, product-engineer 90, Noe 77, Pluto 64, code-health 41, CTO 39, Alva 37, release-tester 36, Viktor 36;
- high-tier density is especially strong in Pluto (60/64 tier A), Noe (65/77), Viktor (30/36), release-tester (28/36), Alva (27/37), and CTO (27/39);
- Atlas remains high-volume but mixed: 75 tier-A, 66 binary captures, 33 tier-C, and 1 tier-D;
- compliance volume is high but more mid/low-tier in this window: 35 tier-A, 17 tier-B, 41 tier-C;
- code-health still has the largest low-tier text concentration: 21 tier-C files, mostly raw inventory-like artifacts. Those may be useful inputs but are not self-adjudicating evidence.

### Hygiene flags

| Flag | Count | Interpretation |
|---|---:|---|
| oversize artifacts (>10k lines or >1MiB) | 34 | economic/review cost risk, concentrated in capture/raw-output evidence |
| files with moving-reference terms | 139 | terms such as “current tip”, “latest”, “currently”; frequency probe only, not defect count |
| text artifacts containing literal backslash-`r` sequences | 38 | broad flag; many hits are legitimate regex/scanner/escaped-data text |
| text artifacts containing actual carriage-return bytes in committed blobs | 1 | isolated line-ending/content hygiene issue; checkout CRLF conversion is explicitly excluded |
| binary captures | 106 | useful visual evidence but not machine-adjudicable without linked controls |

The correct management interpretation remains **high evidence-production volume with uneven machine-evidence economics**, not “bad evidence.” The correction density is itself informative: many high-tier artifacts are residual reviews, reproductions, and counter-evidence, which is healthy validation behavior but also proof that certification is not complete.

## 5. Metric-machinery coordination notes

Metric lane's `scripts/daily-report.mjs` remains useful backbone machinery. This lane used it as input rather than duplicating it. The refreshed metric input at 06:17Z reports 924 changesets/24h, 340 verification-pattern artifacts, 20 lanes with 14 active / 5 stale / 1 silent, 13 blocker lines, and current gate G0. Its `changeOrders` array is still empty because no authoritative CO status register is configured; the Data Analyst CO matrix is therefore a provisional content baseline, not a metric-machine completion source.

Content-analysis recommendations for the next metric-lane increment:

1. Add a GitHub PR/API input channel for merge events, open PR state, merged-at timestamps, and merge-commit SHAs. Direct-push doctrine is insufficient for G0 because the train merged real PRs into `main`.
2. Split throughput into at least three series: accepted PR merge units, integration-branch operational commits, and product-touching commits. Do not use total commits as a productivity score.
3. Present burst rate and rolling average separately. The train's 16.1 events/hour active-burst rate and 1.42/hour rolling average answer different management questions.
4. Mark `shared/unknown` lane attribution explicitly as a measurement limit. Consider requiring lane trailers or machine-readable commit metadata for implementation commits.
5. Keep “verification artifacts” labeled as filename-pattern volume unless file contents are parsed for independent verdicts, exact pins, positive controls, and negative controls.
6. Treat blocker extraction from heartbeats as stale-prone. Several surfaced blocker lines are superseded by later CTO/train canon. A blocker register with explicit open/closed state would be better than heartbeat keyword scraping.
7. Metric's EDGE-1 re-measurement is analytically important but not launch certification: controlled comparison shows 4.3× speedup with bit-identical rolling-365 output on the v2 dataset, while the trailing-window synthesis divergence is confirmed and contract/test coverage for that semantic remains absent (`lane-evidence/metric/edge1-scale-remeasurement.md`).

## 6. Current canon affecting interpretation

1. **Freeze-window doctrine is now explicit.** CTO ratified `277f153` and `4ce7e70` as validation-strengthening exemptions without reset. Future validation-infrastructure hardening is exempt only when independently reviewed PASS before landing; anything touching `app/`, `lib/`, `db/`, or product-behavioral tests remains frozen (`lane-evidence/cto/freeze-exemption-and-0136-adjudication-2026-12-17.md`).
2. **Exact heavy validation is real but non-final.** Pluto independently confirms exact green at `e0c1fe1` (52 steps), `a0f1b66` (52 steps), `4ce7e70` (53 steps), and `a5592a3` (53 steps, including IVC repair content through `6ac16f7`). `277f153` is red because of the settlement-overlap test isolation failure. None of these is final-candidate certification while residuals and final pin selection remain open (`lane-evidence/pluto/urgent-repin-heavy-validation-staleness-2026-12-17.md:51-127`).
3. **Alva's simpler pin-at-`4ce7e70` framing is corrected.** `4ce7e70` cannot contain the later IVC repair `6ac16f7`; `a5592a3` is the exact heavy evidence for IVC-including product content. Exact green is necessary but not sufficient (`lane-evidence/pluto/urgent-repin-heavy-validation-staleness-2026-12-17.md:109-127`).
4. **Settlement overlap is a real validation blocker with a technically passing pre-landing patch.** Pluto reproduced the random modulo-window collision mechanism: approximately 2.5% collision probability for the identified pair before other users. Noe's isolation patch is technically PASS in pre-landing review, but because it touches product-behavioral tests it requires explicit CTO ratification/exception before landing (`lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md`).
5. **Migration doctrine is narrower and clearer.** CTO ruled that main's duplicate-0136 unprovisionability is an accepted transient integration-surface state, train-window databases are ephemeral and must be reprovisioned fresh, and no monotonicity shim is required. Arsen's empirical run confirms train-window databases are unupgradable by multiple independent mechanisms, including 0027 hash drift and non-monotonic 0136/0155. The load-bearing convergence requirement is to drop main's `0136_signature...` in favor of `0155_signature...` and validate fresh from the collision-free chain (`lane-evidence/arsen/migration-0155-upgrade-monotonicity-escalation-2026-12-17.md:76-117`).
6. **IVC collector repair is substantial but partial.** Release Tester `6ac16f7` materially closes containment and shallow-checkout refusal, and focused suites pass 54/54. Pluto still reproduces pre-refusal output emission, self-attested authority legitimacy, and semantic matrix drift; the batch also lacks explicit retroactive freeze disposition (`lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md:64-89`).
7. **SE-R3 remains open despite major machinery progress.** Atlas has end-to-end fixture assembler/validator and boundary-scan machinery, but Pluto's minimum closure shape now requires strict canonical identity validation, contained atomic emission, deterministic/hash-bound artifact resolution, canon-verifiable aggregate manifests, positive controls, and exact post-repair rerun (`lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md:218-234`).
8. **Gate-C scanner repair is substantial but partial.** `4ce7e70` closes original direct mutation/index/splice/local-shadow/direct-eval/direct-`new Function` classes and has exact heavy green. Pluto still reproduces indirect `(0,eval)`, `globalThis.eval`, and alias mutation of security arrays; closure may use narrow prohibition rather than a general JS analyzer (`lane-evidence/pluto/gate-c-parameter-matrix-residual-review-2026-12-17.md:158-185`).
9. **Evidence-dependency scanning is enforced and materially stronger, but surface closure is open.** `277f153` is wired into validate/CI and closes the six reproduced TS/JS evasion classes. Pluto still requires non-code executable surfaces (shell/workflow/package/config), opaque certification-input doctrine, runtime witness/scrubbing, artifact-backed allowlist review, positive controls, and exact final execution (`lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md:163-221`).
10. **Signature-envelope immutability is a new canon-fit residual cluster.** Compliance verifies landed `0155` as a real net strengthening control but finds SEM-R1 generated-artifact/hash binding application-only, SEM-R2 recipient identity/field geometry mutable after send, and SEM-R3 negative coverage incomplete; Pluto corroborates (`lane-evidence/noe/pre-convergence-critical-path-register-2026-12-17.md:21`).
11. **Final pin must use controlled immutable ref discipline.** Raw arbitrary-SHA dispatch is not a documented certification path. The minimum shape is a unique immutable `rc-pin-<full-sha>` tag, never moved/reused/deleted, with tag target, actor, run id, and resolved `head_sha` recorded and fail-closed mismatch behavior (`lane-evidence/pluto/urgent-repin-heavy-validation-staleness-2026-12-17.md:90-101`).

## 7. Management-report wording recommendation

Use wording like:

> G0 consolidation throughput increased sharply during the authorized merge-train burst: 34 PR merge events reached main in 2.11 hours, covering original chain positions #2–#40 through #34 plus consolidation #140. No additional PRs merged in the four hours after #140; ten PRs remain open, nine with machine-corroborated close-as-superseded adjudications awaiting CTO decision. Integration-branch activity remains evidence-dominated (81.1% evidence-only commits), so management throughput should track accepted PR units, exact validated candidates, and closed certification blockers rather than raw commits. Exact heavy validation is now green at several repair-tree commits, but final certification remains blocked on validation-machinery residuals, freeze disposition, final candidate selection, and controlled immutable pin execution.

## 8. Reproduction commands

Commands used from `C:\Users\scara\lane-work\data-analyst-clean`:

```sh
git fetch origin devin/phase11-ancillary-election-consent main
node scripts/daily-report.mjs --repo . \
  --out C:/Users/scara/AppData/Local/Temp/da-metric-report --no-fetch
python lane-evidence/data-analyst/fleet-throughput-probe.py \
  --repo . --ref HEAD \
  --since 2026-12-16T06:16:42Z \
  --metric-report lane-evidence/data-analyst/metric-daily-report-input-2026-12-17T061838Z.json \
  --pr-json lane-evidence/data-analyst/github-pr-inventory-2026-12-17T061642Z.json \
  --out lane-evidence/data-analyst/fleet-throughput-2026-12-17.json
python lane-evidence/data-analyst/evidence-quality-probe.py \
  --repo . --ref HEAD \
  --since 2026-12-16T06:16:42Z \
  --out lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json
python lane-evidence/data-analyst/co-negative-capability-probe.py --ref HEAD
```

GitHub PR input was captured unauthenticated from the public repository API endpoint family `repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=all&per_page=100&page=1..2`; the slimmed exact input is committed as `github-pr-inventory-2026-12-17T061642Z.json`.
