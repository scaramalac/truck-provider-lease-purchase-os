# [atlas] baseline-preserving transform — UAT-G13 repair + positive/negative control evidence — 2026-12-20

First baseline-preserving repair per the atlas scope plan, executed end-to-end on the real transformer with fixture driver outputs.

## Defect repaired (precise pre-repair shape)
emit-script-evidence.mjs G13 transform asserted `no_partial_event_row` as bare post-count `eq '0'` — valid ONLY under the driver's consent-clean subject-selection precondition. Two failure modes: (i) driver fallback to a consent-contaminated subject (the FALLBACK path exists in exec-chain-fresh) would false-fail correct zero-mutation product behavior; (ii) the measurement that actually proves zero-mutation — final-minus-baseline delta — was never evaluated even though the driver captured both endpoints. Run-2's G13 required manual 1→1 reconstruction precisely because the emission didn't carry baseline semantics.

## Repair construction
- delta semantics: `no_partial_event_row` now asserts final-minus-baseline `eq '0'`, computed from the driver's machine-captured `consentBefore`/`consentAfterSuspended`.
- endpoints preserved: new `consent_count_endpoints` assertion records `baseline=N;final=M` verbatim in emitted evidence — the baseline is IN the evidence, never reconstructed after the fact.
- negative-result and `inactive_write_denied` canonical strings now carry `consentDelta` instead of bare `consentRows` (honest-naming alignment: the token names what is measured).
- missing-baseline fails closed: absent/non-numeric endpoints → null observed → honest fail, never vacuous pass. Schema-note: emitted assertion set gains one member (endpoints); validator per-class semantics review should expect the new key.

## Control evidence (real transformer, fixture driver outputs, this host)
Four fixtures executed through emit-script-evidence.mjs end-to-end:
1. POSITIVE (baseline=0, final=0, errorVisible): all assertions PASS, delta=0, endpoints `baseline=0;final=0` — correct zero-mutation measurement.
2. NEGATIVE-MUTATION (baseline=0, final=1): `no_partial_event_row` FAILS observed "1"; `inactive_write_denied` FAILS; G13-N1 negative-result FAILS — instrument detects the mutation exactly.
3. CONTAMINATED-BASELINE (baseline=1, final=1): PASSES with delta=0, endpoints `baseline=1;final=1` — the discriminating case the pre-repair instrument could never express: zero-mutation proven independent of absolute count.
4. MISSING-BASELINE (consentBefore absent): all three measurement assertions fail-closed null — honest failure, no vacuity path.

## Scope honesty
This is the FIRST baseline repair site (highest-value, the G13 class hinge). Remaining count-measurement sites per the scope plan (audit-row counts in g12/g14, generated-document counts in chain-fresh — partially baseline-aware already at the idempotency probe) are inventory-continue items, separate commits for diff isolation. Null-encoding and honest-naming items per plan sequencing. Mirror execution verification before run-3 per doctrine — these controls are transformer-level; driver-level capture verification belongs to the mirror.
