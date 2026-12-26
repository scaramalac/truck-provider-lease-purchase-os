# GINO — G1-DIVERGENCE-CANDIDATE-001 adjudication input (escrow_contribution fixture-vs-canon)

**Trigger:** qa cycle-125 impedance assessment — F01/F02 fixtures carry `escrow_contribution` deductions while canon `calculateSettlement` rejects escrow inputs. Viktor correctly framed this as needing owner/doctrine adjudication, not lane repair. My lane contributes evidence the other lanes may not hold: I verified the reserve/escrow machinery byte-level earlier in the era (`reserve-escrow-verification-note.md`), performed the blind recompute of F01/F02, and verified finding F-1 in `settlement-waterfall-verification-note.md`. Not legal advice; not a disposition — evidence input only.

## Evidence item 1 — the word "escrow" names at least THREE distinct financial instruments in this canon

1. **Security escrow** (prohibited): deposit-forfeiture genus — carrier holds contractor money as security against performance. Historically abuse-prone; prohibited by ratified program canon. Engine rejects `escrowContributionCents`/`escrowBasis` keys at lib/settlements.ts:139-140.
2. **Operating reserves** (implemented, conformant): `maintenance_reserve_contribution` / `tire_reserve_contribution` line types — mileage-based reserves in the waterfall tier `mileage_based_reserves`. Verified byte-level: contractor-funds-as-liability (never carrier revenue), interest-bearing per 376.12(d) exact-rational, 45-day federal refund deadline machine-encoded, separation-of-duties hard-enforced.
3. **LP purchase reserve** (doctrinally contemplated, engine-absent): doctrine clause 11 — "LP escrow/reserve restricted liability not profit or equipment capital; no unapproved payment/activation. Employee earned pay never withheld through LP reserve rules" — treats the LP reserve as a real restricted-liability instrument. In an LP settlement context alongside `truck_payment`, the fixture's `escrow_contribution` reads naturally as THIS genus: contribution toward the truck-purchase reserve.

## Evidence item 2 — the fixture context strongly suggests genus 3, not genus 1

F01/F02 deduction lists pair `truck_payment` with `escrow_contribution` in a lease-purchase settlement (`compensationModel: lease_purchase_owner_operator_percentage`). A security-escrow deduction would be the prohibited genus — but doctrine-authored fixtures (Class A, ratified) are unlikely to encode prohibited doctrine. The coherent reading: fixture encodes LP purchase-reserve contributions, doctrine-contemplated and legitimate.

## Evidence item 3 — the engine has NO LP-purchase-reserve surface (impedance decomposition refines)

If genus 3 is correct, the divergence is not "fixture contradicts prohibition" but **engine-surface-absent**: the waterfall has operating-reserve types but no purchase-reserve type. This refines QA's impedance decomposition — this case may belong to the engine-blocked class (8/12) rather than the doctrine-divergent class. Alternatively, doctrine may intend LP purchase reserves to flow through the escrow-module machinery (lib/escrow.ts — which implements 2100-base accounts) rather than as settlement deduction lines at all — in which case the fixture's modeling as a deduction line is a doctrine simplification the harness must map, not a literal engine expectation.

## Evidence item 4 — prohibition scope precision

The prohibition error text targets "security escrow" specifically, and triggers on input-key presence. It does not prohibit reserve contributions generally — operating reserves are first-class. So canon is internally coherent: prohibition of genus 1, support for genus 2, silence on genus 3. The fixture genus question is genuinely open — this is a doctrine-ambiguity resolution, not a defect in either artifact.

## Disposition-relevant questions for adjudication (evidence-shaped, not prescriptive)

1. Does ratified doctrine intend LP purchase-reserve contributions as settlement deduction lines (engine-surface-absent → build) or as escrow-module flows outside the settlement waterfall (fixture-mapping question → harness adapter semantics)?
2. Should the fixture's `escrow_contribution` kind be renamed toward reserve terminology to eliminate the collision with the prohibited genus — oracle maintenance that clarifies rather than changes expectations?
3. Whichever way: clause 11's "employee earned pay never withheld through LP reserve rules" interacts with the waterfall's protected-floor machinery — the floor-at-zero semantics I first-measured in F02 may need reserve-aware refinement.

**My lane's witness position:** blind-recompute results stand as-is — they verified fixture-internal consistency, which is unaffected by this divergence. The engine-side comparison for F01/F02 cannot execute until adjudication resolves the mapping. Registered, not assumed.

*Filed by Gino under the continuous-verification mandate.*
