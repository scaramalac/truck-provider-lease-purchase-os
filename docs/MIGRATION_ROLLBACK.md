# Migration and rollback strategy

Migrations are forward-only, versioned SQL files recorded in `schema_migrations` with filename and SHA-256 hash. They must be tested against a real PostgreSQL instance before release.

## Current rollback strategy

For the current pre-production foundation, the supported clean rollback path is:

1. Stop application writes.
2. Preserve required evidence, audit exports, and litigation-hold records outside the mutable database as required by counsel.
3. Restore the prior verified database backup or snapshot.
4. Reapply only verified migrations in order.
5. Run migration/version validation and application smoke tests before reopening access.

Destructive automatic rollback is not implemented because financial, audit, legal-hold, and historical operational records must not be silently discarded.

## Migration-specific notes

- `0001_foundation.sql`: broad foundational schema; rollback is database restore rather than handwritten reverse DDL.
- `0002_financial_document_integrity.sql`: can be rolled forward by replacing functions; data rollback still requires restore.
- `0003_concurrency_exclusion_constraints.sql`: constraints/generated columns can be dropped in a forward corrective migration if required, but doing so weakens concurrency controls and requires compensating controls.
- `0004_separation_of_duties.sql`: triggers/columns can be superseded by a forward migration; weakening controls requires documented management and control-owner approval.
- `0005_contractor_invitations.sql` through `0066_audit_chain_verification_state_backfill.sql`: rollback is database restore plus forward corrective migration. Dropping contractor-scope, launch-gate, evidence, separation-of-duties, ancillary activation, typed integration mapping, scan/quarantine, audit-chain, or RLS controls is security-sensitive and must not be used as a routine rollback shortcut.

No migration may delete audit events, posted journal entries, escrow history, legal-hold records, or authoritative integration history as a shortcut.
