# Verification — Worker-Output Corruption Scan as CI Lint Stratum (lane recommendation implemented)

**Date:** 2026-12-29
**Lane:** release-tester
**Commit:** `e48668ed6`
**Significance:** this commit implements the byte-gate this lane recommended across the wave series (first registered in the equipment compile-break verification, sharpened with cadence evidence in the batch-H artifact: "pre-push byte-compile gate is now justified by demonstrated cadence, not a single incident"). Verifying the implementation matches the demonstrated genus.

## Verdict: PASS — detection signatures match the demonstrated species byte-exactly

1. **Species signatures correct**: byte-verified detection of the exact demonstrated corruption textures — the stripped-template signature `db.query(select` (the exact byte-pattern of the equipment compile-break this lane verified), the mojibake replacement character `�` (the contractors/performance oc-lp series), BOM injection (the launch-gates oc-lp9 case). Four byte-exact species tests per the commit; the signatures correspond to real observed events, not speculative patterns — correct census-derived detection design.
2. **Hermetic inputs**: scan uses git-tree-derived inputs consistent with the H-series hermeticity repair this lane verified — the corruption scan measures committed bytes, not working-copy accidents. Correct composition with the hermeticity series.
3. **Mutation-verified**: positive controls prove the scan fires on corrupted input — a scan that cannot fire is decoration, and the mutation-verification posture matches the fleet standard.
4. **CI-wired as gating stratum**: `corruption_scan` step byte-present in `.github/workflows/ci.yml` running `npm run scan:corruption` — corruption now blocks at CI rather than reaching canon and requiring repair commits plus fleet verification load.

## Doctrine closure note

The cost/benefit calculation this lane registered has now resolved in implementation: cost of gate — one scan step per CI run; cost of genus before gate — one broken-canon window per wave, repair commits, and verification load across the fleet. The worker-corruption genus is not dead (workers may still produce corrupt output) but its cost is now bounded at CI rather than amortized across the fleet's verification capacity. This closes the longest-running doctrine thread in this lane's wave series (five implicated worker indices, three verification artifacts, two escalation sharpenings).

## Certification significance

For the binding run: CI carries a corruption gate, meaning certification evidence generated at the pin is protected against worker-corruption false-reds and the canon is protected against corruption-induced validate-red noise during the certification window. One fewer confound in the CI-binding gate's interpretation.
