import { z } from 'zod';
import type { PoolClient } from 'pg';

const subscriptionStatusSchema = z.enum(['draft','pending_commercial_review','approved_for_activation','trialing','active','suspended','cancelled','expired']);
const planCodeSchema = z.string().regex(/^[a-z][a-z0-9_]{1,80}$/);
const activationReferenceSchema = z.string().trim().min(8).max(500);

export type OrganizationSubscription = {
  id: string;
  organization_id: string;
  plan_code: string;
  status: z.infer<typeof subscriptionStatusSchema>;
  starts_on: string;
  trial_ends_on: string | null;
  ends_on: string | null;
  billing_enabled: boolean;
  commercial_activation_reference: string | null;
};

export async function createOrganizationSubscriptionDraft(db: PoolClient, input: {
  organizationId: string;
  planCode: string;
  startsOn?: string | undefined;
  trialEndsOn?: string | null | undefined;
  notes?: string | null | undefined;
  createdBy?: string | null | undefined;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    planCode: planCodeSchema,
    startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    trialEndsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
    notes: z.string().max(1000).nullish(),
    createdBy: z.string().uuid().nullish()
  }).parse(input);

  const result = await db.query<{ id: string }>(
    `insert into organization_subscriptions(organization_id,plan_code,status,starts_on,trial_ends_on,notes,created_by)
     values($1,$2,'draft',coalesce($3::date,current_date),$4::date,$5,$6)
     returning id`,
    [parsed.organizationId, parsed.planCode, parsed.startsOn ?? null, parsed.trialEndsOn ?? null, parsed.notes ?? null, parsed.createdBy ?? null]
  );
  return result.rows[0]!.id;
}

export async function submitOrganizationSubscriptionForReview(db: PoolClient, input: {
  organizationId: string;
  subscriptionId: string;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    subscriptionId: z.string().uuid()
  }).parse(input);
  const result = await db.query<{ id: string }>(
    `update organization_subscriptions
        set status='pending_commercial_review',updated_at=now()
      where id=$1 and organization_id=$2 and status='draft'
      returning id`,
    [parsed.subscriptionId, parsed.organizationId]
  );
  if (!result.rows[0]) throw new Error('subscription is not in draft state for this organization');
  return result.rows[0].id;
}

export async function transitionOrganizationSubscriptionBySystem(db: PoolClient, input: {
  organizationId: string;
  subscriptionId: string;
  targetStatus: 'approved_for_activation' | 'trialing' | 'active' | 'suspended' | 'cancelled' | 'expired';
  commercialActivationReference?: string | null;
  cancelReason?: string | null;
  endsOn?: string | null;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    subscriptionId: z.string().uuid(),
    targetStatus: subscriptionStatusSchema.exclude(['draft','pending_commercial_review']),
    commercialActivationReference: activationReferenceSchema.nullish(),
    cancelReason: z.string().trim().min(3).max(500).nullish(),
    endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish()
  }).parse(input);

  const result = await db.query<{ id: string }>(
    `update organization_subscriptions
        set status=$3,
            commercial_activation_reference=coalesce($4,commercial_activation_reference),
            cancel_reason=coalesce($5,cancel_reason),
            ends_on=coalesce($6::date,ends_on),
            updated_at=now()
      where id=$1 and organization_id=$2
      returning id`,
    [parsed.subscriptionId, parsed.organizationId, parsed.targetStatus, parsed.commercialActivationReference ?? null, parsed.cancelReason ?? null, parsed.endsOn ?? null]
  );
  if (!result.rows[0]) throw new Error('subscription not found for this organization');
  return result.rows[0].id;
}

export async function getCurrentOrganizationSubscription(db: PoolClient, organizationId: string): Promise<OrganizationSubscription | null> {
  const result = await db.query<OrganizationSubscription>(
    `select id,organization_id,plan_code,status,starts_on::text,trial_ends_on::text,ends_on::text,billing_enabled,commercial_activation_reference
       from organization_subscriptions
      where organization_id=$1
      order by case status when 'active' then 0 when 'trialing' then 1 when 'suspended' then 2 when 'approved_for_activation' then 3 when 'pending_commercial_review' then 4 when 'draft' then 5 else 6 end,created_at desc
      limit 1`,
    [organizationId]
  );
  return result.rows[0] ?? null;
}
