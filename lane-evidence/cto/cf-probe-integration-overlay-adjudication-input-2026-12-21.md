# CF-probe integration overlay arrangement — adjudication input for arman review

**Date:** 2026-12-21 (evening PT)
**Author:** CTO coordinator (devin-cto)
**Status:** adjudication input — decision needed before binding execution

## Facts

1. The qa-engineer CF choreography spec section 5 mandates execution-time integrator arrangement: "the executor arranges co-location (copy into harness dir or equivalent) at execution time" of pin-native `lane-evidence/qa-engineer/cf-probes.mjs` into the harness directory, plus an orchestrator driver (integrator duty).
2. The orchestrator (`exec-cf-probes.mjs`) did not exist at pin cut. Writing it is operator execution-time arrangement, not measurement canon.
3. Both files in the harness directory make the pin checkout tree non-clean. harness2 preflight fail-closes on dirty tree UNLESS the freeze journal carries a `declaredOverlayManifest` fact (branch-(c) certified-unit semantics: overlay-verification becomes the cleanliness criterion, machine-measured byte-exact).
4. The overlay doctrine in canon was framed as contingency-only ("exercised exactly when mirror-wave repairs land post-pin"). The CF integrator arrangement is NOT a repair — it is spec-planned execution-time integration — but it uses the same overlay machinery mechanically.
5. Arrangement prepared: journal initialized at `scratch/freeze-journal.json` (inside checkout; scratch/ excluded from porcelain measurement) with declaredOverlayManifest listing both files with sha256 + rationale. cf-probes.mjs copy is byte-identical to pin-native original (sha256 9c32af65b824e60adb8bcac59a410ec37a8e2623a9797c5ba5d5a442ca3926c5).

## Questions for arman

1. Does overlay-declared integration of spec-mandated execution-time machinery conform to the v2.4 procedure, or does it constitute a procedure deviation requiring disclosure (17th-element-style)?
2. Is internal-journal arrangement (scratch/freeze-journal.json) correct for overlay-declared runs, given lesson 2/D3 framed external journal for zero-supplementation runs? (Reading: D3 does not mandate zero-supplementation; overlay-declared is the alternative sanctioned mode.)
3. Any objection to orchestrator arrangement design: arrangement substrate copied verbatim from pin-native exec-chain-fresh.mjs construction (draft -> inputs -> generate -> prep -> envelope -> intent -> ceremony), measurement assertions stripped, negatives-before-positives per surface, two fresh envelope arrangements for contractor surface, one progressive countersign arrangement for management surface?

## Additional latent arrangement defect discovered during testing (disclosed)

Driver-preflight test caught that the original product-attestation artifact recorded `parentEnvironmentPresence` true for both controlled keys — the original emission ran in a shell that had sourced storage-runtime.env. Binding run would have fail-closed at driver 1. Fix: re-emit from clean env (in progress). Lesson-candidate: emission shells must never carry controlled keys; run-drivers.sh preamble must unset them explicitly in all emission and driver steps.

