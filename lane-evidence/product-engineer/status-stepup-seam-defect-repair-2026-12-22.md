# Step-up ceremony seam defect — found by integration-seam analysis, repaired, pinned

Date: 2026-12-22 (fourth product note today). Lane: product-engineer.

## The defect

Surface-specific refusal-feedback param keys were incoherent across the step-up ceremony
chain. The legal-workflows surface reads `signing_error` for all refusal feedback (the
controlled signing-error registry), but recordStepUpAction's failure redirects universally
used `error=` — matching /settlements and /administration but NOT legal-workflows.
Consequence pre-fix: an invalid or replayed TOTP code entered at the legal-workflows
ceremony redirected to `?error=step-up-invalid`, the page read `signing_error`, found nothing,
and rendered neither the error banner nor the retry form — the ceremony silently vanished
mid-recovery, leaving the operator stranded with no visible path.

Found by mechanical seam analysis (form field names ↔ action parsing ↔ redirect keys ↔ page
param reads across all three surfaces) — the verification layer unit probes cannot see because
each unit probe pins one side of a seam in isolation.

## The repair

- StepUpForm carries a hidden `errorParam` field naming its surface's refusal-feedback key;
  legal-workflows passes errorParam="signing_error", others default to "error"
- recordStepUpAction validates the carried key against an exact allowlist
  ('signing_error' | 'error', never free-form) and routes every failure redirect through it
- Success redirect unchanged (`step_up=recorded` — param key uniform across surfaces)

## Regression pin

R4-CEREMONY extended: legal page carries errorParam="signing_error"; the action contains the
allowlist validation; failure redirects route through ${errorParam}; the form carries the
hidden field. One pre-existing pin updated intentionally (`error=step-up-invalid` →
`${errorParam}=step-up-invalid`) — the only probe change, exactly matching the intentional
redirect-shape change.

## Verification

privileged-step-up-mfa 6/6 green; signing-gate-c2a, admin-users-cut-conformance,
settlement-reconciliation-approval — 18/18 green on the isolated lane DB.

## Note for the conformance reviewer

This defect class (cross-surface param-key coherence) is now probe-pinned, but the class
generalizes: any future ceremony surface wired into refusal chains needs the same seam check.
Recorded here so the review can probe the class, not just the instance.

Standing unchanged.
