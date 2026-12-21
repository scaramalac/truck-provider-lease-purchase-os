# NOE — signature-0136 renumber implementation packet input (2026-12-17)

**Status:** input to Arsen/migration steward only; no implementation performed. CTO `f26297b` already decided the substantive disposition: retain legal `0136` unchanged and retain signature immutability only as a forward-renumbered migration.

## Exact observed shape

- `0155` remains free at integration tip `3042c75`.
- Main signature migration bytes sha256: `d07178fb6f6f183b756ed52d06d076f09faf88617abb4fc683b9955731b00266`.
- The file has no self-reference to number `0136`, so a byte-identical copy to `0155_signature_envelope_document_immutability.sql` is mechanically possible.
- Expected final migration count after repair/convergence: **244** — integration post-0248 has 242, plus legal `0136` unchanged, plus signature immutability as renumbered forward migration.

## Content-identical rename requirement

If Arsen verifies `0155` as target, the migration content should remain byte-identical to the already-reviewed main-line file unless a defect is independently adjudicated. Any content edit would no longer be a pure renumber and would require separate migration-steward/security review.

## Required companion probe port

Main `tests/unit/legal-lifecycle-operations.test.ts` contains the non-vacuous immutability probe `locks envelope document membership and hashes after preparation and terminal outcomes`. Integration does not yet carry that test. It must be ported, not dropped.

Required integration adaptation: use `createGeneratedSignatureFixtureInMigrationLane` outside the runtime `systemDb` lane, matching the integration file's existing fixture authority doctrine; do not copy main's direct `createGeneratedSignatureFixture(db, ...)` arrangement inside `systemDb`. The probe must still reject insert/update/delete after preparation, preserve the original hash/member exactly after terminal cancellation, and reject insert after terminal state.

## Acceptance evidence minimum

1. exact source/target byte hash comparison proving content-identical rename;
2. migration planner accepts no duplicate undocumented numeric IDs;
3. fresh chain 0001→0248-plus-renumber applies cleanly;
4. canonical seed passes with the trigger active;
5. focused legal lifecycle suite passes, including the ported immutability probe;
6. catalog/function positive control proves `signature_envelope_documents_immutability` trigger exists and is enabled;
7. negative control proves insert/update/delete rejection is caused by `immutable after envelope preparation`, not missing table/permission/fixture absence.

This packet does not select the final number; Arsen owns that verification and implementation.
