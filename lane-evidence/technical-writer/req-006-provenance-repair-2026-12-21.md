# Technical writer lane evidence — REQ-006 provenance repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 151 (REQ queue, row 6 of 71)

## Repair — REQ-006 repository provenance/privacy transition

Machine-verified facts: docs/PROVENANCE.md and scripts/export-public-allowlist.ts exist; CI carries
a dedicated secret_scan step (ci.yml lines 57-58 executing npm run scan:secrets). **Summary-level
duplication artifact found and repaired:** the requirement summary itself carried union-merge
duplication ('no destructive public history rewrite' twice verbatim) — a new artifact location class
beyond col6/col7, deduplicated in place. Honest limits exacted: no-rewrite posture is process
discipline not mechanically enforced; allowlist completeness requires manual review of new paths.
Classification unchanged: Implemented but not independently verified. Remaining REQ queue: 61 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green; 1 insertion/1 deletion diff.
