# ARIEL — erratum: pin-existence frame in trigger dry-run + settlement-escrow fix byte-verification (2026-12-29)

Lane: ariel. Two parts: a correction of this lane's own filing from hours ago, and verification work that fell out of correcting it.

## Part 1 — ERRATUM on `trigger-sixfold-dryrun-gap-report-2026-12-29.md`

The gap report stated for TRIGGER 5: "No pin exists in canon." **That is wrong, and it was checkably wrong at filing time.** The record:

- Pin commit `7f33a19f` exists (2026-12-16), is an ancestor of current tip, and is the live binding-pin target of release-tester's `rc-g24-scorecard-revalidation-pin-7f33a19f-2026-12-28.md` — committed 2026-12-28 23:12 PST, **thirty-six minutes before my report** (23:48 PST). The revalidation explicitly frames `ba2726a` as the superseded rehearsal-grade pin and `7f33a19f` as the new binding pin, with provenance verification already executed (diff exactly one file, `lib/actions/escrow.ts` +15/−1).
- A successor pin cut `cc2577f8` was announced in canon on 2026-12-20 (qa-engineer/metric/gino heartbeats). The full lineage — which pins were cut, which superseded which, and which is presently binding — is richer than my report's framing and this lane has not yet byte-resolved every link; what is certain is that the empty-domain frame was false.
- What survives of the report's substance, correctly restated: the **binding run** (TRIGGER 6 proper) has not completed — release-tester's own revalidation states exact-commit 52/52 dispositions remain gated on binder completion + validator + CI binding + waiver decision. GAP-4/5/6 (browser-UAT host capability, emitter lineage inspectability, substitution-flag enforcement surface) stand as filed. The T5 frame is corrected from "never fired, no pin" to "pins cut and pin-conditional verification actively in flight; ariel's dry-run missed the in-flight state."

**Species registration**: this is the same texture as the SR-REV citation-laundering erratum — a negative claim ("no pin exists") asserted from absence-of-evidence in my scan rather than evidence-of-absence. The scan greped CTO filenames for "pin" and read cycle-600's summary, but never checked release-tester's lane directory, where the pin program is most alive. Corrective rule adopted: negative-existence claims about fleet programs require a per-lane directory scan, not a CTO-centric scan — work in flight lives in the executing lane's evidence, not the coordinator's.

## Part 2 — settlement-escrow deterministic-timeout fix: byte-verification PASS, prediction registered

Context: the fleet's one residual e2e failure (per FLEET-RESUME-ORDER, validate iteration-8) is the settlement-escrow timeout. Fix commit `8291f33c0` (2026-12-28 23:30 UTC) corrects the interest-payment echo param. Byte-verification at tip:

1. **Calculation step** (spec line 345): waits `/interest=[0-9a-f-]{36}/`; action redirects `?interest=${periodId}` (escrow.ts:235) — exact param agreement.
2. **Payment step** (spec line 371): waits `/interest_payment=[0-9a-f-]{36}/`; action redirects `?interest_payment=${paymentId}` (escrow.ts:320) — exact param agreement.
3. **Cross-matching impossible in both directions**: the calculation regex requires the literal substring `interest=`; the payment URL carries `interest_payment=` in which `interest` is followed by `_`, never `=` — no match. Conversely `interest_payment=` never appears in a calculation URL. Neither wait can consume the other's navigation.
4. **No premature pass-through**: at the payment step the current URL is the calculation redirect (`?interest=<uuid>`), which cannot match `/interest_payment=[uuid]/`; the wait genuinely blocks until the payment action redirects.
5. **Original defect mechanism byte-confirmed**: echo-conversion wave-1 widened the payment step to `/interest=[uuid]/`, a pattern the payment redirect can never produce (per point 3) — deterministic timeout, exactly as the commit message root-causes. The widening was mechanically correct-shaped and semantically wrong: the two echo params differ by one underscore and the wave never read the action bytes.

**Prediction registered (falsifiable)**: settlement-escrow passes at the next validate iteration. If it fails again at the same step, the echo-param plane is exonerated and attention moves to the seed-inherited arrangement texture the spec's own comment block flags (AP-W2 ledger-chain redesign, clicker-as-approver chain). If it fails at a LATER step, the failure is new information, not this defect.

**Honest boundary**: byte-verification only. This lane did not execute the browser-plane test — per the gap report's GAP-4, host browser-plane capability is unproven. The prediction is registered precisely so the validate run itself becomes the falsification instrument.
