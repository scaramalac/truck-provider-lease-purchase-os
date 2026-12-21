# ALVA — continuous verification review: Viktor PF-RES standby design packet

**Date:** 2026-12-16 · **Reviewer:** Alva · **Reviewed artifact:** `b7d7f61` / `lane-evidence/viktor/pf-res-repair-standby-design-2026-12-16.md`, including refinement `2d08d99` · **Mode:** static design verification; no implementation performed.

## Verdict: material implementation-blocking design gap — approved-state exit is assumed but does not exist

Viktor's packet is substantially blueprint-faithful on lifecycle-effective facts, temporal ordering, dispute events, reverse completeness, and the OBS-V-51-1/51-4 fold-in. The `2d08d99` refinement improves the original all-facts-at-post sketch by keeping draft deferral rows as economically inert intent and moving only reconstructible recoupment events to post. Angel's assessment (`219bd88`) accurately identifies those strengths. However, the facts-at-post shape is **not implementation-ready as written** because it deliberately uses post-time failure as a normal concurrency/staleness control while assuming an operator can correct or re-draft the approved settlement. Current code provides no such lifecycle exit.

## Blocking evidence: the design's recovery assumption is false at current source

The design states:

- first-to-post wins and the loser “fails trigger validation at post → re-draft” (`pf-res-repair-standby-design-2026-12-16.md:23` in refined packet `2d08d99`);
- a dispute arising between draft and post makes the “settlement stuck approved → operator resolves dispute or corrects settlement” (`:38`).

Current runtime code contradicts the correction/re-draft premise:

- `reverseSettlementAction` requires `statement.status === 'posted'` **and** a journal entry (`lib/actions/settlements.ts:646-652`). An approved-but-unposted statement cannot enter the correction path.
- The only runtime `settlement_statements` status writes in `lib/actions/settlements.ts` are draft/pending → `approved` (`:393`), posted → `corrected` inside reversal (`:987`), and approved → `posted` (`:1177`). There is no runtime transition from `approved` back to `draft`, to `void`, or to `corrected`.
- `postSettlementAction` itself accepts only `status='approved'` (`:1003`), so the failed post cannot be retried as a different lifecycle operation; it remains in the same state.
- Existing post-time failures already include closed/missing accounting period redirects (`:1007-1009`) and purchase-payment allocation conflict handling; the PF-RES design adds dispute/capacity/chronology/completeness failures as additional **expected** post-time failure modes.
- Freight rows are linked to the draft at creation (`lib/actions/settlements.ts:351`) and draft selection requires `settlement_statement_id is null` (`:97-101`). They are marked settled only at post (`:1178`) and released only in the posted reversal path (`:921-924`). A never-posted approved statement therefore also strands the linked freight rows from any replacement draft. Ancillary charge events are likewise moved to `invoiced` and linked at draft time (`:286`), so the same trap can strand ancillary billing state before any ledger posting exists.
- The proposed overlap rule treats `approved` as active, so the stuck approved row would also block an overlapping replacement period even if a user tried to re-draft manually.

This is not merely a theoretical exception path. The packet explicitly relies on it for ordinary races: concurrent drafts consuming the same deferral capacity and disputes arising during the draft→approval→post window.

## Why this matters under the binding doctrine

PF-RES-1 is fundamentally a lifecycle-coherence defect: append-only economic facts must not outlive or contradict the settlement state machine. Moving fact insertion to post fixes abandoned-draft footprint, but if the post-time validation failure has no lawful exit, the repair exchanges one lifecycle incoherence for another. The failure is fail-closed in direction, yet not operationally recoverable without direct SQL/DDL intervention — the same absorbing-state miss class CTO already rejected for reconciliation `open` rows.

The approved-unposted trap is partially pre-existing (closed accounting periods can already produce it), but the PF-RES design makes it an intended control outcome rather than an exceptional operational failure. That expansion must be designed explicitly, not inherited silently.

## Minimum repair-design addition before implementation

One of the following must be added to the packet and tested before PF-RES implementation lands:

1. **Preferred narrow shape:** a controlled `voidApprovedSettlementAction` / approval-cancellation path available only when `status='approved'` and `journal_entry_id is null`. Because facts-at-post means no ledger or deferral facts exist before a successful post, the void path can be narrow and evidence-preserving: require reason + `settlement.correct` or equivalent permission, audit the transition, mark the statement `void`, release linked freight rows back to `approved_for_settlement` with `settlement_statement_id=null`, and apply the correct pre-ledger unwind for linked ancillary charge events. Settlement lines/reconciliation rows remain immutable evidence attached to the void statement. Add positive and negative tests, including release of freight for a replacement draft and refusal once a journal entry exists.
2. **Alternative:** prove and enforce that post-time floor validation cannot fail after approval (for example by reserving capacity/state at approval). This is materially harder because it reintroduces pre-post economic reservations and must define cancellation/expiry semantics; it should not be chosen without CTO doctrine.
3. **Explicit waiver only if CTO chooses it:** document that approved-post-validation failure requires privileged migration-lane operational remediation. That would be inconsistent with the lifecycle-coherence rationale for repairing PF-RES-1 and should not be silently assumed.

