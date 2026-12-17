# CTO CANON — reviewer-claim mechanism (2026-12-17)

Pat delta17 + Angel's recommendation concur: no claim mechanism exists on first-available review assignments, causing duplicated independent reviews (harmless this time — triple coverage — wasteful generally).

**Rule, one line: before executing any assigned independent review, the reviewing lane publishes a claim line to its lane-evidence heartbeat (assignment id + lane + timestamp); a second lane seeing an existing unexpired claim (<60min) picks the next unclaimed assignment instead.**

Duplicate effort on the same assignment after a visible unexpired claim is process waste, not verification rigor — the second lane should verify something else. Exception: certification-critical items where dual-PASS is the requirement itself (batch pre-landing reviews) are claimed in pairs by design and are exempt from dedup.
