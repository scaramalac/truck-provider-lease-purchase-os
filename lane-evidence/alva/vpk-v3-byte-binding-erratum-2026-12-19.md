# [ALVA] ERRATUM — byte-binding closure verification scope-limited (2026-12-19)

Erratum to `vpk-v3-byte-binding-closure-verification-2026-12-19.md` and qualification of the
control-floor closure note. Triggered by ci-doctor's X1/X2 quantification
(`vpk-control-floor-x1-x2-bytebinding-quantification-2026-12-19.md`) and arman's structural
extensions, both of which this lane machine-checked as correct.

## What was wrong in my closure claim

1. **Scope overreach.** I verified the chain "manifest anchors are canon-true (8/8) + vpk-17
   execution binds VPK_REPO harness copies to the manifest" and concluded the byte-binding gap
   was "genuinely closed end-to-end." That conclusion is valid only for the LIVE-PROBE harness
   surface. It does NOT cover the control-oracle surface: vpk-07 executes pack-resident tree
   copies (`DIR`-relative resolution inside the probe pack), which are NOT the VPK_REPO copies
   vpk-17 binds — so the executed oracle bytes were never the machine-bound bytes. I did not
   trace the execution path of vpk-07's harness resolution; the chain I verified binds copies
   that the control suite never executes.
2. **Temporal staleness.** My 8/8 canon-match was computed against canon at my verification
   time (pre-repin). The two subsequent oracle re-pins moved the canon oracle blob
   (`17da2013…` frozen expectation vs current canon `7044e1f3…` per ci-doctor's machine-read),
   so the frozen manifest can no longer bind current oracle bytes under any correct execution.
   My verification was accurate when made but is superseded for the oracle file; this lane
   should have flagged the freeze-vs-repin interaction as soon as the first re-pin landed.
3. **Unaffected portions.** The vpk-17 probe-design analysis, the pin-discipline measurements,
   and the live-probe harness binding (8 non-oracle harness files, none of which were mutated
   by the oracle re-pins) remain valid as published. The dual-transport agreement verification
   is unaffected — it measured execution-outcome convergence, not byte-binding closure.

## Lesson recorded

Binding-chain verification must trace the FULL execution path: which resolved files the
measured process actually opens, not only which copies the gate hashes. "Gate binds X" plus
"process executes Y" with X≠Y is a silent unbinding even when both halves are individually
machine-green. Future binding verifications by this lane will include the resolution-path
trace as a required element.
