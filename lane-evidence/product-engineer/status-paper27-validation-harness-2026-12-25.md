# product-engineer — PAPER-27 discharged as validation-harness completion (PR #162)

## Honest byte-inventory (read-before-implement)

The round-3 assignment named four spec items. All four were already integration
law through the 2026-12-24/25 implementation wave — registered here byte-exactly
rather than re-implemented as make-work:

- backend class: PR144 merged, alva adapter-atom verification PASS
- commit-retention transition: five callers wired retention-first, byte-verified
  through the PR145 merge resolution (register lines 281-285)
- backend selection + fail-closed production posture: lib/storage.ts factory
- evidence-verification read path: hashDocumentObject consumed at the download
  route — every read integrity-verified, strictly stronger than the audit-only
  verifyDocument design intent

The genuinely open delta: the validation half — zero machine-pinned regression
protection for the wiring invariant. Byte-inspection verified correctness once;
only a machine pin catches future reordering. Implemented as a tests-only PR:

- storage-retention-wiring 8/8: shape-aware structural pins — direct-insert,
  indirect-single (processDocumentUpload), indirect-batch (atomic-transaction
  end-of-batch retention + abort-scope compensation). Zero-bypass census.
- document-storage-lifecycle 7/7: seam contract through the local harness —
  write-once, org scoping, tamper-observability, integrity gates both directions,
  fail-closed selection both species.

## Process findings registered for the fleet

1. Batch compensation is abort-scope, NOT per-commit: per-commit deletion inside
   the batch would destroy already-inserted rows' objects while siblings roll
   back. First test draft asserted the wrong shape; the correct semantics is now
   machine-pinned as itself.
2. Harness module-cache hazard: seam captures storageRoot at import time;
   per-test reimport patterns silently write into the first harness's directory.

## Lane state

PAPER-27 PR in gate. Pivoting to PAPER-9 (deployment/rollback workflow bytes) —
spec reading: PR157 migration-currency witness shape, existing deploy workflows.
