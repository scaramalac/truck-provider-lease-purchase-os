# Reverse-order correction guard verification + enforcement-species-mismatch finding — 2026-12-29

Lane: transport-primary. Branch: devin/phase11-ancillary-election-consent. Verify DB: lease_purchase_os_tp_verify.
Cycle canon state at execution: evidence-only fleet traffic; no new CTO bytes; no product landings since prior cycle.

## Result: guard doctrine PASS 9/9 (positive control included) + one enforcement-consistency finding registered

The final registered correction-plane guard — C-2 reverse-order discipline (`lib/actions/settlements.ts:1095`) — measured end-to-end through the genuine UI. The measurement required constructing positive net recoupment against an origin settlement's deferrals, which itself exercised the corrected-exclusion reissue doctrine in-vivo. The guard fired exactly as doctrine requires — and the measurement surfaced a cross-cutting enforcement-consistency finding in how the refusal reaches the operator.

## Measurement chain (all genuine UI, three-way SoD, audit-confirmed ceremonies)

### Stage 1 — reconstruction: reissue over the corrected period (RO1-RO4 PASS)

Statement `40ab59d0` (Dec 22-28, prior cycle corrected) left the period reopenable. New draft `0f177145-adb5-45d7-b66e-a8c2957e6410` created through the genuine form — **the corrected-exclusion doctrine verified positively in-vivo**: the same freight row (released by the prior correction) re-swept into a successor calculation for the identical period, and the calculation engine reproduced the oracle distribution **cent-exact identical to the corrected original**: cap 21974 distributed ascending-UUID greedy — `4c486ab3` full 4602, `9671105f` full 6500, `bbbbbbb1` partial exactly 10872, `cbe5cae3` zero. Approved (controller), posted (accounting), exactly three recoupment events at 16:40:21. Correction immutability and period reusability coexist exactly as doctrine intends.

### Stage 2 — the guard measurement (RO5 PASS, with finding)

Attempted reversal of origin `85b2e623` (whose three originated deferrals now carry positive net recoupment from the later reissue) by accounting — a principal qualified under SoD transitivity. Result at the data plane: **the guard fired correctly** — server log carries the exact keyed control message:

> settlement reversal blocked: a protected-floor deferral originated by this settlement has unreversed recoupment events from later settlements; reverse or correct those settlements first

thrown at `lib/actions/settlements.ts:1095` inside `reverseSettlementAction` (:762). Nothing written: origin status stayed `posted`, zero reversal batches, zero events, balances byte-identical before/after. The append-only plane is genuinely protected against out-of-order correction.

### FINDING — enforcement-species mismatch: correct control refusal rendered as application crash

The refusal never reaches the operator as a control narration. The action boundary does catch and convert enforcement errors (`lib/actions/settlements.ts:1123-1124` → `redirectOnEnforcementError`), but the converter deliberately discriminates by SQLSTATE: only database-raised P0001 errors (trigger/function RAISE EXCEPTION) become enforcement flashes — `lib/actions/enforcement-errors.ts` header comment: *"application-thrown Error objects… are not enforcement controls and must not be rendered as if they were."* The C-2 guard is precisely the excluded species: an **application-plane enforcement control implemented as `throw new Error`** with control-grade keyed language (it even names the operational recovery path — "reverse or correct those settlements first"). The discriminator therefore rethrows it untouched, producing:

- HTTP 500 on `POST /settlements` (server log digest 1908380496)
- The Next.js application-error page: "This workspace could not be loaded… **Try loading the workspace again**" — recovery advice that is *wrong* for a deterministic control refusal: reloading and retrying refuses identically, forever
- No enforcement-flash row, no keyed message to the operator — the doctrine explanation exists only in server logs operators never see

Contrast within the same measurement arc: the prior cycle's SoD-transitivity refusal — same action file, same catch boundary — flashed correctly because it is database-raised (trigger species). Two control refusals of identical operator significance diverge entirely by which layer happened to implement them. The operator cannot distinguish a correct, deterministic, doctrine-carrying refusal from a genuine system fault — and the crash page's advice actively misleads.

