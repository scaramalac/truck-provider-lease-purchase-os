import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { suffix } from './helpers';

describe('runtime privilege governance', () => {
  it('keeps every append-only trigger table in the migration-maintained privilege registry', async () => {
    await systemDb(async (db) => {
      const triggerUniverse = await db.query<{ count: string }>(
        `select count(distinct c.relname)::text count
           from pg_trigger t
           join pg_class c on c.oid=t.tgrelid
           join pg_namespace n on n.oid=c.relnamespace
           join pg_proc p on p.oid=t.tgfoid
          where not t.tgisinternal
            and n.nspname='public'
            and p.proname='prevent_update_delete'`
      );
      expect(Number(triggerUniverse.rows[0]!.count)).toBeGreaterThan(0);
      const result = await db.query<{ table_name: string }>(
        `select distinct c.relname table_name
           from pg_trigger t
           join pg_class c on c.oid=t.tgrelid
           join pg_namespace n on n.oid=c.relnamespace
           join pg_proc p on p.oid=t.tgfoid
           left join runtime_table_privilege_policy policy on policy.table_name=c.relname
          where not t.tgisinternal
            and n.nspname='public'
            and p.proname='prevent_update_delete'
            and policy.table_name is null
          order by c.relname`
      );
      expect(result.rows).toEqual([]);

      const policy = await db.query<{ privilege_mode: string }>(
        `select privilege_mode from runtime_table_privilege_policy where table_name='ancillary_charge_ledger_links'`
      );
      expect(policy.rows[0]?.privilege_mode).toBe('append_only');

      const correctionArtifactPolicies = await db.query<{ actor_class: string; privilege_mode: string }>(
        `select actor_class,privilege_mode from runtime_table_privilege_policy where table_name='ancillary_charge_correction_artifacts'`
      );
      expect(Object.fromEntries(correctionArtifactPolicies.rows.map((row) => [row.actor_class, row.privilege_mode]))).toEqual({
        management: 'append_only',
        contractor: 'read_only',
        system: 'read_only',
        anonymous: 'read_only'
      });
    });
  });

  it('requires every security definer function to have an explicit runtime execution decision', async () => {
    await systemDb(async (db) => {
      const securityDefinerUniverse = await db.query<{ count: string }>(
        `select count(*)::text count
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public'
            and p.prosecdef`
      );
      expect(Number(securityDefinerUniverse.rows[0]!.count)).toBeGreaterThan(0);
      const missing = await db.query<{ function_identity: string }>(
        `select format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
           left join runtime_security_definer_function_policy policy
             on policy.function_identity=format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes))
          where n.nspname='public'
            and p.prosecdef
            and policy.function_identity is null
          order by 1`
      );
      expect(missing.rows).toEqual([]);

      const decisions = await db.query<{ function_identity: string; allow_runtime_execute: boolean }>(
        `select function_identity,allow_runtime_execute
           from runtime_security_definer_function_policy
          where function_identity in ('public.align_runtime_privileges(text)','public.apply_audit_chain_hash()','public.enforce_workflow_completion_evidence()')
          order by function_identity`
      );
      expect(decisions.rows).toEqual([
        { function_identity: 'public.align_runtime_privileges(text)', allow_runtime_execute: false },
        { function_identity: 'public.apply_audit_chain_hash()', allow_runtime_execute: false },
        { function_identity: 'public.enforce_workflow_completion_evidence()', allow_runtime_execute: false }
      ]);
    });
  });

  it('fails privilege alignment closed for an unregistered security definer function', async () => {
    const migrationDatabaseUrl = process.env.MIGRATION_DATABASE_URL;
    expect(migrationDatabaseUrl).toBeTruthy();
    const functionName = `unregistered_secdef_probe_${suffix()}`;
    const runtimeRole = decodeURIComponent(new URL(process.env.DATABASE_URL ?? '').username);
    expect(runtimeRole).toBeTruthy();
    await expect(systemDb(async (db) => {
      await db.query(`create or replace function public.${functionName}() returns void language plpgsql security definer set search_path = pg_catalog, public as $$ begin end; $$`);
      await expect(db.query(`select public.align_runtime_privileges($1)`, [runtimeRole])).rejects.toThrow(/missing runtime execution policy/);
      throw new Error('rollback unregistered security definer probe');
    }, migrationDatabaseUrl)).rejects.toThrow('rollback unregistered security definer probe');
  });

  it('fails privilege alignment closed for an unknown runtime role', async () => {
    const migrationDatabaseUrl = process.env.MIGRATION_DATABASE_URL;
    expect(migrationDatabaseUrl).toBeTruthy();
    await systemDb(async (db) => {
      await expect(db.query(`select public.align_runtime_privileges($1)`, ['lpos_missing_privilege_role'])).rejects.toThrow(/does not exist/);
    }, migrationDatabaseUrl);
  });

  it('keeps advisory-lock evidence validation in migration 0221 without a row write lock', () => {
    const migration = readFileSync('db/migrations/0221_runtime_privilege_governance.sql', 'utf8');
    const advisoryIndex = migration.indexOf('perform pg_advisory_xact_lock(hashtextextended');
    const evidenceSelectIndex = migration.indexOf('from public.evidence_references', advisoryIndex);
    expect(advisoryIndex).toBeGreaterThan(-1);
    expect(evidenceSelectIndex).toBeGreaterThan(advisoryIndex);
    expect(migration.slice(advisoryIndex, evidenceSelectIndex)).not.toContain('for update');
    expect(migration).toContain('revoke execute on function public.align_runtime_privileges(text) from public');
  });

  it('preserves the migration 0177 consent-validation body exactly except for the lock primitive', () => {
    const extractFunction = (source: string) => {
      const start = source.indexOf('create or replace function validate_ancillary_election_consent()');
      const end = source.indexOf('$$;', start) + 3;
      expect(start).toBeGreaterThan(-1);
      expect(end).toBeGreaterThan(start);
      return source.slice(start, end);
    };
    const original = extractFunction(readFileSync('db/migrations/0177_election_activation_revalidation.sql', 'utf8'));
    const governed = extractFunction(readFileSync('db/migrations/0221_runtime_privilege_governance.sql', 'utf8'));
    const rowLock = `    select * into evidence_row
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id
     for update;
`;
    const advisoryLock = `    perform pg_advisory_xact_lock(hashtextextended(NEW.organization_id::text||':'||NEW.consent_evidence_reference_id::text, 0));
    select * into evidence_row
      from public.evidence_references
     where organization_id=NEW.organization_id
       and id=NEW.consent_evidence_reference_id;
`;
    expect(governed.replace(advisoryLock, rowLock)).toBe(original);
  });

  it('delegates runtime grants to declarative alignment instead of blanket execute or a manual denylist', () => {
    const script = readFileSync('deploy/scripts/grant-runtime-access.sh', 'utf8');
    expect(script).toContain('select public.align_runtime_privileges');
    expect(script).not.toContain('grant execute on all functions');
    expect(script).not.toContain('revoke update, delete on audit_events');
  });
});
