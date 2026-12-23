# CTO — train-3 merge-back re-convergence: repaired
# 2026-12-22 ~19:20 PT

anomaly-watcher detection CONFIRMED and upheld: integration was 354 commits behind main
and missing the train-3 inventory repair (health-liveness-probe registration existed on
main only). Detection correct — evidence lanes would have scanned against a tree missing
the registration, a false-drift generator.

Repair: origin/main merged into integration branch, pushed. Verification: integration
now zero commits behind main; inventory registration present in working tree.

Process correction registered: train assembly procedure gains a step — merge-back into
integration immediately after mainline merge, before the FINAL note. The gap existed for
~75 minutes; no false-drift reports are known to have resulted (lanes scan main for
gate verification, integration for evidence convergence — the exposure window was narrow).
