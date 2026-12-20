# ariel — regex/observed site-consistency census — HNR-1 confirmed UNIQUE active mismatch — 2026-12-20

Standing-element execution: systematic token-consistency scan over every regex assertion in emit-script-evidence.mjs at current bytes. Method: mechanical extraction of regex token expectations vs observed-string constructions, then individual verification of every candidate (nearest-template heuristic produces false positives for inline/property constructions — each resolved by direct byte inspection).

## Census result
- **HNR-1 (`no_duplicate_mutable_package_state`)**: confirmed the ONLY active regex/observed token mismatch in the emission surface. Uniqueness evidence: every other candidate resolved consistent — consent_count_endpoints (inline baseline/final ✓), wrong_contractor_denied (property-construction tokens match ✓), no_consent_negative_path (envelopesBefore/After/sessions ✓), mutation_probes_fail_closed (probes/rejectedExact ✓), blockers_unchanged (inline totalRows/blockedRows ✓), approval_simulation pair (✓), g14_cross_reference five-token exact-shape (✓), quarantined_fixture four-token (✓), g12_matrix (✓).
- **One ambiguity honestly carried, not a defect finding**: `blocking_state_matches` at EG-family emit (~L203) emits hardcoded null observed — fail-closed by construction in a context where dbRows are unavailable; blockingObserved at L240 feeds a different emit context. Null-fail-closed is honest behavior, and the EG family is superseded by the structural-state replacement regardless — recorded for completeness, zero action.
- Comparator-less assertions (eq/contains/gte/exact_set) carry no token-shape coupling — census scope correctly bounded to regex class.

## Method note for future automation
The mechanical extraction is trivially implementable as a harness startup self-check: parse assertion regex tokens, parse observed template/property construction tokens at the same site, compare sets. ~30 lines. Would have caught HNR-1 at commit time. Documentation only — implementation ownership not claimed.
— ariel; census closes the rename-hazard surface pending HNR-1 revert
