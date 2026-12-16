# Coordinated Backup and Restoration Validation

`npm run test:backup-restore` performs a non-destructive restoration test only against a local, non-production database whose host is localhost and whose database name is not production-like. It does not drop the live development database or live document storage.

The validation:

1. fingerprints row counts and ordered row identifiers for every public-schema table;
2. fingerprints public-schema table, index, trigger, policy, function, constraint, and sequence counts;
3. hashes every private document-storage file;
4. creates a PostgreSQL custom-format dump and a document-storage archive;
5. creates a uniquely named temporary local database;
6. restores the database dump into that temporary database with `pg_restore`/`psql`;
7. compares table and schema-object fingerprints in the restored temporary database before any document verification is relied on;
8. extracts the document archive into a temporary evidence directory rather than live storage and compares document hashes;
9. verifies cross-referential coherence last: every restored `document_objects` row must reference a restored file at its exact storage key whose hash equals the row's recorded sha256, while files without database rows are reported as non-fatal orphans in the evidence;
10. drops the temporary database and temporary extraction directory; and
11. writes a mode-600 JSON evidence file under `.backup-evidence/` only after every verification has passed.

## Restore-verification ordering requirement

The verification order is a hard requirement, not an implementation detail:

1. **Database verification first.** Schema-object and row fingerprints must match in the restored temporary database before document verification means anything, because document storage keys and content hashes are only authoritative when the `document_objects` rows that index them are themselves verified restoration output.
2. **Document verification second.** Archive extraction always targets a temporary evidence directory, never live storage, so a failed verification can never corrupt the surviving copy of record.
3. **Cross-referential coherence last.** A `document_objects` row whose file is missing or whose hash differs is a broken evidence chain and fails the restoration; a file without a database row is an inaccessible dangling object and is surfaced in evidence as a non-fatal orphan. Neither direction may be declared restored on the strength of the other alone.
4. **Evidence last of all.** The JSON evidence file is written only after every verification step has passed, so the presence of an evidence artifact is itself proof of ordering. Operational restore drills must follow the same order: verify the database, verify documents, verify coherence, and only then repoint live services.

The migration/database-owner role used for this validation needs local `CREATEDB` permission so the temporary restore database can be created. That permission is required only for validation/restoration workflows, not for the application runtime role.

The script uses the migration-owner role and `pg_dump --enable-row-security` because tenant tables use forced row-level security. Migration `0223` registers the migration owner in the controlled migration lane, so backup authority is role-derived rather than dependent on the mutable `app.actor_type` GUC. Migration `0027_backup_search_path_hardening.sql` pins application-function search paths so restrictive pg_dump/pg_restore search paths cannot break helper-function resolution.

This is a local coordinated recovery test, not a substitute for production point-in-time recovery, offsite replication, immutable backup retention, restore drills, or managed object-storage versioning. Production backup roles and restore procedures remain launch-gated infrastructure dependencies.
