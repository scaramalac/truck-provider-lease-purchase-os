import { z } from 'zod';
import type { PoolClient } from 'pg';

export type SaasConfigurationRow = {
  configuration_code: string;
  effective_value: unknown;
  is_organization_override: boolean;
  tenant_editable: boolean;
  value_type: 'boolean' | 'integer' | 'text' | 'string_array';
};

const configurationCodeSchema = z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/).max(160);
const configurationValueSchema = z.union([
  z.boolean(),
  z.number().int(),
  z.string().max(2000),
  z.array(z.string().max(500)).max(100)
]);
const updateReasonSchema = z.string().trim().min(3).max(500);

export async function getEffectiveSaasConfiguration(db: PoolClient, organizationId: string): Promise<SaasConfigurationRow[]> {
  const result = await db.query<SaasConfigurationRow>(
    `select configuration_code,effective_value,is_organization_override,tenant_editable,value_type
       from saas_effective_configuration($1)
       order by configuration_code`,
    [organizationId]
  );
  return result.rows;
}

export async function upsertTenantEditableSaasConfiguration(db: PoolClient, input: {
  organizationId: string;
  configurationCode: string;
  value: unknown;
  updateReason: string;
  updatedBy: string;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    configurationCode: configurationCodeSchema,
    value: configurationValueSchema,
    updateReason: updateReasonSchema,
    updatedBy: z.string().uuid()
  }).parse(input);

  const result = await db.query<{ id: string }>(
    `insert into organization_saas_configurations(organization_id,configuration_code,value,update_reason,updated_by)
     values($1,$2,$3::jsonb,$4,$5)
     on conflict(organization_id,configuration_code)
     do update set value=excluded.value,update_reason=excluded.update_reason,updated_by=excluded.updated_by,updated_at=now()
     returning id`,
    [parsed.organizationId, parsed.configurationCode, JSON.stringify(parsed.value), parsed.updateReason, parsed.updatedBy]
  );
  return result.rows[0]!.id;
}

export async function upsertProviderSaasConfiguration(db: PoolClient, input: {
  organizationId: string;
  configurationCode: string;
  value: unknown;
  updateReason: string;
  updatedBy?: string | null;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    configurationCode: configurationCodeSchema,
    value: configurationValueSchema,
    updateReason: updateReasonSchema,
    updatedBy: z.string().uuid().nullish()
  }).parse(input);

  const result = await db.query<{ id: string }>(
    `insert into organization_saas_configurations(organization_id,configuration_code,value,update_reason,updated_by)
     values($1,$2,$3::jsonb,$4,$5)
     on conflict(organization_id,configuration_code)
     do update set value=excluded.value,update_reason=excluded.update_reason,updated_by=excluded.updated_by,updated_at=now()
     returning id`,
    [parsed.organizationId, parsed.configurationCode, JSON.stringify(parsed.value), parsed.updateReason, parsed.updatedBy ?? null]
  );
  return result.rows[0]!.id;
}

export async function getSaasConfigurationValue<T>(db: PoolClient, organizationId: string, configurationCode: string): Promise<T | null> {
  const result = await db.query<{ effective_value: T }>(
    `select effective_value from saas_effective_configuration($1) where configuration_code=$2`,
    [organizationId, configurationCode]
  );
  return result.rows[0]?.effective_value ?? null;
}
