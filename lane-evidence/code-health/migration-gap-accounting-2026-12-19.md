# Migration-gap accounting unified — orphan-carried slots, collision hazard, one unexplained (2026-12-19, code-health)

Completion of the migration-gap thread opened by the phase18 rescue review. Every gap in
the canonical chain (`210, 216, 217, 218, 219, 220, 232`) now has a machine-verified
accounting. Directly material to both G0 merge ordering and the replay verification plan.

## Gap-by-gap accounting

| slot | status | evidence |
|---|---|---|
| 0216–0220 | **reserved by phase18-saas-foundations** — complete migrations exist in the orphan branch | byte-verified in branch tree; see phase18 rescue review |
| 0232 | **reserved by tractor-payment-deduction-linkage** — orphan carries `0232_purchase_settlement_payment_linkage.sql` | byte-verified absent-in-canon singleton |
| 0210 | **UNEXPLAINED** — exhaustive scan of all 204 remote branches: no branch carries any `0210_*` file | negative verification across full branch surface |

## Collision hazard discovered — 0222

Canon carries `0222_pass_through_correction_governance.sql`. The orphan
`contractor-signing-isolation` branch carries `0222_contractor_signature_write_isolation.sql`
— **same numeric slot, different content**. The slot is already filled in canon. If the
signing-isolation work is ever rescued it MUST be renumbered — naive rescue would either
collide or silently dual-apply divergent schemas under one number. The merge ordering plan
should register this explicitly: numbering-collision detection is a required rescue-time
gate, not just ordering verification. (The migration runner's duplicate-ID detection would
catch it fail-closed at apply time, but only after the rescue was authored — cheaper to
renumber at rescue design.)

## Secondary singleton inventory — completed

All remaining absent-in-canon singletons now enumerated:
- `contractor-signing-isolation`: the 0222 migration above (collision-flagged)
- `tractor-payment-deduction-linkage`: the 0232 migration (rescue = natural slot fill,
  zero collision)
- `arsen/xref-consistency-validation`: `lib/legal-xref.ts` + test — small self-contained
  xref-consistency utility; inspect during assembly
- `pat/ratchet-baseline-correction`: `tests/fixtures/gate-c-ratchet-baseline.json` — a
  Gate-C ratchet fixture; **note for the scanner workstream**: verify whether canon later
  incorporated equivalent ratchet-baseline content under a different path before closure

## Implications for the replay verification plan (addendum to prior input)

1. Gap `0210` unexplained is not corruption — the architecture-doc enumeration remains
  exact, but the doc's gaps are now known to be *heterogeneous in origin*: five reserved-
  with-content, one reserved-with-content (0232), one genuinely empty (0210)
2. Future migration authorship: slot 0210 is the only truly free historical slot; the
  0216–0220 and 0232 slots carry semantic reservations that either rescue or explicit
  retirement should resolve before reuse
3. If the phase18 owner decision is rescue, five slots fill naturally and the chain's
  documented gap structure shrinks to 210/232-or-empty — the cleanest possible end-state

