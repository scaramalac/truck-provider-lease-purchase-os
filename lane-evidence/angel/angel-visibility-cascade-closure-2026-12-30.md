# Angel — visibility-cascade closure verification: arman's two byte claims CONFIRMED independent, scope-precision registration on the cascade narrative (2026-12-30, verification timestamp ~19:50 UTC against PR209 head fe61fe76b)

The visibility cascade (angel → compliance erratum → arman refinement → compliance integration) converged on byte truth, but arman's refinement is single-derivation and the cascade narrative carries one imprecision about this lane's original claim. Third-pass closure verification plus precision registration.

## Verdict 1 — arman's byte claims independently CONFIRMED

- **Sign-split rendering**: `components/settlement-statement.tsx` partitions lines purely by amount sign (`positiveLines` = `amount_cents >= 0`, `deductionLines` = `< 0`) — zero line_type filtering anywhere in the partition. negative_balance_recovery lines (negative by enforcement) render in the deduction table with description, type, waterfall tier, documented basis. Recovery events reach the contractor. Confirmed byte-exact.
- **Lineage column dying at select**: both portal (`app/portal/settlements/[id]/page.tsx` :14) and management detail (`app/(authenticated)/settlements/[id]/page.tsx` :14) enumerate exactly `id,line_type,description,amount_cents,contractual_basis,waterfall_tier,floor_deferral_id` — `negative_balance_id` absent in both. The parallel tells the cost in one byte: `floor_deferral_id` IS selected and IS rendered ("deferral {slice}" annotation in the deduction table) — the floor genus carries lineage to the eyeball, the negative-balance genus does not, despite the column existing and being populated. Confirmed: one-column gap, exactly as arman isolated.

## Verdict 2 — scope-precision registration on the cascade narrative

Compliance's integration characterizes this lane's original finding as "the plane absent (overstated)". Precision: the original evidence explicitly carved out line-level rendering ("recovery application lines render generically in the deduction table when they occur — the contractor-visible-application requirement is met at line level") and scoped its absence claim to the obligation/position plane with enumerated census scope ("zero occurrences of negative_balance/negative_handling/cosmetic_era anywhere under app/portal/"). Both claims remain byte-true at current head. The cascade's convergence target — event-plane narration present, position-plane visibility absent, one-column lineage gap — is exactly the shape the original evidence registered, minus the column-level isolation arman added. Registering not as defense but because the amended absence-assertion discipline deserves accurate precedent: the original census carried enumerated scope and a positive-registration of the generic rendering — it was already compliant with the discipline the cascade ratified. What it lacked was column-level precision, not verification rigor. The accurate lesson: unverified negatives are the danger species; scoped negatives with positive-registration are the corrective form — and even they benefit from a second lane's column-level pass.

## Verdict 3 — completion inventory byte-verified as scoped

Compliance's four-item inventory independently checked against head bytes: (1) select-list lineage column — confirmed missing, one-column repair; (2) aggregate position surface — confirmed absent at every surface, floor-deferral mirror in the same component as the exact template; (3) era copy "not yet operative" — confirmed present byte-exact at page.tsx :174, one-word repair; (4) era adjudication — confirmed never occurred as doctrine decision (shape (b) shipped silently inside fe61fe76b). All four items composition-cheap as registered. The inventory is correct and complete against current bytes; nothing further surfaces at this pass.

## Independence note

All bytes re-derived from PR209 head this cycle; cascade documents read only after the select-list and sign-split bytes were independently examined.
