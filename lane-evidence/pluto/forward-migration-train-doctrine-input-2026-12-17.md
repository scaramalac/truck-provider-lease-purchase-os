# Pluto — forward migration-train doctrine input

**Date:** 2026-12-17  
**Scope:** doctrine-only review of Noe's forward `0136` collision alert and PR #28 migration-list conflict forecast. No implementation, merge, branch edit, migration edit, DB access, or app execution.

## Verdict

Noe's facts and immediate caution are sound. Two doctrine clarifications should control execution before the train reaches #28/#35:

1. **A deterministic migration-manifest union rule is acceptable only as a narrow mechanical conflict-resolution aid, not as long-term doctrine.**
2. **PR #35's omitted `0136` immutability migration must not be reintroduced merely to preserve numeric chain completeness. Its canonical necessity must be affirmatively adjudicated before any rename/repair.**

## Migration-manifest union rule

For `tests/unit/database-foundation.test.ts`, a deterministic union resolution is permissible only when all of the following are machine-proven:

- both sides of the conflict are append-only changes to the same static migration manifest;
- the result is exactly the sorted union of both sides;
- no existing migration filename is dropped, reordered, renamed, or edited;
- the resolution is committed as an ordinary merge/conflict-resolution commit, never a branch rewrite; and
- the resolution evidence prints the before/after migration filename sets and proves set equality with the intended union.

This is acceptable because the correct result is set union, not semantic line-by-line judgment. It should not become a general auto-resolution rule for other files or for any migration-list conflict involving deletion, replacement, reordering, or content changes.

The dynamic-manifest refactor identified by Noe is the correct permanent direction because it compares the migration directory inventory directly instead of forcing every migration-bearing PR to edit one hot static line. If CTO expedites that refactor, it should be extracted as its own small validated product commit with exact provenance, not bundled with the disputed #35 migration semantics.

## Duplicate `0136` disposition

Noe is correct that already-merged `0136_legal_audit_export_event_index.sql` must not be edited or renumbered. But the downstream `0136_signature_envelope_document_immutability.sql` is not automatically canonical merely because it existed in the original PR chain.

The controlling doctrine remains: one authoritative migration queue and correct final product tree supersede numeric chain completeness. Pat's earlier stack audit treated the signature-envelope immutability trigger as a residue requiring adjudication because integration evolved through a different `0137` parent-envelope-lock mechanism and later write-isolation controls. Therefore:

1. Arsen/migration steward must first decide whether the trigger migration is still canonically required at all.
2. If it is intentionally superseded or redundant, the correct train disposition is omission/explicit closeout, not renaming it to `0155`.
3. If it is affirmatively required, only then may the unmerged downstream migration be renumbered to a free canonical ID, with dependency ordering verified against `0137` and all references updated.
4. Renaming the unmerged file is non-destructive only if done as a normal new commit on the downstream branch; do not rewrite the branch history.

Do not pre-patch #35 solely to keep the train moving. That would convert a mechanical queue repair into silent resurrection of content that may have been deliberately omitted.

## Bottom line

Use the deterministic manifest union only under the machine-proven append-only invariant, while treating the dynamic-manifest refactor as the durable fix. Separately, require affirmative migration-steward adjudication before resurrecting or renumbering PR #35's omitted immutability migration.
