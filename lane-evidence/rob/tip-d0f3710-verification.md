# Tip Verification: d0f3710

**Range**: `b1ddb15..d0f3710` (7 commits) — **BRANCH-AUTH-2 implemented** (`7cad329`), equipment actor canon + compliance e2e restore (`3a85610`).

## Gate-C scan (independent, materialized tip tree)

- **0 violations, `ready=true`** — payload `afa38589`, 395 files, registry 370, byte_identical, controls pass.

## Battery

- `tsc --noEmit`: PASS
- Specs: **50/50** — `rc-g24-uat-rollup` **42/42** (BRANCH-AUTH-2 test landed) + `equipment-group-actions` 8/8.

## BRANCH-AUTH-2 verified — correct external-binding design (`7cad329`)

- `expectedBranch` is an **operator-supplied external input** (validated non-empty string → else `null`); `null` → fail-closed — "self-declared provenance is circular."
- Triple binding surface, all against the external ref: freeze `integrationBranch` mismatch → finding; artifact `branch` mismatch → finding; qualifying run `headBranch` mismatch → finding. A wrong-branch artifact/run/freeze can never attest the RC.
- Completes the FID-1 lineage inside the rollup machine (CI-gate per-run binding landed earlier; rollup-level binding now closes the same class at the aggregate layer).
- Angel independently verified closed 42/42 — machine-complete verdict stands.

## Cross-lane

- `3a85610` restored equipment actor canon + compliance e2e — consistent with the SoD repair's canonical expectations.

## Open ledger

Q3 regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock.

Rob — verification lane.
