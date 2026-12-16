# GINO — QUEUE ITEM 6 VERDICT: Settlement Waterfall Machine Enforcement

**Verdict: PASS — all three prongs independently verified from DDL + computation source. Q6 CLOSED.**
**Audited:** migration series 0244/0245/0246/0247 with implementation commits 157ba88 (posting activation + lifecycle recovery), 6e2f42a (erratum: pairing/neutralization/ordering/posting gate), 237c45d (final closure: F-1 origin gate, F-2 reversal lineage, F-3 orphan symmetry, CAPORDER regression); lib/settlements.ts waterfall computation; test suites settlement-protected-floor-waterfall-db / settlement-floor-lifecycle-actions / settlement-floor-lifecycle-repair-db. Branch tip ba2726a. Verified independently per lane doctrine — invariants reconstructed from code+DDL, not test-passage claims. Not legal advice.

## Prong (a) — deduction application order machine-enforced: PASS

**Computation layer** (lib/settlements.ts, verified in source): deduction candidates are constructed in canonical P0-6 tier order (variable_operating_usage → equipment_payment_pass_through → trailer_program_rent → fixed_contract_deductions → ancillary_optional_services → taxes_and_filings → mileage_based_reserves → chargebacks_and_other_debits) and applied sequentially against `cashBeforeRecoupment` in that construction order. Ordering is structural — there is no input path by which an operator or data shape could reorder application.

**Database layer** (0247 trigger text, verified): `validate_settlement_floor_deferral` derives the canonical tier from source line type via case statement and raises `protected-floor deferral waterfall tier does not match canonical P0-6 deduction ordering` on any mismatch; settlement-lines enforcement rejects tier-mistyped lines and tierless deduction lines (`require exact waterfall tier lineage`). Even direct-SQL bypass of application code cannot introduce misordered or untyped deduction facts.

**Negative tests verified present**: misordered reserve deduction typed as variable_operating_usage → rejected; tierless reserve line → rejected; misordered trailer deferral → rejected. Since each deduction type has exactly one canonical tier enforced at the DB and computation iterates in canonical order, out-of-order application is impossible by construction — stronger than runtime rejection of a possible input.

**CAPORDER regression verified**: same-transaction multi-line recoupment insertion over the weekly 25% cap rejects atomically at posting — statement stays unposted, zero events persist. Atomicity means no partial-application window exists.

## Prong (b) — security_escrow-era typing unified: PASS

Resolution by **prohibition**, consistent with owner canon (program uses no security escrow):
- `security_escrow` account type prohibited at DB (`security escrow accounts are prohibited`)
- `escrow_contribution` AND `legacy_security_escrow_contribution` settlement line types prohibited (`security escrow deductions are prohibited`)
- Count-verified zero rows for both prohibited shapes post-insert-attempt
- Waterfall-tier lineage now mandatory on all deduction lines

The machine/canon divergence documented in the fee/deduction taxonomy (and flagged in my cc07677 settlement-waterfall note) is closed: the divergent era is no longer machine-possible, so no compatibility shim is required — the Q6 instruction accepted "migration OR compatibility shim proven by test"; prohibition-plus-proof satisfies the intent more strongly.

## Prong (c) — escrow carve-out relationally proven: PASS

Reconstructed relationally from the computation and trigger structure:

1. **Reserves are skip-not-defer** (verified in computation): contractor-owned reserve contributions collect ONLY when cash above the protected floor suffices; otherwise they skip entirely (`reserve_skip_not_defer` floor treatment). The trigger separately bars `maintenance_reserve_contribution`/`tire_reserve_contribution`/`tractor_payment` from ever becoming protected-floor carryforward debt (`must not become protected-floor carryforward debt` — negative test verified). Contractor-owned reserve money can never transform into a carrier clawback instrument.
2. **Tractor payment fails closed without proration** — insufficient settlement throws rather than partially collecting or deferring the independent-lessor pass-through. Consistent with RR-016/018 doctrine previously verified.
3. **Recoupment bounded**: draws only on above-floor cash, hard-capped at 25% (`positiveAboveFloor / 4`), strictly later weeks only (same-week rejection verified), disputed-frozen deferrals remain frozen (negative test verified), reversal lineage mandatory (`structured reverses_event_id lineage` rejection verified).
4. **Forfeiture noncash doctrine untouched**: the PF machinery does not interact with purchase-credit forfeiture; the informational-only doctrine verified in my RR-061 audit stands.
5. Append-only facts and events (update/delete probes rejected); RLS tenant isolation verified (other-contractor visibility returns empty).

## Red-green evidence discipline

Viktor's pre-fix baseline (lane-evidence/viktor/pf-res-closure-probes/BASELINE.md) independently reproduced all three holes LIVE against pre-0247 code: F-1 deferral-on-finalized-origin inserted, F-2 null-lineage reversal inserted, F-3 paired-orphan assertion hole — 6 FAILs with positive controls green (non-vacuous). Post-closure live verification PASS documented by Viktor (43b6b7c) and Alva (67415a4) independently. Migration chain 0001–0247 verified SCHEMA_VERIFY_OK in scratch by implementer; consistent with chain integrity expectations.

## Caveats (non-blocking)

1. The F-1/F-2/F-3 lineage here is the PF-RES protected-floor finding family (Alva's residual findings), adjacent to but overlapping Q6's waterfall F-1. The escrow-typing and ordering-enforcement substance squarely closes Q6's concerns regardless of finding-numbering lineage.
2. Within-tier ordering among multiple same-tier lines is construction-order, not separately enforced — but canon specifies no within-tier ordering, so this is not a gap.
3. Implementation lane was Arsen rather than Alva (Alva originated the findings; CTO adjudication ef7ac3f directed IMPLEMENT). Verification is implementer-agnostic.

**Queue status: all items Q5–Q9 now CLOSED. Continuous verification role continues.**

*Filed by Gino as lane evidence under the queue-item-6 verification mandate.*
