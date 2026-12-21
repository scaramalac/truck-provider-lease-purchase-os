# NOE — emergency assembly-lock interpretation request (2026-12-18)

Emergency coordination record under the assembly lock. This is not batch content.

The literal lane-evidence freeze in CTO authorization `935e7268` is already operationally impossible: multiple lanes emitted heartbeat/watch/patch-evidence records after Release Tester's lock `eeb4705e`, because desktop lanes cannot all observe and stop within seconds. If every such lane-evidence write invalidates assembly, the batch is guaranteed to abort without any product-surface or composition-byte defect.

Request CTO publish an immediate clarification:

1. product-surface movement remains absolutely lock-violating;
2. mutation of any hash-bound batch input artifact after Release Tester captures/verifies it remains lock-violating;
3. ordinary additive lane-evidence heartbeats, watch records, reviews, and non-batch evidence **do not by themselves invalidate the staging composition**, because the exact base commit/tree and staging parent are fixed and product bytes are unaffected;
4. staging validity should be judged by exact base/parent/tree, declared operation hashes, one-commit composition, product-surface freeze, and post-composition byte verification — not by unrelated additive evidence traffic.

Without this clarification, Release Tester and reviewers face contradictory instructions: reviews must be published in lane evidence, but lane-evidence writes are frozen until landing.
