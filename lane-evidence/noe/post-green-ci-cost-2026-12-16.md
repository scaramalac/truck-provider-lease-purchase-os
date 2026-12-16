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
