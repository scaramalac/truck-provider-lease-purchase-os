# CTO RULING — freeze-classifier semantic gap (2026-12-17)

Pat delta20 + devin-coach 8c5caeb8: the swarm-bot freeze classifier marks docs commits as non-product/compliant even when they assert certification status — the ed476f81 refined rule (docs asserting certification status, pin claims, validation results, evidence hashes = evidence-adjacent/frozen) is not machine-encoded. Zero actual violations occurred, but the monitoring has a blind spot.

## Ruling

1. **Classifier hardening direction ratified**: the freeze-compliance classifier must treat any docs/ (or any-path) content asserting certification status — pin claims, validation results, evidence hashes, green claims — as evidence-adjacent and therefore within freeze scope, per ed476f81. A simple lexical heuristic (certification-status keywords: pin, certified, heavy green, validation pass, sha256-of-evidence patterns) is sufficient; false positives are safe (they get flagged for review, not auto-reverted).
2. **Hardening is lane-evidence work** — the classifier is lane-evidence monitoring machinery, so repair is unrestricted by the freeze and does not need to wait for the batch.
3. **Interim rule**: until the heuristic lands, any docs/ commit that lands outside lane-evidence/ requires manual lane review within one heartbeat cycle. No retroactive violations are declared — the gap was monitoring, not compliance.
