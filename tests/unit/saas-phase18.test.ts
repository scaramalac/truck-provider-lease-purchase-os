import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { getEffectiveSaasConfiguration, getSaasConfigurationValue, upsertProviderSaasConfiguration, upsertTenantEditableSaasConfiguration } from '@/lib/saas/configuration';
import { createOrganizationSubscriptionDraft, getCurrentOrganizationSubscription, submitOrganizationSubscriptionForReview, transitionOrganizationSubscriptionBySystem } from '@/lib/saas/subscriptions';
import { getCurrentCommercialOnboarding, openCommercialOnboarding, transitionCommercialOnboarding } from '@/lib/saas/onboarding';
import { getSaasUsageRollups, recordSaasUsageEvent } from '@/lib/saas/metering';
import { firstUser, suffix } from './helpers';

async function createSaasTenant(tag: string, userId: string) {
  return systemDb(async (db) => {
    const organization = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`SaaS Phase18 ${tag}`]
    );
    const organizationId = organization.rows[0]!.id;
    await db.query('insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,$3) on conflict do nothing', [organizationId, userId, 'active']);
    await db.query('insert into user_roles(organization_id,user_id,role_code) values($1,$2,$3) on conflict do nothing', [organizationId, userId, 'company_owner']);
    return organizationId;
  });
}

function usageKey(tag: string, sequence: number) {
  return `usage-${tag}-${sequence}`.padEnd(16, 'x');
}

