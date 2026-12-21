import type { IntegrationProviderKey } from '@/lib/integrations/contracts';

/**
 * Provider-neutral TMS reference mapping. The generic tms_provider contract
 * declares the canonical vendor-neutral entity surface for transportation
 * management system integrations; named-vendor providers realize that surface
 * through their own entity types. The pre-existing CSV import pipeline is the
 * reference implementation of the generic interface: its batch, row, control
 * total, and approval-chain machinery is exactly the inbound-pull/reconcile
 * doctrine the generic contract declares, and its vendor entity types map onto
 * the generic dispatch/load/settlement concepts below.
 *
 * This mapping is documentation-grade machine evidence: it is validated in
 * tests against the declared provider capabilities, and any vendor addition
 * must extend it rather than inventing parallel provider-specific semantics.
 */
export type TmsGenericEntityType = 'dispatch_order' | 'load_tender' | 'settlement_export';

export type TmsReferenceRealization = {
  provider: IntegrationProviderKey;
  entityType: string;
  pipelineRole: string;
};

export const tmsGenericEntityReferenceMapping: Record<TmsGenericEntityType, readonly TmsReferenceRealization[]> = {
  dispatch_order: [
    {
      provider: 'datatruck',
      entityType: 'equipment_assignment',
      pipelineRole: 'Dispatch-side equipment/driver assignment rows imported through the CSV pipeline realize the generic dispatch_order concept'
    }
  ],
  load_tender: [
    {
      provider: 'datatruck',
      entityType: 'freight_transaction',
      pipelineRole: 'Freight rows with linehaul/accessorial amounts imported through the CSV pipeline realize the generic load_tender concept'
    }
  ],
  settlement_export: [
    {
      provider: 'datatruck',
      entityType: 'freight_transaction',
      pipelineRole: 'The same freight rows, once batch-approved with control totals and independent review, realize the generic settlement_export concept as settlement-import evidence inputs only'
    }
  ]
} as const;

export function tmsReferenceRealizationsFor(entityType: TmsGenericEntityType): readonly TmsReferenceRealization[] {
  return tmsGenericEntityReferenceMapping[entityType];
}

export function validateTmsReferenceConformance(input: { providerCapabilities: Record<string, readonly string[]> }): string[] {
  const violations: string[] = [];
  for (const [genericEntityType, realizations] of Object.entries(tmsGenericEntityReferenceMapping)) {
    if (!realizations.length) violations.push(`generic TMS entity type ${genericEntityType} has no reference implementation`);
    for (const realization of realizations) {
      const declared = input.providerCapabilities[realization.provider];
      if (!declared) {
        violations.push(`reference provider ${realization.provider} has no declared capabilities`);
        continue;
      }
      if (!declared.includes(realization.entityType)) {
        violations.push(`reference provider ${realization.provider} does not declare entity type ${realization.entityType} required for generic ${genericEntityType}`);
      }
    }
  }
  return violations;
}
