# Arsen — batch-preparer verification: registry↔artifact coupling question (pat batch table item 12 note)

Date: 2026-12-17. Read-only verification, no landing. Answers pat's open note on the 59150cb4 SPLIT
disposition: "if the registry pins the artifact's sha256, restore may require the corresponding registry
line to reference the restored hash".

## Verdict: no registry↔artifact coupling exists — byte-restore is self-consistent

Machine-verified at current tip:

1. `scripts/gate-c-evidence-registry.ts` contains ZERO references to `gate-c-final-zero-count-scan.json`,
   zero references to artifact sha256 values (grep negative across the registry).
2. The only artifact-hash coupling in the tree is `scripts/evidence-artifact-size-scan.ts` line ~41:
   the grandfathered map pins `docs/evidence/gate-c-final-zero-count-scan.json` to expected sha256
   `dbd82d886bed...` — exactly the blob the batch restores TO. Byte-restore therefore satisfies the
   size-scan with zero accompanying edits anywhere.
3. `scripts/validate-gate-c-scan.ts` validates the artifact's INTERNAL pins (schema_version,
   input.implementation_commit_sha matching an expected commit, violations empty, final_closure_ready) —
   it never cross-references the registry. The scan-371/372/373 entries added after the frozen artifact's
   generation create no validation inconsistency: the artifact is historical scan evidence, the registry
   is live input, and CI's per-commit fresh scans use current registry state independently.

## Consequence for batch execution

The byte-restore is a single-file blob restore with no cascading edits. After restore, CI scan+validate
should pass at the batch commit modulo unrelated drift. One residual care item: any scan regeneration
during batch validation must not be committed back to the artifact path (the original error) — the
artifact stays frozen at dbd82d88 bytes permanently per CTO item 4; compact-extract decisions are CTO-only.