describe('Phase 18 SaaS product foundations', () => {
  it('enforces configuration defaults, tenant edit boundaries, provider overrides, and tenant isolation', async () => {
    const tag = suffix();
    const userId = await firstUser();
    const organizationId = await createSaasTenant(`Config ${tag}`, userId);
    const otherOrganizationId = await createSaasTenant(`Other ${tag}`, userId);

    const defaults = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
      getEffectiveSaasConfiguration(db, organizationId)
    );
    const defaultMap = new Map(defaults.map((row) => [row.configuration_code, row.effective_value]));
    expect(defaultMap.get('tenant.commercial_activation_allowed')).toBe(false);
    expect(defaultMap.get('tenant.data_residency')).toBe('us');

    await expect(withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      await upsertTenantEditableSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.data_residency',
        value: 'eu',
        updateReason: 'tenant attempted provider boundary change',
        updatedBy: userId
      });
    })).rejects.toThrow(/provider-controlled|outside the allowed set/);

    await withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      await upsertTenantEditableSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.notification.operations_email',
        value: `ops-${tag}@example.invalid`,
        updateReason: 'tenant self-service notification setup',
        updatedBy: userId
      });
    });

    await systemDb(async (db) => {
      await upsertProviderSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.commercial_activation_allowed',
        value: true,
        updateReason: 'synthetic provider activation gate test'
      });
    });

    const effective = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
      getEffectiveSaasConfiguration(db, organizationId)
    );
    const effectiveMap = new Map(effective.map((row) => [row.configuration_code, row.effective_value]));
    expect(effectiveMap.get('tenant.commercial_activation_allowed')).toBe(true);
    expect(effectiveMap.get('tenant.notification.operations_email')).toBe(`ops-${tag}@example.invalid`);

    const crossTenantRows = await withDbContext({ actorType: 'management', organizationId: otherOrganizationId, userId }, async (db) =>
      db.query<{ count: string }>('select count(*)::text count from organization_saas_configurations where organization_id=$1', [organizationId])
    );
    expect(crossTenantRows.rows[0]!.count).toBe('0');
    await expect(withDbContext({ actorType: 'management', organizationId: otherOrganizationId, userId }, async (db) =>
      getEffectiveSaasConfiguration(db, organizationId)
    )).rejects.toThrow(/authenticated organization context/);
  });

  it('executes subscription and commercial onboarding lifecycle without permitting unaudited activation', async () => {
    const tag = suffix();
    const userId = await firstUser();
    const organizationId = await createSaasTenant(`Lifecycle ${tag}`, userId);
    const activationReference = `synthetic-activation-${tag}`;

    const subscriptionId = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      const id = await createOrganizationSubscriptionDraft(db, {
        organizationId,
        planCode: 'synthetic_pilot',
        notes: 'synthetic Phase 18 lifecycle validation',
        createdBy: userId
      });
      await submitOrganizationSubscriptionForReview(db, { organizationId, subscriptionId: id });
      return id;
    });

    await expect(withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      await transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId,
        targetStatus: 'approved_for_activation'
      });
    })).rejects.toThrow(/controlled system authority|tenant actors may only submit/);

    await systemDb(async (db) => {
      await transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId,
        targetStatus: 'approved_for_activation'
      });
    });
    await expect(systemDb(async (db) => {
      await transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId,
        targetStatus: 'active',
        commercialActivationReference: activationReference
      });
    })).rejects.toThrow(/commercial_activation_allowed/);

    const onboardingId = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      const id = await openCommercialOnboarding(db, {
        organizationId,
        ownerUserId: userId,
        commercialModel: 'controlled_pilot',
        companyProfile: { synthetic: true, fleetSize: 12 }
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId: id,
        targetState: 'configuration_in_progress',
        actorUserId: userId
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId: id,
        targetState: 'commercial_review',
        actorUserId: userId
      });
      return id;
    });
    await expect(withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'security_review',
        actorUserId: userId
      });
    })).rejects.toThrow(/controlled system authority|tenant actors may only progress/);

    await systemDb(async (db) => {
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'security_review',
        stateReason: 'synthetic control review complete'
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'ready_for_activation',
        stateReason: 'synthetic readiness approved'
      });
      await upsertProviderSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.commercial_activation_allowed',
        value: true,
        updateReason: 'synthetic activation readiness test'
      });
      await transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId,
        targetStatus: 'active',
        commercialActivationReference: activationReference
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'activated',
        stateReason: 'synthetic lifecycle closure',
        commercialActivationReference: activationReference,
        close: true
      });
    });

    await systemDb(async (db) => {
      const subscription = await getCurrentOrganizationSubscription(db, organizationId);
      const onboarding = await getCurrentCommercialOnboarding(db, organizationId);
      expect(subscription?.status).toBe('active');
      expect(subscription?.billing_enabled).toBe(false);
      expect(onboarding?.state).toBe('activated');
      const events = await db.query<{ count: string }>(
        'select count(*)::text count from organization_commercial_onboarding_events where organization_id=$1 and onboarding_id=$2',
        [organizationId, onboardingId]
      );
      expect(Number(events.rows[0]!.count)).toBeGreaterThanOrEqual(5);
    });

    await expect(systemDb(async (db) => {
      await db.query('update organization_subscriptions set billing_enabled=true where id=$1', [subscriptionId]);
    })).rejects.toThrow(/payment processing remains disabled/);

    await expect(systemDb(async (db) => {
      await upsertProviderSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.commercial_activation_allowed',
        value: false,
        updateReason: 'attempted disable while active'
      });
    })).rejects.toThrow(/cannot be disabled while a tenant subscription is active/);

    await systemDb(async (db) => {
      await transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId,
        targetStatus: 'suspended'
      });
    });
    const replacementStartsOn = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    await withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      await createOrganizationSubscriptionDraft(db, {
        organizationId,
        planCode: 'synthetic_pilot',
        startsOn: replacementStartsOn,
        createdBy: userId
      });
    });
    const currentAfterReplacementDraft = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
      getCurrentOrganizationSubscription(db, organizationId)
    );
    expect(currentAfterReplacementDraft?.status).toBe('suspended');
  });

  it('serializes activation against provider approval revocation', async () => {
    const tag = suffix();
    const userId = await firstUser();
    const organizationId = await createSaasTenant(`Activation race ${tag}`, userId);
    const activationReference = `synthetic-activation-race-${tag}`;

    const setup = await systemDb(async (db) => {
      const subscriptionId = await createOrganizationSubscriptionDraft(db, {
        organizationId,
        planCode: 'synthetic_pilot'
      });
      await submitOrganizationSubscriptionForReview(db, { organizationId, subscriptionId });
      await transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId,
        targetStatus: 'approved_for_activation'
      });
      const onboardingId = await openCommercialOnboarding(db, { organizationId });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'configuration_in_progress'
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'commercial_review'
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'security_review',
        stateReason: 'synthetic race review'
      });
      await transitionCommercialOnboarding(db, {
        organizationId,
        onboardingId,
        targetState: 'ready_for_activation',
        stateReason: 'synthetic race readiness'
      });
      await upsertProviderSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.commercial_activation_allowed',
        value: true,
        updateReason: 'synthetic race approval'
      });
      return subscriptionId;
    });

    const results = await Promise.allSettled([
      systemDb(async (db) => transitionOrganizationSubscriptionBySystem(db, {
        organizationId,
        subscriptionId: setup,
        targetStatus: 'active',
        commercialActivationReference: activationReference
      })),
      systemDb(async (db) => upsertProviderSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.commercial_activation_allowed',
        value: false,
        updateReason: 'synthetic race revocation'
      }))
    ]);

    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);

    const finalState = await systemDb(async (db) => {
      const subscription = await getCurrentOrganizationSubscription(db, organizationId);
      const activationAllowed = await getSaasConfigurationValue<boolean>(db, organizationId, 'tenant.commercial_activation_allowed');
      return { status: subscription?.status, activationAllowed };
    });
    expect(finalState).toSatisfy((state: { status?: string; activationAllowed: boolean | null }) =>
      (state.status === 'active' && state.activationAllowed === true)
      || (state.status === 'approved_for_activation' && state.activationAllowed === false)
    );
  });

  it('meters usage idempotently, maintains scalable rollups, and enforces tenant volume boundaries', async () => {
    const tag = suffix();
    const userId = await firstUser();
    const organizationId = await createSaasTenant(`Metering ${tag}`, userId);
    const today = new Date().toISOString().slice(0, 10);
    const firstKey = usageKey(tag, 1);
    const secondKey = usageKey(tag, 2);

    const first = await systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 5,
      usageDate: today,
      sourceType: 'application',
      sourceReference: `synthetic-${tag}`,
      idempotencyKey: firstKey,
      metadata: { synthetic: true }
    }));
    expect(first.duplicate).toBe(false);

    const duplicate = await systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 5,
      usageDate: today,
      sourceType: 'application',
      sourceReference: `synthetic-${tag}`,
      idempotencyKey: firstKey,
      metadata: { synthetic: true }
    }));
    expect(duplicate.duplicate).toBe(true);

    await expect(systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 6,
      usageDate: today,
      sourceType: 'application',
      sourceReference: `synthetic-${tag}`,
      idempotencyKey: firstKey,
      metadata: { synthetic: true }
    }))).rejects.toThrow(/reused with a different payload/);

    const rollups = await withDbContext({ actorType: 'management', organizationId, userId }, async (db) =>
      getSaasUsageRollups(db, { organizationId, startDate: today, endDate: today })
    );
    expect(rollups).toHaveLength(1);
    expect(Number(rollups[0]!.quantity)).toBe(5);
    expect(rollups[0]!.event_count).toBe(1);

    const contractorVisible = await withDbContext({ actorType: 'contractor', organizationId, contractorId: null }, async (db) =>
      db.query<{ count: string }>('select count(*)::text count from saas_usage_daily_rollups where organization_id=$1', [organizationId])
    );
    expect(contractorVisible.rows[0]!.count).toBe('0');

    await withDbContext({ actorType: 'management', organizationId, userId }, async (db) => {
      await expect(recordSaasUsageEvent(db, {
        organizationId,
        metricCode: 'api.request.count',
        quantity: 1,
        usageDate: today,
        sourceType: 'application',
        idempotencyKey: secondKey,
        metadata: {}
      })).rejects.toThrow(/controlled system authority/);
    });

    await systemDb(async (db) => {
      await upsertProviderSaasConfiguration(db, {
        organizationId,
        configurationCode: 'tenant.limits.monthly_usage_events',
        value: 2,
        updateReason: 'synthetic metering limit test'
      });
    });

    const concurrentResults = await Promise.allSettled([3, 4].map((sequence) =>
      systemDb(async (db) => recordSaasUsageEvent(db, {
        organizationId,
        metricCode: 'api.request.count',
        quantity: 1,
        usageDate: today,
        sourceType: 'application',
        idempotencyKey: usageKey(tag, sequence),
        metadata: {}
      }))
    ));
    expect(concurrentResults.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(concurrentResults.filter((result) => result.status === 'rejected')).toHaveLength(1);
    const rejected = concurrentResults.find((result) => result.status === 'rejected');
    expect(String((rejected as PromiseRejectedResult | undefined)?.reason)).toMatch(/monthly usage-event limit/);

    const finalRollups = await systemDb(async (db) => getSaasUsageRollups(db, { organizationId, startDate: today, endDate: today }));
    expect(Number(finalRollups[0]!.quantity)).toBe(6);
    expect(finalRollups[0]!.event_count).toBe(2);

    const retryAtCap = await systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 5,
      usageDate: today,
      sourceType: 'application',
      sourceReference: `synthetic-${tag}`,
      idempotencyKey: firstKey,
      metadata: { synthetic: true }
    }));
    expect(retryAtCap.duplicate).toBe(true);

    const priorMonth = new Date();
    priorMonth.setUTCMonth(priorMonth.getUTCMonth() - 1);
    const priorUsageDate = priorMonth.toISOString().slice(0, 10);
    const occurredAt = new Date(Date.now() - 60_000).toISOString();
    await systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 1,
      usageDate: priorUsageDate,
      occurredAt,
      sourceType: 'application',
      idempotencyKey: usageKey(tag, 6),
      metadata: {}
    }));
    await expect(systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 1,
      usageDate: priorUsageDate,
      occurredAt: new Date(Date.now() - 120_000).toISOString(),
      sourceType: 'application',
      idempotencyKey: usageKey(tag, 6),
      metadata: {}
    }))).rejects.toThrow(/reused with a different payload/);

    await expect(systemDb(async (db) => recordSaasUsageEvent(db, {
      organizationId,
      metricCode: 'api.request.count',
      quantity: 1.23445,
      usageDate: priorUsageDate,
      sourceType: 'application',
      idempotencyKey: usageKey(tag, 7),
      metadata: {}
    }))).rejects.toThrow(/at most four decimal places/);
  });
});
