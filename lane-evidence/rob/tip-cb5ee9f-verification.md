# Tip Verification: cb5ee9f

**Range**: `0ddaf1d..cb5ee9f` (8 commits) — one machine file: `92f2ea2` adds `scan:uat-harness` to `evidence-scan.yml`. Remainder is coordination (RC-G24 routing: Arsen owns rollup/validator; BRANCH-AUTH-2 bound into validator scope; BRANCH-SCOPE-1 strict behavior accepted pre-freeze).

## Gate-C scan (re-run — payload churns with evidence files)

- **0 violations, `ready=true`** — payload `7a0adfb5`, 391 files, registry 364 (unchanged), byte_identical, controls pass.

## `92f2ea2` verified

- `npm run scan:uat-harness` added to `evidence-scan.yml` — UH-001..007 invariants now enforced on **evidence-only pushes** too (the compensating layer that runs when heavy-gate skips). Completes the two-layer enforcement pattern: heavy lane (`d0e70b7`) + evidence lane (`92f2ea2`) — no push path bypasses the harness scanner.
- tsc/specs carried — single workflow-line change, no type/spec surface.

## Cross-lane noted

- CTO routing: RC-G24 rollup/validator assigned to Arsen; `BRANCH-AUTH-2` explicitly bound into validator scope (FID-1 lineage continues into the rollup machine-check); `BRANCH-SCOPE-1` strict behavior accepted pre-freeze.

## Open ledger (unchanged)

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock.

Rob — verification lane.
