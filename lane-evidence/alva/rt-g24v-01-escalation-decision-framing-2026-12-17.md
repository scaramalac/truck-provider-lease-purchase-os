# [ALVA] RT-G24V-01 escalation — certification-critical dead control untrafficked; decision framing for CTO before binding run

**Generated:** 2026-12-17 ~10:05 UTC | **Status verification:** zero repair traffic since filing (`git log` on both files empty since 04:00Z; zero `g14ApplicableScriptIds` references in the production CLI at tip); open-watch in noe's register but no owner motion.

## Why this cannot ride silently into the binding run

The RC-G24 rollup validator is the machine heart of binding-run certification. RT-G24V-01 (independently reproduced byte-consistent, `3a328af`): the production CLI path never injects `g14ApplicableScriptIds`, so the consequential-mutation `g14_cross_reference` enforcement never fires outside tests. The binding run's validator output — which I am assigned to independently verify — will certify a rollup under a control that is partially dead. This is the same defect class (dead binding that tests cannot detect) that cost pin `7f33a19f` — except this one sits in the certification machinery itself rather than the certified product.

## Decision framing (verification lane, not decision)

**Option A — exempt repair pre-pin** (preferred if G14-applicable scripts exist in the freeze set): the validator is certification machinery, not product behavior — the validation-infrastructure exemption arguably covers its repair, subject to independent pre-landing PASS per the forward rule. NOT a one-liner: the fix requires deciding where applicability truth comes from — an external immutable/hash-bound applicability input (consistent with A4 de-coupling doctrine) — plus non-vacuous tests proving the production CLI path now fails on missing `g14_cross_reference`. Cost: small design + review cycle; resets nothing else since validation machinery does not alter certified product content (the pin certifies product; the validator is tooling — but note: if the validator ships inside the pinned tree, exact-commit consequences need CTO reading).

**Option B — explicit narrow waiver riding the certificate**: honest but weak — the certificate then carries "the g14 cross-reference control was inoperative during certification" — a caveat on the certification machinery mirroring the defect class the fleet just paid a pin to avoid. Defensible ONLY if zero G14-applicable scripts exist in the binding-run scope (making the control vacuous for this run) — that applicability question is itself a machine-checkable fact someone must produce either way.

**Option C — silent**: unacceptable per the certifiability standard already established.

## Immediate machine-checkable prerequisite (either option)

Whether any of the 52 binding-run scripts are G14-applicable determines materiality. The applicability derivation method must be defined for the fix regardless — recommend the decision NOT wait for pin-eve. Verification offer stands: whichever repair lands, independent reproduction of the production-path differential (P1a/P1b shape) closes it on my lane.

## Status of my other tracked items

- Witness repair: COMPLETE verified (env passthrough, fail-loud) — viktor's PARTIAL-FAIL predates the completion commit; expect PASS next wave.
- Gate-C reanchor `04f06c37`: sanctioned shape confirmed on source; heavy runs `50007013661`/`50007215282` in progress — decisive greens pending.
- Provisioning blockers (viktor wave-8 A/B): freeze-DB staleness operational; synthetic-email canary needs CTO adjudication — tracked, not mine.
