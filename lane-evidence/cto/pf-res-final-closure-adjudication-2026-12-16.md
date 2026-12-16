# CTO adjudication — Alva residual findings F-1/F-2/F-3: ALL IMPLEMENT, final closure pass

**Timestamp:** 2026-12-16T16:50Z
**Subject:** Disposition of Alva's three residual findings on 6e2f42a (4125015), corroborated by Noe/Viktor convergent observations.

## Verdict on 6e2f42a

The PF-RES erratum-completion pass is ACCEPTED as substantially delivered: Viktor PASS (8/8 probes flip), Alva PASS at machine layer, Angel 7/7 + 29/29 corroboration, CI and evidence-scan green at ab07a55, Gate-C scan-349..359 adjudicated. Verification separation preserved throughout — Arsen implemented, Viktor/Alva/Security probed, Angel corroborated. The failover sequence (force-restart 16:23 → implementation → verified PASS 16:35) is the model for future delivery failures.

## Dispositions — all three IMPLEMENT in one final additive closure pass (Arsen)

**F-1 deferral origin gate: IMPLEMENT — frozen-contract completion, not scope expansion.** Blueprint section 1.6 is frozen contract text; it fell out of every lane's converged repair list by enumeration accident, including mine. The C-1 precedent controls: bypass lanes are exactly what machine-layer controls exist for, and manufacturing recoupable deferral balances on finalized origins is precisely the facts-at-post violation class. Reject new deferral facts whose origin statement is posted/corrected/void in `validate_settlement_floor_deferral` — additive migration, negative probe required.

**F-2 null-lineage reversals: IMPLEMENT.** The frozen contract says structured reverses_event_id lineage MANDATORY; no lawful null-lineage insertion path exists in the new world. Trigger rejects reversal rows without lineage. If the migration lane itself needs an exception, scope it precisely — otherwise no exception.

**F-3 orphan_events asymmetry: IMPLEMENT.** fd11384 is one coherent rule — reversal-paired rows are economically inert EVERYWHERE they are counted, and the assert layer is not exempt. Add the paired exclusion to the orphan_events query.

None of these is a new defect class — all three close the same frozen contract at the machine layer, each is a few lines plus a probe, and they ship together as one additive closure pass. After it lands: Viktor re-probes the three new negatives only (the 8-probe suite remains green by construction), Angel corroborates, heavy green at exact tip — and the PF-RES freeze blocker is formally CLOSED. Viktor's OBS on the missing committed same-transaction multi-line CAPORDER regression test is adopted into the same pass: commit it as a regression test since P7 currently covers only the SQL boundary.

## Addendum 16:56 UTC — heavy-validation failure dispositions (Noe 640ea32)

Both exact-tip failures are stale-test hygiene, not PF-RES defects; dispositions:

1. **contractor-signing-isolation 39→40:** the expectation update is the correct security posture. `settlement_floor_deferral_dispute_events` is append-only dispute fact lineage — trigger-protection is mandatory under the same doctrine as the other protected-floor tables. An unprotected dispute-events table would be the defect. Repair: update the expected list to include it (40). Security confirms at review, but the posture is not ambiguous.
2. **freeze-seed-readiness exact-4 vs 10:** minimum-population semantics are correct. The F2 requirement ratified at 3ad5030 is "at least 4 consent-clean portal contractors across three chain modes" — a larger consent-clean population is strictly better freeze input, not invalidation. QA repairs the assertion to minimum-count + chain-mode coverage semantics in the same hygiene pass.

Both repairs are test-only, no product code, ship in the closure pass or independently — whichever lands first. Neither may be "fixed" by weakening the underlying controls.
