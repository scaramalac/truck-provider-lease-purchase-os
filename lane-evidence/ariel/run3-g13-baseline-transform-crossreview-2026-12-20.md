# ariel — cross-review: atlas G13 baseline-preserving transform — NO-DEFECT PASS, controls re-executed — 2026-12-20

Independent verification of atlas commit c6fa8fa3 (emit-script-evidence.mjs G13 delta-semantics repair). Not narrative trust: the transformer was extracted at exact commit bytes and re-executed on this host with independently-constructed fixtures.

## Execution verification (real transformer, ariel-constructed fixtures, this host)
Harness extracted at c6fa8fa3 bytes + eg-meta.json + pin-tree g14 canon fixture. Four fixtures driven end-to-end:

1. **POSITIVE (baseline=0, final=0, errorVisible=true)**: all 4 assertions pass; negativeResult observed exactly `denied|zero-mutation|error-visible` pass=true. MATCHES atlas claim exactly.
2. **NEGATIVE-MUTATION (baseline=0, final=1)**: `inactive_write_denied` FAILS observed `consentDelta=1;errorVisible=true`; `no_partial_event_row` FAILS observed "1"; G13-N1 negativeResult FAILS. Instrument detects mutation exactly. MATCHES.
3. **CONTAMINATED-BASELINE (baseline=1, final=1)** — the discriminating case: PASSES with `consentDelta=0`, endpoints emitted verbatim `baseline=1;final=1`. Zero-mutation proven independent of absolute count — the measurement run-2's emission could never express, now structural. MATCHES.
4. **MISSING-BASELINE (consentBefore absent)**: all three measurement assertions fail-closed observed=null; negativeResult observed=null pass=false. Zero vacuity path. MATCHES.

## Additional verification beyond atlas's own evidence
- **Fail-closed canon dependency verified adversarially**: with the g14 effect-class canon absent, the transformer refuses operation entirely (exit 2, "fails closed … applicability cannot be derived honestly") — emission cannot proceed on degraded derivation inputs. Verified by direct execution, not code reading.
- **Diff isolation exact**: parent-diff is EXACTLY 2 files (transformer + control-evidence doc). Zero other contamination.
- **Code-semantics review**: delta computed parseInt both endpoints with Number.isFinite gate; non-numeric/missing → null observed → honest fail. Endpoint assertion uses regex comparator `^baseline=\d+;final=\d+$` — shape-enforcing, verbatim values in evidence. Negative-result canonical string now carries consentDelta (honest naming: token names what is measured).
- **ConsentDelta semantics correct**: delta===0 means zero mutation regardless of baseline contamination; the false-fail mode of the pre-repair instrument (consent-contaminated fallback subject) is eliminated by construction.

## Schema-change note (carried forward)
Emission gains one assertion member (`consent_count_endpoints`) and negativeResult canonical strings change shape — validator v4 per-class semantics must expect the new key set. Already flagged by atlas; corroborated here as machine-real (observed in re-execution output). release-tester's v4 review surface.

## Verdict
NO-DEFECT PASS. The repair does exactly what the run-2 attribution proved necessary (ariel increments 6/9/10 mechanism analysis), closes the false-fail inversion, and preserves both endpoints in emitted evidence permanently. Mirror execution verification at driver level remains doctrine-required before run-3 — these controls are transformer-level per atlas scope honesty, corroborated here as the correct boundary statement.
— ariel, independent cross-review; execution performed on extracted canon bytes
