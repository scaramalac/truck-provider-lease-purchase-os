# Phase 13 RDS PostgreSQL 16 compatibility analysis (WS3)

Status: analysis complete against local pg16 verification + static RDS constraint review. Provider-validated verification remains owner-gated (requires provisioning).

## Local verification already evidenced

2026-12-22, repeatable via `scripts/phase13-container-smoke.sh`: all 248 migrations apply clean on a scratch PostgreSQL 16 database; witness value 195 public tables; application boots production-mode; `/api/health` 200. This answers the core question — the migration chain is pg16-clean.

## RDS-specific constraint analysis

### Extensions — CLEAR
Migration chain requires exactly three extensions: `btree_gist`, `citext`, `pgcrypto`. All three are in the RDS for PostgreSQL supported-extensions list for pg16 and require no special parameter group configuration. No `pg_stat_statements` in-chain (a monitoring convenience, available on RDS if added later; not a migration blocker). No filesystem extensions (`utl_file` etc.) — confirmed absent.

### Privilege model — CLEAR with one operational note
- No migration creates superuser or BYPASSRLS roles: every reference is enforcement validation forbidding those attributes on runtime roles (0223, 0230). This is RDS-native-compatible by design — RDS never grants true superuser anyway.
- Migration owner role: must be distinct from runtime roles and hold enough privilege to create tables/alter/own schema. On RDS this is satisfied by the master-user-created migration role with ordinary CREATE/ownership; no superuser needed because no migration uses superuser-only operations (verified: no `ALTER SYSTEM`, no `pg_read/write_server_files`, no `COPY ... FROM PROGRAM`, no untrusted-language creation).
- Operational note: `CREATE EXTENSION` on RDS requires the creating role to have the `rds_superuser`-granted extension creation rights — in practice the master user creates extensions, or a role with the appropriate grants. **Action at bootstrap**: migration owner must be granted extension-creation capability on the pilot database (standard RDS pattern: master user pre-creates the three extensions once, or migration owner is in a role permitted to create them). This is a bootstrap-runbook step, not a code change.

### Parameters — CLEAR
- `rds.force_ssl = 1` in the aws-data parameter group: application connects with sslmode verification — the node postgres driver honors this; no code change needed (connection URLs already flow through secrets; sslmode is a deployment concern, design noted for bootstrap).
- `log_statement = 'ddl'`: DDL-only logging, no financial values — matches governance.
- Parameter group family: `postgres16` — matches the locally verified version exactly. No version skew.

### Replication / HA — DEFERRED BY DESIGN
Single-AZ db.t4g.micro at pilot per owner budget directive. No replication roles needed; nothing in the migration chain depends on replication topology. Multi-AZ is a documented scaling decision (cost model), not a migration concern.

### Remaining provider-validated items (owner-gated)
1. Actual RDS parameter acceptance of the parameter group (terraform apply-time validation).
2. PITR restore drill on real RDS infrastructure (procedure ready: PHASE13_RESTORE_DRILL_FINANCIAL.md).
3. Extension creation choreography executed once against the real pilot database.

## Verdict

No migration-chain changes required for RDS PostgreSQL 16. The chain is RDS-compatible as written, contingent on the bootstrap extension-creation step. Residual risk is confined to provider-validated items that cannot be checked offline — registered honestly, not papered.
