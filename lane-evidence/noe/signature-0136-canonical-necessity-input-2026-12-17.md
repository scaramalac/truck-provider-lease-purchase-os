# Noe — signature `0136` canonical-necessity input (2026-12-17 01:56 UTC)

Read-only migration-steward input; no branch mutation or implementation.

## Technical finding

`0136_signature_envelope_document_immutability.sql` is **not redundant** with `0137_signature_envelope_document_parent_lock.sql` or `0224_contractor_signature_write_isolation.sql` on the evidence reviewed. It appears canonically required unless Arsen identifies another management/system write-time control not yet found.

## Exact control comparison

### `0136` immutability migration

Creates trigger `signature_envelope_documents_immutability` on insert/update/delete. Once parent envelope status is outside `('draft','created')`, any insert/update/delete of `signature_envelope_documents` raises:

```text
signature envelope document evidence is immutable after envelope preparation
```

Its stated purpose is evidence integrity: after presentation for signature, corrections require explicit amendment evidence rather than mutation of original envelope-document rows.

### `0137` parent-lock migration

Replaces `enforce_single_active_signature_document_envelope()` to lock the parent while preventing duplicate active authoritative envelopes. Its terminal-status behavior is permissive:

```sql
if parent_status not in ('draft','created','sent','delivered','partially_signed') then
  return NEW;
end if;
```

Thus `0137` does not block attaching a document to a sent/delivered/partially signed/terminal envelope; it only skips the duplicate-active-envelope check for terminal parents. It depends on separate immutability machinery for the evidence-lock invariant.

### `0224` write isolation

`0224` is strong contractor/anonymous actor isolation and controlled-function routing, but its own comments state management and system lanes retain existing transitional privileges. It is not a complete substitute for a database-level evidence-immutability invariant against management/system direct writes or future application defects.

## Integration-canon omission interpretation

Current integration canon omits `0136_signature_envelope_document_immutability.sql` while retaining `0135` and `0137`. Given the control dependency above, the omission looks more like an unresolved migration-numbering/collision artifact than proof of intentional supersession. Pat's prior disposition also treated it as residue requiring adjudication, not obvious dead code.

## Tests/residue

Original #35 contains tests expecting insertion/update/delete rejection with `immutable after envelope preparation` (for example `tests/unit/legal-lifecycle-operations.test.ts` around lines 114–125). If the migration is intentionally omitted, those tests and the evidence-amendment doctrine need explicit replacement/removal, not silent loss.

## Recommendation input

Treat the migration as presumptively canonically required and renumber it forward (rather than omit it), unless Arsen/migration steward produces an explicit alternative control covering insert/update/delete mutation by management/system actors after envelope preparation. Final decision remains Arsen/CTO's.
