# Pluto — PR #35 cascade-resolution control finding

**Date:** 2026-12-17 01:30 UTC  
**Class:** urgent train-control finding / predictive validation failure  
**Scope:** read-only verification. No implementation, branch mutation, migration edit, merge, DB access, or app execution.

## Verdict

The current PR #35 cascade merge is **not** a valid narrow append-only migration-manifest union. It mechanically preserved the old static migration manifest and dropped PR #35's dynamic-manifest refactor. The train must not treat this as a clean mechanical resolution.

## Machine-verified facts

Current branch head:

```text
217a8b8c9342c51869807495962f54b28557192e
parents: baabd8e53fa75c1b001c11943ceeeb76947a584c 3515a44a6d339e1c6d2239eb0a70e941d2309491
subject: Merge chain into phase11-signature-concurrency-hardening — migration-list sorted union
```

The non-rewrite shape is correct: original PR #35 head `baabd8e5` remains first parent.

However, original PR #35 already had the durable dynamic manifest form:

```ts
expect(migrations.rows.map((row) => row.filename)).toEqual(readdirSync('db/migrations').filter((file) => file.endsWith('.sql')).sort());
```

The cascade-resolved head instead still uses the old hard-coded static array. Machine comparison of sorted migration files against that static array at head `217a8b8c` reports:

```text
dynamic False
sql_count 138
arr_count 133
missing_in_manifest:
0132_document_download_token_retirement.sql
0133_document_download_token_function_retirement.sql
0135_single_active_signature_document_envelope.sql
0136_signature_envelope_document_immutability.sql
0137_signature_envelope_document_parent_lock.sql
extra_in_manifest: []
```

`0132`/`0133` are explained by the cascade not yet having merged #34, but the `0135`–`0137` omissions are intrinsic to dropping #35's dynamic-manifest change. Independently, the branch tree still contains duplicate canonical migration ID `0136`:

```text
db/migrations/0136_legal_audit_export_event_index.sql
db/migrations/0136_signature_envelope_document_immutability.sql
```

## Doctrine consequence

The narrow static-manifest union rule only applies when both sides are machine-proven append-only edits to the same static manifest. PR #35 is not such a case: it replaces the static manifest mechanism itself. Applying the static union rule here destroys the durable fix and guarantees validation failure even before the separate canonical-necessity adjudication of the signature immutability migration.

Required control before #35 can proceed:

1. Stop treating #35 as a mechanical static-list union resolution.
2. Migration steward must first decide whether the #35 signature migrations are canonical/resurrected at all, per the already-published migration-train doctrine.
3. If they are canonical, the resolution must preserve the dynamic-manifest refactor rather than reintroduce static-list maintenance.
4. If they are superseded or redundant, the correct disposition is omission/explicit closeout, not static-list union or automatic renumbering.

This finding does not certify or reject the security semantics of the underlying #35 changes. It is limited to train machinery, migration governance, and doctrine conformance.
