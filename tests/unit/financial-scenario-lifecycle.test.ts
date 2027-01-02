import '../load-env-helper';
import { createHash, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hashToken, randomToken } from '@/lib/crypto';
import { withDbContext } from '@/lib/db';
import {
  approveFinancialScenarioAction,
  archiveFinancialScenarioAction,
  deleteFinancialScenarioAction,
  saveFinancialScenarioAction
} from '@/lib/actions/financial-scenarios';
import type { ScenarioInput } from '@/lib/finance/scenario-validation';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { suffix } from './helpers';

const sessionState = vi.hoisted(() => ({ token: null as string | null }));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => name === 'lpos_session' && sessionState.token ? { name, value: sessionState.token } : undefined
  })
}));

vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  }
}));

type ScenarioFixture = {
  organizationId: string;
  userId: string;
  token: string;
  scenarios: Array<{ id: string; row_version: number; scenario_hash: string; name: string }>;
};

type ScenarioState = {
  id: string;
  status: string;
  row_version: number;
  scenario_hash: string;
  approved_by: string | null;
  approved_at: string | null;
};

const expectedScenarioHash = '53a292fdf8bf35f61b866e34ae6124575b65ac90ba390734d0de5cee82d1f1dd';

function validScenarioInput(name: string): ScenarioInput {
  return {
    name,
    scenarioType: 'custom',
    inputs: { annual_freight_revenue_per_truck: 500000 },
    fleetCounts: { contractor_owned: 1, standard_rental: 2, newer_rental: 3, all_inclusive: 4 }
  };
}

