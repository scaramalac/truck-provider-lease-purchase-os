# Coordinated Backup and Restoration Validation

`npm run test:backup-restore` performs a non-destructive restoration test only against a local, non-production database whose host is localhost and whose database name is not production-like. It does not drop the live development database or live document storage.

The validation:

1. fingerprints row counts and ordered row identifiers for every public-schema table;
2. fingerprints public-schema table, index, trigger, policy, function, constraint, and sequence counts;
3. hashes every private document-storage file;
4. creates a PostgreSQL custom-format dump and a document-storage archive;
5. creates a uniquely named temporary local database;
6. restores the database dump into that temporary database with `pg_restore`/`psql`;
7. extracts the document archive into a temporary evidence directory rather than live storage;
8. compares table fingerprints, schema-object fingerprints, and document hashes after restoration;
9. drops the temporary database and temporary extraction directory; and
10. writes a mode-600 JSON evidence file under `.backup-evidence/`.

The migration/database-owner role used for this validation needs local `CREATEDB` permission so the temporary restore database can be created. That permission is required only for validation/restoration workflows, not for the application runtime role.

The script uses the migration-owner role and `pg_dump --enable-row-security` because tenant tables use forced row-level security. Migration `0223` registers the migration owner in the controlled migration lane, so backup authority is role-derived rather than dependent on the mutable `app.actor_type` GUC. Migration `0027_backup_search_path_hardening.sql` pins application-function search paths so restrictive pg_dump/pg_restore search paths cannot break helper-function resolution.

This is a local coordinated recovery test, not a substitute for production point-in-time recovery, offsite replication, immutable backup retention, restore drills, or managed object-storage versioning. Production backup roles and restore procedures remain launch-gated infrastructure dependencies.
