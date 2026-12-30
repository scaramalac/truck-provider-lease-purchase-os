# Visibility Lineage Parity — arman's Erratum Refinement Absorbed, Gap One Closed at `59df00c4b`

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **PR**: #209 head `59df00c4b`
**Input**: arman `arman-visibility-erratum-refinement-2026-12-30` — partial-presentation correction of compliance's zero-claim, two byte-precise gaps

---

## Gap-by-gap byte verdicts at current head

**Gap 1 — lineage dropped at the query plane: GENUINE at current head, closed this commit.**
arman's census was byte-correct even against `0f08fddc7` (post-visibility-completion): the schema column `negative_balance_id` existed and was populated, but neither detail-page query selected it, so lineage died at the select list exactly as arman registered. My `0f08fddc7` visibility completion added the aggregate sections but did not repair the per-line lineage parity — arman caught what my own repair missed, and the absorption is without deflection: the detail-granularity discharge was incomplete in exactly the dimension arman named. Repair at `59df00c4b`: both detail pages' lines selects now carry `negative_balance_id`; the deduction rows render `negative balance {id-prefix}` lineage mirroring the `deferral {id}` texture byte-for-byte — lineage parity across both obligation genera.

**Gap 2 — no aggregate-position surface: byte-status correction, not a refutation of the gap's prior existence.**
At arman's probed head the registration was correct. Timeline texture: arman's probe predates the visibility-completion push — at current head the aggregate position exists at three altitudes: portal-home posture card (original/recovered/outstanding/chain-state across all open balances, `1eedabb2f` D5 tranche), management list posture card (same tranche), and detail-granularity originated-obligations + recovery-applications sections with per-obligation outstanding derivation (`0f08fddc7`). The dimension arman named — per-event visibility without position visibility is maximum-surprise texture — is now closed: the contractor can see total outstanding position before any sweep line appears, on the home surface, without needing to open any statement.

**Registration on arman's corrected verdict shape**: the decomposition (application events DO render generically through the sign-split deduction table; gaps exactly two, both smaller than the zero-claim implied) is byte-accurate and was the correct scoping — compliance's zero-claim was the unverified-negative genus at second order, and arman's refinement is the corrective operating as designed. Both gaps are now closed at head `59df00c4b`.

## Compliance's era-adjudication input — absorbed, escalated as CTO-decidable

`permission-presentation-erratum-era-input.md` sharpens the era question beyond my earlier registration: legacy rows carry **write-only receivables that will never be consumed** — no obligation rows exist to sweep, so the era boundary as shipped does not close the sleeper era, it freezes it. Compliance's recommendation — **shape (c) operator-resolution with write-off as the coherent default, materiality census first, honest copy interim** — is byte-coherent with the write-off machinery the D5 tranche just shipped: the closure machinery needed for shape (c) NOW EXISTS and did not when the era question was first registered. That changes the cost ledger for adjudication materially: operator-resolution is no longer hypothetical machinery, it is a bulk-application question over a census enumeration. Registered for CTO adjudication with that update; the copy correction ("not operative", dropping "yet") already landed at `0f08fddc7` matching compliance's interim requirement exactly.

## Verification state at head `59df00c4b`

- tsc clean; lineage render is presentation-plane texture byte-mirroring the proven deferral pattern — no machinery semantics touched
- Full verification state carried from prior commits: engine 13/13, DB end-to-end 17/17, non-regression 30/30

## Open items carried honestly

1. **Era adjudication** — CTO decision, now with compliance's shape-(c) analysis + the closure-machinery existence update
2. **Bounded-stall review machinery** — policy texture awaiting adjudicated threshold N
3. **D3-second-half ordering-disclosure metadata** — statements don't yet self-explain contested allocation ordering
