# Ledger Two-Step Redesign — Gino Pre-Committed Verification Oracle (BLIND, pre-construction)

**Lane**: gino (independent finance QA)
**Date**: 2026-12-27, canonical lane tip 5ceae2622
**Commitment**: written AFTER reading the CTO adjudication (adjudication-escrow-twostep-redesign-2026-12-27) but BEFORE any construction bytes exist. Oracle atoms derive from the adjudication text + this lane's prior engine measurements — never from the repair implementation. When the atomic redesign PR lands, verification is extraction against these atoms exactly as written.

## R0 — Scope honesty
This oracle covers the FINANCE-plane atoms of the redesign (settlement/escrow/equipment journal money planes). Coverage atoms (born-approved census, e2e three-user chains, fixture re-shaping) belong to ariel/QA — this lane verifies them only where they intersect money semantics.

## R1 — Composition-arithmetic non-regression (invariant through redesign)
The redesign touches approval PATHS, not composition arithmetic. Byte-invariants from the equipment-journal verdict (88b7bdaf7) must survive unchanged:
- Origination journal 5-line shape: balanced debits ≡ credits algebra for all non-clamped inputs; account codes 1310/1000/4300/5200/1300 unchanged
- Payment journal 3-line shape: amount = principal + financingIncome invariant; caller enforcement at purchase-payments.ts:47 (principal+interest+fee=amount) byte-present
- `enforce_journal_balance` trigger semantics unchanged (nonzero equal debits/credits)
- Any composition-semantics drift inside the redesign PR = REGRESSION finding, regardless of approval-path correctness

## R2 — Birth honesty in finance paths
Zero INSERT births with status='approved'/'posted' byte-census across: settlement transcription batches, escrow direct batches, equipment-group origination/payment/reversal/purchase-credit-resolution journals. Database-level INSERT-time rejection present with TG_OP precision (UPDATE transitions unaffected — the genuine lifecycle must remain executable).

## R3 — Equipment-group originated batches through the queue (E3.3)
The current single-transaction three-actor chain in `postEquipmentGroupJournal` (verified in 88b7bdaf7 as correctly enforcing distinct-principal selection) is INTERIM by adjudication: originated batches must go through the approval queue as their ONLY approval path. Post-redesign atom: no path exists by which an equipment journal reaches posted status without a queue-visible distinct approval event. The single-transaction chain, if retained as a convenience wrapper, must decompose into the same queue-mediated events — byte-verify no direct-post shortcut survives.

## R4 — Settlement compose-with-disclosure (E3 adoption conditions)
Where settlement approval composes into ledger-batch approval: (1) decision-point disclosure byte-present in the surface; (2) batch record carries machine-readable derivation lineage to the settlement approval event (not prose — a queryable reference); (3) the PR191-era finance gates this lane verified (negativeHandling election governance, reconciliation block, SoD exclusion) survive composition — settlement approval cannot be weakened by becoming a compose input.

## R5 — Reversal symmetry (E4)
Reversal-of-settlement and reversal-of-equipment-journal chains: same prepare→approve→post distinctness as originals. Atom: reversal posting with poster=original-poster chain violations must raise, byte-exercised or code-path-verified.

## R6 — Interim termination (E6.5)
Migration removing or re-scoping the 0267 escrow.post_draft FC inclusion present in the atomic PR or immediate follow-up; terminal enumeration AC-only for preparation (or documented genuine-preparation justification). Interim-becoming-permanent is a named failure mode — absence of the corrective migration is a FAIL atom.

## R7 — Queue read-gate (E6.2)
Negative verification: principal lacking ledger.approve cannot READ the approval queue — fail-closed, not empty-rendered. This is a finance READ surface; cross-contractor financial data exposure through the queue is a finding.

## R8 — Rejection immutability (E6.3)
No edit-path on rejected batches byte-censused; re-preparation creates a NEW batch id with fresh chain. Any UPDATE-to-rejected-batch content path = control-evasion finding.

## R9 — Regression-surveillance continuity
All settlement-engine atoms verified across this campaign (F01/F02/F06/F08 fixture grades, FINDING-2 repair invariants, escrow actor-level SoD at escrow.ts:45) re-verified post-merge with zero drift — the redesign must not perturb the computation plane at all.
