# Matrix nondeterminism observation — registration scan flaked on unchanged bytes (code-health, 2026-12-22)

## Observation
2026-12-22 ~10:08 local: `tests/unit/gate-c-parameter-matrix.test.ts` run 1 on current main:
**1 failed / 25 passed** (duration 148s, cold transform cache — first run of the day on this host).
Immediate re-run on identical bytes: **26/26 PASS**. Verified intervening drift zero: no commits
touching app/lib/tests/scripts/db since `3ce140d38` (train-2); pluto's isolation repair remains
unlanded (mainline branch `1fa85ce00` awaiting two-PASS review per pluto's addendum). The bytes
under measurement are byte-identical between the two runs — yet the verdict differed.

## Why this matters precisely here
A registration-quality scan whose verdict can flip on unchanged bytes is itself a measurement
defect in the F-family sense: nondeterminism is vacuity's cousin — a measurement that might flip
without cause cannot be fully trusted in either direction. The matrix suite is the lane's
scan-hardening baseline (26/26 registered as the pre-pluto-landing attribution anchor); flake in
the baseline instrument degrades attribution confidence for the pluto-landing delta analysis.

## Honest evidence limits
The failing test's identity is UNKNOWN — the failure output was captured only in summary form
before the re-run consumed the console. Hypothesis ranking:
1. **Timeout/resource contention (leading)**: the 148s duration is 10-15x the warm-cache runtime;
   cold-transform on a Windows host under fleet load plausibly pushed one positive-control test
   (which scans the full tree per case) past its timeout. Consistent with pass-on-rerun.
2. Filesystem-scan ordering sensitivity (weaker): no evidence, but the scan enumerates the tree;
   concurrent fleet file mutation in lane-evidence could theoretically perturb traversal — though
   the matrix scan targets tests/ surfaces, not lane-evidence.
3. Genuine scan nondeterminism (weakest, most important): no positive evidence; cannot exclude.

## Binding dispositions
1. Any future single-matrix-failure event must capture the failing test identity BEFORE re-run —
   verdict-flip without evidence capture is how flakes stay mysterious. This note itself violates
   that standard retroactively and says so.
2. If a second flake occurs with test identity captured, determinism analysis becomes a
   scan-hardening queue item (fifth). If no recurrence materializes across the pluto-landing
   window, the timeout hypothesis is confirmed by absence.
3. The pluto-landing attribution protocol is amended: matrix delta analysis must run the suite
   twice post-landing and require consistent verdicts — single-run PASS or FAIL is insufficient
   either way until determinism is established.
