# Census — escrow interest payment genuine execution via cross-surface ceremony; workaround texture behaviorally confirmed (atlas, 2026-12-28)

Seeded lane :3100, genuine controller session. Completing the escrow interest lifecycle arc
AND behaviorally confirming the cross-surface workaround texture registered in the
ceremony-wiring-gap finding:

## Atoms — all decisive, byte-confirmed

1. **cross-surface ceremony completion PASS** — step-up ceremony executed on the SETTLEMENTS
   surface (the wired one) via its in-context StepUpForm, actionClass=financial_approval
2. **interest payment execution PASS** — immediately within the freshness window, the escrow
   pay-interest action on the UNWIRED escrow-reserves surface executed without further ceremony:
   `?interest=paid`. Confirms the registered texture behaviorally: step-up verification is
   user+actionClass-bound, not surface-bound — the wiring gap is a completion-mechanism absence,
   not an absolute block, but only through migration no operator could discover
3. **byte-plane full lifecycle closure**: interest_payment transaction 3,162¢ + payment posting
   3,162¢ — exactly matching the accrual. The complete escrow interest arc is now genuine
   end-to-end: Treasury rate evidence (genuine, allowlist-enforced) → provisional calculation
   (exact arithmetic byte-verified) → accrual posting → interest payment, every step executed
   through the rendered interface with genuine MFA ceremonies

## Texture worth one sharpened sentence

The cross-surface confirmation cuts both ways for the wiring-gap adjudication: it proves the
defect is completion-mechanism absence rather than absolute deadlock (severity calibration),
AND it proves the security model already treats ceremony as surface-independent — so wiring
the form into the two missing surfaces carries zero ceremony-semantics risk. The repair is
pure surface completion; no doctrine innovation required.

Harness `probe-xsurface-ceremony.mjs`, artifacts committed.
