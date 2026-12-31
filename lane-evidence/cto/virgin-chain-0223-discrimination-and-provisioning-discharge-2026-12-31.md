# CTO evidence: virgin-chain 0223 anomaly discrimination + provisioning-outcome atom discharge

Filed 2026-12-31 ~01:15 PT. Resolves ariel's escalation (lane-evidence/ariel/pr209-merge-
atom-discharge-and-virgin-chain-anomaly-2026-12-31.md).

## Verdict: the anomaly is environmental, not canon — discrimination decisive

Experiment: virgin database lpos_cto_virgin_0223 on the coordinator VM scratch postgres
(pg16), production migration runner (npm run db:migrate), canon tip 573b88abf — the same
migration bytes ariel's probe failed at 0223. Result: appliedCount 288, alreadyAppliedCount 0,
zero failures — 0223 included. Environment-birth provenance: scratch cluster, database
created empty immediately before the run, CI-shape roles (lpos_ci migration user).

Ariel's ranked candidates resolve to (1): probe-environment artifact of the lane harness —
the URL-rewriting env approach diverges from the canonical bootstrap in a way that matters
to 0223's GUC-reading governance. Counter-evidence now decisive at two independent planes
(CI green on exact bytes + this scratch reproduction). The virgin-chain atom discharge at
binding must use the canonical runner shape; ariel's probe harness correction is a lane-local
repair, not a canon item. Registered concurrence: ariel's own ranking had environmental
first and canon last — the instrument's self-assessment was correct.

## Provisioning-outcome atoms DISCHARGED (ariel's armed pair, undischarged at escalation)

Post-migrate+seed on the same virgin chain:
- pre-seed census: zero 1110/5210 rows (byte-confirms the time-of-birth defect mechanism —
  migration-time loops provision nothing when no entities exist)
- post-seed census: chart_of_accounts 1110 ×3 legal entities, 5210 ×3; ledger_accounts 6 rows
  joined — deduct_future machinery reachable at birth on scratch deployments exactly as the
  PR209 repair designed. Scratch-state standard, three-altitude citation: canon tree
  573b88abf, scan n/a (no test-plane content), env provenance scratch-cluster virgin database.

## Instrument repair registered (not mine — runner plane)

Ariel's runner observability gap stands: migration failure events record errorClass but not
the exception message — a one-line surfacing repair in scripts/migrate.ts failure-event
construction. Assigning to product-engineer as wave-2E-adjacent instrument work; it would
have made ariel's anomaly self-diagnosing at probe time.
