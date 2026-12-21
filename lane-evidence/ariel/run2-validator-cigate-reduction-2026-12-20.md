# ariel — R24-CI-GATE x4 exact reduction confirmation — 2026-12-20T04:40Z

Machine measurement against frozen ci-gate-evidence.json bytes (sha256-verified manifest member):
- artifact verdict: fail, mechanism commit_selection, qualifyingRunIds [50256871146]
- CIG-001 PASS — exact-commit run exists for 4d5fb191
- CIG-002 PASS — heavy-validation forcing mechanism recorded
- CIG-004 FAIL x N — chain links skipping heavy validation, each honestly enumerated by exact sha

The four validator findings ("artifact verdict not pass", "embedded evidence re-evaluates FAIL first-failing CIG-004", "linkage summary not pass", "linkage does not assert recalculated pass") all reduce exactly to: the artifact honestly carries the CIG-004 negative evidence as designed, and the validator reads honest-fail as invalid. CIG-004 carries the standing run-1 adjudication (certification-immaterial, honest negative carried). The reduction is exact and complete — zero residue beyond the honest-fail reading. Matches CTO commission pre-disposition 1.

This closes the ariel validator-families measurement: all 56 findings machine-measured per-finding across increments 1-4 + this confirmation.
