'use server';

import { redirect } from 'next/navigation';
import { requireManagementContext } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog } from '@/lib/audit';
import { validateFinancialScenarioPayload, type ScenarioInput } from '@/lib/finance/scenario-validation';
import { saveFinancialScenarioRecord } from '@/lib/finance/scenario-store';

export async function saveFinancialScenarioAction(input: ScenarioInput) {
  const context = await requireManagementContext('finance.scenario.create');
  const name = input.name.trim().slice(0, 120);
  if (!name) redirect('/profitability?error=scenario-name-required');
  validateFinancialScenarioPayload(input);
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) =>
    saveFinancialScenarioRecord(db, { organizationId: context.organizationId, userId: context.session.userId, managementPermissions: context.managementPermissions }, input, name)
  );
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: 'finance.scenario_saved', entityType: 'financial_scenario', entityId: result.id, afterHash: result.scenarioHash, afterReference: { name, version: result.version, scenarioType: input.scenarioType } });
  return result;
}

async function transitionScenario(scenarioId: string, permission: 'finance.scenario.approve' | 'finance.scenario.archive' | 'finance.scenario.delete', expectedRowVersion: number) {
  if (!Number.isInteger(expectedRowVersion) || expectedRowVersion < 1) redirect('/profitability?error=scenario-row-version-required');
  const context = await requireManagementContext(permission);
  const status = permission === 'finance.scenario.approve' ? 'approved' : permission === 'finance.scenario.archive' ? 'archived' : 'deleted';
  const eventType = status;
  const result = await withDbContext({ actorType: 'management', organizationId: context.organizationId }, async (db) => {
    const updated = await db.query<{ id: string; scenario_hash: string }>(
      `update financial_scenarios set status=$3,approved_by=case when $3='approved' then $4 else approved_by end,approved_at=case when $3='approved' then now() else approved_at end
       where id=$1 and organization_id=$2 and row_version=$5
         and (($3='approved' and status='active') or ($3='archived' and status in ('active','approved')) or ($3='deleted' and status in ('active','approved','archived')))
       returning id,scenario_hash`,
      [scenarioId, context.organizationId, status, context.session.userId, expectedRowVersion]
    );
    if (!updated.rows[0]) return null;
    await db.query(`insert into financial_scenario_events(organization_id,financial_scenario_id,actor_user_id,event_type,event_payload) values($1,$2,$3,$4,$5)`, [context.organizationId, scenarioId, context.session.userId, eventType, JSON.stringify({ status })]);
    return updated.rows[0];
  });
  if (!result) redirect('/profitability?error=scenario-transition-conflict');
  await auditLog({ organizationId: context.organizationId, actorUserId: context.session.userId, actorType: 'management', action: `finance.scenario_${eventType}`, entityType: 'financial_scenario', entityId: result.id, afterHash: result.scenario_hash });
  return result;
}

export async function approveFinancialScenarioAction(scenarioId: string, expectedRowVersion: number) {
  return transitionScenario(scenarioId, 'finance.scenario.approve', expectedRowVersion);
}

export async function archiveFinancialScenarioAction(scenarioId: string, expectedRowVersion: number) {
  return transitionScenario(scenarioId, 'finance.scenario.archive', expectedRowVersion);
}

export async function deleteFinancialScenarioAction(scenarioId: string, expectedRowVersion: number) {
  return transitionScenario(scenarioId, 'finance.scenario.delete', expectedRowVersion);
}
