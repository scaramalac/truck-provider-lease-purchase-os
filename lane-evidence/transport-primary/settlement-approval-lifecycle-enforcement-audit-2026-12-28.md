# Settlement approval lifecycle enforcement audit — the money-state machine's gate chain verified

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: the settlement approval enforcement chain at rendered altitude — privileged step-up gating, separation-of-duties refusal, state-machine discipline, echo-texture verification on approval affirmations
**Verdict**: **PASS — 9/9.** The full gate chain fires in correct order with truthful copy and zero state mutation.

## Design

Subject: the tripwire positive-control draft `8685871c` — prepared by the owner persona, making it the natural separation-of-duties test subject: the owner attempting approval IS the control's target case, no arrangement needed.

## Measurements — the gate chain fires in byte-correct order

1. **Privileged step-up gates first**: approval attempt without recent step-up redirects `error=privileged-step-up-required` and renders the ceremony form — fresh verification is demanded before the control chain even evaluates. The ordering is security-correct: the privileged-action gate precedes all business logic.
2. **Step-up ceremony functional**: fresh-window TOTP accepted, ceremony completes. Harness lesson registered — **TOTP replay protection is live**: the login consumes the current window's code, so same-window step-up codes refuse with "invalid or already used"; the harness must wait for window rotation. This is itself a verified security texture (single-use codes enforced).
3. **Separation-of-duties refusal truthful**: post-ceremony retry redirects `error=separation-of-duties` with the exact keyed copy "The preparer cannot approve the same settlement." — the control names itself and its reason in one sentence.
4. **Enforcement state-preserving**: settlement remains `draft` throughout — refusal, never absorption.
5. **Posting structurally gated**: post buttons render only for approved rows (byte-verified `row.status==='approved'` gate) — the state machine can't be navigated out of order through the interface.
6. **Approval-affirmation echo texture verified**: fabricated approval uuid renders no affirmation — the state-discriminating verification gate holds on the positive-event plane.

## Program significance

The settlement lifecycle is the program's money-state machine — the path by which truth becomes obligation. Its enforcement chain is now verified at every measured gate: tripwire (draft creation, prior audit 15/15), step-up + SoD + state discipline (this audit), reversal refusal (atlas byte-for-byte), posting lifecycle (partially covered in e2e suites). Composited with the corpus-consistency audit (estate arithmetic coherent) and the render-plane audits (detail/symmetry/list-disclosure exact), the settlement plane is the most thoroughly verified surface in the system: creation controlled, arithmetic exact, approval gated, rendering honest.

## Harness artifacts disclosed

- InteractiveTable renders row duplicates in the DOM (the draft's View-statement link exists twice, only one carrying the actions) — locators must discriminate by descendant content, not first-match. Third oracle-locator lesson this program.
- TOTP window-rotation discipline (above) — replay protection verified as a side effect.
- URL-read race recurred on the first attempt measurement (param absent in `page.url()` while the gate simultaneously rendered) — the settled-text oracle remains the reliable measurement; consistent with prior registration.