async function createScenarioFixture(input: { tag: string; permissions: string[]; scenarioNames?: string[] }): Promise<ScenarioFixture> {
  return migrationFixtureDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type,status) values($1,'operating_company','active') returning id`,
      [`Synthetic Financial Scenario QA ${input.tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    const roleCode = `qa_fs_${input.tag}`.replace(/[^a-z0-9_]/gi, '_').slice(0, 60);
    await db.query(`insert into roles(code,name) values($1,$2) on conflict(code) do nothing`, [roleCode, `Financial scenario QA ${input.tag}`]);
    for (const permission of input.permissions) {
      await db.query(`insert into role_permissions(role_code,permission_code) values($1,$2) on conflict do nothing`, [roleCode, permission]);
    }
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
      [`synthetic.financial.scenario.${input.tag}@example.invalid`, `Synthetic financial scenario QA ${input.tag}`]
    );
    const userId = user.rows[0]!.id;
    await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, userId]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`, [organizationId, userId, roleCode]);
    const token = randomToken(32);
    await db.query(
      `insert into auth_sessions(user_id,session_token_hash,mfa_verified,expires_at,selected_organization_id)
       values($1,$2,true,now()+interval '2 hours',$3)`,
      [userId, hashToken(token), organizationId]
    );
    const scenarios: ScenarioFixture['scenarios'] = [];
    for (const [index, name] of (input.scenarioNames ?? []).entries()) {
      const scenarioHash = createHash('sha256').update(`${input.tag}:${name}:${index}`).digest('hex');
      const scenario = await db.query<{ id: string; row_version: number; scenario_hash: string }>(
        `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,created_by,status)
         values($1,$2,1,'base','{}'::jsonb,'{}'::jsonb,$3,$4,'active') returning id,row_version,scenario_hash`,
        [organizationId, `${name}-${input.tag}`, scenarioHash, userId]
      );
      scenarios.push({ ...scenario.rows[0]!, name: `${name}-${input.tag}` });
    }
    return { organizationId, userId, token, scenarios };
  });
}

function managementRead<T>(fixture: ScenarioFixture, read: (db: PoolClient) => Promise<T>) {
  return withDbContext({ actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId }, read);
}

async function artifactCounts(fixture: ScenarioFixture) {
  return managementRead(fixture, async (db) => (await db.query<{ scenarios: string; events: string; audits: string }>(
    `select (select count(*)::text from financial_scenarios where organization_id=$1) scenarios,
            (select count(*)::text from financial_scenario_events where organization_id=$1) events,
            (select count(*)::text from audit_events where organization_id=$1 and entity_type='financial_scenario') audits`,
    [fixture.organizationId]
  )).rows[0]!);
}

async function scenarioEvidence(fixture: ScenarioFixture, scenarioId: string) {
  return managementRead(fixture, async (db) => {
    const scenario = await db.query<ScenarioState>(
      `select id,status,row_version,scenario_hash,approved_by,approved_at::text from financial_scenarios where organization_id=$1 and id=$2`,
      [fixture.organizationId, scenarioId]
    );
    const events = await db.query<{ event_type: string; event_payload: unknown; actor_user_id: string }>(
      `select event_type,event_payload,actor_user_id from financial_scenario_events where organization_id=$1 and financial_scenario_id=$2 order by created_at,id`,
      [fixture.organizationId, scenarioId]
    );
    const audits = await db.query<{ action: string; actor_user_id: string; actor_type: string; entity_type: string; entity_id: string; after_hash: string | null; after_reference: unknown }>(
      `select action,actor_user_id,actor_type,entity_type,entity_id,after_hash,after_reference from audit_events where organization_id=$1 and entity_type='financial_scenario' and entity_id=$2 order by created_at,id`,
      [fixture.organizationId, scenarioId]
    );
    return { scenario: scenario.rows[0], events: events.rows, audits: audits.rows };
  });
}

function expectLifecycleEventEvidence(rows: Array<{ event_type: string; event_payload: unknown; actor_user_id: string }>, userId: string, eventTypes: string[]) {
  expect(rows).toHaveLength(eventTypes.length);
  expect(rows).toEqual(expect.arrayContaining(eventTypes.map((eventType) => ({
    event_type: eventType,
    event_payload: { status: eventType },
    actor_user_id: userId
  }))));
}

function expectLifecycleAuditEvidence(
  rows: Array<{ action: string; actor_user_id: string; actor_type: string; entity_type: string; entity_id: string; after_hash: string | null; after_reference: unknown }>,
  input: { userId: string; scenarioId: string; scenarioHash: string; actions: string[] }
) {
  expect(rows).toHaveLength(input.actions.length);
  expect(rows).toEqual(expect.arrayContaining(input.actions.map((action) => ({
    action,
    actor_user_id: input.userId,
    actor_type: 'management',
    entity_type: 'financial_scenario',
    entity_id: input.scenarioId,
    after_hash: input.scenarioHash,
    after_reference: null
  }))));
}

describe('financial scenario lifecycle action boundaries', () => {
  beforeEach(() => {
    sessionState.token = null;
  });

  it('saves the exact normalized scenario payload, hash, event, and audit evidence', async () => {
    const tag = suffix();
    const fixture = await createScenarioFixture({ tag, permissions: ['finance.scenario.create'] });
    sessionState.token = fixture.token;
    const input = validScenarioInput(`  ${'N'.repeat(121)}`);
    const normalizedName = 'N'.repeat(120);

    const result = await saveFinancialScenarioAction(input);

    expect(result.version).toBe(1);
    expect(result.scenarioHash).toBe(expectedScenarioHash);
    const evidence = await managementRead(fixture, async (db) => {
      const scenario = await db.query<{
        id: string; name: string; version: number; scenario_type: string; status: string; inputs: unknown; fleet_counts: unknown;
        scenario_hash: string; based_on_scenario_id: string | null; created_by: string | null; approved_by: string | null; approved_at: string | null; row_version: number;
      }>(
        `select id,name,version,scenario_type,status,inputs,fleet_counts,scenario_hash,based_on_scenario_id,created_by,approved_by,approved_at::text,row_version
         from financial_scenarios where organization_id=$1`,
        [fixture.organizationId]
      );
      const events = await db.query<{ financial_scenario_id: string; actor_user_id: string; event_type: string; event_payload: unknown }>(
        `select financial_scenario_id,actor_user_id,event_type,event_payload from financial_scenario_events where organization_id=$1`,
        [fixture.organizationId]
      );
      const audits = await db.query<{ actor_user_id: string; actor_type: string; action: string; entity_type: string; entity_id: string; before_hash: string | null; after_hash: string | null; before_reference: unknown; after_reference: unknown }>(
        `select actor_user_id,actor_type,action,entity_type,entity_id,before_hash,after_hash,before_reference,after_reference from audit_events where organization_id=$1 and entity_type='financial_scenario'`,
        [fixture.organizationId]
      );
      return { scenario: scenario.rows, events: events.rows, audits: audits.rows };
    });
    expect(evidence.scenario).toHaveLength(1);
    expect(evidence.scenario[0]).toMatchObject({
      id: result.id,
      name: normalizedName,
      version: 1,
      scenario_type: 'custom',
      status: 'active',
      inputs: { annual_freight_revenue_per_truck: 500000 },
      fleet_counts: { contractor_owned: 1, standard_rental: 2, newer_rental: 3, all_inclusive: 4 },
      scenario_hash: expectedScenarioHash,
      based_on_scenario_id: null,
      created_by: fixture.userId,
      approved_by: null,
      approved_at: null,
      row_version: 1
    });
    expect(evidence.events).toEqual([
      { financial_scenario_id: result.id, actor_user_id: fixture.userId, event_type: 'saved', event_payload: { version: 1, scenarioHash: expectedScenarioHash } }
    ]);
    expect(evidence.audits).toEqual([
      {
        actor_user_id: fixture.userId,
        actor_type: 'management',
        action: 'finance.scenario_saved',
        entity_type: 'financial_scenario',
        entity_id: result.id,
        before_hash: null,
        after_hash: expectedScenarioHash,
        before_reference: null,
        after_reference: { name: normalizedName, version: 1, scenarioType: 'custom' }
      }
    ]);
  });

  it('enforces save permission, authentication, and validation ordering before mutation', async () => {
    const invalidTypePayload = { ...validScenarioInput('Invalid type'), scenarioType: 'invalid' } as unknown as ScenarioInput;

    const noCreate = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.update'] });
    sessionState.token = noCreate.token;
    await expect(saveFinancialScenarioAction(invalidTypePayload)).rejects.toThrow('redirect:/forbidden');
    expect(await artifactCounts(noCreate)).toEqual({ scenarios: '0', events: '0', audits: '0' });

    const blankName = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.create'] });
    sessionState.token = blankName.token;
    await expect(saveFinancialScenarioAction({ ...invalidTypePayload, name: '   ' })).rejects.toThrow('redirect:/profitability?error=scenario-name-required');
    expect(await artifactCounts(blankName)).toEqual({ scenarios: '0', events: '0', audits: '0' });

    const invalidPayload = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.create'] });
    sessionState.token = invalidPayload.token;
    await expect(saveFinancialScenarioAction(invalidTypePayload)).rejects.toThrow('unsupported scenario type');
    expect(await artifactCounts(invalidPayload)).toEqual({ scenarios: '0', events: '0', audits: '0' });

    const unauthenticated = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.create'] });
    sessionState.token = null;
    await expect(saveFinancialScenarioAction(validScenarioInput('Unauthenticated'))).rejects.toThrow('redirect:/login');
    expect(await artifactCounts(unauthenticated)).toEqual({ scenarios: '0', events: '0', audits: '0' });
  });

  it('approves an active scenario exactly once with exact row, event, audit, and row-version evidence', async () => {
    const fixture = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.approve'], scenarioNames: ['approval-boundary'] });
    const scenario = fixture.scenarios[0]!;
    sessionState.token = fixture.token;

    const result = await approveFinancialScenarioAction(scenario.id, scenario.row_version);

    expect(result).toEqual({ id: scenario.id, scenario_hash: scenario.scenario_hash });
    const approved = await scenarioEvidence(fixture, scenario.id);
    expect(approved.scenario).toMatchObject({
      id: scenario.id,
      status: 'approved',
      row_version: scenario.row_version + 1,
      scenario_hash: scenario.scenario_hash,
      approved_by: fixture.userId
    });
    expect(approved.scenario?.approved_at).not.toBeNull();
    expect(approved.events).toEqual([
      { event_type: 'approved', event_payload: { status: 'approved' }, actor_user_id: fixture.userId }
    ]);
    expect(approved.audits).toEqual([
      {
        action: 'finance.scenario_approved',
        actor_user_id: fixture.userId,
        actor_type: 'management',
        entity_type: 'financial_scenario',
        entity_id: scenario.id,
        after_hash: scenario.scenario_hash,
        after_reference: null
      }
    ]);

    await expect(approveFinancialScenarioAction(scenario.id, scenario.row_version + 1)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');
    const unchanged = await scenarioEvidence(fixture, scenario.id);
    expect(unchanged.scenario?.status).toBe('approved');
    expect(unchanged.scenario?.row_version).toBe(scenario.row_version + 1);
    expect(unchanged.events).toHaveLength(1);
    expect(unchanged.audits).toHaveLength(1);
  });

  it('archives active and approved scenarios while preserving approval evidence and rejecting re-archive', async () => {
    const fixture = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.approve', 'finance.scenario.archive'], scenarioNames: ['archive-active', 'archive-approved'] });
    const activeScenario = fixture.scenarios[0]!;
    const approvedScenario = fixture.scenarios[1]!;
    sessionState.token = fixture.token;

    await archiveFinancialScenarioAction(activeScenario.id, activeScenario.row_version);
    const activeArchived = await scenarioEvidence(fixture, activeScenario.id);
    expect(activeArchived.scenario).toMatchObject({ status: 'archived', row_version: 2, approved_by: null, approved_at: null });
    expect(activeArchived.events).toEqual([{ event_type: 'archived', event_payload: { status: 'archived' }, actor_user_id: fixture.userId }]);
    expect(activeArchived.audits.map((row) => row.action)).toEqual(['finance.scenario_archived']);

    await approveFinancialScenarioAction(approvedScenario.id, approvedScenario.row_version);
    const beforeArchive = await scenarioEvidence(fixture, approvedScenario.id);
    const approvedAt = beforeArchive.scenario?.approved_at;
    expect(approvedAt).not.toBeNull();

    await archiveFinancialScenarioAction(approvedScenario.id, approvedScenario.row_version + 1);
    const afterArchive = await scenarioEvidence(fixture, approvedScenario.id);
    expect(afterArchive.scenario).toMatchObject({ status: 'archived', row_version: 3, approved_by: fixture.userId, approved_at: approvedAt });
    expectLifecycleEventEvidence(afterArchive.events, fixture.userId, ['approved', 'archived']);
    expectLifecycleAuditEvidence(afterArchive.audits, { userId: fixture.userId, scenarioId: approvedScenario.id, scenarioHash: approvedScenario.scenario_hash, actions: ['finance.scenario_approved', 'finance.scenario_archived'] });

    await expect(archiveFinancialScenarioAction(approvedScenario.id, 3)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');
    const unchanged = await scenarioEvidence(fixture, approvedScenario.id);
    expectLifecycleEventEvidence(unchanged.events, fixture.userId, ['approved', 'archived']);
    expectLifecycleAuditEvidence(unchanged.audits, { userId: fixture.userId, scenarioId: approvedScenario.id, scenarioHash: approvedScenario.scenario_hash, actions: ['finance.scenario_approved', 'finance.scenario_archived'] });
  });

  it('deletes active, approved, and archived scenarios through legal paths and preserves terminal evidence', async () => {
    const fixture = await createScenarioFixture({
      tag: suffix(),
      permissions: ['finance.scenario.approve', 'finance.scenario.archive', 'finance.scenario.delete'],
      scenarioNames: ['delete-active', 'delete-approved', 'delete-archived']
    });
    const [activeScenario, approvedScenario, archivedScenario] = fixture.scenarios;
    sessionState.token = fixture.token;

    await deleteFinancialScenarioAction(activeScenario!.id, activeScenario!.row_version);
    await approveFinancialScenarioAction(approvedScenario!.id, approvedScenario!.row_version);
    const approvedBeforeDelete = await scenarioEvidence(fixture, approvedScenario!.id);
    const approvedAtBeforeDelete = approvedBeforeDelete.scenario?.approved_at;
    expect(approvedAtBeforeDelete).not.toBeNull();
    await deleteFinancialScenarioAction(approvedScenario!.id, approvedScenario!.row_version + 1);
    await archiveFinancialScenarioAction(archivedScenario!.id, archivedScenario!.row_version);
    await deleteFinancialScenarioAction(archivedScenario!.id, archivedScenario!.row_version + 1);

    const activeEvidence = await scenarioEvidence(fixture, activeScenario!.id);
    const approvedEvidence = await scenarioEvidence(fixture, approvedScenario!.id);
    const archivedEvidence = await scenarioEvidence(fixture, archivedScenario!.id);
    expect(activeEvidence.scenario).toMatchObject({ status: 'deleted', row_version: 2, approved_by: null, approved_at: null });
    expect(approvedEvidence.scenario).toMatchObject({ status: 'deleted', row_version: 3, approved_by: fixture.userId, approved_at: approvedAtBeforeDelete });
    expect(archivedEvidence.scenario).toMatchObject({ status: 'deleted', row_version: 3, approved_by: null, approved_at: null });
    expectLifecycleEventEvidence(activeEvidence.events, fixture.userId, ['deleted']);
    expectLifecycleEventEvidence(approvedEvidence.events, fixture.userId, ['approved', 'deleted']);
    expectLifecycleEventEvidence(archivedEvidence.events, fixture.userId, ['archived', 'deleted']);
    expectLifecycleAuditEvidence(activeEvidence.audits, { userId: fixture.userId, scenarioId: activeScenario!.id, scenarioHash: activeScenario!.scenario_hash, actions: ['finance.scenario_deleted'] });
    expectLifecycleAuditEvidence(approvedEvidence.audits, { userId: fixture.userId, scenarioId: approvedScenario!.id, scenarioHash: approvedScenario!.scenario_hash, actions: ['finance.scenario_approved', 'finance.scenario_deleted'] });
    expectLifecycleAuditEvidence(archivedEvidence.audits, { userId: fixture.userId, scenarioId: archivedScenario!.id, scenarioHash: archivedScenario!.scenario_hash, actions: ['finance.scenario_archived', 'finance.scenario_deleted'] });

    await expect(deleteFinancialScenarioAction(activeScenario!.id, 2)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');
    const terminalEvidence = await scenarioEvidence(fixture, activeScenario!.id);
    expectLifecycleEventEvidence(terminalEvidence.events, fixture.userId, ['deleted']);
    expectLifecycleAuditEvidence(terminalEvidence.audits, { userId: fixture.userId, scenarioId: activeScenario!.id, scenarioHash: activeScenario!.scenario_hash, actions: ['finance.scenario_deleted'] });
  });

  it('rejects stale, missing, and cross-tenant transitions without mutation and then permits the fresh control', async () => {
    const tag = suffix();
    const fixture = await createScenarioFixture({ tag, permissions: ['finance.scenario.approve'], scenarioNames: ['stale-control'] });
    const other = await createScenarioFixture({ tag: suffix(), permissions: ['finance.scenario.approve'], scenarioNames: ['cross-tenant'] });
    const scenario = fixture.scenarios[0]!;
    const otherScenario = other.scenarios[0]!;
    sessionState.token = fixture.token;

    await expect(approveFinancialScenarioAction(scenario.id, scenario.row_version + 1)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');
    await expect(approveFinancialScenarioAction(randomUUID(), scenario.row_version)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');
    await expect(approveFinancialScenarioAction(otherScenario.id, otherScenario.row_version)).rejects.toThrow('redirect:/profitability?error=scenario-transition-conflict');

    expect(await artifactCounts(fixture)).toEqual({ scenarios: '1', events: '0', audits: '0' });
    expect(await artifactCounts(other)).toEqual({ scenarios: '1', events: '0', audits: '0' });
    expect((await scenarioEvidence(fixture, scenario.id)).scenario).toMatchObject({ status: 'active', row_version: 1, approved_by: null, approved_at: null });
    expect((await scenarioEvidence(other, otherScenario.id)).scenario).toMatchObject({ status: 'active', row_version: 1, approved_by: null, approved_at: null });

    await approveFinancialScenarioAction(scenario.id, scenario.row_version);
    const control = await scenarioEvidence(fixture, scenario.id);
    expect(control.scenario).toMatchObject({ status: 'approved', row_version: 2, approved_by: fixture.userId });
    expectLifecycleEventEvidence(control.events, fixture.userId, ['approved']);
    expectLifecycleAuditEvidence(control.audits, { userId: fixture.userId, scenarioId: scenario.id, scenarioHash: scenario.scenario_hash, actions: ['finance.scenario_approved'] });
  });

  it('requires the exact approve, archive, or delete permission before any lifecycle mutation', async () => {
    const all = ['finance.scenario.approve', 'finance.scenario.archive', 'finance.scenario.delete'];
    const cases = [
      { label: 'approve', missing: 'finance.scenario.approve', run: approveFinancialScenarioAction },
      { label: 'archive', missing: 'finance.scenario.archive', run: archiveFinancialScenarioAction },
      { label: 'delete', missing: 'finance.scenario.delete', run: deleteFinancialScenarioAction }
    ] as const;

    for (const boundary of cases) {
      const fixture = await createScenarioFixture({
        tag: suffix(),
        permissions: all.filter((permission) => permission !== boundary.missing),
        scenarioNames: [`missing-${boundary.label}`]
      });
      const scenario = fixture.scenarios[0]!;
      sessionState.token = fixture.token;
      await expect(boundary.run(scenario.id, scenario.row_version)).rejects.toThrow('redirect:/forbidden');
      expect(await artifactCounts(fixture)).toEqual({ scenarios: '1', events: '0', audits: '0' });
      expect((await scenarioEvidence(fixture, scenario.id)).scenario).toMatchObject({ status: 'active', row_version: 1, approved_by: null, approved_at: null });
    }
  });

  it('validates expected row version before session lookup or lifecycle mutation', async () => {
    sessionState.token = null;
    for (const invalidVersion of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      await expect(approveFinancialScenarioAction(randomUUID(), invalidVersion)).rejects.toThrow('redirect:/profitability?error=scenario-row-version-required');
    }
  });
});
