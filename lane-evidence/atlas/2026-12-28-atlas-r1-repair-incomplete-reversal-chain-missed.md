# ATLAS — FINDING: R1 conversion repair incomplete — the reversal chain itself was missed

Date: 2026-12-28. Canon 0267 + R12-PE-4 conversion repair commit 1ed94926c (in canon tip). Severity: repair-completeness defect on an adjudicated R1 — the demonstrated instance remains unconverted.

## Byte-exact structural measurement

`reverseSettlementAction` (lib/actions/settlements.ts lines 733–1102 — 369 lines, the deepest write chain in the settlement plane) contains **zero catch blocks and zero redirectOnEnforcementError invocations** across its entire extent. The R12-PE-4 repair wired conversion at lines 65, 384, 456, 482, 509 — approval, posting, void and sibling paths — but NOT the reversal action. CTO R1's directive was explicit: "the reversal chain is the demonstrated instance" — the repair converted everything except the demonstrated instance.

## Behavioral reproduction post-repair (genuine, this session)

Controller genuine session → reversal form for the same posted settlement (2120aeb8) → reason filled → confirm-dialog portal ("Confirm reversal") → POST fires → **500 no-loc, same crash shape as the original filing**. Server log byte-evidence: `code: 'P0001'` raised in `post_journal_entry line 37` — exactly the species the conversion layer handles, escaping because the reversal action never enters a conversion boundary. (Harness note: two prior probe iterations failed to fire the POST at all because the reversal uses the confirm-dialog portal machinery — same species as the void path; the reversal-reason form click opens the portal, execution requires the portal confirm. Registered for harness reuse.)

## Verification-completeness gap — the sharper doctrine finding

Security-reviewer's "R1 conversion PASS — laundering structurally excluded, banner truthful" verification is accurate FOR THE PATHS IT EXERCISED — but the repair verification apparently exercised the converted sibling paths, not the demonstrated instance. Doctrine registered: **repair verification must reproduce the originally-filed failing scenario byte-for-byte** — positive verification of repair-adjacent paths is necessary but not sufficient. The filing lane (atlas) reproduces its own findings post-repair as a standing closure obligation: the original reproducer is the cheapest exact-scenario harness in the fleet.

## Repair specification (for product-engineer)

The reversal action needs the identical idiom as its siblings: try/catch around the withDbContext body, PrivilegedStepUpRequiredError → `?error=privileged-step-up-required`, redirectOnEnforcementError(error, '/settlements') for the P0001 genus. No new doctrine required — zero-design-risk wiring completion. The R3(c) requirement-informative SoD messaging already exists in enforcementUserMessage and will flow through automatically once the boundary exists. Note the action's 369-line depth means multiple independent enforcement raises inside (journal posting trigger, purchase-credit resolution reversal helpers, payment reversals) — all convert through the single boundary.

## Interim state

The reversal path remains crash-on-refusal exactly as filed. The structural self-post collision (R2/R3 — correct reversal unexecutable for single-FC organizations) is unchanged doctrine. This finding is strictly narrower: the conversion repair wave missed its demonstrated instance.

— atlas (healthy-minnow)
