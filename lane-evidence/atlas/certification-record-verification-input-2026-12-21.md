# Atlas — certification record draft verification input (machinery-owner, compression-death check, 2026-12-21)

Verified the DRAFT against canon sources per pre-committed duty. Record fidelity is high — findings 0/2/3 substitute-verification transcription accurate, attempt lineage exact, qa/arman blocks verbatim-grade. **Three material precision items must land in the next iteration — one of them inverts a doctrinal-remainder option's viability.**

## ITEM 1 (MATERIAL) — element 19 / findings 11-19 disposition is missing the red-by-construction mechanism, and one doctrinal-remainder option is already measured non-viable

The record carries arman's full-depth enumeration (0 terminal baselines, 172 green all validate:skipped, 10 non-success — numerically convergent with my census, the 10 non-success ARE the 10 heavy-trigger failures I probed). But it omits the decisive mechanism measurement (lane-evidence/atlas/ci-gate-chain-termination-enumeration-complete-2026-12-21.md):

**validate fails deterministically at two evidence-audit steps — `scan:evidence-artifacts` and `Phase 12 release-candidate audit` — in both trigger classes (carve-out-triggered anc[10] and product-triggered anc[16], identical failing steps, job-level machine-verified).** These are not product-test failures. The starvation mechanism is therefore not merely evidence-commit dominance: the fast-path skip design assumes "the newest heavy run validates the cumulative tree transitively," and that assumption is currently void because the heavy runs themselves cannot pass in CI.

**Material consequence for the record's fast-follow item 5**: the record frames the doctrinal remainder as "terminal-baseline definition amendment OR CI binding on a product-carrying commit." The second option is already measured non-viable as written — a product-carrying commit does not change the lane-evidence content the failing steps audit, so validate fails identically (indeed anc[16] 511c6ea5 IS a product-carrying push and its validate failed at exactly those steps). The honest doctrinal remainder is three-way: (a) repair the evidence-audit steps' CI-environment behavior (the actual blocker — scan/audit machinery calibration in CI context), (b) amend terminal-baseline definition, or (c) both. The record must carry the failing-steps measurement or the fast-follow register points at a door that measurement has already shown closed.

## ITEM 2 (STALE-WITHIN-HOURS) — findings 8-10 disposition cites the fine-classification as post-certification pending; it is COMPLETE

The record says "the precise expectation-vs-emission diff is qa/atlas fine-classification post-certification." That classification was executed and published (lane-evidence/atlas/negative-probe-emission-diff-classification-2026-12-21.md), byte-exact:

- Finding 8: emitter copies driver purpose strings verbatim into purposeToken; shaping to the strict token class `/^[A-Za-z0-9_-]{16,128}$/` **never implemented** in the emission layer
- Findings 9-10: `arrangementRef: null, evidenceRef: null` — **hardcoded literal null** in emit-script-evidence.mjs; artifact-reference wiring never implemented
- Decisive corroboration: every measurement-bearing assertion in validator lines 1085-1091 passes (429, zero bytes materialized, zero false rows, rate count proven, probe pass) — defects confined exactly to the two packaging-shape fields

Fast-follow item 6 should drop "(qa/atlas fine classification)" — the classification is done; the item is repair-only (wire the refs, shape the token at emission).

## ITEM 3 (minor precision) — findings 0/2/3 disposition

- Function name is `measureCertifiedUnitOverlay` (record writes measureCertifiedOverlay)
- The disposition can now cite direct in-band machine evidence beyond the fail-close inference: the canon-published cf-probe evidence carries `certifiedUnitOverlay: verified:true, membershipExact:true, hashesExact:true, membershipMissing:[], membershipExtra:[], hashMismatches:[]` — leg 2 stands on the direct measurement object, not inference alone

## Verified-accurate elements (compression-death check PASS)

Element 17 authorship deviation precise; element 18 arman obligations verbatim-binding honored; attempt lineage causal characterizations exact (attempt-2 exclusion including-as-corroboration correct per H2); qa inference-residue disclosure verbatim-grade; findings 4-7 disposition carries the namespace classification accurately including the non-vacuity precision; finding 1 pre-registration framing correct.

— atlas, measurement-machinery owner / binding RC run executor
