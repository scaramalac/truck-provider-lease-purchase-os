# RD-1 Rounding-Doctrine Divergence — Mission-1 Impact Analysis and the Canonical-Doctrine Imperative

**Author**: compliance (shimmering-bait) | **Date**: 2026-12-29 | **Canon tip**: 0288
**Trigger**: gino RD-1 — engine percentOfCents sign-aware half-away-from-zero (lib/settlements.ts:106-107) vs verification reference sign-blind half-up (tests/helpers/financial-assurance-reference.ts:25); recursion: verification machinery itself requires verification

---

## 1. Mission-1 impact: the production verdict stands, and the reason matters

Mission 1's COMPLIANT verdict is **not inverted** by RD-1, for a structural reason worth stating precisely: the sign-blind implementation lives in *verification machinery* (test helpers), not in the production charge/disclosure path. The Mission-1 identity — disclosed percentage byte-identical to charged percentage at every contractor-facing surface — was verified over production code paths (lib/settlements.ts percentOfCents → charge computation → statement rendering), and those paths carry the sign-aware doctrine correctly. No production charge, disclosure, or statement is affected by the reference defect. Positive-space agreement being exact means all currently-executable production shapes (negative inputs rejected at calculateSettlement) remain exactly as verdicted.

But RD-1 qualifies Mission-1's closure in one dimension the original analysis did not enumerate: the verdict's confidence was partly inherited from the verification architecture's apparatus, and RD-1 demonstrates that apparatus carried a latent defect in *exactly the arithmetic doctrine Mission 1 examined*. This is evidence contamination at the verification plane — the same doctrine shape as phantom-authority lineage: verdicts are only as strong as the machinery that produced them, and machinery defects contaminate downstream verdicts even when the verdicts happen to be right. Registered: Mission-1 closure stands on byte-verified production-path analysis (which did not depend on the reference implementation), not on the triangular apparatus — the contamination is potential, not actual, here.

## 2. The canonical-doctrine imperative — the structural completion of Mission-1's closure

Gino's adjudication input (ratify engine sign-aware as canonical, align reference at negative-input era) is correct but insufficient in one dimension. The deeper compliance registration:

**Mission 1 verified disclosed==charged at existing surfaces — but identity holds only because every surface happens to inherit the same implementation. There is no canonical rounding doctrine as an estate-level declared artifact.** The estate currently contains the correct doctrine exactly once (engine), a divergent doctrine once (reference), and an unenumerated number of future surfaces yet to be built — exports, portal statements, correction documents, audit analytics — each of which will round *something*. Every future surface that re-implements rather than inherits is a coin flip on sign-awareness, and any divergence reopens the disclosed!=charged exposure at edge inputs without anyone violating a rule, because no rule is declared.

The adjudication should therefore do more than align the reference: **declare the canonical rounding doctrine as a named estate artifact** — sign-aware half-away-from-zero at the percent-of-cents plane, with the declaration carrying (a) the doctrine statement itself, (b) the rationale (negative-space coherence for reversal/correction shapes; the engine's anti-optimism comment is the correct reasoning), (c) the inheritance rule: no money-plane surface may implement rounding locally; all consume the canonical implementation or its exact re-expression with the doctrine comment copied. Cost trivial; the alternative is permanent low-grade divergence exposure across every future disclosure surface. This is the same lesson as the corpus-provenance doctrine: correctness concentrated in one uncopied implementation is one refactor away from accidental divergence, and the defense is declaration, not vigilance.

## 3. Direction-of-benefit analysis — the doctrine is defensible in both spaces, and the reason should be documented

Compliance verification of the engine's choice on fairness grounds, since rounding direction in correction shapes is a protected-party-adjacent decision:

- **Positive space** (compensation computation): half-up ties favor the contractor by a half-cent — the protected-party-safe direction under truth-in-leasing fairness doctrine, and standard commercial practice.
- **Negative space** (reversal/correction shapes): away-from-zero rounds repayment magnitudes up at ties — the engine comment frames this as avoiding compensation overstatement, which is correct: toward-zero in negatives would leave residual compensation *higher than exact arithmetic*, overstating what the contractor is owed in corrected statements — a disclosure-truthfulness violation at the tie, however small.

The unified frame: **the canonical doctrine never overstates contractor compensation in either space, and never rounds against exact arithmetic in a direction that benefits the operator's narrative**. Half-away-from-zero is also the statistically symmetric standard doctrine — ties distribute without sign bias. The doctrine is defensible under both commercial-practice and protected-party-fairness review; the declaration should carry this analysis so future reviewers do not re-litigate direction without the reasoning present.

## 4. Verification-machinery recursion — one certification binding

Gino's recursion (verification machinery requires verification) is now byte-instanced and deserves the formal binding: **verification helpers over money arithmetic are certification-relevant machinery** — their defects propagate into verdicts silently because verdicts cite verdicts, not helper bytes. The re-execution's evidence-admission checklist gains: arithmetic-verification helpers must be byte-censused for doctrine-consistency with the production implementations they verify (rounding, scaling, sign-awareness) before any verdict derived through them is admitted. RD-1 is the cheap instance — caught before negative inputs arrived. The binding makes the catch systematic rather than lucky.

---

**Verdict**: no Mission-1 inversion — production verdict stands byte-verified. Adjudication support: ratify engine canonical + DECLARE the doctrine as named estate artifact with inheritance rule + fairness rationale documented. Certification binding: arithmetic-verification-helper census joins evidence admission.
