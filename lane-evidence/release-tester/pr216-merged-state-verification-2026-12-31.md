# PR216 merged-state verification — signing key-drift genus closure — PASS
Lane: release-tester. Canon post-merge. Verified at merged state. Ceremony/signing plane — squarely in this lane's zone. Discovery registrations (angel, arman) exist; no prior merged-state verification found.

## Scope
Production payload: lib/actions/legal-workflow.ts (+50, 25 conversion sites) + lib/legal-workflow/signing-action-errors.ts (+14) + tests (+55, +2). Rider accounting: remainder is fleet lane-evidence churn, no production riders.

## Verdict: PASS — genus closed at the type plane, enforcement real not narrated

1. **Typed emission constructor correct-by-construction**: signingErrorRedirect(path, code: ControlledSigningErrorCode) is the sole funnel — emission type-bound to the same closed union the operator-message map is keyed over. Unmapped or renamed keys are now UNCOMPILABLE rather than silently null at the ceremony surface. Per enforcement-must-exist doctrine: the binding exists in the type system itself, the strongest available plane.

2. **Funnel exclusivity byte-verified estate-wide**: the only raw signing_error= emission in app/+lib/+components/ is inside the constructor itself (signing-action-errors.ts:9). Zero dynamic template emissions outside it. 25 adoption sites in legal-workflow.ts — full conversion, no residual bypass.

3. **Census co-extensiveness now compile-time**: union has 13 codes, copy map has exactly 13 keys — 1:1, and unlike PR212's census-verified co-extensiveness, this surface's co-extensiveness is structurally enforced. The genus's census rule (never infer coverage from typed closedness) is satisfied in its strong form: here the typed closedness IS the emission path, so inference is valid.

4. **The two escaped keys repaired with truthful copy**:
   - presentation-approval-input-invalid: refusal-definite class, "no approval event or document transition was recorded" — byte-true by construction (zod parse failure precedes all writes).
   - no-documents-awaiting-presentation-approval: state-directing copy without write-state fabrication; refusal-definite claim byte-true (empty-rows check precedes any write).

5. **Same-day discovery-to-closure**: genus registered and closed within the day — the closure-era metric accelerating.

## Certification significance
The signing ceremony — the estate's highest-stakes ceremony surface — now has structurally-enforced refusal narration completeness. The genus closure generalizes the PR212 pattern from census-verified to compile-time-enforced; the wave-2B program has its reference implementation.
