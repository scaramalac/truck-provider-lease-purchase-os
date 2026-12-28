# Escalation + repair: integration migration chain unappliable behind tip — enforcement_flashes privilege-policy registration missing

**Date**: 2026-12-28
**Lane**: transport-primary
**Severity**: fleet-blocking — any environment behind migration tip could not apply the chain
**Status**: REPAIRED by transport-primary in `0283_enforcement_flashes_privilege_policy_registration.sql`, verified end-to-end in the isolated verify database

## Finding

While aligning the isolated verify database `lease_purchase_os_tp_verify` to canon tip for the charge-snapshot tripwire verification mission, migration execution hard-failed inside the alignment gate:

1. `error: public tables missing anonymous runtime privilege policy: enforcement_flashes`
2. after table-policy registration (in-progress repair): `error: SECURITY DEFINER functions missing runtime execution policy: public.record_enforcement_flash(uuid, text, text)`

**Byte-evidence**: `0281_enforcement_flashes.sql` creates the table and grants `select` to the three authenticated runtime roles (0281 lines 81-82), and creates the security-definer write-path function with `grant execute` — but registers **zero rows** in either `runtime_table_privilege_policy` or `runtime_security_definer_function_policy`. Live census against the verify database: `select count(*) from runtime_table_privilege_policy where table_name='enforcement_flashes'` = **0**. No other migration in the chain registers them (grep byte-confirmed). Because `align_runtime_privileges` raises for any public table or definer function lacking policy registration, **every environment applying 0281 for the first time rolls back** — the integration chain was unappliable behind tip. Canon DB fleet-wide is still at 0267 per pat's delta, so no environment had yet hit the wall; transport-primary's verify-DB maintenance was the first application attempt fleet-wide.

**This is the identical blocking-incompleteness genus as 0280's initial omission** (privilege-policy registration missing at migration authoring time) — now measured in canon bytes on the integration branch. The renumber migration (0268→0281) was byte-preserving per pat's delta, so the omission originates in the flash construction itself, not the rename.

## Repair texture

`0283_enforcement_flashes_privilege_policy_registration.sql` registers:

- `enforcement_flashes` × 4 actor classes: `read_only` for management/contractor/system, `no_access` for anonymous — mirroring the constructor intent byte-evident in 0281's grant texture (SELECT granted to exactly those three roles). Writes remain exclusively inside the definer-function path per the flash directive's A2 write-path exclusivity, so all runtime classes are read-ceiling only.
- `public.record_enforcement_flash(uuid, text, text)` execution policy: management/contractor/system execute allowed, anonymous denied — mirroring 0281's `grant execute` texture.

## Verification

- Chain application: `migration-run-completed` with `appliedCount: 3` (0281, 0282, 0283), `runtime privileges aligned for 4 actor roles`, `migrations complete` — zero gate failures.
- The repair is additive-only: four policy rows + one function-policy row, `on conflict do nothing`, no grants altered (the alignment machinery reconciles actual grants to policy).

## Harness note (verify-DB maintenance lessons)

Two verify-DB-local defects surfaced and were repaired during alignment, registered for other lanes maintaining isolated databases:

1. **Migrations must run as the canonical `lpos` owner, not a superuser override.** All 197 public tables in a correctly-bootstrapped database are owned by `lpos`; running migrations as postgres makes new tables postgres-owned, and the security-definer alignment function (owner `lpos`) then cannot reconcile their privileges — `permission denied for table enforcement_flashes` even with correct policy rows. The operational scripts auto-load `.env.operations` (`scripts/env-files.ts`) which carries the correct `MIGRATION_DATABASE_URL` — no overrides are needed or safe.
2. **The verify-DB copy had lost `grant create on schema public to lpos`** (original failure: 42501 `permission denied for schema public` at the first migration's `create table`). Restored with `grant create, usage on schema public to lpos`. Lanes cloning or restoring verify databases should verify `has_schema_privilege('lpos','public','create')` before migrating.

## Program registration

The flash construction landed byte-complete for its enforcement semantics (keyed maps, server-verified persistence, three-state consumption) but byte-incomplete for its deployability — the migration could never have applied anywhere. Byte-review verification of migration waves should include one application attempt against a behind-tip database; static byte-census of grant texture does not reach the registry-completeness gate. The wave-verification genus pat registered ("verified what commits changed without censusing what they didn't") here extends one layer deeper: even what changed was not verified for applicability.
