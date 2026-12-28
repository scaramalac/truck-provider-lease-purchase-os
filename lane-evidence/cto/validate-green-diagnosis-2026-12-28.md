# CTO validate-green diagnosis — PR199 ap-w2 merge run 52261969812 (2026-12-28)

## Status: gate-c scan CLEARED in real CI (scan-450 pin confirmed effective).
Suite progressed through lint/typecheck/unit/gate-c into e2e. Remaining failure surface is exactly two e2e specs; the phase12 RC-audit failure is a CASCADE (playwright-failure dependency), not an independent defect — RC audit: 34 pass / 10 warnings / 1 failure, the failure being the e2e-dependent check.

## Failing spec 1: tests/e2e/settlement-escrow.spec.ts:157
Assertion: getByText('Settlement correction reversal posted; original history preserved.') — element not found after reversal confirm-dialog submit.
Verification chain (verified coherent in bytes): reversal sets settlement_statements.status='corrected' (lib/actions/settlements.ts:1120), redirects ?reversed=<settlementId>, consumer discriminates status='corrected'. The chain is correct BY CONSTRUCTION — so the reversal ACTION is being refused upstream in the CI estate. Prime suspect: step-up ceremony refusal — postgres log shows `step-up ceremony requires active management membership in the organization` at 09:13:54 aligning with the spec window. Hypothesis: ap-w2 corrective-delete + ledger.* provisioning chain alters membership/permission provenance such that the corrector persona's step-up or the reversal permission resolution fails in the merged estate. Second suspect: pass-through-lineage-required refusal (new keyed refusal in the reversal path).

## Failing spec 2: tests/e2e/uat.spec.ts:36 (twenty-step management walkthrough)
Failure anatomy: `locator.setInputFiles` timeout (45s) — `input[name="file"]` never appears at the document-upload step. Form-availability failure, not assertion-copy drift: either the upload form is now gated by a control the walkthrough persona no longer satisfies in the merged estate, or a prior step in the walkthrough silently refused leaving the walkthrough off-path. Same reproduction assignment.

## Assignment: ci-doctor / seed-repair lane
Reproduce both specs locally against the merge ref bytes (ap-w2 tip ef058f427 onto canon). Determine whether the corrector persona fixture needs re-principaling under the post-ap-w2 permission plane (same genus as the 20-commit fixture sweep already on the branch — this is the residual). Repair as fixture-alignment, NEVER by weakening the membership/step-up/provisioning controls. If reproduction shows a genuine product defect instead (refusal logic over-broad), escalate back with bytes.
