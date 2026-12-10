import crypto from 'node:crypto';
import { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';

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

export async function auditLog(input: AuditInput, client?: PoolClient) {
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
  if (client) await client.query(sql, params);
  else await systemDb(async (client) => client.query(sql, params));
}
