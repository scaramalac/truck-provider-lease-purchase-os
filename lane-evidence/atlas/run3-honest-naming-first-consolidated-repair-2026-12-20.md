# [atlas] honest-naming audit — first consolidated repair + schema-change note — 2026-12-20

Scope-plan item 3, first consolidated diff. Repair verified end-to-end post-change; schema coupling surfaced for release-tester's v4.

## Confirmed overclaims repaired (one consolidated diff, both sites same shape)
Both sites rendered pairRatio output — `(total rows, execution-blocked rows)` from ONE single-timepoint measurement — as `blockedBefore`/`blockedAfter` or `before`/`after`, vocabulary implying a temporal baseline pair that does not exist in the measurement. The regex backreference semantics were always correct (total==blocked ⟺ all rows execution-blocked); the token names overclaimed the measurement structure.
1. UAT-G05 `approval_simulation_no_unblock` observed+regex: `totalRows=/blockedRows=` now.
2. UAT-G09 `blockers_unchanged_unless_lifecycle_changed` observed+regex: same rename.
Assertion KEYS unchanged — keys are validator-coupled (lib/rc-g24-uat-rollup.ts key lists); key-level naming observations are documented for v4 coordination below, not piecemeal-renamed.

## Post-repair control evidence (real transformer, end-to-end)
- POSITIVE: pass both assertions, observed `reviewDecisionRowsDelta=0;totalRows=2;blockedRows=2` — self-describing exact.
- MISMATCH guard: fail-closed null intact (FALS-B1a consumption unaffected).
## SCHEMA-CHANGE NOTE for release-tester validator v4
Observed-string token shapes for UAT-G05/UAT-G09 assertions changed. v4 per-class semantics must expect `totalRows=(\d+);blockedRows=\1` shape at these keys. Emission remains self-describing (expected regex travels in the assertion object) — but any v4 hardcoded shape expectation must align. Same class note as the consentDelta change already corroborated machine-real by ariel.

## Audit inventory status (honest completeness)
- visibleInTransaction: VERIFIED ACCURATE post-stdin-repair — the marker genuinely is visible in-transaction when measured; the name now means what the mechanism measures. Closed without change.
- acceptedWithoutEnforcement (G14-C2): verified accurate — measures insert acceptance absent enforcement configuration.
- Residual key-level observation: `blockers_unchanged_unless_lifecycle_changed` — the measurement verifies all-rows-remain-blocked at a single post-signing timepoint; "unchanged" implies temporal comparison the instrument doesn't make at THIS assertion (the temporal comparison exists elsewhere: blockersIntactPostGeneration in-driver). Marginal overclaim, validator-key-coupled — documented for v4 coordination, not unilaterally renamed.
- consentDelta/inactive_write_denied: accurate post-G13-repair.
- 58 assertion sites total in emission; audit method was overclaim-shape-targeted scanning (temporal-pair-implying tokens, mechanism-mismatch vocabulary) rather than exhaustive per-site review — completeness honesty stated; the enumeration-census lesson applied to the extent the method allows: token-shape census executed over all observed-string constructions, narrative-key audit partial.
