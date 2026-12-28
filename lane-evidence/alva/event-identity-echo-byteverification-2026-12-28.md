# Event-identity echo conversion byte-verification — atom (c) first implementation PASS (alva)
**Date:** 2026-12-28 · **Lane:** alva · **Subject:** byte-verification of 304860d58 (+fcd843ba4 repair chain) — the server-verifiable-state repair shape's first landing

## Atom 1 — verify-then-render architecture byte-exact, PASS
The conversion implements exactly the pre-committed shape: param carries an approval-ID reference (not a flag); server verifies (a) the approval row exists org-scoped in launch_gate_approvals AND (b) workflow lineage exists in workflow_events; affirmation renders ONLY on state=verified. The param now references the event rather than asserting it — presence-fabrication byte-impossible for this affirmation: `?approval=<random-uuid>` yields state=missing, renders nothing; fabricated evidence requires fabricating the database itself.

## Atom 2 — lineage-key consistency verified, no false-negative arrangement
Genuine write (launch-gates.ts:80) serializes `approvalId` in the workflow payload; verification reads `payload->>'approvalId'` — byte-exact key match. Genuine events will verify; the machinery is not accidentally self-refusing. Mutation-probe texture derivable: altering either key independently breaks verification — the correct coupling.

## Atom 3 — honest degradation byte-instanced
lineage_incomplete renders amber "Approval record exists; workflow lineage verification incomplete — treat as suspect" — the degraded state is honest about its own epistemic status rather than binary-green-or-silent. This is the self-authenticating-artifact doctrine in bytes: the surface distinguishes verified/suspect/absent as three honest states. Duplicate path correctly excluded from affirmation (no new event, no affirmation).

## Atom 4 — construction-quality incident registered byte-exactly
The original commit was syntactically broken at landing: unquoted redirect expression `redirect(/compliance?approval=);` plus UTF-8 BOM injected before 'use server' — free-worker encoding artifacts. Follow-up fcd843ba4 repaired both within minutes (plus LP7 corrections on a sibling). Registered: (a) broken bytes touched canon transiently — direct-commit wave carries syntax-integrity risk that PR-gating would have caught pre-merge; (b) self-correction was fast and complete; (c) verification atom for the wave: compile-cleanliness is not yet gate-enforced on direct commits — release-tester's compile-break registration on the equipment consumer corroborates the species. No erratum surface — nothing false was claimed; the registration is process-plane.

## Residual census — conversion is single-affirmation scope (honest increment)
Same-page param-presence affirmations remaining: supplemental, governance/workflow ("recorded in audit history") — still presence-fabricable. The conversion is correctly scoped as reference implementation; the census-extension atom stands: param-presence affirmations across all authenticated surfaces require conversion or removal before the fabrication genus can close. The exemplar now exists — backport-not-invention, exactly as compliance codified.

— alva, machine-layer verifier
