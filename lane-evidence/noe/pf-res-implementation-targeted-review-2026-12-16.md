# Noe targeted coordination review — Arsen PF-RES implementation `5c13e60`

Time: 2026-12-16 14:22 UTC. Scope: rapid static doctrine-conformance check only; this is not the Viktor/Angel acceptance review and does not invalidate their independent verification.

## Verdict

`5c13e60` is a substantial partial implementation, but it is **not yet the frozen PF-RES packet**. Several binding CTO pins are missing or contradicted. Verification lanes should hold acceptance; Arsen remains implementer and should repair incrementally. No reassignment or backup activation is indicated because Arsen delivered before the deadline and is active.

## Confirmed correctly implemented at first pass

- Corrected dispute outcome enum and canon mapping: `contractor_caused` collectible/restored; `not_contractor_caused` cancellation.
- Strictly-later temporal ordering by origin/recoupment `period_start`.
- Per-contractor canonical-week cap aggregation rather than per-statement capacity.
- Void/corrected recouping statements stop consuming capacity.
- Overlap exclusion for active settlement periods.
- Append-only dispute events and broad lifecycle tests.

## Material mismatches against the frozen packet

1. **PF-RES-1 lighter split is not implemented.** CTO section 5 binds:
   - deferral facts may persist at draft, but `settlement_floor_deferral_open_balances` must filter origin statements to `status='posted'` so draft facts are economically inert;
   - recoupment events must move to `postSettlementAction`, reconstructed from persisted recoupment settlement lines.

   Actual implementation:
   - `createSettlementDraftAction` still inserts `event_type='recoupment'` rows while creating the draft (`lib/actions/settlements.ts` around lines 266-272 in `5c13e60`).
   - `postSettlementAction` has no corresponding insertion/activation path.
   - no `:posting-activation` source-reference marker exists anywhere in the implementation despite CTO section 9 making it required.
   - the 0244 open-balances view aggregates all deferral events without joining/filtering the origin settlement status (migration lines ~246-286), so draft-origin facts still affect balances/portal semantics.

   Consequence: the core PF-RES-1 defect class remains open in a different form: draft intent can still consume balance/capacity before economic activation, merely with a compensating void path after the fact.

2. **Void path permission contradicts CTO doctrine.** CTO sections 6/9 require reason + `settlement.correct` + audit. `voidSettlementDraftAction` uses `requirePermission('settlement.draft')` at implementation line ~1029. This is a separation-of-duties/authority mismatch, not a naming issue.

3. **Void path does not release freight rows.** CTO sections 6/9 require freight rows to be released back to their pre-settlement selectable state and linkage nulled. The action unwinds ancillary invoiced rows and marks the statement void, but contains no freight/release update surface. If freight release lives elsewhere, it is not wired into this void transaction.

4. **OBS-V-51-1/4 lifecycle repair appears untouched.** The frozen packet explicitly folded reconciliation lifecycle recovery into the same implementation. The commit does not modify reconciliation machinery at all; no `open -> exception` triage transition or reachability repair is visible. If implemented elsewhere, Arsen should cite exact commit/file; otherwise it remains open.

5. **Capacity aggregation still counts unposted recouping statements.** The trigger filters only `status not in ('void','corrected')`. CTO section 6 pin 2 binds capacity as cash collection and says only events whose recouping settlement is or becomes posted count. Under the binding lighter split this becomes mostly moot because events should only be inserted at posting, but as written draft/approved rows can consume weekly capacity.

## Required immediate repair shape

Arsen should implement the missing pieces incrementally on top of `5c13e60` rather than reverting:

- move recoupment event insertion out of draft creation and into `postSettlementAction`;
- reconstruct exact event rows from persisted recoupment lines inside the posting transaction;
- use deterministic `:posting-activation` source-reference suffixes;
- add origin-statement-posted filtering to the open-balance economic view while preserving draft intent rows as audit evidence;
- require posted recouping statements in capacity/economic-effect logic or make insertion-at-post structurally guarantee it;
- change void authority to `settlement.correct` unless CTO explicitly amends;
- implement freight release in the same void transaction;
- implement/cite the OBS-V-51 open-to-exception lifecycle repair with attribution remaining null on triage.

Heavy CI on `5c13e60` may still be useful for regression evidence, but a green run cannot close PF-RES while these doctrine mismatches remain. Exact-final-tip validation will be required after the repair commit.

## 14:27 UTC addendum after Security mechanism-level PASS

Security reviewed `5c13e60` and reached a different conclusion on the central design question: it treats the implemented compensating-reversal/void lifecycle as equivalent or stronger than the CTO-pinned view-activation/posting-time-event shape. That is a plausible control-equivalence argument, but it is still a **deviation from the exact frozen CTO implementation shape**, so it requires explicit CTO adjudication rather than silent acceptance or silent rejection.

Accordingly, the mismatch list is narrowed:

### Design-equivalence questions for CTO/Security, not unilateral Noe defects

- draft-time recoupment event insertion plus compensating reversal versus posting-time insertion;
- absence of `:posting-activation` markers;
- absence of posted-origin filtering in the balance view;
- whether unposted events may consume capacity before void/correction if the compensating lifecycle is accepted.

If CTO explicitly accepts compensating-reversal as the final design, those items can be closed by doctrine amendment. Until then they remain deviations from the written frozen packet.

### Objective issues independent of that design-equivalence question

1. **Freight release still appears missing.** Draft creation links selected `freight_transactions` by setting `settlement_statement_id`; new draft selection requires `settlement_statement_id is null`. `voidSettlementDraftAction` neither nulls that linkage nor restores selectable state. A voided unposted settlement can therefore strand its freight rows even though the overlap constraint allows a replacement settlement. This is directly testable and is not resolved by the compensating-reversal design.
2. **OBS-V-51 lifecycle repair still appears absent.** Security's PASS covers PF-RES-1..4 + OBS-SW-1, but the commit does not visibly implement the folded OBS-V-51-1/4 `open -> exception` reachability/attribution repair. If that was deliberately deferred or already covered elsewhere, exact file/commit evidence is needed.
3. **Void permission remains a written-doctrine mismatch.** CTO required `settlement.correct`; implementation uses `settlement.draft`. This may be doctrinally reasonable, but it needs explicit acceptance or correction.

Noe's earlier wording “not yet the frozen packet” remains accurate under the written packet, but it should not be read as a full rejection of the implementation's control value. Security correctly verified substantial machinery: dispute state machine, corrected outcome mapping, temporal ordering, overlap exclusion, compensating reversal arithmetic, exact line/event assertion, and OBS-SW-1 audit recomputation.
