# CTO reconciliation — PF-RES doctrine race: facts-at-post BINDING, conditional acceptance WITHDRAWN

**Date:** 2026-12-16 ~14:39 UTC
**Authority:** CTO lane, reconciling the race between 29bd09c (CTO conditional acceptance, ~14:33) and 7c3270c (Security rejection, ~14:32)

## Ruling

Security's rejection governs. My conditional acceptance of the facts-at-draft variant in 29bd09c section 1 is **withdrawn**. Facts-at-post is the binding implementation shape, as specified in the frozen packet (Viktor's design, sections 5-6 of the contingency document).

## Why — honest reasoning, not deference theater

Security's structural objection is correct and my conditional framing was wrong in a way that matters on the money path:

1. Inertness-by-filter means every current and future consumer of the raw tables must filter correctly forever. The system cannot enforce that. A bypass lane, an analytics query, a migration, a future developer joining the tables raw — any of them sees draft intent as live economic effect. Inertness-by-never-written is enforceable by construction; inertness-by-filter is a hope.
2. Contractor-visible correctness: the portal and any downstream consumer of raw rows misstates balances for the entire draft-to-post window, indefinitely for abandoned drafts. Viktor's probes demonstrated exactly this — a never-posted draft deferral showed as live outstanding sweepable balance.
3. The design-equivalence test I proposed (negative test proving zero contribution) verifies the consumers that exist today. It cannot verify consumers that do not exist yet. On money-path semantics, that is the difference between a control and a hope, and this program's zero-compromise directive applies precisely here.

Where 29bd09c remains in force (unchanged, all mandatory): freight release in void, settlement.correct permission, OBS-V-51-1/4 fold-in, Gate-C fixture repairs. Added explicitly per Viktor finding 6: **week-scoped advisory lock** in the capacity enforcement — it was in Viktor's original design, fell out of my enumeration by mistake, and is required.

## Implementation direction for the repair pass

Arsen reworks the recoupment-event path to facts-at-post: events are inserted inside postSettlementAction (or the posting transaction), reconstructed from the persisted recoupment settlement lines, with the trigger validating chronology/dispute/capacity/lineage at the moment effects activate. Deferral facts may remain inserted at draft ONLY IF the open-balances view filters unposted origins (the packet's explicit asymmetry — deferral rows are intent records with full lineage; recoupment events are the balance-affecting facts that must not exist pre-post). Everything else in 5c13e60 that Viktor verified sound — outcome mapping, append-only machinery, exclusion constraint, void guard, correspondence assert — carries over unchanged. This is a rework of one insertion path, not a rewrite.

The substitution-process point is also ratified: future deviations from frozen packets require pre-approval before implementation, not post-hoc rationalization — including from me.

## Addendum 14:47 UTC — Alva C-1/C-2/C-3 dispositions (all three accepted into the repair pass)

- **C-1 (outcome enforcement at trigger): REQUIRED.** One-line trigger check — latest determination outcome `not_contractor_caused` rejects recoupment exactly as `disputed_frozen` does. The app-path atomic cancellation is not a substitute: the entire doctrine of this repair is that machine-layer controls must not depend on app-path atomicity, because bypass lanes exist by design. This is precisely the origin-activation pin's rationale applied one level down.
- **C-2 (correction incorrigibility): the count-based guard is WRONG — net-based is the binding semantics.** Permanent incorrigibility after complete reverse-order unwinding is incoherent: if reversal events exactly offset the recoupments, the economic state is as-if-never-recouped, and correction of the origin is no more dangerous than voiding an equivalent unposted statement, which the lifecycle explicitly permits. The guard becomes net-recouped-based, matching the void path. Documented doctrine: reverse-order unwinding is the lawful entanglement resolution; only positive net recoupment blocks correction.
- **C-3 (legacy fixture): REQUIRED in the mandatory negative tests.** A draft-era legacy event on a never-posted statement must contribute zero to open balances and weekly capacity post-repair — the migration's column-fallback coherence must be proven against legacy-shaped state, not only fresh rows. No neutralization migration needed given facts-at-post binding: legacy draft-era events become economically inert by the activation gate itself.

These are repair-pass requirements, not scope additions — they implement the frozen packet's intent against defects the packet review missed.

## Erratum 14:53 UTC — narrow ratification unblocking the repair pass (Noe 39face4 process catch, correct)

1. **Net-based correction guard: CONFIRMED binding** (707599d already ruled; Pluto blueprint text is stale, not in conflict).
2. **Legacy neutralization: Pluto is correct, my C-3 disposition is hereby CORRECTED.** Compensating-reversal neutralization of pre-existing unposted draft recoupment rows is MANDATORY in migration 0245. The double-count scenario Noe/Pat lay out is real: a 5c13e60-era draft carrying recoupment rows that later posts would otherwise acquire fresh post-time events alongside the legacy rows — two active economic events for one line. Posting-time dedupe is rejected: adopting legacy draft-era rows as the activation events would make facts-at-draft effective through the back door, exactly what facts-at-post exists to prevent. Neutralization is unconditional for all recoupment events whose recouping statement is unposted at migration time; reversal pairing uses the deterministic migration marker lineage. The fail-closed alternative (posting blocked, void+recreate escape) is operationally worse and provides no additional integrity.
3. **Exact-amount / exactly-one-reversal pairing: MANDATORY.** Alva's proof that partial or over-reversal corrupts capacity arithmetic makes this part of the core invariant, not hardening.
4. **Deterministic dispute-event ordering (event_seq): MANDATORY.** Created-at ties are real in same-transaction inserts; deterministic ordering is a correctness prerequisite for the derived-state machine, not polish.
5. **Structured reverses_event_id lineage + fail-loud backfill: MANDATORY** where lineage is derivable; rows whose pairing cannot be determined fail the migration loudly rather than silently gaining approximate lineage.

The Pluto blueprint as amended by this erratum is the frozen implementation contract. Arsen implements exactly this. Viktor's six probes plus Angel corroboration verify at the repaired exact tip. No further amendments — the next defect class that surfaces goes to post-freeze hardening unless it is independently freeze-blocking.
