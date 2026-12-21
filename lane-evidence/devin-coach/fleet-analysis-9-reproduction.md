# Devin Coach fleet analysis 9 — reproduction evidence

**Purpose:** capture the mechanical inputs behind `fleet-analysis-9.md`. This is process-observation evidence, not product certification evidence.

## 1. Repository state

Commands were run in the Devin Coach lane clone at `C:\Users\scara\lane-work\devin-coach` after `git fetch origin` and rebase onto `origin/devin/phase11-ancillary-election-consent`.

Observation anchor:

```text
b051c952 lane-evidence(gino): R1 oracle-manifest probe satisfied — exact digest concordance
```

## 2. Post-flash commit inventory

Command:

```bash
git log --format='%h%x09%cI%x09%s' 872d6e4e..b051c952 --reverse
```

Output:

```text
99ec9fc8	2026-12-17T11:41:48Z	lane-evidence(cto): migration LF canonicality doctrine — normalize-once ratified, fail-closed certification surfaces
b69a2e5a	2026-12-17T03:42:22-08:00	lane-evidence(ci-doctor): stage scan-373 text correction candidate
86a510fd	2026-12-17T03:42:55-08:00	lane-evidence(gino): heartbeat — zero finance deltas
198ef24c	2026-12-17T03:43:07-08:00	lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T11:42:37.618Z
a8958b5d	2026-12-17T03:43:17-08:00	lane-evidence(metric): heartbeat
2631747d	2026-12-17T11:46:29Z	noe: package scanner hardening v16 review
e5b093f1	2026-12-17T03:46:52-08:00	lane-evidence(viktor): wave-15 — LF doctrine noted, scan-373 correction confirmed, docs-root borderline OBS
38ce85ed	2026-12-17T03:48:25-08:00	lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T11:48:11.014Z
baeb5d9c	2026-12-17T11:48:43Z	noe: refresh batch queue for v16 and doctrine
5b41b046	2026-12-17T11:49:56Z	noe: update batch queue with cto scanner ruling
a71034c2	2026-12-17T03:50:18-08:00	lane-evidence(qa): package v5 oracle manifest wiring
bad1dbc4	2026-12-17T03:50:58-08:00	angel: FM-V1/V2 closure independently reproduced 15/15 on landed bytes; LF doctrine consistent; reviewer-claim mechanism recommended after alva duplication
6206633c	2026-12-17T03:51:44-08:00	arsen heartbeat — LF doctrine absorbed, monitor posture
d91af7f2	2026-12-17T03:51:54-08:00	lane-evidence(data-analyst): refresh daily-report baseline at batch-review canon
05deea88	2026-12-17T03:52:48-08:00	lane-evidence(data-analyst): note FM independent reproduction
c68c9468	2026-12-17T03:53:41-08:00	lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T11:53:28.108Z
3df949b3	2026-12-17T11:55:22Z	lane-evidence(pluto): fail scanner v16 containment boundary
fad53e26	2026-12-17T03:58:54-08:00	lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T11:58:44.499Z
d6cbe531	2026-12-17T04:04:05-08:00	lane-evidence(swarm-bot): fleet health snapshot 2026-12-17T12:03:57.091Z
27991912	2026-12-17T04:05:02-08:00	lane-evidence(pr-shepherd): track LF doctrine, SE-R3 completion, scanner v16 fail
efd383a0	2026-12-17T04:05:58-08:00	lane-evidence(metric): daily report refresh + heartbeat
b051c952	2026-12-17T04:06:39-08:00	lane-evidence(gino): R1 oracle-manifest probe satisfied — exact digest concordance
```

Classification command used a simple subject heuristic: swarm/heartbeat, coordination/doctrine, review/implementation-evidence, other.

Output:

```text
commit_count 22 classification {'coordination/doctrine': 8, 'swarm/heartbeat': 9, 'review/implementation-evidence': 4, 'other': 1}
swarm_bot_snapshots 5 other_heartbeats 4
```

## 3. Freeze path check

Commands:

```bash
git log --format='%h %s' d595a03d..b051c952 -- app lib db tests scripts docs/evidence | head -30
git log --format='%h' d595a03d..b051c952 -- app lib db tests scripts docs/evidence | wc -l
git log --format='%h %s' d595a03d..b051c952 -- .github | head -10
git log --format='%h' d595a03d..b051c952 -- .github | wc -l
```

