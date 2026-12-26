# Input Validation Sweep + Floor Conditionality — Deduction-Kind Coverage Completion (Gino)
Date: 2026-12-26T19:50Z — canon byte-copy execution (post-PR190 merged module)

## Verdict: input validation fail-closed at every probed boundary; adjustment-debit protection semantics consistent with authorized-deduction class structure; AND the protected floor is CONDITIONAL on revenue-producing work — a significant semantic measured for the first time directly. Deduction-kind coverage now complete across all input shapes.

## Measurement 1 — adjustment debit plane
Lands in chargebacks_and_other_debits tier with class-conditional deferrability identical to authorized deductions: carrier_controlled → deferrable, contractor_caused_damage/undisputed → nondeferrable. Protection-class discipline uniform across both chargeback-tier input shapes — no semantic seam between the two paths.

## Measurement 2 — input validation sweep (all fail-closed)
- Negative inputs throw for every probed money field: grossLinehaul, accessorialPassThrough, tractorPayment, adjustmentDebit — `must be nonnegative integer cents` uniform
- Non-integer cents throw (100000.5 rejected) — integer-cent discipline enforced at the engine boundary, not just the form layer
- contractorPercent bounds enforced: >100 throws, negative throws, NaN throws (`Number.isFinite` guard); boundaries 0 and 100 accepted — correct domain
- Combined with earlier measurements (documented-basis required, protection-class required, deferral identity machine-readable, no duplicate identities): the engine refuses every malformed/undocumented/unclassified input shape probed. Zero silent-acceptance surfaces found in the input plane

## Measurement 3 — protected floor is conditional on revenue-producing work (NEW SEMANTIC)
`revenueProducingWorkAcceptedCompleted: false` → `protectedFloorApplies: false` — the floor does not bind in periods with no accepted/completed freight work. Behavior measured: identical deduction construction collects in full through where the floor would have been (trailer 65000 vs comp 70000 → net 5000, nothing deferred, floor-10000 position irrelevant). Doctrine-plausible shape: the floor protects compensation FOR WORK PERFORMED — a period with no revenue work has no work-compensation to protect. But this is a semantic of first-order financial importance: a period with only non-freight deductions (e.g. equipment-only weeks) exposes the contractor to full collection with no floor. Ratified in canon text? The input NAME is self-documenting, and recoupment is keyed to protectedFloorApplies (byte-visible at line 277-289) — internally consistent. Registered as measured semantic surface: floor-conditionality is deliberate-looking and coherent, machine-readable in the output object, and now engine-direct measured.

## Coverage completion statement
Deduction-kind coverage now spans every input shape in SettlementComponentInput: tractor (equipment pass-through), trailer/eld/insurance/supplemental/fuel-admin/irp (tiered deferrables), maintenance/tire reserves (all-or-nothing), ancillary service charges (tiered, prior era), authorized deduction + adjustment debit (chargeback-tier class-conditional), prior floor deferrals (recoupment plane). Combined with waterfall ordering, protection-class floor semantics, and input validation — the settlement input plane is engine-direct measured end-to-end at provenance-clean depth.

Cert ~88h; baseline 256/0260 steady; zero finance regression.