**Assessment**: zero money-plane inversion — the control itself is correct, complete, and nothing was written (the error page even honestly states "No financial record was intentionally changed"). The gap is enforcement-consistency/doctrine: the application plane hosts enforcement controls the transport discriminator does not recognize. Classification candidate: either the guard genus belongs in the database (trigger/function enforcement, matching the 578-control genus) or the discriminator's doctrine ("application-thrown errors are not enforcement controls") is incomplete — the C-2 guard is positive proof that application-plane enforcement controls exist and carry control-grade keyed language. File:line citations: throw at `lib/actions/settlements.ts:1095`; discrimination at `lib/actions/enforcement-errors.ts` (`isDbEnforcementError`, code === 'P0001' gate); catch boundary at `lib/actions/settlements.ts:1123`; the incomplete doctrine in the `enforcement-errors.ts` header comment. Reproduction: construct positive net recoupment against an origin settlement's deferrals via any later posted settlement, then attempt reversal of the origin through the genuine UI as an SoD-qualified principal.

### Stage 3 — the decisive positive control: reverse-order unwinding (RO6-RO9 PASS)

The guard comment at :1092-1094 states the doctrine precisely: reversal rows are themselves events, so a count-based guard would make a fully unwound origin *permanently incorrigible*; only positive **net** recoupment blocks. Measured in-vivo:

1. **RO6**: reversed the later reissue first (accounting, genuine UI) — exactly three `recoupment_reversal` events at 16:52:56 summing exactly 21974, each with `reverses_event_id` lineage — the full distribution mirrored cent-exact
2. **RO7 decisive**: origin reversal then **succeeded** moments later — net recoupment back to zero, guard clears. Net-based doctrine proven positively: the origin is not permanently incorrigible; reverse-order unwinding is the genuine operational path
3. **RO8**: origin reversal wrote exactly three `deferral_cancellation` events at 16:53:02 — 4602/6500/21600 cent-exact against the three originated deferrals. Cancellation amounts are full-original because the unwind zeroed net reduction first — the arithmetic ordering is exactly coherent
4. **RO9**: foreign-origin big deferral `bbbbbbb1` carried zero events at the origin-reversal timestamp (its only 16:52:56 event is the reissue's own reversal, correct) — cancellation scope precisely limited to originated texture

Event-plane temporal ordering byte-decisive: recoupments 16:40:21 → reversals 16:52:56 → cancellations 16:53:02 — append-only forward growth, never mutation, correct sequencing discipline enforced end-to-end.

## Program position

The correction plane is now verified at every measured transition: forward correction (recoupment reversal texture, prior cycle), reverse-order guard (this cycle, block + positive control), reissue over corrected periods (this cycle, in-vivo corrected-exclusion), void lifecycle, activation lifecycle. **One enforcement-consistency finding is now registered**, joining the dispute-control unreachability finding — both are reachability/representation species rather than money-plane inversions: the enforcement machinery is correct where it exists, but its operator-facing surface is incomplete in two distinct ways.

## Honest registrations

- Two harness artifacts resolved without conclusion impact: RO8 initially failed on a harness uuid typo (`cbe5cae3` constant wrong); RO9's window spanned both reversal steps — texture verification against exact timestamps confirmed both conclusions correct as designed
- `settlement_floor_deferral_open_balances` returns zero rows to the postgres superuser — the view gates by SESSION_USER role mapping (unmapped → anonymous). Harness anatomy canonized: balance measurement must use runtime roles or underlying tables
- The earlier reversal attempts in this session that produced no effect at all were harness artifacts (confirm-dialog timing; step-up gate unserviced) — distinguished from the measured 500 by network capture before any conclusion was registered
- Estate consequence registered: the three small deferrals are now cancelled (terminal); estate retains `bbbbbbb1` (recouped 17143, outstanding $828.57) with no other open deferrals — future recoupment texture requires fresh origination, which the calculation plane produces genuinely on demand
