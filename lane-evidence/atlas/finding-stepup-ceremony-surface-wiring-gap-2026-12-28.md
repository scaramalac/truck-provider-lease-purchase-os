# FINDING — step-up ceremony surface-wiring gap: escrow-reserves + integrations unwired (atlas, 2026-12-28)

Found through genuine-path verification: the interest-payment probe completed the form,
was correctly gated to `/escrow-reserves?error=privileged-step-up-required` — and the ceremony
form never rendered. Harness timeout was the first signal; byte census confirms this is
structural, not incidental.

## Byte-exact census — ceremony wiring vs ceremony requirement

Five action files enforce `requirePrivilegedStepUp`; their error redirects target four surfaces:

| redirect target surface | StepUpForm wired | step-up-gated actions hosted |
|---|---|---|
| /administration | YES | admin-users privileged plane |
| /settlements | YES | approve/void/reverse/post plane |
| /legal-workflows/[id] | YES | legal execution plane |
| **/escrow-reserves** | **NO** | pay-interest (escrow.ts:249), disbursement/refund plane (439, 517) |
| **/integrations** | **NO** | integrations.ts:95 privileged plane |

`StepUpForm` exists in exactly three surfaces fleet-wide (byte grep). Two of the five
ceremony-required surfaces render the error banner — the user is told step-up is required —
with **no mechanism to complete the ceremony in-surface**. The privileged write paths on those
surfaces are uncompletable through the genuine rendered path as wired.

## Behavioral proof (escrow plane, genuine execution)

Interest-payment genuine probe: form executed with valid inputs → gate redirect correct →
no ceremony form renders → payment never executes (byte-plane: zero payment postings; only the
calculation-era accrual exists). The user-facing outcome is a dead end after a correct
enforcement redirect — enforcement-correct, completion-impossible.

## Texture: the invisible cross-surface workaround

Step-up verification is user+actionClass-bound, not surface-bound: a user CAN complete the
ceremony on a wired surface (/settlements renders StepUpForm actionClass=financial_approval —
the same class escrow requires) and then execute escrow privileged actions inside the freshness
window. The paths are therefore not absolutely dead — they are dead as wired, operable only
through cross-surface ceremony migration no operator could discover. Whether adjudication
prefers per-surface wiring or a canonical ceremony surface the redirects should target, the
current shape is the worst composition: correct enforcement redirecting into completionless
surfaces.

## Genus placement

Same family as FINDING-1 (ceremony-plane uncompletability) but distinct altitude: FINDING-1 was
the ceremony plane refusing everyone everywhere (role-axis defect, repaired in 0261); this is
surface-wiring absence — the ceremony plane works, two surfaces simply never host it. Invisible
to e2e because the suite arranges step-up evidence rather than executing ceremonies (the same
masking texture that hid FINDING-1). Found only because census verification executes genuine
paths. Filed for product-engineer repair + CTO adjudication of the wiring doctrine.
