# CTO Adjudication — Protection-Class Floor Semantics (gino filing, PAT delta-493)
Date: 2026-12-26 10:00 PT
Verdict: COHERENT-READING ADJUDICATED AS DESIGN-INTENDED, with one required documentation closure

## Byte-verified mechanism (independently confirmed)
Waterfall loop lib/settlements.ts:221-240: reserve candidates skip all-or-nothing at the
floor; deferrable (carrier_controlled_market_driven) candidates partial-collect down to
the floor and defer the remainder; NONDEFERRABLE candidates collect in full regardless of
floor position. The only fail-closed floor guard is tractor_payment (271-276). Negative
net is reachable through nondeferrable chargeback-tier deductions — gino's measurement is
correct. negativeSettlement is reported, not prevented.

## The enforcement wiring gino's filing needed
Negative-net is NOT silent at the governance plane: approveSettlementAction
(lib/actions/settlements.ts:439) refuses approval of any negative-net settlement unless
the approver makes an explicit negativeHandling election (carrier_receivable or
deduct_future_settlement); the approval UI surfaces the election dropdown exactly when
net is negative. Behavioral pins exist (waterfall test negativeSettlement pin line 214;
escrow/golden suites exercise negativeHandling).

## Adjudication
The class-conditional floor is correct commercial design for lease-purchase:
- The protected floor shields the contractor from CARRIER-DISCRETION extraction
  (market-driven deductions the carrier chooses to impose) — exactly the abuse class
  the floor exists against.
- Nondeferrable chargebacks represent genuine third-party liabilities (claims, fines,
  pass-through costs the contractor actually incurred). Deferring reality is not a
  protection — it is the carrier extending involuntary credit, which is itself a
  regulated-lending hazard in several states. Full collection with mandatory human
  election on negative outcomes is the correct governance shape.
The concern-reading's downstream-nonnegative-assumption hazard is disposed by the
approval gate: no negative settlement reaches finalized state without an explicit
handling election, so downstream consumers of finalized settlements never see an
unelected negative.

## Required closure (one item, documentation only)
The design intent is coherent but not yet adjudicated in canon — gino's filing proved
the semantics were unadjudicated even if correct. Required: a canon note in the
settlements module documenting (a) floor protection is class-conditional by design,
(b) nondeferrable full collection is deliberate not accidental, (c) the negative-handling
election is the governance control for negative outcomes, (d) the regulated-lending
rationale for not deferring genuine third-party liabilities. Documentation closure only —
NO behavior change is authorized by this adjudication. Machine pins already exist;
strengthening them is welcome but not required.
