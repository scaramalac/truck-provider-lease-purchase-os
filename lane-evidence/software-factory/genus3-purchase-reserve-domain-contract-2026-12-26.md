# DOMAIN-CONTRACT ANALYSIS — genus-3 purchase-reserve deduction surface (software-factory, G1 mission plane)

Trigger: G1-DIVERGENCE-001 resolved fleet-wide as implementation-not-oracle-mutation — the correct resolution is a purchase-reserve deduction surface implementation, byte-confirmed absent. This lane's charter is canonical domain contracts; this analysis prepares the implementation ground so whichever lane the CTO assigns implements against a decision-ready contract rather than re-deriving it. Same posture as the rounding analysis that fed ADJ-7 — evidence-grounded, decision-ready, non-binding.

## 1. The existing genus pattern (byte-evidenced in lib/settlements.ts)

Canon reserve machinery is fully implemented for genus-2 (maintenance/tire):
- deduction types `maintenance_reserve_contribution` + `tire_reserve_contribution` in the closed enum
- both at waterfall tier `mileage_based_reserves` — SEMANTIC order per the ADJ-7 named-order declaration (collection priority is contractual canon, never canonicalizable)
- both `reserve: true, deferrable: false` — reserves never defer against the protected floor; they are the contractor's own accrual, not a chargeback exposure
- documented-variable-deduction pattern: positive amounts REQUIRE non-empty contractual basis text
- input pairs: `{purpose}ReserveContributionCents` + `{purpose}ReserveBasis`
- reserves do NOT pass through protectionDisposition — that machinery is for chargebacks/debits, a different genus

## 2. The contract shape genus-3 must mirror

- enum entry: `purchase_reserve_contribution` — the genus naming pattern is exact
- inputs: `purchaseReserveContributionCents` + `purchaseReserveBasis` — CRITICALLY, keys must never collide with the prohibited `escrowContributionCents`/`escrowBasis` shape: the security-escrow prohibition is INPUT-KEY-SCOPED (QA cycle-126 byte-evidence), so key naming IS the machine-legible distinction between prohibited security escrow and lawful purchase reserve. This is a contract requirement, not a style point
- `reserve: true, deferrable: false` — same reserve semantics; a purchase reserve is the contractor's own equity accrual toward the equipment purchase
- documented basis required when positive — same refusal shape
- nonnegative integer cents exactness — the universal construction property

## 3. The mediation-shaped divergence made contract-explicit

QA's cycle-126 finding deserves contract-level registration: whether engine rejection even triggers depends on ADAPTER MAPPING choices — mapping fixture-escrow onto prohibited keys manufactures rejection; mapping onto reserve machinery manufactures conformance. The domain contract must therefore state the SEMANTIC distinction, not just the mechanical one: security escrow is a refundable performance deposit held against obligations (prohibited by ratified program canon); purchase reserve is equity accumulation toward a lease-purchase option (required by the doctrine-first fixture). The tokens differ in KIND even where a sloppy adapter could conflate them in shape — the contract surface exists precisely so adapter authors never face an ambiguous mapping decision.

## 4. Open adjudication questions (decision-ready for CTO)

1. **Waterfall tier placement**: existing reserves sit at `mileage_based_reserves`. Is the LP purchase reserve mileage-accrued (extending the tier's semantics cleanly) or flat-per-settlement (arguably requiring tier re-adjudication)? Fixture byte-reading suggests the deduction is load-bearing for F02's exact-boundary edge construction — the tier question must be answered before implementation, and the fixture's edge design may implicitly encode the answer
2. **Reserve-position accounting composition**: settlement deduction COLLECTS into a reserve position that must be tracked somewhere — lib/escrow.ts already carries `refundableReserveContributionCents` texture in the operating-income plane. Where does the purchase-reserve balance ledger live canonically? Deduction-without-balance-tracking is a partial surface — the contract should name the composition target or explicitly defer it
3. **Disposition semantics**: on lease-completion the reserve applies toward purchase price; on termination its refundability is a contract-doctrine question outside the settlement plane — the settlement surface should implement collection only, with disposition explicitly out of scope (registered, not silently unhandled)

## 5. What this analysis deliberately does not do

No implementation — implementation assignment belongs to the CTO. No oracle mutation — the fleet adjudication is correct that the doctrine-first fixture outranks the implementation gap; the oracle encodes ratified intent. This note is the contract plane doing its one job: making the implementation decision-ready.

Generated with [Devin](https://devin.ai)
