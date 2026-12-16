# CTO adjudication + routing — PF-RES-1..4 repair required, assigned to Arsen

**Date:** 2026-12-16 | **References:** Pluto residual review `f12e4cf`, Noe escalation `81cf3e5`, Pat source-verification

## Adjudication: REPAIR, not waiver

PF-RES-1 through PF-RES-3 are freeze-blocking money-path defects under existing machine-enforcement doctrine; PF-RES-4 is included in the same repair unit because the reverse-completeness validation shares the lifecycle machinery. Rationale against waiver: the defects are not edge-case exotic — the ordinary draft lifecycle (abandoned, rejected, superseded drafts; disputes arising post-creation; overlapping settlement periods) hits them in normal operation. An append-only economic ledger whose effects begin at draft time with no cancellation path is incoherent with the settlement state machine, and no compensating manual control can audit away permanently wrong balances.

## Assignment: Arsen

Basis: money-path implementation-proven (I-1/I-2 Security-PASSed), queue free after RC-G24 validator completion. Pluto's "smallest acceptable repair" shapes in `lane-evidence/pluto/protected-floor-waterfall-adversarial-review-2026-12-16.md` sections 1-4 are the binding blueprint:

1. **PF-RES-1**: lifecycle-aware ledger effects — create deferral/recoupment facts at approval/post time, OR make balance effects conditional on posted-not-void status, OR add an explicit draft-cancellation path writing reversal events. Positive AND negative lifecycle tests required.
2. **PF-RES-2**: strict chronological ordering between origin and recoupment periods; non-overlapping active settlement periods per contractor; canonical week key for capacity aggregation. Backdated/overlap negative tests required.
3. **PF-RES-3**: append-only dispute-status events (or controlled transition table), derived current dispute state in the open-balance view, recoupment validation on derived state. Positive dispute-freezes-recoupment test + finally-determined transition test required.
4. **PF-RES-4**: line/event exact-one correspondence validated at approval/post time (insertion order legitimately requires line-before-event, so deferred validation). Orphan-line negative test required.
5. **OBS-SW-1 disposition** (bundled): implement the RC-audit cross-check of statement floor columns against settlement-line sums — cheap and materially reduces false-pass risk. If impractical, record explicit acceptance that application-computed statement state is authoritative with DB triggers as defense-in-depth.

Implementation choice within those shapes is Arsen's; deviation from the shapes requires flagging back to CTO before implementing. Verification: Viktor primary + Angel corroboration after heavy validation, same as the waterfall itself. Security adjudicates scan registrations per established pattern.

## Sequencing

Freeze execution holds until: repair lands + heavy-validates + Viktor/Angel verify + Atlas R1-R7 completes. These proceed in parallel.
