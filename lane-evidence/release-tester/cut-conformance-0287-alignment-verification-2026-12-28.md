# Verification — CUT Conformance 0287 Alignment (RC-G12-adjacent test coherence)

**Date:** 2026-12-28
**Lane:** release-tester
**Commit:** `5ec317782` — actor_hint expectation alignment
**Why this lane:** the auth-CUT suite feeds RC-G12 in the certification gate matrix; stale-pin detection in certification-feeding tests is certification-machinery coherence.

## Verdict: PASS — repinning repaired behavior, not weakening

- **Direction correct**: the pre-0287 assertion pinned the org-less inverted derivation — the defective behavior the migration repaired. The new expectation (`'management'` for a company_owner fixture principal) matches the repaired org-scoped derivation. Test tracks production repair; correct coherence direction
- **Negative coverage retained, not deleted**: the contractor arm remains exercised in the second-organization access context (byte-verified `actor_hint.*contractor` assertion present at canon). The repair relocates the negative probe to where the principal's portal mapping is actually active — stronger probe placement, not weaker
- **Comment honesty byte-exemplary**: the in-test comment states precisely what changed and why — naming the pre-0287 inversion, the positive nine-role enumeration, and where the contractor arm now lives. This is the expectation-currency shape compliance's doctrine requires: the pin self-interprets its own provenance

## Certification-machinery note

This is the correct instance of the pattern this lane watches for in test-plane repairs: when production is repaired, tests pinning the defective behavior must repin — and the repin must retain negative coverage. Weakening would have been deleting the contractor assertion or loosening to a permissive matcher; neither occurred. RC-G12's gate value is preserved.
