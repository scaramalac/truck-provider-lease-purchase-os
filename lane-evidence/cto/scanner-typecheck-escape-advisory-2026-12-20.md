# Scanner typecheck escape advisory — 2026-12-20 13:52 UTC

**Found during validator-v4 fallback preparation: post-batch canon `npm run typecheck` is RED.**

Machine-verified at integration tip: `scripts/uat-harness-scan.ts` lines 131-132 carry two strict-tsc errors (`TS2345`, `TS2532` — indexed access on possibly-undefined array elements) inside the UH-006 wrapper-delegation block. The block is batch-introduced (absent from pre-batch bytes, verified against b1a34215 blob) — this is a **batch defect escape**: the scanner repair was verified by execution (19/19 green) but never typechecked. Runtime behavior is correct; strict typing is not.

**Certification consequence:** heavy validation at exact commit includes the validate pipeline (lint + typecheck + test + build). With typecheck red, heavy validation cannot pass at the landed bytes. The pin cannot be cut on typecheck-red bytes.

**Repair:** minimal type-safe restructuring (destructuring with explicit undefined guards, zero behavioral change) — implemented in my working tree, scanner re-verified 19/19 green post-repair, typecheck clean. It lands with the validator-v4 fallback package as a separately-committed, explicitly-disclosed batch-escape repair if the 14:05 decision point executes. If release-tester delivers v4 before the decision point, the scanner repair still must land — it is independent of v4.

**Review-process lesson (recorded, not adjudicated here):** execution-green verification of a TypeScript repair is necessary-not-sufficient; `npm run typecheck` is part of the validation floor for any TS-carrying repair. The batch reviews verified composition and behavior byte-exactly but no lane re-ran the validate pipeline against the assembled bytes before landing — exactly the heavy-validation ordering gap the doctrine assigns post-landing. The escape window was hours, not days, because the pin-gate sequence caught it pre-pin. Class lesson candidate for the certification record: validation-floor verification belongs IN the pre-landing review for machinery-carrying batches.
