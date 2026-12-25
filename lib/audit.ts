import crypto from 'node:crypto';
import { PoolClient } from 'pg';
import { systemDb, withDbContext } from '@/lib/db';
import { emitPrivilegedAction } from '@/lib/observability';

export function objectHash(value: unknown) {
  return crypto.createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex');
}

export type AuditInput = {
  organizationId?: string | null;
  contractorId?: string | null;
  actorUserId?: string | null;
  actorType: 'system' | 'management' | 'contractor' | 'anonymous';
  action: string;
  entityType: string;
  entityId?: string | null;
  beforeHash?: string | null;
  afterHash?: string | null;
  beforeReference?: unknown;
  afterReference?: unknown;
  requestId?: string | null;
  approvalReference?: string | null;
  applicationVersion?: string | null;
  businessConfigVersionId?: string | null;
  contractInstanceId?: string | null;
};

function scopedAuditParameters(input: AuditInput) {
  return [
    input.organizationId ?? null,
    input.contractorId ?? null,
    input.actorUserId ?? null,
    input.action,
    input.entityType,
    input.entityId ?? null,
    JSON.stringify(input.beforeReference ?? null),
    JSON.stringify(input.afterReference ?? null),
    input.beforeHash ?? null,
    input.afterHash ?? null,
    input.requestId ?? null,
    input.approvalReference ?? null,
    input.applicationVersion ?? null,
    input.businessConfigVersionId ?? null,
    input.contractInstanceId ?? null
  ];
}

async function insertScopedAudit(input: AuditInput) {
  if (!input.organizationId) throw new Error('scoped audit insertion requires organization scope');
  if (input.actorType === 'contractor' && !input.contractorId) throw new Error('contractor-scoped audit insertion requires contractor scope');
  const sql = 'select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15) id';
  const params = scopedAuditParameters(input);
  return withDbContext(
    {
      actorType: input.actorType as 'management' | 'contractor',
      organizationId: input.organizationId,
      contractorId: input.contractorId ?? null,
      userId: input.actorUserId ?? null,
      requestId: input.requestId ?? null
    },
    (scopedClient) => scopedClient.query(sql, params)
  );
}

export async function auditLog(input: AuditInput, client?: PoolClient) {
  // Observability instrumentation (additive-only): emissions are total by
  // construction — they cannot throw and run only after the audit outcome is
  // determined. No before/after reference material is ever emitted; ids and
  // counts only.
  if (!client && (input.actorType === 'management' || input.actorType === 'contractor')) {
    try {
      await insertScopedAudit(input);
      emitPrivilegedAction({
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        actorType: input.actorType,
        organizationId: input.organizationId ?? null,
        requestId: input.requestId ?? null,
        outcome: 'success'
      });
    } catch (error) {
      emitPrivilegedAction({
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        actorType: input.actorType,
        organizationId: input.organizationId ?? null,
        requestId: input.requestId ?? null,
        outcome: 'failure',
        errorClass: (error as Error)?.constructor?.name ?? 'unknown'
      });
      throw error;
    }
    return;
  }
  const params = [
    input.organizationId ?? null,
    input.contractorId ?? null,
    input.actorUserId ?? null,
    input.actorType,
    input.action,
    input.entityType,
    input.entityId ?? null,
    input.beforeHash ?? null,
    input.afterHash ?? null,
    input.beforeReference ? JSON.stringify(input.beforeReference) : null,
    input.afterReference ? JSON.stringify(input.afterReference) : null,
    input.requestId ?? crypto.randomUUID(),
    input.approvalReference ?? null,
    input.applicationVersion ?? process.env.APP_VERSION ?? '0.1.0-foundation',
    input.businessConfigVersionId ?? null,
    input.contractInstanceId ?? null
  ];
  const sql = `insert into audit_events(
    organization_id,contractor_id,actor_user_id,actor_type,action,entity_type,entity_id,before_hash,after_hash,before_reference,after_reference,request_id,approval_reference,application_version,business_config_version_id,contract_instance_id
  ) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16)`;
  try {
    if (client) await client.query(sql, params);
    else await systemDb(async (systemClient) => systemClient.query(sql, params));
    emitPrivilegedAction({
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      actorType: input.actorType,
      organizationId: input.organizationId ?? null,
      requestId: input.requestId ?? null,
      outcome: 'success'
    });
  } catch (error) {
    emitPrivilegedAction({
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      actorType: input.actorType,
      organizationId: input.organizationId ?? null,
      requestId: input.requestId ?? null,
      outcome: 'failure',
      errorClass: (error as Error)?.constructor?.name ?? 'unknown'
    });
    throw error;
  }
}

// countActorControlledExportEvents is the single governed read path supporting
// controlled-export anti-exfiltration enforcement. The shape is least-privilege
// by construction: a count-only aggregate over the caller-specified actor's own
// controlled_export evidence events, pinned to that entity type, scoped by
// organization, and windowed — no event content, chain material, or other
// actors' rows are exposed. It executes through the governed SECURITY DEFINER
// function controlled_export_rate_count_scoped (migration 0237) on the
// actor's own request-runtime credential — never the system context, which
// production-like request serving deliberately does not carry. The function
// derives the actor class from the registered runtime role, pins the counted
// actor to the transaction user context, validates transaction organization
// scope, and returns cardinality only, so contractors — denied audit-history
// SELECT by policy (migration 0036) — are enforced exactly as management is.
export async function countActorControlledExportEvents(input: {
  organizationId: string;
  actorUserId: string;
  actorType: 'management' | 'contractor';
  windowMinutes: number;
}): Promise<number> {
  if (!Number.isInteger(input.windowMinutes) || input.windowMinutes <= 0 || input.windowMinutes > 1440) {
    throw new Error('controlled export evidence window must be a positive integer of minutes within one day');
  }
  return withDbContext(
    {
      actorType: input.actorType,
      organizationId: input.organizationId,
      userId: input.actorUserId
    },
    async (scopedClient) => {
      const result = await scopedClient.query<{ count: number }>(
        'select public.controlled_export_rate_count_scoped($1,$2,$3) as count',
        [input.organizationId, input.actorUserId, input.windowMinutes]
      );
      const count = result.rows[0]?.count ?? 0;
      return Number.isInteger(count) && count >= 0 ? count : 0;
    }
  );
}
