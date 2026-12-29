# Round-11: settlement posting lifecycle — post/reverse/void chain byte-complete, SoD at reversal depth behaviorally proven, enforcement-flash conversion machinery byte-read

## Verdicts — full lifecycle arc closed
1. **post negative (no covering period)**: refused `?error=closed-or-missing-period`, byte stayed
   approved — proper conversion. Posting is impossible outside an open accounting period.
2. **post POSITIVE**: draft d01559d9 posted byte-confirmed — journal entry ff1f57b1 created,
   posting batch materialized, machine-memo'd. The heaviest financial machinery in the estate
   (posting batches, ledger journal entries, reserve accounting build-ups) executed through
   the rendered UI. Required step-up ceremony (financial_approval class) — adaptive
   measurement confirmed server-side step-up verification persists across sessions within
   its validity window (second run skipped re-ceremony).
3. **void-on-posted negative**: unrepresentable at render depth — posted rows render ONLY the
   reverse form, pre-posting rows ONLY the void form (source byte-read). The invalid transition
   cannot even be input.
4. **reverse SoD negative — the measurement of the plane**: controller (who approved the
   statement) attempted reversal → refused with **enforcement_flashes persisted row**
   byte-read verbatim: "separation of duties violation: approver cannot post the same batch.
   This control protects the integrity of the financial record... Ask a different authorized
   principal to perform this action." SoD enforced at posting-batch depth, operator-facing
   doctrine prose, surface-scoped, actor-scoped, synthetic-flagged. Zero escape.
5. **reverse POSITIVE**: reconapprove (independent financial_controller, arranged during the
   lattice work) reversed successfully — `?reversed=` conversion, statement status machine-set
   to `corrected`, reversal journal 15e0cfab byte-confirmed reversing ff1f57b1 exactly with
   machine-written memo. Original ledger history immutable — reversal is additive.
6. **void POSITIVE**: approved clone voided byte-confirmed (status=void, no journal — never
   economically effective), two-stage consequential-confirm ceremony executed, doctrine
   copy in the modal itself ("Protected-floor recoupments and deferrals it created are
   cancelled exactly and the period becomes reusable").

## Structural measurements
- **enforcement_flashes machinery byte-read end-to-end**: DB enforcement errors are caught,
  translated to doctrine-teaching operator prose, persisted as organization+actor-scoped
  rows, and rendered via ?flash=<id> round-trip. This is the proper conversion genus —
  consistent with the ancillary-plane redirectOnEnforcementError discovery. The bare-500
  escapes elsewhere are wiring gaps, not missing invention.
- **Step-up verification persistence**: privileged_step_up_verifications rows carry
  server-side validity windows — re-ceremony not required per action within the window.
  Measured behaviorally across two probe runs.
- **Posting lattice**: settlement.approve→financial_controller, settlement.post→accounting,
  settlement.correct→financial_controller (migration 0264). Post approval→posting→reversal
  thus requires minimum two distinct controllers when the approver must not reverse —
  byte-proven live.

## Fixture disclosures
- Open accounting period for 2038-11 byte-seeded (disclosed measurement fixture; periods
  are seed-arranged estate-wide — no creation surface exists). accounting_periods carries
  no synthetic column — noted as a minor audit-marking inconsistency vs other tables.
- Clone statement fixture as previously disclosed.
