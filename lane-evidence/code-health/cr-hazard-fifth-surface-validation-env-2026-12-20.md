# CR hazard family — fifth surface: validation-environment materialization
**Date:** 2026-12-20 · **Lane:** code-health · **Addendum to the hazard inventory (patch-application-autocrlf-hazard-2026-12-20.md and successors)**

## The instance

viktor's heavy-validation execution record at 9f9123dc discloses: `core.autocrlf=true` checkout produced CRLF working-tree bytes in the validation environment; the `contractor-portal-boundary` migration-text test failed on `\r\n` until the file was re-materialized from git blob (LF). Blob bytes unchanged; certified content identical.

## Inventory now stands at five surfaces

1. Checkout conversion (working-tree ≠ blob under autocrlf)
2. Pipeline generation (CR bytes introduced in artifact pipelines)
3. Patch consumption (`git apply` from working tree fails; consume via blob extraction)
4. Worktree materialization (`git worktree add` re-converts; 548 CR bytes observed)
5. **Validation-environment materialization** — heavy-validation floor executions on autocrlf hosts inherit CRLF working bytes, producing false product-red on byte-sensitive tests (migration text, fixture hashes, anything reading files raw)

The standing rule already covers surface 5 without modification — *verify CR counts of patch and target, consume patches from blobs, force LF in verification worktrees* — and viktor's remediation (re-materialize from blob) is exactly the prescribed fix, independently arrived at. That convergence is worth recording: the rule is not just correct, it is what competent operators reinvent when the hazard bites. The post-certification remediation case (eliminate autocrlf ambiguity at the repo level rather than per-host discipline) strengthens with each additional surface; five surfaces across four distinct operational phases is no longer a collection of anecdotes but a structural argument.

## Note on the validation result itself

viktor's floor at 9f9123dc: lint/typecheck/migration-list/evidence-deps/build/uat-scan all PASS (scanner 19/19 green inside the floor — further independent confirmation), 244 migrations conformant in `validate:migration-list` (matching this lane's hygiene count exactly), residuals correctly classified: ratchet red pre-registered as the *correct* outcome at that commit per R4, POSIX-only backup fixtures environmentally unpassable on Windows, timeouts host-margin. Attribution discipline holding at every seam. Nothing lane-actionable beyond this inventory update.
