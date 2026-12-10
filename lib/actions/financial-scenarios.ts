'use server';

import crypto from 'node:crypto';
import { redirect } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';

export async function saveFinancialScenarioAction(input: {
  name: string;
  scenarioType: 'base' | 'conservative' | 'optimistic' | 'stress' | 'custom';
  inputs: Record<string, number>;
  fleetCounts: Record<string, number>;
}) {
  const context = await requireManagementContext('finance.profitability.read');
  const name = input.name.trim().slice(0, 120);
  if (!name) throw new Error('Scenario name is required');
  const scenarioHash = crypto.createHash('sha256').update(JSON.stringify({ inputs: input.inputs, fleetCounts: input.fleetCounts, scenarioType: input.scenarioType })).digest('hex');
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const prior = await db.query<{ id: string; version: number }>(`select id,version from financial_scenarios where organization_id=$1 and name=$2 order by version desc limit 1`, [context.organizationId, name]);
    const version = (prior.rows[0]?.version ?? 0) + 1;
    if (prior.rows[0]) await db.query(`update financial_scenarios set status='superseded',superseded_at=now() where organization_id=$1 and id=$2`, [context.organizationId, prior.rows[0].id]);
    const inserted = await db.query<{ id: string }>(
      `insert into financial_scenarios(organization_id,name,version,scenario_type,inputs,fleet_counts,scenario_hash,based_on_scenario_id,created_by)
       values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
      [context.organizationId, name, version, input.scenarioType, JSON.stringify(input.inputs), JSON.stringify(input.fleetCounts), scenarioHash, prior.rows[0]?.id ?? null, context.session.userId]
    );
    await db.query(`insert into financial_scenario_events(organization_id,financial_scenario_id,actor_user_id,event_type,event_payload) values($1,$2,$3,'saved',$4)`, [context.organizationId, inserted.rows[0]!.id, context.session.userId, JSON.stringify({ version, scenarioHash })]);
    return { id: inserted.rows[0]!.id, version, scenarioHash };
  });
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'finance.scenario_saved', entityType: 'financial_scenario', entityId: result.id, afterHash: result.scenarioHash, afterReference: { name, version: result.version, scenarioType: input.scenarioType } });
  return result;
}
