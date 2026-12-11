import type { AncillaryBillingFrequency, AncillaryLegalApprovalStatus, AncillaryPricingMode, AncillaryServiceModelInput } from '@/lib/finance/ancillary';

export type AncillaryCatalogScenarioRow = {
  service_key: string;
  name: string;
  category: string;
  responsible_entity?: string;
  legal_approval_status?: string;
  service_subtype?: string | null;
  participation_rate_percent?: string | number | null;
  contractor_price_cents?: string | number | null;
  actual_cost_cents?: string | number | null;
  government_fee_cents?: string | number | null;
  premium_reimbursement_cents?: string | number | null;
  fixed_administration_fee_cents?: string | number | null;
  pricing_mode?: string | null;
  percentage_markup?: string | number | null;
  percentage_markup_percent?: string | number | null;
  target_gross_margin_percent?: string | number | null;
  authorized_compensation_percent?: string | number | null;
  authorized_referral_compensation_cents?: string | number | null;
  incremental_administration_cost_cents?: string | number | null;
  discount_credit_cents?: string | number | null;
  billing_frequency?: string | null;
};

function entityKey(legalName?: string) {
  const normalized = (legalName ?? '').toLowerCase();
  if (normalized.includes('truck provider')) return 'truck_provider';
  if (normalized.includes('equipment group')) return 'equipment_group';
  if (normalized.includes('gfs')) return 'gfs_maintenance';
  return normalized ? normalized.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80) : 'truck_provider';
}

export function ancillaryCatalogRowsToScenarioInputs(rows: AncillaryCatalogScenarioRow[], fleetSize = 1): AncillaryServiceModelInput[] {
  return rows.map((service) => {
    const frequency = (service.billing_frequency ?? 'usage') as AncillaryBillingFrequency;
    const events = service.service_key === 'oversize_overweight_permits' ? 120 : frequency === 'annual' ? 1 : frequency === 'quarterly' ? 4 : frequency === 'monthly' ? 12 : frequency === 'weekly' ? 52 : 12;
    const defaultParticipation = service.category === 'compliance_permit' ? 100 : service.category === 'equipment_rental' ? 20 : service.category === 'maintenance' ? 60 : 35;
    const legalStatus = (['not_required','pending','approved','rejected'].includes(service.legal_approval_status ?? '') ? service.legal_approval_status : 'pending') as AncillaryLegalApprovalStatus;
    return {
      key: service.service_key,
      name: service.name,
      category: service.category,
      fleetSize,
      participationRatePercent: Number(service.participation_rate_percent ?? 0) || defaultParticipation,
      eventsPerTruckPerYear: events,
      contractorPriceCents: Number(service.contractor_price_cents ?? 0),
      actualCostCents: Number(service.actual_cost_cents ?? 0),
      governmentFeeCents: Number(service.government_fee_cents ?? 0),
      premiumReimbursementCents: Number(service.premium_reimbursement_cents ?? 0),
      fixedAdministrationFeeCents: Number(service.fixed_administration_fee_cents ?? 0),
      ...(service.pricing_mode ? { pricingMode: service.pricing_mode as AncillaryPricingMode } : {}),
      percentageMarkupPercent: Number(service.percentage_markup ?? service.percentage_markup_percent ?? 0),
      targetGrossMarginPercent: Number(service.target_gross_margin_percent ?? 0),
      authorizedCompensationPercent: Number(service.authorized_compensation_percent ?? 0),
      authorizedReferralCompensationCents: Number(service.authorized_referral_compensation_cents ?? 0),
      incrementalAdministrationCostCents: Number(service.incremental_administration_cost_cents ?? 0),
      discountCreditCents: Number(service.discount_credit_cents ?? 0),
      billingFrequency: frequency,
      legalApprovalStatus: legalStatus,
      responsibleEntityKey: entityKey(service.responsible_entity),
      enabled: true,
      alreadyIncludedInLegacyModel: service.service_key.startsWith('legacy_') || ['irp_registration_service','eld_service','fuel_administration','ifta_administration','tractor_physical_damage_insurance','trailer_physical_damage_insurance'].includes(service.service_key)
    };
  });
}
