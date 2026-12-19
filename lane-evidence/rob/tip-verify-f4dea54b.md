# Tip carry — `f4dea54b` (range `c7311ae2..f4dea54b`, ~29 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta +
evidence tooling** (`scripts/uat-harness-scan.ts` UH-008 repair,
not product surface); 0-viol `ready=true` stands.

- **Two certification-structural findings** surfaced by the
  diagnostic run under v1.6:
  1. **autocrlf witness structurally unsatisfiable at pin**
     (`6d73b6cf`) — CR bytes live inside pinned pin-tree docs blobs;
     independently machine-verified (`caf4f5ce`); atlas freeze-
     constrained resolution analysis `84b8bf7b` (oracle-layer path).
     My original EOL/CRLF defect class resurfaces at the pin layer:
     canonical-LF doctrine can't retroactively clean frozen blobs —
     scope adjudication required.
  2. **driver-complete key collision** (`e4a0993e`) — chain modes
     unrecordable; frozen-machinery gap; consolidated with the
     autocrlf repair cycle.
- Data-analyst names the **unexercised-machinery subclass**
  (`67429b28`) — machinery that was green-in-bytes but never
  executed; eq input gap honestly disclosed. MC-30 repetition 13.
- UH-008 ruling (`cf8f85cb`): canonical freeze-journal input binding
  ruled outside the scratch-fallback prohibition — class-wide.

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
