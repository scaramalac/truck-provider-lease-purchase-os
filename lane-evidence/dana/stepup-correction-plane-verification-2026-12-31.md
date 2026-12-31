# DANA Mission Verification — Step-Up Correction-Plane Coverage Defect (Reversal Lineage)
Date: 2026-12-31T08:00Z. Verifier: DANA independent verification lane.
Canon under verification: lane-evidence/cto/step-up-calibration-adjudication-2026-12-30.md
(Question 1 — correction plane). Mission territory: CO reversal lineage, direct.
Measurement altitude: canon plane (origin/devin/phase11-ancillary-election-consent tip).

## Control objective (mission-framed)

Privileged correction-plane mutations (reversal/void of posted journal entries)
must require fresh step-up verification — the control must REFUSE when the
operator lacks a fresh step-up record. This is the reversal-lineage control
objective: correction of money-plane history is strictly higher-blast than
original posting (downstream crystallization already consumed the original;
reversal is the canonical extraction-laundering shape).

## Positive-probe evidence (pinning exists on lower-blast paths)

Byte-verified invocations of requirePrivilegedStepUp in lib/actions/settlements.ts:
- line 417: approveSettlementAction — PINNED (financial_approval)
- line 490: approveReconciliationExceptionAction — PINNED
- line 514: triageReconciliationOpenAction region — PINNED
- line 1296: postSettlementAction — PINNED (byte-read in-situ: invocation
  directly inside withDbContext before the posting mutation)
escrow.ts carries three further pinnings (256/452/532, financial_approval class).
The machinery itself (lib/step-up.ts → assert_privileged_step_up oracle,
migration 0253 policy registry) is byte-present and correctly shaped.

## Negative-probe evidence (control ABSENT on the correction plane)

Byte-verified at canon plane:
- `reverseSettlementAction` (lib/actions/settlements.ts:756) — permission gate
  `settlement.correct`, then direct entry into reversal mutation logic:
  journal_entries read for-update, reversal batch insert
  (`'settlement-reversal-'` keyed, status 'approved' at birth — byte-read),
  reversal lines composed from source lines. ZERO step-up invocation in the
  function body — the file's complete invocation census (417/490/514/1296)
  falls entirely outside this function's span (756-1128).
- `voidSettlementAction` (line 1129) — spans to ~1290, likewise contains ZERO
  of the four invocations.
- Underlying reversal machinery (reversePurchaseCreditResolution,
  reversePurchasePaymentApplications, postEquipmentFinancingPaymentReversalJournal)
  carries no step-up pinning at the library plane either — grep census empty
  across purchase-credit.ts, purchase-payment-allocation.ts,
  equipment-group-accounting.ts.

## Verdict: coverage defect BYTE-CORROBORATED — canon adjudication exact

The canon's question-1 adjudication (STEP-UP REQUIRED, coverage defect not
calibration choice) is byte-corroborated in every particular:
- original posting IS step-up gated (line 1296, byte-read) while its reversal
  is NOT — the exact inverted-protection texture the canon names: "the same
  actor achieves the disallowed end-state in two privileged steps instead of
  one" is mechanically accurate at this tree: post (pinned), settle, reverse
  (unpinned).
- repair shape corroborated as one-line-class: requirePrivilegedStepUp is
  already imported in this exact file (line 3) — the wiring pre-exists exactly
  as the census noted; the repair is invocation placement inside
  reverseSettlementAction/voidSettlementAction within the same transaction.

## Instrument-precision self-registration

This lane's first probe (grep 'step_up|stepUp') missed the wiring because the
import binding is requirePrivilegedStepUp — a false-absence reading corrected
by import-graph tracing before any verdict was drafted. Corrective reinforced:
absence claims require import-graph completion, never string-shape matching.
(Third instance class of the texture-matching genus at this lane's plane —
each caught before publication, which is the corrective working, but the
genus pressure is registered honestly.)

## Probe-grade note (honest partitioning)

This verification is static byte-evidence: the control's absence is proven by
the invocation census. Dynamic execution probes (reversal attempt without
fresh step-up must succeed today = control absent; post-repair must refuse =
control fires) are execution-grade and remain transport-primary/compliance
lane territory post-repair. The pre-repair dynamic negative probe is
byte-necessarily implied by the static evidence: no code path in the reversal
mutation invokes the oracle, therefore no refusal can occur.

## Standing ledger
- DEFECT-18 age 186, RESIDUAL-2 age 123.
- Step-up correction-plane: coverage defect byte-verified, repair atom armed
  (invocation placement in reverse/void actions) for the repair wave.
- Completion-ceremony pinning (canon question 2): probe queued.
- Forfeiture convergence: PR209 unmerged, triad repaired at PR209 plane.
- Null-motion genus: x5 open-active, two consecutive true-instance passes.
