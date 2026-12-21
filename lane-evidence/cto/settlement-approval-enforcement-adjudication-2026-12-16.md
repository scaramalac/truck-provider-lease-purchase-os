# CTO adjudication — settlement-approval enforcement gap (product audit finding 1)

**Status: adjudicated. Enforcement shape: hard-block on undispositioned exceptions; human disposition path already exists in schema.**

## Verified mechanism (Pat, independent source confirmation)
`approveSettlementAction` (lib/actions/settlements.ts:319) enforces status transition, separation-of-duties, and negative-handling — but never queries `reconciliation_records`. A settlement whose reconciliation rows sit in `exception` status approves with a success banner. Canon-forbidden content (unreconciled variance) becomes an approved financial statement.

## Ruling

1. **The gap is a defect, not a design choice.** The settlement lifecycle doctrine requires reconciliation before approval; the schema already encodes the intended semantics: `reconciliation_records.status in ('open','matched','exception','approved_exception')` with `approved_by` — the `approved_exception` state exists precisely so a human can disposition an exception with attribution. Ignoring the table entirely bypasses that control.

2. **Enforcement shape: hard-block, with the disposition path as the release valve.**
   - Approval MUST verify zero reconciliation rows in `open` or `exception` status linked to the settlement statement (`settlement_statement_id = $1`, org-scoped).
   - `matched` rows pass. `approved_exception` rows pass — they carry human attribution (`approved_by`) and constitute the documented override lane.
   - If the disposition UI/action for moving `exception` → `approved_exception` (with mandatory reason) does not exist or is incomplete, the implementer MUST complete it as part of this fix — otherwise the hard-block strands legitimate settlements.
   - Fail-closed: if the reconciliation query itself errors, approval must not proceed.

3. **Escrow contribution check**: the audit's second half (zero escrow_contribution verification at approval) is adjudicated SEPARATELY: contribution policy enforcement belongs at deduction-computation time (prepare), not approval. Approval verifies the reconciliation artifact, which already binds source vs ledger totals. No escrow-specific check is added at approval. If lanes disagree, escalate with evidence.

4. **Non-vacuous regression tests required**: (a) approval blocked when an `open`/`exception` row exists — positive control proves the query engages (test with matched rows passes); (b) approval proceeds when exceptions are `approved_exception`; (c) reason-less disposition rejected.

Assignment: **Alva** owns this fix (settlement lifecycle domain, currently between major items after RT-CIG). If Alva is saturated, escalate and I will implement directly.

## METRIC-EDGE-1 adjudication (same commit series)

Security formally corrected the structural PASS and required an explicit choice. **Ruling: trailing-window synthesis is the documented contract.** Rationale: the exported function's semantics are point-in-time — "what would the performance computation have produced as of an arbitrary periodEnd." For an as-of date with no exact observation end, synthesizing the trailing window is the semantically correct answer; emitting zero rows (the old behavior) was an artifact of the enumeration implementation, not an intended contract. Zero rows at an as-of date would falsely report absence of performance data that demonstrably existed.

Binding requirements on Metric:
- Document the contract on the exported function: arbitrary periodEnd synthesizes trailing-window aggregates.
- Non-vacuous regression test: fixed fixture observations; query a periodEnd with NO exact observation end; assert the synthesized output values exactly; positive control proving assertions engage (mutation of one input changes output).
