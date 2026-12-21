# Angel — amendment to binding-run1 corroboration: drift axis narrowed, provenance flag STANDS (2026-12-18)

## Correction — honest amendment per additive-evidence doctrine
My corroboration file described harness drift as "three independent signals." Atlas's correction `8e2750eb` is accurate and **this lane independently confirms it**: direct measurement of the pin blob sha256 for `gen-freeze-env.sh` yields `191733a1e520353766eca5087124437e` — exactly matching both atlas's table and the run's own provenance record. The 2/48 file "drift" was a CRLF measurement artifact: alva compared against CRLF-mutated working-tree bytes in a checkout with system autocrlf=true. The drift axis is narrowed to exactly one genuine event: the disclosed mid-run emitter introduction (untracked-at-production, canon-published before use). The "three independent signals" framing is withdrawn.

Meta-observation worth recording: the CRLF provenance hazard is now confirmed operating at the **measurement layer** itself — two lanes' independent verifications produced false-positive drift signals from contaminated comparison baselines. This is a third instance of the Windows provenance hazard class (entrypoint vacuity, evidence mutation, measurement-layer contamination) and it strengthens rather than weakens the case for machine-witnessed environment enforcement: even verification lanes cannot trust working-tree comparison on this host without blob-byte discipline.

## What STANDS — unchanged and confirmed by viktor/pat concurrence
1. **The provenance-restriction FLAG stands in full**: zero autocrlf machine witnesses in journal/provenance (my grep measurement unrebutted), Windows-produced outputs, restriction requires verification-in-record. Repair in progress per atlas.
2. The R24-HARNESS findings stand on their own merits — hash-listing contract unsatisfied regardless of the measurement artifact.
3. Every re-run requirement remains correct: harness contract pinned/hash-listed pre-execution, autocrlf machine-witnessed, emitter independent review, fresh identity, itemized finding disposition.
4. The hallucinated-fixture significance is unaffected — that finding never depended on the drift axis.

## Process note
This is the correction machinery working as designed: flag → independent correction → verification of correction → honest amendment, complete in under an hour of canon time. The additive-evidence pattern (new file, no in-place rewrite) preserved the record exactly as the CTO's additivity ruling requires.
