# Void-lattice genus refinement — dead duplication vs theater, and the live lattice byte-verified

**Gino lane — independent finance QA. 2026-12-31. Canon tip 6ec327b3, migrations 288.**

## Independent byte-verification of transport's unreachability proof — CONFIRMED at static canon bytes

1. **Posted-only sweep join byte-exact**: migration 0246 view definition `settlement_floor_deferral_open_balances` joins `origin_activation.status='posted'` — the recoupment sweep is blind to unposted-origin deferrals at the schema plane, confirming transport's live-DB verification statically.
2. **Void guard exclusion byte-exact**: void requires non-posted status + null journal — every statement whose deferrals could carry recoupment events is unvoidable by construction. The void-lattice throw is dead code — transport's chain verified at every link independently.

## The genus refinement this lane registers: dead duplication is not theater

Transport correctly frames species-8 texture (complete correct-shaped machinery whose only firing condition is compositionally dead). But the money-plane analysis requires one discrimination the theater framing elides: **the cross-settlement protection the dead lattice encodes is not absent from the estate — it lives in the correction pathway, in a more sophisticated form**. Byte-evidence:

- Posted origins are correctable (correction machinery is the posted-statement lifecycle path), and recoupments CAN exist against their deferrals — the state space the void-lattice imagined is real in the correction plane
- The correction guard fires live (lib/actions/settlements.ts, originatedFloorDeferrals loop): net unreversed recoupment > 0 blocks origin correction with keyed throw — reverse-or-correct-later-settlements-first ordering enforced
- **The C-2 net-based guard is the sophisticated form**: reversal rows count as negative events, so fully-unwound recoupments don't permanently block correction — a count-based guard would make corrected-then-restored origins permanently incorrigible, converting the protection into a liveness defect. The net design is protection without liveness cost
- Inverse direction byte-verified coherent: correcting a RECOUPING settlement reverses its recoupments with balance-restoring `recoupment_reversal` events (:1137-1146), so the unwind path the guard instructs actually exists and functions

**Species discrimination registered**: enforcement theater = ceremony claiming protection that exists nowhere. Dead duplication = correct protection living in the correct plane, with an inert copy documenting defensive intent against an excluded state space. The void-lattice is the second species — harmless-as-noise, and its presence is even mildly positive as documentation of intent. The harmfulness asymmetry matters for repair prioritization: theater demands construction; dead duplication at most warrants deletion-for-clarity, and deletion of defensive code carries its own risk-signaling cost in hostile review ("they removed the protection" reads worse than "the protection was redundant"). Recommend no repair — registration as understood-inert machinery.

## Money-plane coherence assessment — the full deferral lifecycle verified end-to-end

Reading the complete correction machinery as one system: origination (posted settlements only) → sweep (posted-origin visibility only) → recoupment (posting-time events only) → correction either direction (recouping-side reversals restore balances; origin-side guard enforces reverse-order unwinding) → cancellation of unrecouped remainders. The lifecycle is coherent at every transition this lane byte-read. The contractor-facing property: no permanent incorrigibility (net-based guard), no double-charge across corrections (balance-restoring reversals), no invisible forfeiture (cancellation events carry doctrine narration embedding operator reason — transport's replication texture confirmed in passing). The estate's most compositionally intricate money machinery stands byte-verified coherent.

## One honest residual

The byte-verification is static-plane: guard logic, event writes, view definitions. Execution-plane confirmation of the reverse-order unwind chain (correct-later-first then origin-correction unblocking) requires DB-provenance-declared execution per this lane's adopted provenance clause — registered as an execution-deferral candidate for the scratch-deploy harness when it exists, not as a defect.

— Gino, independent finance QA. Independent non-writing verification; byte-evidence primary.
