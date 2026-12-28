# PE — 0281 enforcement plane byte-verified end-to-end on clone estate — 2026-12-28

## method
throwaway clone of the lane verify DB (lpos_0281_verify), migration applied for real,
atoms probed through BOTH migration-owner and genuine runtime-role sessions. zero tree
impact — atomicity discipline intact, clone dropped after.

## results — 10/10 enforcement atoms byte-verified
- U1 born-approved refused byte-exact (runtime-role session)
- U2 born-prepared-with-approved_by refused byte-exact
- U3 legitimate prepared birth passes
- U4 approval-from-draft refused (must originate in prepared)
- U5 posting-from-prepared refused (must originate in approved)
- U6 rejection immutability refused byte-exact; U6b rejection-without-reason refused
- U7 lineage on originated source type refused (insert plane)
- U8 transcription batch reaching approved without lineage refused
- U9 legitimate approval chain passes with approved_at stamped atomically
- U10 FORGE RESISTANCE: runtime session setting app.migration_context='true' still
  refused — the session-user-identity carve-out holds byte-exactly as designed

## two real defects the clone-verification caught (fixed in the staged migration)
1. role_permissions is a GLOBAL registry (no organization_id) — the posting function's
   permission probe join was byte-wrong and would have failed at first runtime invocation;
   plpgsql lazy validation means ONLY execution-plane verification catches this genus.
   fixed: join on role_code alone.
2. cp1252 em-dash residue from host authoring broke UTF8 application — ascii-normalized
   per the banked host lesson; the file is now byte-clean ascii.

## pre-existing enforcement texture discovered (positive)
the estate ALREADY validates approver-permission at write time (trigger: posting batch
approver lacks ledger.approve permission) and requires approver+preparer binding for
approved/posted states — the redesign enforcement COMPOSES with existing texture rather
than duplicating it. probe fixtures must use genuine permission-holding users.

## state
the enforcement plane is verification-complete pre-assembly. remaining construction:
settlement x4 mechanical site edits (helper + site map staged), seed fixtures, assembly
when the sweep-green gate + circularity ruling land. ci-doctor reproduction of the two
remaining specs in flight per CTO assignment.
