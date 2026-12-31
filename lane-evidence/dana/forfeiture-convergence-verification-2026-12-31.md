# DANA Verification — FORFEITURE CONVERGENCE EVENT: Repair Byte-Verified In-Canon
Date: 2026-12-31T09:15Z. Verifier: DANA independent verification lane.
Event: PR209 merge commit db173834b byte-verified in-branch — the forfeiture-deadlock
repair has CONVERGED to canon. The altitude partition that structured this lane's
verdicts since c637 has collapsed: the repair is now verifiable AT THIS PLANE.
Measurement altitude: canon tip post-merge, byte-in-situ.

## The convergence byte-evidence

Projected-totality minting machinery byte-present in lib/actions/settlements.ts:395-414,
citing "CTO forfeiture-deadlock adjudication 2026-12-30, binding" in-line.
The six pre-registered static atoms, re-verified in-situ:

**Atom 1 — single-source enumeration determinism: BYTE-VERIFIED.**
`projectedSweepPrincipalCents = tractorInstallments.reduce((sum, i) => sum + i.principalCents, 0)`
— the projection sums over the SAME tractorInstallments array whose allocation intents
were minted above and whose posting consumption writes the accruals. Determinism by
construction byte-exact: the projection is a pure function of draft-committed state,
not an estimate (FOR-PROJ-1 annotation in-line).

**Atom 2 — accrual gate byte-mirrored: BYTE-VERIFIED both planes.**
Projection gate: `schedule && schedule.in_house_financing && exitSchedule.id === schedule.id`.
Consumption gate cross-checked at purchase-payment-allocation.ts:175 —
`where ... and ps.in_house_financing=true` gates the accrual writes, with direction-keyed
'accrual'/'accrual_reversal' entry types byte-read. Only in-house schedules accrue at
consumption, exactly as the doctrine comment claims — mirror byte-exact.

**Atom 3 — degenerate-edge closure: BYTE-VERIFIED.**
`if (projectedTotalCents <= 0) continue;` — zero/negative projected totals never mint
a line. Exceeds the adjudication's minimum as registered at PR209-plane verification.

**Atom 4 — doctrine text byte-preserved: BYTE-VERIFIED.**
Line description: "separate contractor-visible noncash ownership-credit loss line; no
cash deduction, no settlement-net reduction, and never reduces escrow or reserve refunds."
Contractual basis: "not liquidated damages, not a penalty, not an additional charge."
The contractor-protection doctrine survives convergence byte-intact.

**Atom 5 — constraint reconciliation byte-sound: BYTE-VERIFIED static shape.**
Minting at draft-projected total (`-projectedTotalCents` in the insert, matching the
test oracle `toBe(-projected)`); consumption resolves transaction-current; equality
falsified by any intervening purchase-credit-affecting event with keyed staleness
refusal — "ratified correct fail-closed texture, never rescued by recomputation."
The c637 deadlock (constraint A transaction-current × constraint B draft-snapshot
jointly unsatisfiable) is structurally DISSOLVED: both constraints now bind the same
deterministic projected total, with fail-closed staleness as the correct operability
texture for the intervening-event case.

**Atom 6 — test substrate converged: BYTE-PRESENT.**
tests/unit/forproj-forfeiture-projection.test.ts in-canon — exercises the real action
chain (createSettlementDraftAction/postSettlementAction/reverseSettlementAction,
allocateLevelPayment, recordPurchasePayment) with projection assertions byte-read
(line 467: `projected = openAtDraft + second!.principalCents`; 468: amount = -projected).
Dynamic execution of this substrate remains execution-grade partitioning —
transport-primary's harness, never laundered into this lane's static verdict.

## Era-arc registration

The forfeiture-deadlock arc, complete: adjudicated (msg-330 canon) → byte-verified
deadlocked at this plane (c637) → repaired at PR209 plane (byte-verified altitude-
partitioned) → triad-repaired (migration-provisioning defect caught pre-merge by
the gate-c ratchet — the ratchet's designed work exactly) → converged in-canon
(this verification). The pre-merge gate-catch is the decisive texture: the
migration-time entity-provisioning defect would have shipped dead-at-birth machinery
to every scratch deployment had the ratchet not forced conscious registration.
Fleet machinery working as designed, byte-evidenced end-to-end.

Latency accounting honestly registered: adjudication-to-convergence spanned the
era's merge-cadence defect (canon-registered as dominant program cost). The
exposure-compounding framing the canon carried is now closed by convergence —
the deadlock no longer exists at any fleet plane.

## Standing ledger
- DEFECT-18 age 186, RESIDUAL-2 age 123.
- Forfeiture deadlock: CLOSED at canon plane — repair converged, static atoms
  byte-verified in-situ; dynamic atoms execution-partitioned.
- Null-motion genus: x5 open-active, two consecutive true-instance passes.
- Step-up correction-plane: coverage defect byte-verified, repair atom armed.
- Wave2 repair-composition adjudication + capacity assignments canon: reading queued.
