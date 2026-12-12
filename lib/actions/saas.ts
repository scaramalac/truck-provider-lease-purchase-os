'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requirePermission } from '@/lib/auth/guard';
import { withDbContext } from '@/lib/db';
import { auditLog, objectHash } from '@/lib/audit';
import { upsertTenantEditableSaasConfiguration } from '@/lib/saas/configuration';
import { openCommercialOnboarding, transitionCommercialOnboarding } from '@/lib/saas/onboarding';
import { createOrganizationSubscriptionDraft, submitOrganizationSubscriptionForReview } from '@/lib/saas/subscriptions';

function formString(formData: FormData, key: string) {
  return String(formData.get(key) ?? '');
}

function assertSameOrganization(formData: FormData, organizationId: string, path: string) {
  if (formString(formData, 'organizationId') !== organizationId) redirect(`${path}?error=organization-changed`);
}

const configurationValueSchema = z.union([
  z.boolean(),
  z.number().int(),
  z.string().max(2000),
  z.array(z.string().max(500)).max(100)
]);

export async function upsertTenantSaasConfigurationAction(formData: FormData) {
  const context = await requirePermission('saas.configuration.write');
  assertSameOrganization(formData, context.organizationId, '/administration');
  const parsed = z.object({
    configurationCode: z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/),
    value: configurationValueSchema,
    updateReason: z.string().trim().min(3).max(500)
  }).parse({
    configurationCode: formString(formData, 'configurationCode'),
    value: JSON.parse(formString(formData, 'value') || 'null') as unknown,
    updateReason: formString(formData, 'updateReason')
  });

  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    const id = await upsertTenantEditableSaasConfiguration(db, {
      organizationId: context.organizationId,
      configurationCode: parsed.configurationCode,
      value: parsed.value,
      updateReason: parsed.updateReason,
      updatedBy: context.session.userId
    });
    await auditLog({
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      actorType: 'management',
      action: 'saas.configuration_updated',
      entityType: 'organization_saas_configuration',
      entityId: id,
      afterHash: objectHash({ configurationCode: parsed.configurationCode })
    }, db);
  });
  redirect('/administration?success=saas-configuration-updated');
}

export async function openCommercialOnboardingAction(formData: FormData) {
  const context = await requirePermission('saas.commercial.manage');
  assertSameOrganization(formData, context.organizationId, '/administration');
  const parsed = z.object({
    commercialModel: z.enum(['controlled_pilot','direct_sales','self_service','partner']).default('controlled_pilot'),
    companyProfile: z.record(z.string(), z.unknown()).default({})
  }).parse({
    commercialModel: formString(formData, 'commercialModel') || 'controlled_pilot',
    companyProfile: JSON.parse(formString(formData, 'companyProfile') || '{}') as unknown
  });

  let onboardingId = '';
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    onboardingId = await openCommercialOnboarding(db, {
      organizationId: context.organizationId,
      ownerUserId: context.session.userId,
      commercialModel: parsed.commercialModel,
      companyProfile: parsed.companyProfile
    });
    await auditLog({
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      actorType: 'management',
      action: 'saas.commercial_onboarding_opened',
      entityType: 'organization_commercial_onboarding',
      entityId: onboardingId,
      afterHash: objectHash({ commercialModel: parsed.commercialModel, synthetic: true })
    }, db);
  });
  redirect('/administration?success=commercial-onboarding-opened');
}

export async function transitionCommercialOnboardingAction(formData: FormData) {
  const context = await requirePermission('saas.commercial.manage');
  assertSameOrganization(formData, context.organizationId, '/administration');
  const parsed = z.object({
    onboardingId: z.string().uuid(),
    targetState: z.enum(['configuration_in_progress','commercial_review','abandoned']),
    stateReason: z.string().trim().min(3).max(500).optional()
  }).parse({
    onboardingId: formString(formData, 'onboardingId'),
    targetState: formString(formData, 'targetState'),
    stateReason: formString(formData, 'stateReason') || undefined
  });

  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await transitionCommercialOnboarding(db, {
      organizationId: context.organizationId,
      onboardingId: parsed.onboardingId,
      targetState: parsed.targetState,
      actorUserId: context.session.userId,
      stateReason: parsed.stateReason ?? null,
      close: parsed.targetState === 'abandoned'
    });
    await auditLog({
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      actorType: 'management',
      action: 'saas.commercial_onboarding_transitioned',
      entityType: 'organization_commercial_onboarding',
      entityId: parsed.onboardingId,
      afterHash: objectHash({ targetState: parsed.targetState })
    }, db);
  });
  redirect('/administration?success=commercial-onboarding-transitioned');
}

export async function createSaasSubscriptionDraftAction(formData: FormData) {
  const context = await requirePermission('saas.commercial.manage');
  assertSameOrganization(formData, context.organizationId, '/administration');
  const parsed = z.object({
    planCode: z.string().regex(/^[a-z][a-z0-9_]{1,80}$/),
    startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    notes: z.string().max(1000).optional()
  }).parse({
    planCode: formString(formData, 'planCode'),
    startsOn: formString(formData, 'startsOn') || undefined,
    notes: formString(formData, 'notes') || undefined
  });

  let subscriptionId = '';
  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    subscriptionId = await createOrganizationSubscriptionDraft(db, {
      organizationId: context.organizationId,
      planCode: parsed.planCode,
      startsOn: parsed.startsOn,
      notes: parsed.notes ?? null,
      createdBy: context.session.userId
    });
    await auditLog({
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      actorType: 'management',
      action: 'saas.subscription_draft_created',
      entityType: 'organization_subscription',
      entityId: subscriptionId,
      afterHash: objectHash({ planCode: parsed.planCode, billingEnabled: false })
    }, db);
  });
  redirect('/administration?success=subscription-draft-created');
}

export async function submitSaasSubscriptionForReviewAction(formData: FormData) {
  const context = await requirePermission('saas.commercial.manage');
  assertSameOrganization(formData, context.organizationId, '/administration');
  const subscriptionId = z.string().uuid().parse(formString(formData, 'subscriptionId'));

  await withDbContext({ actorType: 'management', organizationId: context.organizationId, userId: context.session.userId }, async (db) => {
    await submitOrganizationSubscriptionForReview(db, { organizationId: context.organizationId, subscriptionId });
    await auditLog({
      organizationId: context.organizationId,
      actorUserId: context.session.userId,
      actorType: 'management',
      action: 'saas.subscription_submitted_for_review',
      entityType: 'organization_subscription',
      entityId: subscriptionId
    }, db);
  });
  redirect('/administration?success=subscription-submitted');
}
