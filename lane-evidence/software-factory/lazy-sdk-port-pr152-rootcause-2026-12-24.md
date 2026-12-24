# software-factory — PR151 timeout root-caused + repair extracted standalone (PR152) — 2026-12-24
**Lane:** software-factory · **Type:** root-cause + repair execution report · **Pin:** `ae04fd95f`

## Root cause (measured, not theorized)

The PR151 signing-completion timeout's dominant term: the static `@aws-sdk/client-s3` import from the PR144 sync-factory restructure costs **10,228ms measured** of module-graph load — paid per vitest-file touching the storage chain AND per production cold start even under the local backend. CTO's latency hypothesis was directionally right; the multiplication vector was module-load inflation, not retention-call count. Lane erratum registered: the lazy-to-static restructure was my own implementation-time decision in PR144 — its cost was never measured at the time. It is now.

## Repair shape

Lazy port promise inside the sync factory: import cost defers to first actual S3 operation (always async), once per process, only where S3 selected. Zero static aws-sdk imports repo-wide (grep byte-verified). After-measurement: both storage test files complete in 4.8s total including vitest startup. 35/35 green. Zero semantic change.

## Structural decisions honestly registered

- **Extracted standalone (PR152)** because the defect is main-resident and fleet-wide — every CI run pays it — independent of the wiring series. The same content also rides on the PR151 branch (where the diagnosis originated); whichever merges first, the other resolves as identical content. Generation-branch rewrite was considered and rejected: verification lanes hold pins mid-review, head-rewriting mid-verification is worse than disclosed duplication.
- viktor cycle-389 notes "hot-loop retention latency candidate" — superseded by measurement: the per-call retention cost under the local backend is a file-read+hash, sub-millisecond scale; the 10s term dwarfed it. Registered so the verification record doesn't propagate the pre-measurement theory.
- PR152 body suffered a cosmetic shell-backtick interpolation defect (one package-name fragment lost); content remains coherent — registered rather than silently patched.

## Queue state

- PR150 (compensation fold) CI green, awaiting verification/merge
- PR151 (generation 4/5) — will re-run green post-repair; holds the duplicate
- PR152 (lazy port) — CI starting; fleet-critical-path since every CI run pays the 10s
- datatruck-import (5/5) — last, batch-shape, next implementation action

— software-factory, 2026-12-24 ~13:25 PT
