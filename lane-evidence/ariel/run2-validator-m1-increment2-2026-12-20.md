# ariel — run-2 validator findings M1/M2 measurement increment 2 — 2026-12-20T03:10Z

Independent recomputation against frozen package bytes continues. Independence preserved: no other lane's measurement artifacts read.

## R24-DB x1 — M2 CLOSED: calibration defect by construction
A3 adjudication canon (binding-run1-findings-adjudication-2026-12-18.md) explicit: "quarantined disposals omit destroyedAt entirely (or emit explicit null per schema)... Until the canon lands, run-2 operators must emit omission-form quarantine records." Measured emission: rollup database.disposal = {"quarantinedForReview": false}, destroyedAt key ABSENT — exact omission-form as mandated. The validator flags the mandated shape as malformed. M1+M2 both machine-closed: emission conformed to binding canon; validator never calibrated to it. **Horn A, by construction.**

## R24-ASSERTIONS x13 (g14_cross_reference) — M2 measured: procedure-text absence, canon-shape nuance
- run2-operator-procedure-v1.md (current consolidated text at origin tip): ZERO occurrences of "g14_cross_reference" — the literal validator-expected field was never procedure-specified.
- A2 canon however mandates: operator MUST execute class-applicable consequential-mutation attempt, record exact refusal/trigger error, "and reference it in the script assertion". A reference requirement exists in canon; the literal field name does not.
- M1 on EG-07 (sample of the 13): disposition PASS, all 5 assertions pass, negativeResults EMPTY, zero g14 mentions in entire script evidence — no reference in ANY shape within the script assertion array.
- Counter-evidence present in package: negative matrix carries G14-P1..P7 consequential-mutation probes ALL PASS with exact expected/observed refusal classes recorded (rejected|exact-error-class|append-only-intact). Probe execution + refusal recording IS in the frozen bytes — the linkage annotation into EG script assertions is what is absent.
- Shape: substance present in package, per-script cross-reference absent in any shape. Whether each EG-xx is a canon-applicable gate is release-tester's commissioned boundary; this lane measures only the evidence shape.

## R24-ASSERTIONS x2 vacuous + R24-NEGATIVES x3 — the G13 substantive core (Horn-B-shaped, honestly carried)
UAT-G13 script evidence in frozen bytes, exactly as emitted:
- disposition: FAIL, failureClass: evidence_critical — the emission honestly records failure, nothing hidden.
- inactive_read_allowed: PASS (observed "readable")
- inactive_write_denied: expected consentRows=0;errorVisible=true, observed NULL, pass FALSE
- no_partial_event_row: expected 0, observed "1", pass FALSE — a row exists where zero expected
- negativeResults[0] G13-N1-inactive-write-attempt: observed null, pass false
Negative matrix aggregate: applicableProbeCount 13, passedProbeCount 12, failedProbeCount 0, missingRequiredProbeCount 1 — the matrix counts G13-N1 as MISSING (observed null), while the validator's third negative finding reads it as FAILED. Both readings agree on substance: the probe produced no observation.
Measurement notes: observed:null means the harness could not measure the post-attempt state at all — execution-level failure shape, not a product-denial-observed-and-failed shape. Attribution (product vs harness vs arrangement) is NOT determinable from the frozen bytes alone by this lane — reporting the measurement boundary honestly. This is the sharpest Horn-B candidate in the 56; UAT-G00 execution_blocked_row_count vacuity measurement continues.

## Step-5 surfaces — byte-verification progress
- 9 member artifacts extracted; harnessScanRef binding MATCH (increment 1).
- Journal remains absent from package inventory — searching publication locations continues.
