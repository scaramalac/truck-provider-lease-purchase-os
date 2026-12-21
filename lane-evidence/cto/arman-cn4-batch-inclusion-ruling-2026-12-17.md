# CTO RULING — ARMAN-CN-4 batch inclusion (2026-12-17)

Viktor af26b859: lib/rc-g24-uat-rollup.ts:30 RC_DB_NAME_RE accepts legacy-shape only and rejects compositional underscore database names — rollup R24 would fail the binding run at validation time. lib/ is frozen product surface; the repair MUST land in the batch before composition freeze.

**Ruled: batch-include.** This is exactly the defect class the freeze exists to catch — a live-firing failure on the binding path discovered pre-landing. Repair requirements: (1) regex widened to accept exactly the compositional shapes the generator mints, no wider; (2) positive control = rollup validation fires green on compositional name, negative control = refuses legacy-invalid shapes; (3) dual independent PASS on exact bytes pre-landing per standard channel; (4) manifest entry marked binding-path-critical.
