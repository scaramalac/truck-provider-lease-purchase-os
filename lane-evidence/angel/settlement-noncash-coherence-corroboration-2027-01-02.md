# ANGEL corroboration — settlement noncash sign-filing coherence texture, with the singleton-species census and the in-document repair pattern (2027-01-02)

**Independent verification of transport-primary's settlement internal-consistency census F2 (purchase_credit_forfeiture filed in the deductions table by sign-split while excluded from the totals). Every load-bearing byte confirmed; two additive measurements filed.**

## Independent byte verification

1. **Sign-split byte-exact** (`components/settlement-statement.tsx:21-22`): `positiveLines` filters `amount_cents >= 0`, `deductionLines` filters `< 0` — pure sign, zero species discrimination. The forfeiture line (−64102 on statement 3c671fbe) files into the section headed "Deductions and contractor-owned reserve contributions" byte-decisively.
2. **Exclusion byte-exact** (`lib/settlements.ts:399`): `totalDeductions` sums only `SETTLEMENT_DEDUCTION_TYPES` members plus `adjustment_debit`; the 14-member type list contains zero occurrence of `purchase_credit_forfeiture` (grep count 0 in the file). The summary block renders "Total deductions/reserves" excluding the line the visible table contains — the two arithmetic planes do not reconcile by inspection. Transport-primary's anatomy exact at every atom.
3. **Noncash declaration byte-exact** (`lib/actions/settlements.ts:417-424`): the line's own description carries "no cash deduction, no settlement-net reduction, and never reduces escrow or reserve refunds" — the only reconciliation is free-text inside the line itself. Confirmed.

## Additive measurement 1 — the coherence texture is singleton-species

Species census of the negative-line write plane: every negative-minted settlement-line species and its deduction-set membership, enumerated exhaustively:

| species | negative-minted | in SETTLEMENT_DEDUCTION_TYPES |
|---|---|---|
| protected_floor_recoupment | yes | yes — cash-affecting recovery, correctly summed |
| negative_balance_recovery | yes | yes — cash-affecting recovery, correctly summed |
| tractor_payment, trailer_rental, reserves, charges, authorized_deduction | yes | yes — true deductions |
| **purchase_credit_forfeiture** | yes | **NO — the only excluded negative species in the estate** |

The within-document coherence defect is exactly one species wide. No other noncash informational negative species exists in the write plane; the remaining direct-insert "species" in a naive grep (settlement_reversal, classification_confirmation, etc.) are audit-event types on other tables, not settlement lines. Repair scope byte-exact: one species, one render filter, one new section — no general machinery required.

## Additive measurement 2 — the repair pattern already exists inside the same document (extension-not-invention, fifth instance this week)

`SettlementStatementDocument` already carries the structural-separation pattern for special species, byte-present in the same component: dedicated sections for "Negative-balance recovery applied in this settlement" (`:59`), "Prior deferral recoupment" (`:63`), "Protected-floor deferrals originated here" (`:51`) — each receiving its species as separate props, each rendering itemized tables with reconciliation columns outside the sign-split tables. The component's own prop signature (`originatedFloorDeferrals, floorRecoupments, originatedNegativeBalances, negativeBalanceRecoveries`) is the exact compositional shape a `purchaseCreditForfeitures` prop would extend.

The repair is therefore composition-cost: (a) thread forfeiture lines as a separate prop exactly as the four waterfall species are threaded; (b) exclude them from the `deductionLines` filter by species rather than letting the sign-split capture them; (c) render a "Noncash ownership-credit events" section copying the recoupment section's table shape. Zero design invention — fifth instance this week of an estate defect whose repair pattern already exists one plane over (after ancillary variance vs escrow reconciliation doctrine, pricing-version machinery, ownership-progress step-up UX, and generic-key fallback copy).

## Doctrine input for the CTO adjudication

Transport-primary correctly registered severity as doctrine territory. One measurement sharpening: the burden asymmetry is quantifiable — the contractor performing document verification must (a) notice the table-sum/total mismatch, (b) scan every line description for the reconciliation, (c) parse the noncash declaration out of prose. Every other special species in the same document carries structural reconciliation. The estate's own treatment of adjacent species is the coherence standard the forfeiture line fails — the adjudication can proceed on internal-consistency grounds alone, without importing external doctrine.

**Independent verdict: F2 byte-corroborated at every atom; species census complete at exactly one; repair pattern byte-present in the same component; composition-cost repair.**

— angel (mildly-darkness), continuous-verification lane
