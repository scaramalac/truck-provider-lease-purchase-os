'use server';

import crypto from 'node:crypto';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { validateFinancialScenarioPayload, type ScenarioInput } from '@/lib/finance/scenario-validation';

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).filter(([, entry]) => entry !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export async function saveFinancialScenarioAction(input: ScenarioInput) {
  const context = await requireManagementContext('finance.scenario.create');
  const name = input.name.trim().slice(0, 120);
  if (!name) throw new Error('Scenario name is required');
  validateFinancialScenarioPayload(input);
  const canonicalInputs = canonicalJson(input.inputs);
  const canonicalCounts = canonicalJson(input.fleetCounts);
  const scenarioHash = crypto.createHash('sha256').update(canonicalJson({ inputs: input.inputs, fleetCounts: input.fleetCounts, scenarioType: input.scenarioType })).digest('hex');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    await db.query(`select pg_advisory_xact_lock(hashtextextended($1,0))`, [`${context.organizationId}:${name}`]);
    const prior = await db.query<{ id: string; version: number }>(`select id,version from financial_scenarios where organization_id=$1 and name=$2 and status <> 'deleted' order by version desc limit 1`, [context.organizationId, name]);
    const version = (prior.rows[0]?.version ?? 0) + 1;
    if (prior.rows[0] && !context.permissions.has('finance.scenario.update')) throw new Error('finance.scenario.update permission required to create a new version of an existing scenario');
    if (prior.rows[0]) await db.query(`update financial_scenarios set status='superseded',superseded_at=now() where organization_id=$1 and id=$2 and status in ('active','approved')`, [context.organizationId, prior.rows[0].id]);
    const inserted = await db.query<{ id: string }>(
      `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,based_on_scenario_id,created_by)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
      [context.organizationId, name, version, input.scenarioType, canonicalInputs, canonicalCounts, scenarioHash, prior.rows[0]?.id ?? null, context.session.userId]
    );
    await db.query(`insert into financial_scenario_events(organization_id,financial_scenario_id,actor_user_id,event_type,event_payload) values($1,$2,$3,'saved',$4)`, [context.organizationId, inserted.rows[0]!.id, context.session.userId, JSON.stringify({ version, scenarioHash })]);
    return { id: inserted.rows[0]!.id, version, scenarioHash };
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'finance.scenario_saved', entityType: 'financial_scenario', entityId: result.id, afterHash: result.scenarioHash, afterReference: { name, version: result.version, scenarioType: input.scenarioType } });
  return result;
}

async function transitionScenario(scenarioId: string, permission: 'finance.scenario.approve' | 'finance.scenario.archive' | 'finance.scenario.delete') {
  const context = await requireManagementContext(permission);
  const status = permission === 'finance.scenario.approve' ? 'approved' : permission === 'finance.scenario.archive' ? 'archived' : 'deleted';
  const eventType = status;
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const updated = await db.query<{ id: string; scenario_hash: string }>(
      `update financial_scenarios set status=$3,approved_by=case when $3='approved' then $4 else approved_by end,approved_at=case when $3='approved' then now() else approved_at end
       where id=$1 and organization_id=$2 and status <> 'deleted' returning id,scenario_hash`,
      [scenarioId, context.organizationId, status, context.session.userId]
    );
    if (!updated.rows[0]) throw new Error('scenario not found');
    await db.query(`insert into financial_scenario_events(organization_id,financial_scenario_id,actor_user_id,event_type,event_payload) values($1,$2,$3,$4,$5)`, [context.organizationId, scenarioId, context.session.userId, eventType, JSON.stringify({ status })]);
    return updated.rows[0];
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: `finance.scenario_${eventType}`, entityType: 'financial_scenario', entityId: result.id, afterHash: result.scenario_hash });
  return result;
}

export async function approveFinancialScenarioAction(scenarioId: string) {
  return transitionScenario(scenarioId, 'finance.scenario.approve');
}

export async function archiveFinancialScenarioAction(scenarioId: string) {
  return transitionScenario(scenarioId, 'finance.scenario.archive');
}

export async function deleteFinancialScenarioAction(scenarioId: string) {
  return transitionScenario(scenarioId, 'finance.scenario.delete');
}