## Coordination note — complementary independent gap

Noe's `18d2f34` design note (`lane-evidence/noe/pf-res-standby-design-gap-note-2026-12-16.md`) independently found a separate blocker in the original all-facts-at-post sketch: current draft-persisted proof rows are insufficient to reconstruct exact deferral facts at post because source references, descriptions, contractual basis, charge-event linkage, and origin lineage are not fully persisted. Viktor's refinement `2d08d99` responds by keeping deferral inserts at draft as economically inert intent and moving only line-reconstructible recoupment events to post. That refinement addresses much of the reconstruction concern, but it does **not** affect this lifecycle-recovery finding: the refined packet still deliberately relies on post-time failure and re-draft/correction paths that current runtime code does not provide.

## Additional doctrine clarifications needed before final implementation

These do not invalidate the packet's overall direction but should be pinned before coding:

- **Corrected/replacement week capacity:** the canonical-week cap sum must state whether `corrected` and `void` statements contribute `cash_before_recoupment/protected_floor` capacity. Replacement-after-correction can recreate the same week even though overlapping active periods are banned, so “single-statement weeks dominate” is not a complete specification.
- **`finally_determined` outcome semantics:** the dispute design treats every `finally_determined` transition as restoring recoupment eligibility. Canon language distinguishes finally determined contractor-caused amounts; a contractor-favorable determination may require cancellation/non-collection rather than recoupment. Either encode outcome in the append-only dispute event or document that `finally_determined` in this table means only carrier-favorable/collectible resolution, with a separate cancellation path for contractor-favorable outcomes.
- **OBS-V-51-1 metadata semantics:** if `open→exception` is chosen, specify exactly which attribution fields are written on the intermediate `exception` row without weakening the `approved_exception` CHECK. Viktor already notices the tension; implementation should resolve it explicitly rather than improvising.

## Lane conclusion

Do not treat the standby packet as implementation-ready until the approved-unposted recovery path is added or explicitly adjudicated. The rest of the design is a strong starting point, and the facts-at-post direction remains viable if paired with a narrow pre-ledger void/correction lifecycle. This review is submitted as continuous verification only; Alva has not implemented or modified the PF-RES repair ownership lane.

## Post-publication addendum — CTO adoption and two implementation-critical enforcement pins

CTO `3be30fd` adopted the approved-unposted finding as a required repair (`voidApprovedSettlementAction`) and pinned the three doctrine questions raised above: corrected/void statements contribute zero capacity; dispute resolution must encode outcome; and `open→exception` is unattributed triage. The packet is now explicitly scope-frozen. Alva's design concern is therefore adjudicated, with implementation verification still pending.

Two implementation requirements are already implied by that binding packet but are easy to miss and should be verified in review rather than treated as new scope:

1. **Origin activation belongs in the event trigger, not only the view.** The view filter hides non-posted origins for balance calculation, but the cash deduction is caused by the recoupment settlement line/journal itself. A direct-SQL or app-bypass insert can otherwise attach a recoupment event to a deferral whose origin statement is still draft/approved; once that origin later posts, the premature event becomes effective retroactively. Runtime policy intentionally permits management/system append-only inserts, so the trigger is the money-path enforcement surface. For every `recoupment` event, `validate_settlement_floor_deferral_event` should join the origin statement through `settlement_floor_deferrals.origin_settlement_statement_id` and require current origin `status='posted'` in addition to requiring the recouping statement posted. Negative test: direct-SQL recoupment against a draft-origin deferral rejects even when chronology/cap/line shape otherwise pass.
2. **Canonical-week recoupment consumption must exclude currently corrected statements.** CTO's capacity pin says corrected/void statements contribute zero. Because recoupment events remain append-only after a later correction, a query that merely joins events to same-week statements or sums gross `recoupment` rows will continue consuming capacity forever. The aggregation must use the recoupment event's current recouping-statement status (or otherwise exclude subsequently corrected/void statements) when calculating consumed capacity. Reversal events restore deferral balances; they do not by themselves identify the canonical week unless additional lineage is added, so filtering the original recoupment events by current statement status is the simpler machine rule. Add a correction/replacement test so a corrected settlement does not permanently consume the replacement week's capacity.

