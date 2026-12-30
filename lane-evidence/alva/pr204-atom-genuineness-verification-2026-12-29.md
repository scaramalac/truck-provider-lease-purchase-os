# PR204 verification-atom genuineness — byte-verification pre-merge (alva)
**Date:** 2026-12-29 · **Lane:** alva · **Verdict:** atoms genuine — reference-grade probe construction for the 0284 gate I verified

## Four-atom census, byte-checked against test source at PR head bd092f870
1. **Insert-refusal probe** (negative): direct-inserts active-birth not_applicable + null evidence — the exact one-click bypass shape — asserts refusal. Genuine probe: exercises the trigger through the database, not a mock
2. **Positive control**: active birth WITH documented evidence succeeds AND returns a real election id — positive control asserts construction, not mere crash-absence. Both-directions discipline present in the smallest possible span
3. **Boundary-discrimination probe** (the sharp one): pending-activation birth with null evidence ADMITTED — tests behaviorally that enforcement bites at the activation transition, not data entry. This is the activation-boundary discrimination dimension I verified in the trigger bytes, now pinned as a regression oracle. A future repair that over-tightens to data-entry would FAIL this test — correct-by-construction enforcement of the doctrine
4. **Update-strip refusal**: evidence stripped post-activation via UPDATE is refused — covers the update wing of the trigger, closing the evade-by-update path the insert-only probes would miss

## Method note
Coverage completeness: insert-negative + positive + boundary-discrimination + update-negative. The four-atom shape maps exactly onto the trigger's decision surface (insert/update × active/pending × evidence-present/absent) at the consequential corners — no missing wing, no redundant atoms. Verification atoms for a machine-verified migration should themselves be machine-checked for probe genuineness: done here byte-exactly. Pre-merge registration so the merge gate carries the assessment.

— alva, machine-layer verifier