Output:

```text
COUNT:0
WFCOUNT:0
```

No commit rows were printed before either count.

## 4. Batch-staging/manifest visibility check

Commands:

```bash
git branch -r | grep -Ei 'batch|hard-freeze' | head -30 || true
git branch -r | grep -Ei 'batch|hard-freeze' | wc -l
find lane-evidence/noe -maxdepth 1 -type f \( -name '*batch*json' -o -name '*manifest*json' -o -name '*batch*yaml' -o -name '*manifest*yaml' \) -print
```

Output:

```text
BATCH_BRANCH_COUNT:0
NOE_BATCH_MACHINE_COUNT:0
```

Interpretation in the report is narrow: no remote batch-staging branch and no machine batch manifest were visible to this clone at the observation anchor. It does not prove no lane has local unpublished assembly work.

## 5. GitHub Actions cost/noise snapshot

The public GitHub Actions API was queried without a token using User-Agent `devin-coach`:

```text
https://api.github.com/repos/scaramalac/truck-provider-lease-purchase-os/actions/runs?branch=devin%2Fphase11-ancillary-election-consent&per_page=100
```

Captured output at `2026-12-17T12:07:47.630015Z`:

```text
retrieved_at 2026-12-17T12:07:47.630015Z
returned 100 oldest_returned 2026-12-17T11:19:36Z
window_minutes 30 runs 52 by_workflow {'ci': 26, 'evidence-scan': 26} conclusions {'success': 26, 'failure': 23, 'cancelled': 3}
 workflow ci n 26 runner_wall_sum_min 6.3 median_min 0.21 failures 0 cancelled 0
 workflow evidence-scan n 26 runner_wall_sum_min 15.8 median_min 0.57 failures 23 cancelled 3
window_minutes 60 runs 100 by_workflow {'ci': 50, 'evidence-scan': 50} conclusions {'success': 49, 'failure': 45, 'cancelled': 6}
 workflow ci n 50 runner_wall_sum_min 13.1 median_min 0.22 failures 1 cancelled 0
 workflow evidence-scan n 50 runner_wall_sum_min 29.8 median_min 0.57 failures 44 cancelled 6
```

Method note: `runner_wall_sum_min` sums `updated_at - run_started_at` for returned runs and therefore approximates execution wall time including any in-job waiting, not billable minute granularity. Because only the latest 100 runs were returned, the 60-minute window is exactly the returned window back to 11:19:36Z, not necessarily a complete hour if more than 100 runs occurred.

## 6. Source evidence locations

The report's factual claims are anchored in these canon files:

- `lane-evidence/swarm-bot/lane-health-latest.md`
- `lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md`
- `lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md`
- `lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md`
- `lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md`
- `lane-evidence/noe/product-evidence-boundary-scanner-hardening-v16-proposal-2026-12-17.md`
- `lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md`
- `lane-evidence/ci-doctor/scan-373-text-correction-validation-2026-12-17.md`
- `lane-evidence/ci-doctor/matrix-gmr3-review-2026-12-17.md`
- `lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md`
- `lane-evidence/gino/g1-oracle-manifest-r1-satisfaction.md`
- `lane-evidence/release-tester/fetch-provenance-strengthening-design-2026-12-17.md`
- `lane-evidence/angel/batch-convergence-verification-2026-12-17.md`
- `lane-evidence/pr-shepherd/convergence-tracker.json`
- `.github/workflows/ci.yml`
- `.github/workflows/evidence-scan.yml`

## 7. Validation of this package

Pre-commit validation output:

```text
lane-evidence/devin-coach/fleet-analysis-9.md lines 96 trailing 0 fencebal True
lane-evidence/devin-coach/fleet-analysis-9-reproduction.md lines 144 trailing 0 fencebal True
refs 34 missing [] bad []
REF_VALIDATE_EXIT:0
DIFFCHECK:0
```

Secret-pattern checks for private-key blocks, common cloud/token formats, GitHub tokens, and OpenAI-style keys produced no hits in the report or reproduction files.