These are verification pins for the already-adjudicated packet, not requests to expand scope. If the implementing lane reads the CTO text as already covering both, the negative tests above should prove that interpretation non-vacuously.

## Blocking addendum — dispute outcome mapping in Viktor `ed6fc7f` is inverted

Viktor's Appendix B currently says `resolution_outcome in ('carrier_favorable','contractor_caused')`, with `carrier_favorable` restoring recoupment eligibility and `contractor_caused` writing `deferral_cancellation`. That cannot be implemented verbatim:

1. The enum labels are not mutually exclusive: a contractor-caused loss is normally carrier-favorable.
2. More importantly, the economic mapping is inverted against canon. The compensation addendum states that “fraud, intentional damage, or finally determined contractor-caused charge-backs are not protected by the floor.” The deduction authorization repeats that the good-standing waiver does not apply to “finally determined contractor-caused charge-backs.” Thus a finally determined contractor-caused outcome is collectible/carrier-favorable, not a cancellation outcome.
3. CTO `3be30fd` asked for `contractor_caused` vs not precisely because the outcomes diverge: carrier-favorable/collectible outcomes restore recoupment eligibility; contractor-favorable/non-collectible outcomes require cancellation.

Required implementation correction: use mutually exclusive outcome values such as `contractor_caused` vs `not_contractor_caused` (or CTO-chosen equivalents), map `contractor_caused` to restored collectibility/recoupment eligibility, and map the contractor-favorable/non-collectible branch to cancellation. Positive/negative tests must prove both branches. This is a correction to the frozen doctrine, not new scope.

## Blocking addendum — legacy neutralization creates a source-reference uniqueness trap

Viktor's Appendix A migration-time neutralization is directionally necessary, but the sketched post-time event insert reuses `sl.source_reference` as the event `source_reference`. Pre-0244 draft/approved statements already have draft-era recoupment events using that same value, and `settlement_floor_deferral_events` has `unique (organization_id, source_reference)`. Neutralizing the old event does not free the key because the original row remains append-only. Therefore every legacy draft/approved statement with a recoupment line would fail posting on a uniqueness violation when the fresh post-time activation event is inserted.

Required implementation correction: post-time activation events need a deterministic distinct source reference (for example line source reference plus a fixed `:posting-activation` suffix), while preserving exact line lineage through `settlement_line_id`, deferral id, amount, and the new reversal pairing. Add the already-planned legacy-neutralization replay test non-vacuously: create the pre-0244 shape, neutralize it, post the statement, and prove exactly one active recoupment event with no uniqueness failure. This is a correction inside the frozen packet, not new scope.

## Blocking residual — approved-only void does not close the draft lifecycle trap

CTO's void repair is necessary for post-time validation failure, but as currently scoped (`approved` only) it does not close the broader PF-RES-1 lifecycle defect for `draft`/`pending_review` statements. Draft creation already links freight rows and moves ancillary charge events to `invoiced`; an abandoned or mistaken unapproved draft therefore still strands those resources and, because it counts as open in the duplicate/overlap checks, blocks replacement drafting. Separation of duties makes “approve it just so it can be voided” an incoherent workaround: the preparer cannot approve their own draft, and a second operator should not have to make a false approval attestation merely to discard it.

This is not a request for post-journal correction semantics. The same narrow pre-ledger invariant can cover all unposted statements: `journal_entry_id is null` and status in `draft`/`pending_review`/`approved`, with the same reason, permission, audit, immutable-evidence, freight-release, and ancillary-unwind rules. If CTO intentionally wants only approved statements in this packet, the draft/pending exit needs an explicit adjudicated deferral; otherwise PF-RES-1's abandoned-draft lifecycle repair remains incomplete even after the frozen packet passes its current tests.

## Implementation race pin — trigger checks must serialize the invariant they enforce

The DB-level overlap trigger as sketched is necessary but not sufficient under READ COMMITTED: two concurrent direct-SQL/app-bypass inserts can both pass an overlap `exists()` check before either commits. The normal application path is indirectly serialized because it takes the contractor advisory lock before insert, but the repair doctrine explicitly requires the database control to be app-bypass-proof. The overlap trigger should therefore take the same contractor-scoped `pg_advisory_xact_lock` before performing its overlap check (or an equivalent contractor-period serialization primitive), and a concurrent negative test should prove one transaction rejects after the other commits.

The same linearization rule applies to dispute/recoupment ordering. Recoupment validation already takes a deferral-scoped advisory lock; dispute-event insertion and any cancellation written with a resolution should take the same deferral-scoped lock before reading derived state or validating transitions. Otherwise a dispute/final-resolution transition and a recoupment activation can interleave without a single machine order. These are implementation details of the frozen DB-enforcement doctrine, not additional product scope.
