import type { IntegrationProviderKey } from '@/lib/integrations/contracts';

/**
 * Provider-neutral ELD/GPS reference mapping. The generic eld_provider and
 * gps_provider contracts declare the canonical vendor-neutral entity surfaces
 * for electronic-logging-device and position-telematics integrations. Unlike
 * the TMS surface — where the pre-existing datatruck CSV pipeline is the
 * reference realization — no vendor-specific ELD/GPS adapter exists yet, so
 * this mapping pins the canonical projection surface itself: which declared
 * entity type each reconciliation projection consumes, which projection fields
 * are required for diff semantics, and the read-only doctrine that governs
 * them. Any future vendor addition must realize this surface through its own
 * entity types rather than inventing parallel provider-specific semantics.
 *
 * This mapping is documentation-grade machine evidence: it is validated in
 * tests against the declared provider capabilities and the governed synthetic
 * fixtures, so the projection surface cannot drift from the capability
 * contract or the fixture shape silently.
 */
export type EldGpsGenericProvider = 'eld_provider' | 'gps_provider';

export type EldGpsProjectionSurface = {
  provider: EldGpsGenericProvider;
  projectionPayloadKey: 'hoursOfServiceProjection' | 'positionProjection';
  reconciledEntityType: 'eld_status' | 'location_event';
  projectionIdentityField: 'eldStatusExternalRecordId' | 'locationEventExternalRecordId';
  requiredProjectionFields: readonly string[];
  doctrine: string;
};

export const eldGpsProjectionReferenceMapping: Record<EldGpsGenericProvider, EldGpsProjectionSurface> = {
  eld_provider: {
    provider: 'eld_provider',
    projectionPayloadKey: 'hoursOfServiceProjection',
    reconciledEntityType: 'eld_status',
    projectionIdentityField: 'eldStatusExternalRecordId',
    requiredProjectionFields: ['eldStatusExternalRecordId', 'equipmentExternalRecordId', 'operationalStatus', 'occurredAt', 'revisionIdentifier'],
    doctrine: 'Hours-of-service duty-status events reconcile as read-only diffs against provider eld_status records; reconciliation never applies or mutates hours-of-service state.'
  },
  gps_provider: {
    provider: 'gps_provider',
    projectionPayloadKey: 'positionProjection',
    reconciledEntityType: 'location_event',
    projectionIdentityField: 'locationEventExternalRecordId',
    requiredProjectionFields: ['locationEventExternalRecordId', 'equipmentExternalRecordId', 'generalizedLocation', 'occurredAt', 'revisionIdentifier'],
    doctrine: 'Position/ping events reconcile as read-only diffs against provider location_event records; reconciliation never applies or mutates location state.'
  }
} as const;

export function eldGpsProjectionSurfaceFor(provider: EldGpsGenericProvider): EldGpsProjectionSurface {
  return eldGpsProjectionReferenceMapping[provider];
}

/**
 * Validates the reference surface against declared provider capabilities and
 * the governed synthetic fixture shape. Returns human-readable violations; an
 * empty result means the projection surface, the capability contract, and the
 * fixture entity coverage are consistent.
 */
export function validateEldGpsReferenceConformance(input: {
  providerCapabilities: Record<string, readonly string[]>;
  fixtureEntityTypes: Partial<Record<IntegrationProviderKey, readonly string[]>>;
}): string[] {
  const violations: string[] = [];
  for (const surface of Object.values(eldGpsProjectionReferenceMapping)) {
    const declared = input.providerCapabilities[surface.provider];
    if (!declared) {
      violations.push(`${surface.provider} has no declared capabilities`);
    } else if (!declared.includes(surface.reconciledEntityType)) {
      violations.push(`${surface.provider} does not declare entity type ${surface.reconciledEntityType} required for ${surface.projectionPayloadKey} reconciliation`);
    }
    const fixtureTypes = input.fixtureEntityTypes[surface.provider] ?? [];
    if (!fixtureTypes.includes(surface.reconciledEntityType)) {
      violations.push(`governed synthetic fixtures for ${surface.provider} carry no ${surface.reconciledEntityType} record — the projection surface has no machine-validated reference rows`);
    }
    if (surface.requiredProjectionFields.length === 0 || !surface.requiredProjectionFields.includes(surface.projectionIdentityField)) {
      violations.push(`${surface.provider} projection surface must declare its identity field inside the required projection fields`);
    }
  }
  return violations;
}
