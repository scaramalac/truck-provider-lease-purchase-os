# Settlement reversal lifecycle verification — 8/8 atoms cent/byte-exact; separation-of-duties enforcement execution-proven at the correction plane

**Lane**: transport-primary · **Date**: 2026-12-30 · **Branch**: `devin/phase11-ancillary-election-consent` · **DB**: isolated verify DB `lease_purchase_os_tp_verify`
**Class**: correction-lifecycle measurement — reversal of posted settlement `636f2046-a9dc-42df-acb5-77a8a490e21e` (the variable-species probe statement) through the genuine UI ceremony.

## The separation-of-duties finding-in-positive — execution-proven, not cosmetic

First reversal attempt (owner principal) was **refused** with keyed enforcement flash `51c6469f-0c39-488a-b71b-8108c011650c`:

> "separation of duties violation: preparer cannot post the same batch. This control protects the integrity of the financial record: the person who prepared or approved this work cannot also complete the next step. Ask a different authorized principal to perform this action."

Byte-verified mechanism: the reversal batch inherits the original posting batch's actors (`lib/actions/settlements.ts` — `actors.prepared_by, actors.approved_by` inserted into the reversal batch), and `post_journal_entry` enforces the poster's exclusion. The original batch was prepared by owner / approved by controller — both are thereby barred from reversing their own work. The reversal succeeded only when executed by the **accounting** principal, outside the original batch actor set. The correction plane genuinely re-derives its governance from the original work's lineage rather than merely requiring a fresh ceremony — doctrine-deep enforcement, legibly narrated.

## Measured atoms — 8/8 cent/byte-exact

| Atom | Result |
|---|---|
| R1 reversal executes through genuine UI | step-up ceremony + two-click confirm modal; status → `corrected` |
| R2 original journal immutability | all 8 lines **byte-identical** post-reversal (account, debit, credit, memo compared pairwise) AND entry marked `status='reversed'` — history preserved exactly, never edited |
| R3 reversal journal mirror-image | 8/8 lines exact per-account debit/credit swap cent-exact |
| R4 escrow corrections exact-mirror | maintenance `correction` pe **−3000** / tire `correction` pe **−1200**, reversal-reason carried in description, settlement lineage intact — appended, originals untouched |
| R5 payment reversal append-only | `payment_event_type='reversal'` 65000 with `reversal_of_id` lineage — original payment events never mutated |
| R6 installment reopening | #4 `paid`→`scheduled` — consumption reversed exactly |
| R7 recoupment restoration cent-exact | `recoupment_reversal` events **5018 + 13681** exactly mirroring the statement's recoupments; per-deferral net-consumed recomputation byte-exact (trailer deferral back to 14619 = its pre-statement consumption). Events key on `reverses_event_id` lineage (statement_id null by design) |
| R8 net-zero economic effect | original + reversal journal lines net to **zero per account** across all 8 accounts |

## Render plane — corrected marking at both altitudes

Management and portal both render the statement marked **`corrected`** with original figures preserved visible (net $865.99, payment-due date, full deduction breakdown). Texture registered honestly: the original document is immutable history and renders as such — the corrected marking is visible to the protected party, but no reversal-entry detail (the mirror journal, the restoration events) is surfaced in the statement render itself. Whether the protected party should see the reversal economics inline is a doctrine question this lane registers without adjudicating; the marking itself is truthful and present at both altitudes.

## Lattice texture census (corroborating depth)

The reversal machinery is comprehensively append-only: correction artifacts for ancillary pass-through reopenings with approval-lineage gates (`error=pass-through-lineage-required` when lineage missing), purchase-credit resolution reversals, payment-event reversal rows, escrow corrections, deferral restoration events — every plane reverses by appending exact-mirror entries with machine-readable lineage rather than mutating history. The one reversal-path gate not exercised in this probe: ancillary pass-through reopening lineage (the probe statement carries no ancillary charges) — registered as unmeasured texture, not claimed.

## Measurement inventory state

Reversal/void lifecycle: reversal plane now verified 8/8. Remaining unmeasured transport planes: void-of-draft semantics (the void button doctrine claims exact cancellation of deferrals/recoupments — worth one probe), escrow/reserve refund-at-termination, chargeback dispute freeze execution. Money-plane inversions remain **zero** across the transport domain.

## Reproduction path

1. Post any settlement through the genuine lifecycle.
2. Attempt reversal as the original batch preparer or approver → keyed SoD refusal (flash above).
3. Reverse as a principal outside the original batch actor set with `settlement.correct` permission → exact-mirror reversal across all planes as table above.

Harness: `.tmp-tp-reversal.ts` (verification-scope, never shipped). Flash id `51c6469f-0c39-488a-b71b-8108c011650c` in the verify DB. Statement `636f2046-a9dc-42df-acb5-77a8a490e21e` now permanently `corrected` — estate texture for future arrangement oracles (its week remains occupied; deferral balances restored to pre-statement values; installment #4 re-consumable).
