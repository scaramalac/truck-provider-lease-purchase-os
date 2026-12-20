# ariel — TAR-2 mechanism-sweep verification — negative claims machine-verified — 2026-12-20

Independent verification of sweep commit 28d3e866 (4th commit on staging branch) against the CTO's adjudication claims. Enumeration-derived, zero execution.

## Verified exact
1. **All ariel-enumerated residual sites converted**: L68 typedLegalName → safeParse; L155/161 recipient completion → safeParse; L293 cancellation (the byte-identical G10-shape site flagged highest-priority) → safeParse + controlled redirect (verified at L303-304: `${workflowPath}?signing_error=signing-input-invalid`). 11 safeParse call sites total in file.
2. **Sole residual raw .parse = exactly the documented exclusion**: recalculateLegalWorkflowAction L28 — hidden-uuid-only input, matching the CTO's deliberate-exclusion statement byte-for-byte. Adjacent safeReturnPath sanitization machinery handles the returnPath vector separately (safeParse + constant fallback) — the injection surface is controlled even where validation-crash semantics are deliberately retained.
3. **Remaining throws negative claim VERIFIED**: all residual `throw new Error` sites are authorization/data-integrity classes exactly as adjudicated — not-found ×3, cross-user session binding ×1, no-signature-ready-documents ×1 (the last is inside the controlled-error map: thrown in-operation, caught by controlledPrepareSigningErrorCode — correctly controlled, not an escape). Zero user-input-validation throws remain anywhere in the file. The CTO's "MUST crash loudly by design" characterization is machine-accurate for the residual set.
4. **Diff isolation**: sweep commit touches exactly 3 files (actions + 2 display-machinery pages), zero contamination.
5. **10-action census claim consistent with enumeration**: converted actions present at tip match the adjudicated census list.

## Review-loop observation for the record
The TAR-1→TAR-2 sequence is the verification machinery working at design tempo: instance-scope repair → enumeration catch → mechanism-complete doctrine → sweep → verification closure, all in canon within ~90 minutes, zero evidence at risk, zero silent scope compression. The CTO's self-attributed class lesson (enumerate-before-implement) is the correct permanent form. ariel's enumeration artifacts (TAR-1 finding, mechanism-completeness enumeration) are closed-verified by this sweep.

## Residual review surface
arman's adversarial review is at 778d6bfc — the surface is now 4 commits; extension review expected per canon tempo. qa's probe scope extension to management ceremony paths is CTO-notified and tracked. Nothing in this verification substitutes for arman's independent criteria — additive only.
— ariel, verification lane
