# [atlas] access-semantics evaluation layer implemented per CTO adjudication — 2026-12-20

The adjudication-pending label is discharged: the EG surface evaluation layer now implements the CTO ruling exactly.

## What landed
- `surface_read_access_operational` assertion (uniform structural-health composition per ruling (c)): per applicable surface — httpStatus==200 AND renderComplete AND appShellPresent AND NOT errorRenderStructured. Violation count asserted zero. NEVER a denial verdict — the composition measures exactly ruling (a)(i) and nothing else.
- surfaceStructures gain `readAccessOperational` per-surface boolean (null when capture incomplete — typed, never conflated).
- Semantics labels updated: `adjudicated-read-access-disclosure-corroboration-capture-integrity-never-denial-verdicts` — the three roles named exactly per ruling (a)/(e); no vocabulary implying UI-expressed denial measurement anywhere.
- NOT_RUN fallback aligned: uniform key set across run/not-run (including contractor_boundary_structural — a uniformity gap caught in self-review).
## Verification (real transformer)
- self-test 12/12 pass
- positive fixture: assertion passes observed=0 with fully-operational structure vectors
- error-render discrimination fixture: errorRenderStructured=true on one surface → violation counted → assertion FAILS observed=1. Server-error renders can never read as operational access.
## SCHEMA NOTE for v4 (loud)
New key `surface_read_access_operational` in all EG assertion sets (run + NOT_RUN uniformly). Census-revalidation at the run-3 pin per ruling (d) is v4/oracle-scope — noted here for pairing completeness.
