import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { QueryResultRow } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstContractor, firstOrganization, firstUser, suffix } from './helpers';

const identity = 'public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb, text, text, text, text, text, uuid, uuid)';
const scopedCall = `public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15)`;

// Wave-2B tranche-1b (0299): audit_insert_scoped validates the asserted organization against the
// server-side session binding and derives attribution from the session. Management/contractor
// invocation textures therefore arrange a real auth_sessions row and present its token hash —
// the production-shaped arrangement, mirroring how withDbContext auto-populates the binding
// from request cookies at runtime.
async function arrangeAuditSession(organizationId: string, userId: string) {
  const tokenHash = `audit-0226-${Math.random().toString(36).slice(2)}`;
  await migrationFixtureDb(async (db) => {
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [userId, tokenHash, organizationId]
    );
  });
  return tokenHash;
}

async function managementCall<T extends QueryResultRow>(organizationId: string, sql: string, params: unknown[], sessionTokenHash?: string) {
  return withDbContext({ actorType: 'management', organizationId, sessionTokenHash: sessionTokenHash ?? null }, async (db) => db.query<T>(sql, params));
}

describe('migration 0226 scoped audit native fields', () => {
  it('replaces the 8-arg function with one registered expanded governed interface executable only by management and contractor', async () => {
    await systemDb(async (db) => {
      const functions = await db.query<{
        function_identity: string;
        security_definer: boolean;
        volatility: string;
        config: string | null;
        allow_runtime_execute: boolean;
        allow_management_execute: boolean;
        allow_contractor_execute: boolean;
        allow_system_execute: boolean;
        allow_anonymous_execute: boolean;
      }>(
        `select format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes)) function_identity,
                p.prosecdef security_definer,p.provolatile volatility,array_to_string(p.proconfig,'|') config,
                policy.allow_runtime_execute,policy.allow_management_execute,policy.allow_contractor_execute,policy.allow_system_execute,policy.allow_anonymous_execute
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
           join runtime_security_definer_function_policy policy
             on policy.function_identity=format('%I.%I(%s)',n.nspname,p.proname,oidvectortypes(p.proargtypes))
          where n.nspname='public' and p.proname='audit_insert_scoped'`
      );
      expect(functions.rows).toEqual([
        {
          function_identity: identity,
          security_definer: true,
          volatility: 'v',
          config: 'search_path=pg_catalog, public',
          allow_runtime_execute: false,
          allow_management_execute: true,
          allow_contractor_execute: true,
          allow_system_execute: false,
          allow_anonymous_execute: false
        }
      ]);
      const stale = await db.query<{ count: string }>(
        `select count(*)::text count from runtime_security_definer_function_policy where function_identity='public.audit_insert_scoped(uuid, uuid, uuid, text, text, uuid, jsonb, jsonb)'`
      );
      expect(stale.rows[0]!.count).toBe('0');
    });
  });

  it('preserves native evidence fields exactly for a scoped management insert', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const actorUserId = await firstUser();
    const entityId = randomUUID();
    const businessConfigVersionId = randomUUID();
    const contractInstanceId = randomUUID();
    const action = `test.scoped_audit_native_${tag}`;
    const beforeHash = 'a'.repeat(64);
    const afterHash = 'b'.repeat(64);
    const sessionTokenHash = await arrangeAuditSession(organizationId, actorUserId);
    const inserted = await managementCall<{ audit_insert_scoped: string }>(organizationId, `select ${scopedCall}`, [
      organizationId,
      null,
      actorUserId,
      action,
      'test_scoped_audit',
      entityId,
      JSON.stringify({ state: 'before', tag }),
      JSON.stringify({ state: 'after', tag }),
      beforeHash,
      afterHash,
      `request-${tag}`,
      `approval-${tag}`,
      `application-${tag}`,
      businessConfigVersionId,
      contractInstanceId
    ], sessionTokenHash);
    expect(inserted.rows[0]!.audit_insert_scoped).toMatch(/^[0-9a-f-]{36}$/);
    const row = await systemDb(async (db) => db.query<{
      actor_type: string;
      entity_id: string;
      before_hash: string;
      after_hash: string;
      before_reference: Record<string, unknown>;
      after_reference: Record<string, unknown>;
      request_id: string;
      approval_reference: string;
      application_version: string;
      business_config_version_id: string;
      contract_instance_id: string;
    }>(
      `select actor_type,entity_id::text,before_hash,after_hash,before_reference,after_reference,request_id,approval_reference,application_version,business_config_version_id::text,contract_instance_id::text
         from audit_events where organization_id=$1 and action=$2`,
      [organizationId, action]
    ));
    expect(row.rows[0]).toEqual({
      actor_type: 'management',
      entity_id: entityId,
      before_hash: beforeHash,
      after_hash: afterHash,
      before_reference: { state: 'before', tag },
      after_reference: { state: 'after', tag },
      request_id: `request-${tag}`,
      approval_reference: `approval-${tag}`,
      application_version: `application-${tag}`,
      business_config_version_id: businessConfigVersionId,
      contract_instance_id: contractInstanceId
    });
  });

  it('uses deterministic fallbacks only for absent request and application values through the original 8-arg call shape', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const action = `test.scoped_audit_fallback_${tag}`;
    const sessionTokenHash = await arrangeAuditSession(organizationId, await firstUser());
    await managementCall(organizationId, `select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)`, [
      organizationId,
      null,
      null,
      action,
      'test_scoped_audit',
      null,
      null,
      null
    ], sessionTokenHash);
    const row = await systemDb(async (db) => db.query<{ request_id: string; application_version: string; before_hash: string | null; after_hash: string | null }>(
      `select request_id,application_version,before_hash,after_hash from audit_events where organization_id=$1 and action=$2`,
      [organizationId, action]
    ));
    expect(row.rows[0]).toMatchObject({
      application_version: 'scoped-audit-native-fields-0226',
      before_hash: null,
      after_hash: null
    });
    expect(row.rows[0]!.request_id).toMatch(/^[0-9a-f-]{36}$/);

    const emptyFallbackAction = `test.scoped_audit_empty_fallback_${tag}`;
    await managementCall(organizationId, `select ${scopedCall}`, [
      organizationId,
      null,
      null,
      emptyFallbackAction,
      'test_scoped_audit',
      null,
      null,
      null,
      null,
      null,
      '',
      null,
      '',
      null,
      null
    ], sessionTokenHash);
    const emptyFallback = await systemDb(async (db) => db.query<{ request_id: string; application_version: string }>(
      `select request_id,application_version from audit_events where organization_id=$1 and action=$2`,
      [organizationId, emptyFallbackAction]
    ));
    expect(emptyFallback.rows[0]!.application_version).toBe('scoped-audit-native-fields-0226');
    expect(emptyFallback.rows[0]!.request_id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('rejects malformed native hash values before writing audit rows', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const sessionTokenHash = await arrangeAuditSession(organizationId, await firstUser());
    for (const [index, hash] of [['before', 'not-a-hash'], ['after', 'A'.repeat(64)]] as const) {
      const action = `test.scoped_audit_bad_${index}_hash_${tag}`;
      const params = [
        organizationId,
        null,
        null,
        action,
        'test_scoped_audit',
        null,
        null,
        null,
        index === 'before' ? hash : null,
        index === 'after' ? hash : null,
        null,
        null,
        null,
        null,
        null
      ];
      await expect(managementCall(organizationId, `select ${scopedCall}`, params, sessionTokenHash)).rejects.toThrow(/audit (before|after)_hash must be a lowercase SHA-256 hex digest/);
      const count = await systemDb(async (db) => db.query<{ count: string }>(`select count(*)::text count from audit_events where organization_id=$1 and action=$2`, [organizationId, action]));
      expect(count.rows[0]!.count).toBe('0');
    }
  });

  it('preserves fail-closed organization and contractor transaction-scope validation', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    const otherOrganizationId = await systemDb(async (db) => db.query<{ id: string }>(
      `insert into organizations(legal_name) values($1) returning id`,
      [`Synthetic Scoped Audit Scope Org ${tag}`]
    ).then((result) => result.rows[0]!.id));
    // Post-0299 texture: a foreign asserted organization refuses one plane earlier at the
    // session binding. The GUC-consistency check retains independent value for the app-layer
    // bug texture it was built for — session org and asserted org agree, but the transaction
    // organization context is stale/wrong. Arrange that exact shape: session bound to
    // organizationId, transaction context carrying otherOrganizationId, asserted org correct.
    const userId = await firstUser();
    const sessionTokenHash = await arrangeAuditSession(organizationId, userId);
    await expect(withDbContext({ actorType: 'management', organizationId: otherOrganizationId, sessionTokenHash }, async (db) => db.query(
      `select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)`,
      [organizationId, null, null, `test.scoped_audit_wrong_org_${tag}`, 'test_scoped_audit', null, null, null]
    ))).rejects.toThrow('audit organization scope does not match transaction organization context');

    const contractorId = await firstContractor(organizationId);
    const wrongContractorId = randomUUID();
    const contractorSession = await arrangeAuditSession(organizationId, userId);
    await expect(withDbContext({ actorType: 'contractor', organizationId, contractorId, sessionTokenHash: contractorSession }, async (db) => db.query(
      `select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)`,
      [organizationId, wrongContractorId, null, `test.scoped_audit_wrong_contractor_${tag}`, 'test_scoped_audit', null, null, null]
    ))).rejects.toThrow('audit contractor scope does not match transaction contractor context');
  });

  it('denies anonymous and system runtime execution', async () => {
    const organizationId = await firstOrganization();
    const params = [organizationId, null, null, `test.scoped_audit_actor_denied_${suffix()}`, 'test_scoped_audit', null, null, null];
    await expect(withDbContext({ actorType: 'anonymous', organizationId }, async (db) => db.query(
      `select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)`, params
    ))).rejects.toThrow(/permission denied for function audit_insert_scoped/);
    await expect(withDbContext({ actorType: 'system', organizationId }, async (db) => db.query(
      `select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb)`, params
    ))).rejects.toThrow(/permission denied for function audit_insert_scoped/);
  });
});
