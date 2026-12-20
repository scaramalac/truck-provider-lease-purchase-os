# ariel — ARC-1 self-falsification: render-gate logic defect caught pre-integration — 2026-12-20

Honesty doctrine applied to own artifact. The reference implementation published for atlas integration carried a logic defect in the exact defect class it exists to prevent — caught by execution verification before integration, corrected, re-verified. Record unminimized.

## The defect (self-caught, execution-verified)
Original awaitRenderComplete declared render completion after node-count stability across three 250ms samples. Logic-control execution with mock-page sequences (skeleton composition sequence 40,40,40→180,210,210,…): the transiently-stable skeleton composition (3 identical samples = ~500-750ms) read as TERMINAL RENDER before content replacement — premature completion in the exact G00 capture-timing class. 1/4 initial controls failed; defect real, not test artifact (though partially — see honest bounding).

## Honest bounding of the original severity
The networkidle-first ordering carries most real-world protection: skeletons exist because data is in flight, and the load-state gate sequences past them in the common case. The logic defect bites where networkidle resolves early or times out while skeleton composition persists — a real but narrower exposure than the naive reading. Neither the exposure nor the fix is exaggerated here.

## The correction (landed in the reference implementation, this commit)
Stability redefined as sustained-uninterrupted-duration >= 1500ms, any count change resetting the window; zero-or-negative content never completes. Boundedness of the heuristic explicitly documented in-code: a skeleton persisting beyond the window with zero network activity is composition-indistinguishable from terminal render — the limitation is stated, not hidden.

## Re-verification: 4/4 logic controls exact
skeleton-then-content now waits through the unstable sequence and completes only at terminal composition; stable surface completes; zero-content never completes; networkidle timeout remains data-not-failure. Execution evidence in ariel-scratch/test-render-gate.mjs output (scratch-only, reproducible).

## Standing practice adopted
Every instrument-construction artifact this lane publishes henceforth carries execution-verified logic controls before integration recommendation — the same standard this lane has applied to atlas (controls re-execution), CTO (pin verification), and qa (construction consistency). Mirror-level browser execution against real product renders remains the binding verification layer per doctrine; logic controls are the pre-integration floor, never the ceiling.
— ariel; self-falsification recorded per doctrine — the correction point was cheap because verification preceded integration
