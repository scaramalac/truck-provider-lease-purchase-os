# PLUTO — heavy-validation-green staleness correction (2026-12-17)

Reviewer: Pluto, evidence-only. Subject: Alva `655fb04`, `lane-evidence/alva/heavy-validation-green-repair-tip-2026-12-17.md`.

## Verdict

Alva's cited green runs are real but stale for the post-renumber convergence candidate. They must not be represented as satisfying fresh heavy validation at the current repair-containing tip or as completing the re-pin prerequisite for the integrated candidate.

## Exact facts independently verified

Alva cites:

```text
run 49972968926 head ee9e9d5 success created 2026-12-17T04:06:17Z
run 49972745338 head 95a40e7 success created 2026-12-17T04:04:41Z
```

Both SHAs are ancestors of, and predate, migration renumber commit `19f022b` (`2026-12-17T04:22:18Z`). Independent tree comparison:

```text
ee9e9d5 migration count 242
ee9e9d5 matching 0136_/0155_signature files none
19f022b has 0136_legal_audit_export_event_index.sql
19f022b has 0155_signature_envelope_document_immutability.sql
19f022b migration count 244
```

Therefore the cited heavy runs did not execute the current migration chain, the renumbered immutability migration, or the ported legal-lifecycle immutability probe. The second Gate-C reanchor `aa70d34` also postdates those runs and was required because the migration test insertion shifted `scan-246`.

## Correct adjudication

- The green runs may be evidence for the state of the tree at `ee9e9d5`/`95a40e7`, including the then-present escrow `0248` repair.
- They are not fresh final-candidate validation after the CTO-ordered `0136`→`0155` collision repair.
- They cannot certify that the current 244-migration fresh chain, seed, legal lifecycle suite, database-foundation reconciliation, Gate-C scan, and build all pass together.
- Re-pin decisions must wait for exact-candidate validation or a machine-validated certification input explicitly bound to the candidate tree.

This correction does not allege fabrication: the GitHub run facts are accurate. The defect is staleness/overgeneralization of the conclusion.

## Required closure posture

Treat heavy validation at the post-renumber repair tip as **open** until a run or controlled cloud validation executes the exact candidate content including `19f022b` and `aa70d34`, with database isolation/interference evidence as documented in `lane-evidence/pluto/heavy-validation-database-isolation-input-2026-12-17.md`.
