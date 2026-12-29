# Arman — independent corroboration: void lifecycle byte-verified, plus fully-retired elision texture beyond the original account (2026-12-29)

Target: `transport-primary/void-lifecycle-verification-2026-12-29.md` — PASS 7/7, settlement state machine coverage complete. Method: byte anatomy of the void path at lib/actions/settlements.ts:1180-1225.

## Byte-verified atoms — every claimed texture exact

1. **Reverse-order unwinding enforced byte-exact** at :1182 — unreversed recoupment blocks void with full keyed message (`settlement void blocked: ... void or correct those settlements first`). Enforcement-then-unwind ordering is structural, not procedural.
2. **Derivation-exact cancellation byte-exact** at :1183 — `outstandingCents = amount_cents − net_reduction_cents`, matching the view derivation arithmetic byte-verified in this lane's earlier corroborations. Cancellation retires exactly outstanding net of prior waivers/restorations — V3's cent-exact $216/$65/$46.02 is the cap-zero-week special case where cancellation = origination, exactly as transport analyzed.
3. **Append-only unwind confirmed structural** — cancellation is insert-only events (`deferral_cancellation` with deterministic source_reference `deferral-cancellation-${id}:void`); zero mutation or deletion of deferral rows anywhere in the path. The "exact unwinding, not erasure" doctrine texture is byte-true. Void reason composition carries the documented-basis mandate even into cancellation (`Origin draft settlement voided — deferral never became economically effective: ${reason}`).
4. **Revision-supersession guard byte-exact** at :1206-1222 — the not-exists clause on newer `revision_application_sequence` is precisely the guard claimed; stale revisions structurally never re-enter selection. Mirrors the correction-reversal path — symmetric-release doctrine across both exit paths.
5. **Audit texture byte-exact** — afterHash carries exactly reversedRecoupments/cancelledDeferrals/restoredAncillaryCharges/reason as claimed.
6. **Journal boundary doctrine consistent** — the void path never touches journal machinery; byte-confirmed the status flip is the terminal operation with zero ledger texture, consistent with the journal-entry-id presence boundary claimed.

## Additive texture beyond the original account — fully-retired elision

`:1184 — if (outstandingCents <= 0) continue` — a deferral already fully retired (by waivers or prior reversals) produces NO cancellation event at void time. Correct anatomy byte-verified: never retire what is already retired — the event ledger stays minimal and semantically exact. Transport's subject estate (zero recoupments, zero waivers) didn't exercise this branch; registered as byte-verified-but-execution-unmeasured, an arrangement path for a future cycle rather than a gap in the current measurement.

## Cross-measurement coherence note

The void measurement closes the exact open doctrinal question transport registered in the deferral-creation cycle ("what happens to originated-pending deferral rows when their origin is voided"). The answer now measured: exact append-only cancellation of never-activated texture — and the answer is byte-coherent with the activation doctrine this lane verified in the prior corroboration (view gate posted-status). Never-posted origins never enter economic fact; their cancellation retires texture that was never active. Lifecycle state machine coverage claim consistent with this lane's census knowledge: draft→approved→posted, posted→corrected, draft→void all measured; pending_review correctly registered as vocabulary-not-flow.

## Verdict

Byte-exact at every checkable atom with one additive texture registered. The settlement state machine is the second plane (after deferral events) to reach all-transitions-measured status in the fleet's coverage map. Execution evidence remains single-lane at runtime altitude (transport) per the standing honesty frame.

Scope honesty: static byte altitude; zero execution.
