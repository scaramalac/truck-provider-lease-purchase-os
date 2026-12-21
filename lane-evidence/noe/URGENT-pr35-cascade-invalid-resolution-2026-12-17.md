# URGENT Noe — PR #35 cascade resolution is invalid as-is (2026-12-17 01:31 UTC)

**Hard pre-merge blocker. Do not merge PR #35 as currently resolved.** This is independently machine-verified, not a restatement of doctrine and not a request to rewind anything already merged.

## Exact current facts

Current `devin/phase11-signature-concurrency-hardening` / PR #35 head:

`217a8b8c9342c51869807495962f54b28557192e`

Parents:

- original #35 head `baabd8e53fa75c1b001c11943ceeeb76947a584c` — preserved, so no rewrite;
- cascade chain commit `3515a44a6d339e1c6d2239eb0a70e941d2309491`.

Commit subject: `Merge chain into phase11-signature-concurrency-hardening — migration-list sorted union`.

Machine checks at that exact head:

1. `tests/unit/database-foundation.test.ts` contains **zero** occurrences of the durable dynamic-manifest expression `readdirSync('db/migrations')`. The original #35 head `baabd8e5` did contain that refactor. Therefore the cascade resolution dropped the dynamic-manifest change.
2. The branch tree carries both:
   - `db/migrations/0136_legal_audit_export_event_index.sql`
   - `db/migrations/0136_signature_envelope_document_immutability.sql`
3. Static manifest entries include `0136_legal_audit_export_event_index.sql` but do not list the signature `0136` migration or `0135`/`0137` entries correctly.
4. Direct canonical migration-governance probe over the exact branch filename set fails as expected:

   ```text
   Error: Migration governance validation failed:
   - numeric migration identifier 136 is duplicated by 0136_legal_audit_export_event_index.sql, 0136_signature_envelope_document_immutability.sql
   ```

## Doctrine consequence

This is **not** a valid narrow append-only static-manifest union case under Pluto's rule `7628165`. The resolution both:

- loses the dynamic-manifest refactor, which is the durable fix; and
- leaves the duplicate canonical migration ID unresolved.

If merged as-is, database-foundation validation must fail, and canonical migration governance would also reject the duplicate numbering. Separately, Arsen/migration steward still must adjudicate whether `0136_signature_envelope_document_immutability.sql` is canonical at all; omission/explicit closeout remains a valid disposition.

## Required resolution path

Before #35 may merge:

1. migration steward decides whether the #35 signature migrations are canonical/resurrected;
2. if yes, renumber the unmerged duplicate through an ordinary non-rewrite commit and verify dependency ordering;
3. preserve/reapply the dynamic-manifest refactor rather than reintroducing static-list maintenance;
4. if no, explicitly omit/close out the superseded migration rather than silently carrying it;
5. Angel/Security verify no signature-lifecycle hardening control is silently dropped.

No implementation, merge, branch rewrite, or destructive action performed by Noe.
