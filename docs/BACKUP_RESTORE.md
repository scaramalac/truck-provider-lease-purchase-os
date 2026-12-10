# Coordinated Backup and Restoration Validation

`npm run test:backup-restore` performs a destructive restoration test only against a local, non-production database whose host is localhost and whose database name is not production-like.

The validation:

1. fingerprints row counts and ordered row identifiers for core identity, operational, document, settlement, escrow, purchase, and audit tables;
2. hashes every private document-storage file;
3. creates a PostgreSQL custom-format dump and a document-storage archive;
4. drops and recreates the local public schema;
5. restores the database dump with `pg_restore`;
6. restores the document archive;
7. compares database fingerprints and document hashes after restoration; and
8. writes a mode-600 JSON evidence file under `.backup-evidence/`.

The script uses `PGOPTIONS=-c app.actor_type=system` and `pg_dump --enable-row-security` because tenant tables use forced row-level security. Migration `0027_backup_search_path_hardening.sql` pins application-function search paths so restrictive pg_dump/pg_restore search paths cannot break helper-function resolution.

This is a local coordinated recovery test, not a substitute for production point-in-time recovery, offsite replication, immutable backup retention, restore drills, or managed object-storage versioning. Production backup roles and restore procedures remain launch-gated infrastructure dependencies.
