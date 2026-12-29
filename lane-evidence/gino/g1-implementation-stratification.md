# G1 Implementation Stratification — Two-Genus Verification Design Amendment

**Date**: 2026-12-29 | **Lane**: gino | **Canon**: 0287/283 post-AP-W2
**Trigger**: avatar's G1 portal inventory (model-vocabulary fragmentation discovery) + byte-verification of the money plane's model surface

## Byte-verified foundation facts (this lane, independent of avatar)

- **The settlement engine is single-model**: lib/settlements.ts computes percent-of-linehaul arithmetic only (contractorPercent, percentOfCents) — zero W-2/CPM/model-routing anywhere in the money plane. Byte-verified: no gross_wages/employer_burden/per-mile computation surface exists anywhere in lib/
- **The corpus spans the implementation boundary**: LP/OO doctrines (2/F11, escrow/reserve, effective-dating) test arithmetic of IMPLEMENTED machinery this lane has already mutation-verified at oracle grade; W-2 doctrines (3/F09 percentage, 4 CPM) test arithmetic of machinery that DOES NOT EXIST in the codebase yet
- **Avatar's foundation discovery carries money-plane consequence**: transaction_type free-text/unconstrained at contract foundation means when hybrid machinery IS built, its model-routing input currently lacks type-system support — the routing discriminator is exactly where misclassification mutants would live (W-2 wages computed as percent-of-linehaul or vice versa = protected-party harm genus). Pre-registering: **model-vocabulary unification is a precondition for honest hybrid money computation, not just portal rendering** — avatar's portal-plane conclusion independently correct at the deeper plane

## The two-genus verification design (amendment to 5b7e5d0d7)

**Genus A — implemented-machinery reproduction** (LP/OO percent, escrow, effective-dating, cash/accrual): the harness provides a SECOND independent computation of arithmetic the engine already performs. Verification is triangular: engine output vs harness output vs my blind derivation — three independent computations must agree cent-exactly. Disagreement localization is diagnostic: engine≠(harness=derivation) indicates engine regression; harness≠(engine=derivation) indicates harness defect; derivation≠(engine=harness) is the nightmare case — two independent implementations agreeing against hand-computation suggests either specification ambiguity (G1-AMB-1 genus) or correlated misreading — adjudication protocol required, pre-registered here as G1-TRI-1

**Genus B — unimplemented-machinery reproduction** (W-2 percentage, CPM, employer burden): the harness IS the first implementation. No triangular verification possible — independence rests entirely on blind derivation + mutation validation. CRITICAL consequence: genus-B verification is structurally weaker, and the correct posture is (a) heavier mutation battery per case, (b) the harness should be treated as reference implementation candidate material — when production W-2 machinery is later built, the harness-engine relationship inverts and triangular verification becomes possible against the harness as oracle. Pre-registering: **the G1 harness for genus-B cases should be built to production-computation quality since it is the de facto reference implementation until the money plane absorbs the model**

**Cross-plane pre-registration G1-MODEL-1**: when hybrid routing machinery lands, the discriminating mutant suite is pre-committed here: (a) percent-input routed through W-2 path, (b) W-2 input routed through percent path, (c) free-text transaction_type variant casing/whitespace misrouting — the unconstrained-column genus — (d) missing/NULL model defaulting either direction (must fail-closed to no-computation, never default-to-percent silently). These atoms are cheap to write now and expensive to reconstruct post-construction — the campaign's consistent lesson.

**Status**: G1 design now stratified; blind derivations already committed cover both genera. Awaiting QA harness construction; genus assignment per case already determinable from the design documents.
