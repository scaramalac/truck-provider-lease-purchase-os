import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import type { ScenarioInput } from '@/lib/finance/scenario-validation';

export type ScenarioStoreContext = {
  organizationId: string;
  userId: string;
  // Management-provenance permission set only — the union set would transmute
  // contractor-role grants into write authority over scenario version history
  // (supersession retires prior versions in the same transaction).
  managementPermissions: Set<string>;
};

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.entries(value as Record<string, unknown>).filter(([, entry]) => entry !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export function financialScenarioHash(input: ScenarioInput) {
  return crypto.createHash('sha256').update(canonicalJson({ inputs: input.inputs, fleetCounts: input.fleetCounts, scenarioType: input.scenarioType })).digest('hex');
}

export async function saveFinancialScenarioRecord(db: PoolClient, context: ScenarioStoreContext, input: ScenarioInput, name: string) {
  const canonicalInputs = canonicalJson(input.inputs);
  const canonicalCounts = canonicalJson(input.fleetCounts);
  const scenarioHash = financialScenarioHash(input);
  await db.query(`select pg_advisory_xact_lock(hashtextextended($1,0))`, [`${context.organizationId}:${name}`]);
  const prior = await db.query<{ id: string; version: number }>(`select id,version from financial_scenarios where organization_id=$1 and name=$2 and status <> 'deleted' order by version desc limit 1`, [context.organizationId, name]);
  const version = (prior.rows[0]?.version ?? 0) + 1;
  if (prior.rows[0] && !context.managementPermissions.has('finance.scenario.update')) throw new Error('finance.scenario.update permission required to create a new version of an existing scenario');
  if (prior.rows[0]) await db.query(`update financial_scenarios set status='superseded',superseded_at=now() where organization_id=$1 and id=$2 and status in ('active','approved')`, [context.organizationId, prior.rows[0].id]);
  const inserted = await db.query<{ id: string }>(
    `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,based_on_scenario_id,created_by)
     values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [context.organizationId, name, version, input.scenarioType, canonicalInputs, canonicalCounts, scenarioHash, prior.rows[0]?.id ?? null, context.userId]
  );
  await db.query(`insert into financial_scenario_events(organization_id,financial_scenario_id,actor_user_id,event_type,event_payload) values($1,$2,$3,'saved',$4)`, [context.organizationId, inserted.rows[0]!.id, context.userId, JSON.stringify({ version, scenarioHash })]);
  return { id: inserted.rows[0]!.id, version, scenarioHash };
}

export { canonicalJson as canonicalFinancialScenarioJson };
