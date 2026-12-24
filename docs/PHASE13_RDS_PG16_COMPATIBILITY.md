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

## Addendum 2026-12-23 — R3-1/R3-2 adversarial findings folded (product-engineer review)

**R3-1 — sslmode encryption-vs-authentication distinction: ACCEPTED, bootstrap requirement named explicitly.** `rds.force_ssl=1` guarantees the server requires TLS but says nothing about whether the client authenticates the server. node-postgres with bare `ssl: true` or `sslmode=require` encrypts but does NOT verify the certificate chain — vulnerable to active MITM despite being "SSL". **Bootstrap requirement (now explicit, no longer deferred): all database connections — runtime lanes AND migration lane — must use `sslmode=verify-full` with the RDS CA bundle distributed to the task/container image.** For a system whose database carries ledger writes, encryption-without-authentication is not an acceptable default. ECS task definitions must mount or bake the RDS CA bundle; the secret/env wiring documentation must name verify-full explicitly at implementation time.

**R3-2 — extension pre-existence choreography: REHEARSED offline against local pg16, decisive.** Executed 2026-12-23, synthetic scratch database:
- positive path: extensions pre-created by superuser; non-superuser migration owner then runs the chain's exact statements (`create extension if not exists pgcrypto/citext/btree_gist`) — all three no-op cleanly with NOTICE, exit 0. **The IF NOT EXISTS short-circuit fires before the privilege check on pg16.**
- negative control: same non-superuser role creating a non-pre-existing extension (`pg_stat_statements`) correctly fails `permission denied` — the privilege wall is real and the positive result is not vacuous.
- chain hygiene verified: migration 0001 uses `create extension if not exists` for all three extensions — no bare CREATE EXTENSION anywhere in the 244-migration chain.
Residual honesty: pg16 minor-version behavior on RDS-managed instances can differ in principle; the offline rehearsal settles the semantics for the versions we control, and the first production migration execution remains the provider-validated confirmation — but it is now a confirmation, not a discovery venue.
