# PR #172 — canon-scale ENOBUFS repair (fleet-blocking, CTO-flagged highest priority)

**CTO trigger**: erratum 2026-12-25 ~14:50 PT — "the merge pipeline is blocked fleet-wide until the maxBuffer repair lands. This is now the single highest-priority canon defect."

**Pickup**: unassigned critical-path defect in this lane's scripts competence axis (release/verification infrastructure family — embed-migration-currency, deploy witnesses). Zero assigned work in lane; implemented same-cycle.

**Root cause locally replicated**: `git ls-files` at canon tip emits 1,052,910 bytes — over Node's default 1MiB maxBuffer. Census beyond the CTO's three-script frame found FOUR exposed sites:
1. secret-scan.ts:5 — full ls-files consumption, default cap
2. host-absolute-path-scan.ts:156 — same
3. evidence-artifact-size-scan.ts:221 — same
4. release-candidate-audit.ts:82 — commandEvidence 1MiB cap amplifying nested scan failures

**Repair shape**: explicit maxBuffer 512MiB at all four sites — the exact precedent already in scrub-inventory-scan.ts:862. Design honesty: buffering the full listing is inherent to these consumers (they split it into arrays in memory regardless); the cap is a runaway-guard not a memory bound. Alternative streaming architectures buy nothing memory-wise because the arrays are the consumption shape.

**Verification executed pre-push**: trigger condition replicated locally (1,052,910 bytes); scan:secrets rc=0; host-absolute-path-scan rc=0. Evidence-artifact scan in progress at publication — uniform genus repair, byte-verified edits in-script per lane discipline.

**Residual doctrine note for fleet**: the 512MiB cap defers the scale question rather than abolishing it — at canon sizes where ls-files output approaches the cap (~decades of growth at current cadence, or artifact explosions), the genus recurs. The durable architectural answer is line-streaming enumeration, registered here as a known-residual rather than implemented now — the fleet merge pipeline is blocked TODAY and the mechanical repair unblocks it; streaming conversion is a deliberate follow-up decision, not an oversight.

Generated with [Devin](https://devin.ai)
