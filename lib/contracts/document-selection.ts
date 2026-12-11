import type { ContractTransactionPayload } from './field-dictionary';

export type DocumentApplicability = {
  slug: string;
  reason: string;
  classification: 'operative_agreement' | 'contractor_disclosure' | 'administrative_form' | 'internal_policy_or_checklist' | 'governance_checklist';
};

const alwaysApplicable: DocumentApplicability[] = [
  { slug: 'independent-contractor-operating-agreement', classification: 'operative_agreement', reason: 'Core carrier-contractor operating relationship' },
  { slug: 'equipment-lease-part-376-addendum', classification: 'operative_agreement', reason: 'Mandatory 49 CFR Part 376 equipment lease terms' },
  { slug: 'compensation-accessorial-addendum', classification: 'operative_agreement', reason: 'Compensation and accessorial terms apply to every program' },
  { slug: 'settlement-deduction-chargeback-authorization', classification: 'operative_agreement', reason: 'Settlement deduction authorization applies to every transaction' },
  { slug: 'part-376-schedule-a-operating-cost-allocation', classification: 'operative_agreement', reason: 'Part 376 operating-cost allocation applies to every equipment lease' },
  { slug: 'trailer-program-selection-cost-disclosure', classification: 'contractor_disclosure', reason: 'Program selection and cost disclosure applies to every transaction' },
  { slug: 'driver-facing-total-cost-disclosure', classification: 'contractor_disclosure', reason: 'Driver-facing total-cost disclosure applies to every transaction' },
  { slug: 'independent-contractor-1099-onboarding-certification', classification: 'contractor_disclosure', reason: '1099 classification certification applies to every contractor' },
  { slug: 'illinois-compliance-structural-addendum', classification: 'contractor_disclosure', reason: 'Illinois structural/legal exposure disclosure is preserved independently of relocation scenarios' },
  { slug: 'business-training-acknowledgment', classification: 'contractor_disclosure', reason: 'Business training acknowledgment applies during onboarding' },
  { slug: 'equipment-delivery-condition-report', classification: 'administrative_form', reason: 'Equipment condition must be documented at delivery' },
  { slug: 'flatbed-equipment-inventory', classification: 'administrative_form', reason: 'Flatbed securement inventory must be documented' },
  { slug: 'equipment-return-checklist', classification: 'administrative_form', reason: 'Equipment return procedure applies to lease and walk-away exits' },
  { slug: 'final-settlement-statement', classification: 'administrative_form', reason: 'Final settlement form applies to completion and exits' },
  { slug: 'settlement-dispute-form', classification: 'administrative_form', reason: 'Dispute form is part of every settlement-control package' }
];

const ownershipDocuments: DocumentApplicability[] = [
  { slug: 'equipment-schedule', classification: 'operative_agreement', reason: 'Transaction-specific equipment and payment schedule' },
  { slug: 'equipment-purchase-agreement', classification: 'operative_agreement', reason: 'Equipment purchase agreement and ownership requirements' },
  { slug: 'equipment-purchase-financial-disclosure', classification: 'contractor_disclosure', reason: 'Purchase and financing economics disclosure' },
  { slug: 'equipment-financing-cost-payment-disclosure', classification: 'contractor_disclosure', reason: 'Financing cost and payment schedule disclosure' },
  { slug: 'contractor-equipment-financing-election-acknowledgment', classification: 'contractor_disclosure', reason: 'Financing election and related-party acknowledgment' },
  { slug: 'equipment-default-cure-repossession-disposition-procedure', classification: 'operative_agreement', reason: 'Default, cure, repossession and disposition controls' },
  { slug: 'security-interest-ucc-authorization', classification: 'operative_agreement', reason: 'Lessor security-interest authorization for financed ownership path' },
  { slug: 'title-transfer-bill-sale-lien-release', classification: 'administrative_form', reason: 'Completion/title-transfer documentation' }
];

