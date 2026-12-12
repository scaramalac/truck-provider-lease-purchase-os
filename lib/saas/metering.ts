import { isDeepStrictEqual } from 'node:util';
import { z } from 'zod';
import type { PoolClient } from 'pg';

const usageInputSchema = z.object({
  organizationId: z.string().uuid(),
  metricCode: z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/),
  quantity: z.number().positive().finite().refine((value) => Number(value.toFixed(4)) === value, 'SaaS usage quantity supports at most four decimal places'),
  usageDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  occurredAt: z.string().datetime().optional(),
  sourceType: z.enum(['application','background_job','integration','manual_reconciliation']).default('application'),
  sourceReference: z.string().trim().min(1).max(500).nullish(),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{16,128}$/),
  metadata: z.record(z.string(), z.unknown()).default({})
});

export async function recordSaasUsageEvent(db: PoolClient, input: z.input<typeof usageInputSchema>) {
  const parsed = usageInputSchema.parse(input);
  const metric = await db.query<{ aggregation_method: 'sum' | 'max' }>(
    `select aggregation_method from saas_usage_metric_definitions where code=$1 and status='active'`,
    [parsed.metricCode]
  );
  if (!metric.rows[0]) throw new Error('unknown or deprecated SaaS usage metric');

  const inserted = await db.query<{ id: string }>(
    `insert into saas_usage_events(organization_id,metric_code,quantity,usage_date,occurred_at,source_type,source_reference,idempotency_key,metadata)
     values($1,$2,$3,$4::date,coalesce($5::timestamptz,now()),$6,$7,$8,$9::jsonb)
     on conflict(organization_id,metric_code,idempotency_key) do nothing
     returning id`,
    [
      parsed.organizationId,
      parsed.metricCode,
      parsed.quantity,
      parsed.usageDate,
      parsed.occurredAt ?? null,
      parsed.sourceType,
      parsed.sourceReference ?? null,
      parsed.idempotencyKey,
      JSON.stringify(parsed.metadata)
    ]
  );

  const row = inserted.rows[0];
  if (!row) {
    const existing = await db.query<{
      quantity: string;
      usage_date: string;
      source_type: string;
      source_reference: string | null;
      metadata: unknown;
      occurred_at_matches: boolean | null;
    }>(
      `select quantity::text,usage_date::text,source_type,source_reference,metadata,(occurred_at=$4::timestamptz) as occurred_at_matches
         from saas_usage_events
        where organization_id=$1 and metric_code=$2 and idempotency_key=$3`,
      [parsed.organizationId, parsed.metricCode, parsed.idempotencyKey, parsed.occurredAt ?? null]
    );
    const duplicateEvent = existing.rows[0];
    if (!duplicateEvent) throw new Error('SaaS usage idempotency conflict could not be verified');
    if (
      Number(duplicateEvent.quantity) !== parsed.quantity
      || duplicateEvent.usage_date !== parsed.usageDate
      || duplicateEvent.source_type !== parsed.sourceType
      || duplicateEvent.source_reference !== (parsed.sourceReference ?? null)
      || (parsed.occurredAt !== undefined && duplicateEvent.occurred_at_matches !== true)
      || !isDeepStrictEqual(duplicateEvent.metadata, parsed.metadata)
    ) {
      throw new Error('SaaS usage idempotency key was reused with a different payload');
    }
    return { id: null as string | null, duplicate: true };
  }

  await db.query(
    `insert into saas_usage_daily_rollups(organization_id,metric_code,usage_date,quantity,event_count)
     values($1,$2,$3::date,$4,1)
     on conflict(organization_id,metric_code,usage_date)
     do update set
       quantity=case
         when $5='max' then greatest(saas_usage_daily_rollups.quantity,excluded.quantity)
         else saas_usage_daily_rollups.quantity + excluded.quantity
       end,
       event_count=saas_usage_daily_rollups.event_count + 1,
       updated_at=now()`,
    [parsed.organizationId, parsed.metricCode, parsed.usageDate, parsed.quantity, metric.rows[0].aggregation_method]
  );

  return { id: row.id, duplicate: false };
}

export async function getSaasUsageRollups(db: PoolClient, input: {
  organizationId: string;
  startDate?: string;
  endDate?: string;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
  }).parse(input);
  const result = await db.query<{
    organization_id: string;
    metric_code: string;
    usage_date: string;
    quantity: string;
    event_count: number;
  }>(
    `select organization_id,metric_code,usage_date::text,quantity::text,event_count
       from saas_usage_daily_rollups
      where organization_id=$1
        and ($2::date is null or usage_date>=$2::date)
        and ($3::date is null or usage_date<=$3::date)
      order by usage_date,metric_code`,
    [parsed.organizationId, parsed.startDate ?? null, parsed.endDate ?? null]
  );
  return result.rows;
}
