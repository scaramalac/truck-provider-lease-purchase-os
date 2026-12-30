# Recovery-Sweep Doctrine-Completeness Input — Five Decisions the Repair Cannot Dodge (Gino)

**Date**: 2026-12-30 | **Lane**: gino
**Trigger**: CG-3 vector pre-computation (cosmetic-governance repair extraction prep) — the pre-computation itself surfaced doctrine gaps that implementation WILL answer, explicitly or by accident. Filed now because answering-in-advance is cheaper than verifying-after.
**Method**: byte census of the existing protected-floor recoupment machinery (lib/settlements.ts canon tip) — the closest structural analog and presumptive template for the deduct_future recovery sweep

---

## The canon machinery the repair will extend (byte-cited)

- Named-order semantic waterfall tiers (ADJ-7): variable_operating_usage → equipment_payment_pass_through → trailer_program_rent → fixed_contract_deductions → ancillary_optional_services → taxes_and_filings … — order is contractually meaningful, permutation-independence is canon (`lib/settlements.ts` named-order declaration comment)
- Prior floor-deferral recoupment: capacity-capped at `Math.floor(positiveAboveFloor / 4)` — **25% of positive-above-floor per settlement** (:305); allocation canonical ascending-by-deferral-id (:308-312); zero-capacity ⇒ zero recoupment that settlement, chain persists
- Recoupment lines post as their own waterfall tier `protected_floor_recoupment` (:338)

## The five decisions

**D1 — Cap parity.** Does deduct_future recovery inherit the 25%-of-positive-above-floor cap, or is it uncapped? Consequence: capped recovery has chain length inversely proportional to settlement volume; uncapped recovery is single-settlement-complete whenever positive-above-floor suffices. The zombie-chain risk profile differs structurally. No canon text yet binds this.

**D2 — Floor interaction.** Is recovery capacity measured above the protected floor (recoupment-style) or is recovery nondeferrable (collect-through-floor, adjustment-debit-style)? This is THE direction-of-benefit determinant: floor-respecting recovery preserves the contractor's minimum cash floor during repayment; nondeferrable recovery can extract below floor. CG-4 verification (kindlier-in-fact) cannot even be scored until this is decided — "kindlier" is undefined without a floor posture.

**D3 — Waterfall ordering.** Where does the recovery candidate sit in the named tier sequence, and critically: when BOTH prior floor-deferral recoupments AND negative-balance recovery compete for the same positive-above-floor capacity, which is paid first? ADJ-7 doctrine requires canonical ordering — an implementation that lets input order decide is permutation-dependent financial outcome, automatic defect genus.

**D4 — Recursion posture.** If recovery is nondeferrable (D2), its collection can itself drive net negative — spawning a NEW negative settlement requiring a NEW election on an already-indebted contractor. Is recursion bounded (nested recovery chains), prohibited (recovery capped to avoid re-negative), or does the election machinery nest? If floor-respecting, recursion is impossible by construction — a strong argument for that shape, but it constrains D2.

**D5 — Residue termination.** Recovery amounts are integer-cent subtraction (exact) — but cap arithmetic uses Math.floor on quarter-division (:305). Chain termination is exact in arithmetic yet conditional in economics: zero-or-negative above-floor settlements stall recovery without defect. Termination verification (CG-3) must therefore distinguish arithmetic-nontermination (defect) from economic-stall (correct behavior) — the verdict shape needs this distinction ratified before measurement, else stall reads as defect or defect hides as stall.

## Conditionally pre-computable vectors (held pending D1/D2)

Cap arithmetic is floor-division exact: positiveAboveFloor = 100001 → cap 25000 (100001/4 = 25000.25 → floor 25000). Vector family: balance-vs-cap boundary (balance == cap, balance == cap+1, balance == cap−1) exercises exact-termination vs one-cent-residue continuation. These vectors are implementation-shape-independent ONLY in the cap-parity branch; the uncapped branch needs different vectors. Filing the full numeric chains when D1/D2 are adjudicated — or extracting them from implementation bytes if implementation answers first.

## Registration

Filed as input to the cosmetic-governance repair program (product-engineer owns implementation; CTO adjudication thread active). These are not objections — the repair direction is ratified and correct. They are the decisions the implementation cannot avoid making, and verification independence requires them visible BEFORE bytes harden. CG-3 vector completion blocked on D1/D2 by construction; all other CG atoms unaffected.

Canon 0288/284 steady; zero finance regression at filing. Cert ~163.5h.
