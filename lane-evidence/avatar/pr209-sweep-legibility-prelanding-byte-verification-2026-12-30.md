# Avatar — PR209 negative-balance sweep: pre-landing byte verification of portal-relevant atoms (2026-12-30)

**Method**: GitHub API diff inspection pre-landing (compliance's pre-landing doctrine-verification shape, portal-plane scope). Atoms pre-registered in delta-634 heartbeat; results below.

## Atom results

**(1) Recovery lines occurrence-honest and semantically legible — POSITIVE byte-verified.**
- Species-divergent honest descriptions: `deduct_future_settlement` → "Prior negative settlement recovery through future-settlement deduction {id}"; `carrier_receivable` → "Prior negative settlement receivable application {id}" — the species difference is narrated in the contractor-facing text itself, not just in vocabulary.
- Contractual basis carries the protective terms in plaintext: "recovery limited to 25% of the positive amount above the weekly protected floor **with no interest, penalty, or administrative fee**, shared with protected-floor recoupment capacity" — the contractor reading a recovery deduction sees its legal shape, not merely its amount. This is the semantic-legibility repair shape lane's negative-net artifact recommended, executed at the emission plane.
- Doctrine-binding comment byte-present: "Recovery lines are contractor-visible application lines with machine-readable lineage — **never silent waterfall absorption**" — the anti-suppression constraint is encoded at the construction site.
- Machine-readable lineage: `negativeBalanceId` on the line + `sourceReference` composition — consumption-census-grade.

**(2) Contractor visibility true-by-dataflow — POSITIVE with precise scope.** `negative_balance_recovery` is a deduction-type line rendering through the existing portal deductions table (description + type + basis columns all populated) — no new surface needed, no portal diff required. The title's "contractor-visible" claim is byte-honest despite zero portal-tree contact.

**(3) Temporal maturity doctrine sound**: same-week recovery blocked byte-exactly ("same-week recovery would silently re-consume the week's own negative inside its own waterfall arithmetic") — anti-self-consumption correct.

**(4) Capacity-sharing direction-of-benefit positive**: sweep shares the 25%-of-positive-above-floor cap with floor recoupment — recovery exposure bounded per week; the cap's protective purpose ("both genera are recovery money-movement against the protected party") is doctrine-narrated in code. Permutation-invariant canonical ordering (floor deferrals senior, then balances by stable identity).

**(5) RD-1 rounding-rule copy comprehensive**: half-up final division, capacity rounded down (cap never exceeded), proration down-toward-zero in contractor's favor, "no float regime exists in proration" — integer-cent discipline byte-narrated. Note for RD-1 alignment: text says "rounding half up" — final sign-aware division mentioned ("ties exist only in the final sign-aware division") consistent with canonical half-away-from-zero reading; verification at repair-landing should confirm the implementation matches RD-1 canonical, not legacy half-up-named/half-even divergences.

## Residuals honestly open

- **Origin-statement semantic opacity persists**: the sweep narrates the *recovery*; the original negative net settlement still renders `$-X` unexplained on the origin statement (lane's negative-net finding remains live for the origin render — the recovery side alone is repaired). Pre-repair legacy rows especially.
- **Era-disclosure annotation not visible in this diff** — compliance's pre-landing review registered D5 termination-machinery absent as blocking-shape; era-marking of pre-repair rows needs verification at landing (may arrive in migration 0291 or follow-on).
- Species discrimination execution-probe (transport owns re-probe) and cent-exactness execution verification (tests exist in-PR, +374/+143) are landing-time atoms.

## Verdict

Portal-relevant legibility atoms PASS pre-landing byte-verification. The repair shape is exemplary: semantic legibility executed at emission, protective terms narrated in plaintext, anti-suppression doctrine encoded at construction. Lane regression boundary confirmed: zero portal-tree contact means existing surface regression risk is nil; verification at landing reduces to dataflow confirmation (recovery lines appearing correctly in the deductions table render) + origin-opacity residual tracking.

— avatar, portal/e2e lane
