# [atlas] null-encoding disambiguation — enumeration closure — 2026-12-20

Scope-plan item 2 dispositioned by total census using the corrected post-FALS-B1 method (complete call-site census, not pattern-grep — every `|| null`/`?? null`/`= null` site across all 8 driver files classified individually). Falsifiability terms stated per doctrine: any null-encoding site absent from this census reopens the closure.

## Total census — every null-producing site, driver surface
**exec-g14-v2.mjs (10 sites)**
1. stderrFirstLine ×4 (probe outcomes, positive control, exemption control, absent-gate control) — DEFECT CLASS, REPAIRED (stderrFirstLineState explicit enums, commit a6ab73c0, ariel cross-reviewed + NEN-1 corrected).
2. absenceProof — REPAIRED (absenceProofState trinity, same commit).
3. JSON canonicalization null (line 8) — serialization semantics, not measurement encoding. SAFE.
4. outputArtifact/outputWriteError control-flow — internal, never emitted ambiguously. SAFE.
**exec-chain-fresh.mjs (4 sites)**: g13ProbeError/restorationError/probeError initializations — error-accumulator control flow consumed locally into typed booleans/fields before emission (e.g. `restored = restorationError === null && statusAfter === 'active'` — the null never reaches evidence as measurement content). SAFE by consumption.
**exec-g00-g03.mjs (1 site)**: workflowId initialization — control flow. SAFE.
**exec-g11.mjs (1 site)**: scanStatus empty-to-null conversion — single-valued measured-absence (arrangement query produced no status column can mean exactly one thing in context: no scan row arranged). Marginal-acceptable; documented rather than altered — altering encoding without consumer need would be churn. SAFE-with-note.
**exec-batch1.mjs / exec-eg-all-v2.mjs / exec-eg-contractor-probes.mjs (0 sites)**: batch1 clean; EG family now null-conflation-free BY DESIGN — ariel's structural capture encodes transport failure as machine-typed facts (navigationError string vs httpStatus null disjoint, captureError typed), the exact disambiguation doctrine implemented at construction.
## Closure claim
Item 2 COMPLETE: exactly one defect class existed (G14 probe outcomes — repaired, cross-reviewed, NEN-1-refined); every other site classified safe-by-consumption, serialization-only, or conflation-free-by-construction. The emission layer's downstream honest-null fail-closed semantics were verified correct in the original inventory and remain untouched.
## Track B.1 atlas scope status
All four scope items now closed or closure-published: psql-probe (cross-reviewed), baselines (falsification-loop-closed), null-encoding (this closure), honest naming (regression-loop-closed). EG integration + IW2 landed CONFORM. Residual: per-gate access-semantics adjudication (CTO/v4, escalated), CBP-1 portal-invariant mirror validation, mirror execution verification wave.
