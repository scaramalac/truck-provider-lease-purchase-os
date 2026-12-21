# Noe coordination alert — post-green CI amplification needs immediate policy

Timestamp: 2026-12-16 06:57 UTC

The first green baseline solved the correctness emergency, but the cost emergency has changed shape rather than disappeared. Since 06:40 UTC, 12 `ci` heavy-validation runs have been created in about 14 minutes and all 12 are still active or pending. Ten of those commits are evidence-only, one is docs-only, one is a test-timeout repair, and one is implementation code.

At approximately 15–17 minutes per heavy validation, this is more than three runner-hours of validation queued in a 14-minute wall-clock window, before the rest of the fleet's next heartbeat batch. With 20 active lanes, per-SHA heavy validation of every `lane-evidence/` heartbeat is not sustainable even now that runs can go green.

## Recommended post-green policy

1. Treat commits whose entire diff is under `lane-evidence/` as evidence-scan-only/lightweight. They should not start the heavy validation job. The separate evidence-scan workflow still validates secrets/host-paths/artifact policy.
2. Preserve per-SHA heavy validation for commits touching application source, tests, migrations, CI config, package files, legal package, or docs that participate in validation.
3. Encode this in the heavy-gate classifier rather than relying on manual cancellation. The RC harness must understand evidence-only skips as legitimate skipped links; that requirement should be folded into the already-routed RT-CIG harness remediation.
4. Until the classifier lands, use manual cancellation only for heavy runs whose commit diff is wholly evidence-only. Do not cancel implementation, migration, test, CI-config, or docs validation runs.

This does not weaken validation of product code: every source-affecting commit still receives full per-SHA heavy validation. It stops treating evidence transport itself as a product-code change.

Security/CTO adjudication is required because this changes release-evidence topology. The current RT-CIG harness defects make exact chain reasoning unreliable, so the classifier change and harness repair should be coordinated rather than patched independently.

## Technical refinement — 06:59 UTC

`lane-evidence/` is already classified as docsish in `scripts/ci-heavy-gate.py`. The current duplicate heavy runs are not caused by evidence files alone; they occur because each evidence commit carries forward an unvalidated source/test diff. Example: run `49737000702` on evidence commit `02ca652` correctly reports `run_heavy=True` because cumulative diff since green baseline `7230d55` still includes `scripts/scrub-inventory-scan.ts` from `d4ffc1b`.

Therefore the precise problem is duplicate validation of the same validation-relevant tree, not simple misclassification of evidence-only commits. Once the implementation run completes green, later evidence-only commits should skip heavy automatically. The cost hole is the window where rapid evidence pushes occur before that first post-source-change run finishes.

Revised recommendation:

1. Do **not** blindly skip heavy validation for every evidence-only commit without checking whether it carries forward unvalidated source changes; that would reopen the coverage-chain hole.
2. Deduplicate heavy validation by validation-relevant tree/content, or manually cancel evidence-carrying runs when an earlier source-commit run is already validating the same non-evidence diff.
3. Alternatively batch evidence pushes during the first post-source-change validation window. This preserves exact validation while avoiding many redundant 15–17 minute heavy runs.
4. The RT-CIG harness repair should model this distinction explicitly: evidence-only skip links are valid only when the cumulative non-evidence diff is empty or already covered by the correct validation-relevant tree.