export function selectApplicableContractDocuments(payload: ContractTransactionPayload): DocumentApplicability[] {
  const selected = [...alwaysApplicable];

  if (payload.transactionType === 'accelerated_lease_purchase') {
    selected.push(
      { slug: 'lease-purchase-agreement', classification: 'operative_agreement', reason: 'Accelerated ownership transaction selected' },
      { slug: 'walk-away-lease-option-addendum', classification: 'operative_agreement', reason: 'Approved ownership program preserves walk-away rights' },
      { slug: 'walk-away-voluntary-termination-notice', classification: 'administrative_form', reason: 'Voluntary walk-away form is provided when walk-away rights apply' },
      ...ownershipDocuments
    );
  } else if (payload.transactionType === 'walkaway_lease') {
    selected.push(
      { slug: 'walk-away-lease-option-addendum', classification: 'operative_agreement', reason: 'Walk-away lease transaction selected' },
      { slug: 'walk-away-voluntary-termination-notice', classification: 'administrative_form', reason: 'Voluntary walk-away form is required for walk-away lease' },
      ...ownershipDocuments
    );
  }

  if (payload.trailerRentalElection || payload.weeklyTrailerRentCents > 0) {
    selected.push({ slug: 'trailer-interchange-lease-addendum', classification: 'operative_agreement', reason: 'Program includes carrier/equipment-provider trailer rental' });
  }
  if (payload.escrowReserveElections.maintenanceReserve) {
    selected.push({ slug: 'maintenance-reserve-agreement', classification: 'operative_agreement', reason: 'Contractor elected maintenance reserve' });
  }
  if (payload.escrowReserveElections.tireReserve) {
    selected.push({ slug: 'tire-reserve-agreement', classification: 'operative_agreement', reason: 'Contractor elected tire reserve' });
  }
  if (payload.escrowReserveElections.securityEscrow) {
    selected.push({ slug: 'security-escrow-agreement', classification: 'operative_agreement', reason: 'Contractor elected or transaction requires security escrow' });
  }
  if (Object.values(payload.insuranceElections).some(Boolean)) {
    selected.push({ slug: 'insurance-elections-certificates', classification: 'administrative_form', reason: 'One or more insurance elections apply' });
    selected.push({ slug: 'supplemental-insurance-participation-disclosure', classification: 'contractor_disclosure', reason: 'Supplemental insurance participation must be disclosed' });
  }
  if (payload.operationalElections.fuelCardTollAdvances) {
    selected.push({ slug: 'fuel-card-toll-advance-agreement', classification: 'operative_agreement', reason: 'Contractor elected fuel-card/toll-advance administration' });
  }

  const ancillaryKeys = payload.ancillaryServiceElections.map((service) => service.serviceKey.toLowerCase());
  if (payload.ancillaryServiceElections.length > 0) {
    selected.push({ slug: 'optional-services-election-disclosure', classification: 'contractor_disclosure', reason: 'Contractor has affirmative optional-service elections' });
    selected.push({ slug: 'ancillary-tax-permit-maintenance-rental-terms', classification: 'operative_agreement', reason: 'Ancillary service terms apply to elected services' });
  }
  if (ancillaryKeys.some((key) => key.includes('ifta'))) {
    selected.push({ slug: 'ifta-administration-service-addendum', classification: 'operative_agreement', reason: 'IFTA administration service is elected' });
  }
  selected.push({ slug: 'equipment-group-tri-party-lease-consent', classification: 'operative_agreement', reason: 'Financing election, related-party disclosure and carrier consent are required' });

  const seen = new Set<string>();
  return selected.filter((document) => {
    if (seen.has(document.slug)) return false;
    seen.add(document.slug);
    return true;
  });
}

export const INTERNAL_POLICY_OR_CHECKLIST_SLUGS = new Set([
  'same-day-launch-readiness-checklist',
  'downtime-repair-market-hardship-policy',
  'indiana-relocation-governance-checklist'
]);
