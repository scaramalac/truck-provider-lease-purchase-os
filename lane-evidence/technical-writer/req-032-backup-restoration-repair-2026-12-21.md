# Technical writer lane evidence — REQ-032 backup restoration repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 177 (REQ queue, row 32 of 71)

## Repair — REQ-032 backup restoration validation including documents and runtime grants

Machine-verified facts — an actual drill, not just documentation: CI step backup_restore_verification
(ci.yml 116-118) executes npm run test:backup-restore each run. The 11-step verification: row-count and
ordered-identifier fingerprints for every public table; schema-object fingerprints including
triggers/policies/functions; per-file document hashes; custom-format dump plus document archive;
uniquely-named temporary database (crypto-random suffix line 122); fingerprint comparison in restored
database BEFORE document reliance; documents extracted to temporary evidence never live storage;
cross-referential coherence last — every document_objects row must reference a restored file at exact
storage key with matching sha256; temporaries dropped; mode-600 evidence written only after all
verifications pass. docs/BACKUP_RESTORE.md substantive at 32 lines. .backup-evidence local absence
correctly characterized as CI artifact, not missing implementation. Honest limits exacted: validates
synthetic-corpus restorability — production-scale restoration remains step-8 deployment obligation.
Classification unchanged: Implemented but not independently verified. Remaining REQ queue: 35 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
