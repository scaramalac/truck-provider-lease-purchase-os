import { z } from 'zod';
import type { PoolClient } from 'pg';
import { objectHash } from '@/lib/audit';

const onboardingStateSchema = z.enum(['tenant_created','configuration_in_progress','commercial_review','security_review','ready_for_activation','activated','suspended','abandoned']);
const activationReferenceSchema = z.string().trim().min(8).max(500);

export type CommercialOnboardingState = z.infer<typeof onboardingStateSchema>;

async function insertOnboardingEvent(db: PoolClient, input: {
  organizationId: string;
  onboardingId: string;
  eventType: 'opened' | 'state_changed' | 'note_added' | 'activation_blocked' | 'activation_completed' | 'abandoned';
  actorUserId?: string | null;
  payload: unknown;
  reason?: string | null;
}) {
  await db.query(
    `insert into organization_commercial_onboarding_events(organization_id,onboarding_id,event_type,actor_user_id,event_payload_hash,event_reason)
     values($1,$2,$3,$4,$5,$6)`,
    [input.organizationId, input.onboardingId, input.eventType, input.actorUserId ?? null, objectHash(input.payload), input.reason ?? null]
  );
}

export async function openCommercialOnboarding(db: PoolClient, input: {
  organizationId: string;
  ownerUserId?: string | null;
  commercialModel?: 'controlled_pilot' | 'direct_sales' | 'self_service' | 'partner';
  companyProfile?: Record<string, unknown>;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    ownerUserId: z.string().uuid().nullish(),
    commercialModel: z.enum(['controlled_pilot','direct_sales','self_service','partner']).default('controlled_pilot'),
    companyProfile: z.record(z.string(), z.unknown()).default({})
  }).parse(input);

  const result = await db.query<{ id: string }>(
    `insert into organization_commercial_onboarding(organization_id,state,commercial_model,owner_user_id,company_profile)
     values($1,'tenant_created',$2,$3,$4::jsonb)
     returning id`,
    [parsed.organizationId, parsed.commercialModel, parsed.ownerUserId ?? null, JSON.stringify(parsed.companyProfile)]
  );
  const onboardingId = result.rows[0]!.id;
  await insertOnboardingEvent(db, {
    organizationId: parsed.organizationId,
    onboardingId,
    eventType: 'opened',
    actorUserId: parsed.ownerUserId ?? null,
    payload: { state: 'tenant_created', commercialModel: parsed.commercialModel }
  });
  return onboardingId;
}

export async function transitionCommercialOnboarding(db: PoolClient, input: {
  organizationId: string;
  onboardingId: string;
  targetState: CommercialOnboardingState;
  actorUserId?: string | null;
  stateReason?: string | null;
  commercialActivationReference?: string | null;
  close?: boolean;
}) {
  const parsed = z.object({
    organizationId: z.string().uuid(),
    onboardingId: z.string().uuid(),
    targetState: onboardingStateSchema,
    actorUserId: z.string().uuid().nullish(),
    stateReason: z.string().trim().min(3).max(500).nullish(),
    commercialActivationReference: activationReferenceSchema.nullish(),
    close: z.boolean().default(false)
  }).parse(input);

  const result = await db.query<{ id: string; state: CommercialOnboardingState }>(
    `update organization_commercial_onboarding
        set state=$3,
            state_reason=coalesce($4,state_reason),
            commercial_activation_reference=coalesce($5,commercial_activation_reference),
            closed_at=case when $6 then coalesce(closed_at,now()) else closed_at end,
            updated_at=now()
      where id=$1 and organization_id=$2
      returning id,state`,
    [parsed.onboardingId, parsed.organizationId, parsed.targetState, parsed.stateReason ?? null, parsed.commercialActivationReference ?? null, parsed.close]
  );
  const row = result.rows[0];
  if (!row) throw new Error('commercial onboarding workflow not found for this organization');

  await insertOnboardingEvent(db, {
    organizationId: parsed.organizationId,
    onboardingId: parsed.onboardingId,
    eventType: parsed.targetState === 'activated' ? 'activation_completed' : parsed.targetState === 'abandoned' ? 'abandoned' : 'state_changed',
    actorUserId: parsed.actorUserId ?? null,
    payload: { targetState: parsed.targetState },
    reason: parsed.stateReason ?? null
  });
  return row.id;
}

export async function getCurrentCommercialOnboarding(db: PoolClient, organizationId: string) {
  const result = await db.query<{
    id: string;
    organization_id: string;
    state: CommercialOnboardingState;
    commercial_model: string;
    synthetic: boolean;
    opened_at: string;
    closed_at: string | null;
  }>(
    `select id,organization_id,state,commercial_model,synthetic,opened_at::text,closed_at::text
       from organization_commercial_onboarding
      where organization_id=$1
      order by opened_at desc
      limit 1`,
    [organizationId]
  );
  return result.rows[0] ?? null;
}
