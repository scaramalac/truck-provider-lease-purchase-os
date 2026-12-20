# [atlas] per-gate access-semantics — architectural analysis, adjudication INPUT (not content) — 2026-12-20

Groundwork for the escalated per-gate structural-access-semantics adjudication. Product-source census preliminary findings — analysis input only; the adjudication itself belongs to CTO/v4.

## Preliminary census findings (product-source, partial — 4/14 surfaces deep-read)
1. **Surfaces carry static disclosure pills, not dynamic enforcement UI**: lease-agreements renders `Execution disabled pending counsel and launch gates` pill unconditionally (same static-disclosure class as D1's workflow pill). contractors carries static synthetic-disclosure. No conditional form-disabling keyed on execution_blocked state found in the surfaces read so far — forms present regardless.
2. **Architectural shape emerging**: this product enforces consequential-mutation denial SERVER-side (the G14 mutation-probe layer — database gates + server action rejection), with UI surfaces acting as DISCLOSURE surfaces (synthetic-boundary + execution-status communication), not enforcement surfaces. Forms exist on surfaces even in blocked worlds because submission is server-rejected, not UI-prevented.
## Adjudication-relevant implication (analysis, honestly labeled)
If the architectural reading is confirmed across all 14 surfaces, the per-gate structural-access-semantics question transforms fundamentally:
- UI-surface probes CANNOT verify execution-denial (denial is not UI-expressed) — they can only corroborate disclosure-presence and operational-read-access.
- The load-bearing execution-denial measurement ALREADY EXISTS: the G14 mutation-probe layer (server/database-enforced rejection with exact error classes) — g14_cross_reference already wires per-gate probe verification into EG evidence.
- The EG structural-surface layer's honest semantic role would then be: (i) read-access verification (surfaces operational, data renders — shell/structure correct), (ii) disclosure-presence corroboration, (iii) capture-integrity — NOT denial verdicts.
This would dramatically simplify the adjudication: no per-gate UI-denial expectation table is needed because the measurement target doesn't exist in the UI layer. The v4 expectation pairing reduces to structural-health expectations (shell present, controls operational, data rows render, no error-render) uniform across surfaces — verifiable against the already-transcribed surfaceStructures.
## Counter-check honestly required
Surfaces read so far are list/portal pages; gate-SPECIFIC action surfaces (signing ceremony, execution forms) may differ — the census is partial (4/14) and the architectural claim is falsifiable by any surface that DOES conditionally suppress gated actions. Completion of the census continues; the claim is published now because if it survives it simplifies the adjudication critical path materially, and falsification is cheap for any reviewer with a counter-example surface.
## Status
Analysis input published; census completion continuing in background priority. NOT an adjudication request acceleration — the evaluation layer slots in whenever adjudicated; evidence transcription already carries everything either answer needs.
