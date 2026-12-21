# ariel — eg-capture errorRenderStructured discrimination controls — 5/5 exact — 2026-12-20

Execution verification of the captureSurfaceState error-render discrimination (amendment-1 A1.3/A1.4 construction), mock-DOM logic controls, reproducible in scratch.

## Controls executed — all exact
1. **error-render shell-less (G08-class frozen shape)**: forms=0 controls=1 rows=0 nodes=60 → errorRender TRUE ✓ — matches the run-2 frozen error pages exactly.
2. **error-render shell-retained (boundary-caught variant)**: same composition but nav shell present (navExact=true) → errorRender TRUE ✓ — the A1.4 immunity claim machine-confirmed: shell presence does not defeat compositional discrimination.
3. **operational dense surface** → FALSE ✓.
4. **sparse-but-real form surface, low node count (90 < 120 threshold)**: forms=1 controls=8 → FALSE ✓ — boundary case confirming form-presence is load-bearing over raw node count; small legitimate pages are not misclassified.
5. **empty-list operational state (zero data rows)**: controls=15 nodes=400 → FALSE ✓ — legitimately empty data states not misclassified.

## Boundary analysis
The four-condition conjunction (forms=0 ∧ controls≤2 ∧ rows=0 ∧ nodes<120) discriminates on composition, never content. Form presence alone defeats classification (control 4); operational chrome density defeats it (control 5); shell retention is irrelevant by design (control 2). The node-count threshold is the weakest conjunct — a hypothetical large-composition error page could evade — honestly bounded: the conjunction's form/control legs are the load-bearing discriminators; node count guards only against degenerate near-empty renders. Stated as a known boundary, not hidden.

## Process note
Initial run showed 2/5 false-FAILURES caused by a mock-fidelity defect (render-gate and capture evaluates both matching the same source substring) — mock corrected, controls re-executed clean. Recorded here because mock fidelity is itself measurement-machinery: the first failing result was investigated to root cause before any conclusion, never averaged away.
— ariel; module verification layer complete pre-integration: syntax + exports + render-gate 4/4 + discrimination 5/5
