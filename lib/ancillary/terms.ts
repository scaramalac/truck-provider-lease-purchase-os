import { canonicalJson, sha256Canonical } from '@/lib/canonical-json';

export type AncillaryTermsSource = {
  serviceId: string;
  serviceKey: string;
  name: string;
  category: string;
  revenueClassification: string;
  description: string;
  thirdPartyProvider: string | null;
  inclusionKey: string | null;
  contractorDisplayPriceCents: number | string;
  contractorDisplayBillingFrequency: string;
  contractorCancellationSummary: string | null;
  priceVersionId: string;
  version: number | string;
  contractorPriceCents: number | string;
  billingFrequency: string;
  cancellationProrationMethod: string;
  termsSummary: string | null;
  effectiveFrom: string;
  effectiveTo: string | null;
  versionHash: string;
};

export function ancillaryTermsSourceFromDb(row: Record<string, unknown>): AncillaryTermsSource {
  return {
    serviceId: String(row.service_id),
    serviceKey: String(row.service_key),
    name: String(row.name),
    category: String(row.category),
    revenueClassification: String(row.revenue_classification),
    description: String(row.description),
    thirdPartyProvider: row.third_party_provider === null ? null : String(row.third_party_provider),
    inclusionKey: row.inclusion_key === null ? null : String(row.inclusion_key),
    contractorDisplayPriceCents: String(row.contractor_display_price_cents),
    contractorDisplayBillingFrequency: String(row.contractor_display_billing_frequency),
    contractorCancellationSummary: row.contractor_cancellation_summary === null ? null : String(row.contractor_cancellation_summary),
    priceVersionId: String(row.price_version_id),
    version: String(row.version),
    contractorPriceCents: String(row.contractor_price_cents),
    billingFrequency: String(row.billing_frequency),
    cancellationProrationMethod: String(row.cancellation_proration_method),
    termsSummary: row.terms_summary === null ? null : String(row.terms_summary),
    effectiveFrom: String(row.effective_from),
    effectiveTo: row.effective_to === null ? null : String(row.effective_to),
    versionHash: String(row.version_hash)
  };
}

export function ancillaryTermsPayload(row: AncillaryTermsSource) {
  return {
    service: {
      id: row.serviceId,
      key: row.serviceKey,
      name: row.name,
      category: row.category,
      revenueClassification: row.revenueClassification,
      description: row.description,
      thirdPartyProvider: row.thirdPartyProvider,
      inclusionKey: row.inclusionKey,
      displayPriceCents: Number(row.contractorDisplayPriceCents),
      displayBillingFrequency: row.contractorDisplayBillingFrequency,
      cancellationSummary: row.contractorCancellationSummary
    },
    priceVersion: {
      id: row.priceVersionId,
      version: Number(row.version),
      contractorPriceCents: Number(row.contractorPriceCents),
      billingFrequency: row.billingFrequency,
      cancellationProrationMethod: row.cancellationProrationMethod,
      termsSummary: row.termsSummary,
      effectiveFrom: row.effectiveFrom,
      effectiveTo: row.effectiveTo,
      versionHash: row.versionHash
    }
  };
}

export function ancillaryTermsCanonicalJson(row: AncillaryTermsSource) {
  return canonicalJson(ancillaryTermsPayload(row));
}

export function ancillaryTermsDisclosureHash(row: AncillaryTermsSource) {
  return sha256Canonical(ancillaryTermsPayload(row));
}
