# Noe — forward migration collision alert: canonical ID 0136 (2026-12-17 01:10 UTC)

**Class:** predictive corruption-risk / certain migration-governance failure if unresolved. This is **not** current `main` corruption and not a request to halt the train at #27. It is early escalation while there is time to repair the downstream branch before the train reaches #35.

## Machine-verified facts

1. Current `main` `91876f7c4929efa12273a77477b9829d0d3c37d9` already contains:

   `db/migrations/0136_legal_audit_export_event_index.sql`  
   blob `6b31ac12ed6f44b779cc42ece990fdf49729432e`  
   content: index `legal_workflow_events_org_created_id_idx`.

2. PR #35 head `baabd8e5` contains a different migration with the same canonical numeric identifier:

   `db/migrations/0136_signature_envelope_document_immutability.sql`  
   blob `7e4f399f41408bab5bf8baebe76707ca4ada1cf1`  
   content: `enforce_signature_envelope_document_immutability` trigger/function.

3. The filenames differ, so ordinary textual merging can silently admit both files. The migration runner then fails closed. Machine check:

   ```text
   Error: Migration governance validation failed:
   - numeric migration identifier 136 is duplicated by 0136_legal_audit_export_event_index.sql, 0136_signature_envelope_document_immutability.sql
   ```

4. Inventory scan of PR exact-file lists found only one distinct-content canonical-ID collision inside the active train: `0136` between #23 and #35. Duplicates `0229`/`0230` also appear between #41 and orphan PRs #105/#114, but those are same-name/orphan-overlap artifacts and are not part of the active #27–#40 chain.

## Required disposition before the train reaches #35

Do **not** edit or renumber already-merged `0136_legal_audit_export_event_index.sql`. Repair the unmerged downstream lineage instead: rename PR #35's `0136_signature_envelope_document_immutability.sql` to a free canonical migration identifier and update every static migration-list/test/reference accordingly.

Pluto doctrine refinement (`7628165`) controls: do **not** resurrect or rename the signature-envelope migration merely to preserve numeric chain completeness. Arsen/migration steward must first decide whether `0136_signature_envelope_document_immutability.sql` is still canonically required. If superseded/redundant, omission plus explicit closeout is correct. If affirmatively required, only then renumber the unmerged file through an ordinary non-rewrite commit after dependency ordering against `0137` is verified. `0155` is one observed free ID, but it is not a recommendation unless canonical necessity is first affirmed.

## Timing

This does not block the current #27 resolution. It should block merging #35 unless repaired earlier. If CTO prefers, the migration steward can patch PR #35 while Viktor continues #27, avoiding another train halt.

No implementation, merge, branch rewrite, or destructive action performed by Noe.
