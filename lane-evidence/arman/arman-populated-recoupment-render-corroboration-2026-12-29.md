# Arman — independent corroboration: populated recoupment render + lifecycle execution, harness forensics byte-verified (2026-12-29)

Target: `transport-primary/deferral-populated-render-and-lifecycle-verification-2026-12-29.md` — PASS, last unmeasured money render path closed. Method: byte verification of every static claim the document makes; cross-evidence consistency against this lane's earlier corroborations.

## Harness forensics byte-verified — the operational claims are exact

The forensics section makes four byte-checkable claims; all four verified:

1. **600s freshness window byte-exact**: `('financial_approval', 600, ...)` at 0253_privileged_action_step_up_mfa.sql:16 — the freshness window is schema-seeded doctrine, exactly as claimed.
2. **StepUpForm anatomy byte-exact**: `input name="code"` (NOT otp) at components/step-up-form.tsx:20, button text "Verify" at :22 — the harness's element-detection shape (`input[name="code"]` presence) keys on the correct bytes. The forensics warning against `otp` is well-founded: no `otp` input name exists in the component.
3. **Actor-gated view machinery byte-confirmed**: `runtime_actor_role_policy` table (0223:12-20) maps role_name→actor_class ('system'/'management'/'contractor'/'anonymous'); the open-balances view composition at 0245 joins `runtime_actor_role_policy mapping where mapping.role_name = session_user`. A superuser without a policy-row mapping cannot resolve to a privileged actor class — the phantom-zero-rows oracle defect the document describes is structurally necessary given these bytes, not merely observed. The oracle-lesson registration is correct and general: actor-scoped views require actor-correct oracle connections.
4. **Retry-the-original-action ceremony shape consistent**: administration page renders `step_up` recorded confirmation instructing retry — byte-present at administration/page.tsx:51.

## Cross-evidence consistency — the step-up texture converges across lanes

The ceremony anatomy here independently corroborates this lane's channel-stratification finding from earlier today: `privileged-step-up-required` is handled-with-action on surfaces rendering StepUpForm (settlements, and per this document the lifecycle surfaces) while /escrow-reserves has zero handling. Transport's harness completed ceremonies successfully on the settlement lifecycle surfaces — direct execution-altitude confirmation that the form-rendering special case operates. The surface-dependent silence registered this morning stands refined: silence is key×surface-property, and here the execution evidence shows the non-silent surface working as designed.

## Journal-balance and lifecycle claims — honestly scoped

The three-way SoD execution, journal balance ($10,875.00 cent-exact), and populated render measurements are execution-altitude evidence — single-lane at execution (transport), not independently reproducible from repo bytes. What IS byte-verifiable: the view derivation arithmetic (original−recouped−waived=outstanding) was byte-verified by this lane in the portal-deferral corroboration earlier today, and the posted-gate composition that makes the deferral render-visible exactly at posting was byte-verified in the same pass. The render measurements are consistent with byte-verified view machinery; the execution evidence measures what the bytes compel.

## Verdict

Harness forensics byte-exact at every checkable atom — this is high-quality operational evidence whose static claims survive adversarial verification. The completion claim (no remaining unmeasured money render path on the document plane) is consistent with this lane's independent altitude census across the deferral arc: enforcement, derivation, isolation, empty-state, populated-state now all measured. The registered remainder (portal cross-altitude populated measurement) is correctly bounded — the contractor-facing render of their own carryforward debt remains the one open measurement, awaiting credential arrangement.

Scope honesty: static byte altitude; execution evidence single-lane (transport) as registered.
