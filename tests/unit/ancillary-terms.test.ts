import { describe, expect, it } from 'vitest';
import {
  ancillaryTermsCanonicalJson,
  ancillaryTermsDisclosureHash,
  ancillaryTermsPayload,
  ancillaryTermsSourceFromDb,
  type AncillaryTermsSource
} from '@/lib/ancillary/terms';

const baseTerms: AncillaryTermsSource = {
  serviceId: '00000000-0000-4000-8000-000000000101',
  serviceKey: 'synthetic_consent_service',
  name: 'Synthetic Consent Service ü',
  category: 'compliance_permit',
  revenueClassification: 'commercial_revenue',
  description: 'Synthetic disclosure “quoted”\nsecond line',
  thirdPartyProvider: null,
  inclusionKey: 'legacy_inclusion',
  contractorDisplayPriceCents: '012300.50',
  contractorDisplayBillingFrequency: 'monthly',
  contractorCancellationSummary: 'Synthetic cancellation summary — café',
  priceVersionId: '00000000-0000-4000-8000-000000000102',
  version: '02',
  contractorPriceCents: '012300.50',
  billingFrequency: 'monthly',
  cancellationProrationMethod: 'pro_rata_daily',
  termsSummary: 'Synthetic exact terms — café',
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  versionHash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
};

const basePayload = {
  service: {
    id: baseTerms.serviceId,
    key: baseTerms.serviceKey,
    name: baseTerms.name,
    category: baseTerms.category,
    revenueClassification: baseTerms.revenueClassification,
    description: baseTerms.description,
    thirdPartyProvider: null,
    inclusionKey: baseTerms.inclusionKey,
    displayPriceCents: 12300.5,
    displayBillingFrequency: 'monthly',
    cancellationSummary: baseTerms.contractorCancellationSummary
  },
  priceVersion: {
    id: baseTerms.priceVersionId,
    version: 2,
    contractorPriceCents: 12300.5,
    billingFrequency: 'monthly',
    cancellationProrationMethod: 'pro_rata_daily',
    termsSummary: baseTerms.termsSummary,
    effectiveFrom: '2026-01-01',
    effectiveTo: null,
    versionHash: baseTerms.versionHash
  }
};

const baseCanonicalJson = '{"priceVersion":{"billingFrequency":"monthly","cancellationProrationMethod":"pro_rata_daily","contractorPriceCents":12300.5,"effectiveFrom":"2026-01-01","effectiveTo":null,"id":"00000000-0000-4000-8000-000000000102","termsSummary":"Synthetic exact terms \u2014 caf\u00e9","version":2,"versionHash":"0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"},"service":{"cancellationSummary":"Synthetic cancellation summary \u2014 caf\u00e9","category":"compliance_permit","description":"Synthetic disclosure \u201cquoted\u201d\\nsecond line","displayBillingFrequency":"monthly","displayPriceCents":12300.5,"id":"00000000-0000-4000-8000-000000000101","inclusionKey":"legacy_inclusion","key":"synthetic_consent_service","name":"Synthetic Consent Service \u00fc","revenueClassification":"commercial_revenue","thirdPartyProvider":null}}';
const baseHash = '76a8c3787cb08798cc034c30eeaf4158da3bb252a29a60e0613f28fcc6621933';

describe('ancillary affirmative-consent terms payload and disclosure hash', () => {
  it('maps database rows into camelCase source fields with exact string coercion and strict null preservation', () => {
    const source = ancillaryTermsSourceFromDb({
      service_id: 101,
      service_key: 'db_service_key',
      name: 'Database Service',
      category: 'equipment_orientation',
      revenue_classification: 'commercial_revenue',
      description: 'Database disclosure',
      third_party_provider: null,
      inclusion_key: 'db_inclusion',
      contractor_display_price_cents: 12300.5,
      contractor_display_billing_frequency: 'weekly',
      contractor_cancellation_summary: null,
      price_version_id: 'price-version-1',
      version: 7,
      contractor_price_cents: '000987.25',
      billing_frequency: 'weekly',
      cancellation_proration_method: 'pro_rata_daily',
      terms_summary: 'Database terms',
      effective_from: { toString: () => 'deterministic-effective-from' },
      effective_to: null,
      version_hash: 'f'.repeat(64)
    });

    expect(source).toEqual({
      serviceId: '101',
      serviceKey: 'db_service_key',
      name: 'Database Service',
      category: 'equipment_orientation',
      revenueClassification: 'commercial_revenue',
      description: 'Database disclosure',
      thirdPartyProvider: null,
      inclusionKey: 'db_inclusion',
      contractorDisplayPriceCents: '12300.5',
      contractorDisplayBillingFrequency: 'weekly',
      contractorCancellationSummary: null,
      priceVersionId: 'price-version-1',
      version: '7',
      contractorPriceCents: '000987.25',
      billingFrequency: 'weekly',
      cancellationProrationMethod: 'pro_rata_daily',
      termsSummary: 'Database terms',
      effectiveFrom: 'deterministic-effective-from',
      effectiveTo: null,
      versionHash: 'f'.repeat(64)
    });
  });

  it('builds the exact nested payload, canonical JSON, and disclosure hash golden values', () => {
    expect(ancillaryTermsPayload(baseTerms)).toEqual(basePayload);
    expect(ancillaryTermsCanonicalJson(baseTerms)).toBe(baseCanonicalJson);
    expect(baseCanonicalJson).toHaveLength(804);
    expect(ancillaryTermsDisclosureHash(baseTerms)).toBe(baseHash);
    expect(baseHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('is stable when source object properties are inserted in the opposite order', () => {
    const entries = Object.entries(baseTerms);
    const reversed = Object.fromEntries(entries.reverse()) as AncillaryTermsSource;

    expect(Object.keys(reversed)).toEqual(Object.keys(baseTerms).reverse());
    expect(ancillaryTermsPayload(reversed)).toEqual(basePayload);
    expect(ancillaryTermsCanonicalJson(reversed)).toBe(baseCanonicalJson);
    expect(ancillaryTermsDisclosureHash(reversed)).toBe(baseHash);
  });

  it('pins numeric coercion precision, leading-zero loss, empty-string zero, and non-finite canonical null behavior', () => {
    const row: AncillaryTermsSource = {
      ...baseTerms,
      contractorDisplayPriceCents: '0000012300.5000',
      version: '',
      contractorPriceCents: 'not-a-number'
    };
    const payload = ancillaryTermsPayload(row);
    const canonical = ancillaryTermsCanonicalJson(row);

    expect(payload.service.displayPriceCents).toBe(12300.5);
    expect(payload.priceVersion.version).toBe(0);
    expect(Number.isNaN(payload.priceVersion.contractorPriceCents)).toBe(true);
    expect(canonical).toContain('"displayPriceCents":12300.5');
    expect(canonical).toContain('"version":0');
    expect(canonical).toContain('"contractorPriceCents":null');
    expect(canonical).not.toContain('0000012300.5000');
    expect(canonical).not.toContain('not-a-number');

    const infinitePayload = ancillaryTermsPayload({ ...baseTerms, contractorPriceCents: 'Infinity' });
    expect(infinitePayload.priceVersion.contractorPriceCents).toBe(Number.POSITIVE_INFINITY);
    expect(ancillaryTermsCanonicalJson({ ...baseTerms, contractorPriceCents: 'Infinity' })).toContain('"contractorPriceCents":null');
  });

  it('pins strict null handling and the runtime undefined-to-string fallback in database conversion', () => {
    const source = ancillaryTermsSourceFromDb({
      service_id: 'service-undefined-boundary',
      service_key: 'undefined_boundary',
      name: 'Undefined Boundary',
      category: 'compliance_permit',
      revenue_classification: 'commercial_revenue',
      description: 'Undefined boundary disclosure',
      third_party_provider: undefined,
      inclusion_key: undefined,
      contractor_display_price_cents: '100',
      contractor_display_billing_frequency: 'monthly',
      contractor_cancellation_summary: undefined,
      price_version_id: 'price-version-undefined',
      version: '1',
      contractor_price_cents: '100',
      billing_frequency: 'monthly',
      cancellation_proration_method: 'no_refund',
      terms_summary: undefined,
      effective_from: undefined,
      effective_to: undefined,
      version_hash: '0'.repeat(64)
    });

    expect(source.thirdPartyProvider).toBe('undefined');
    expect(source.inclusionKey).toBe('undefined');
    expect(source.contractorCancellationSummary).toBe('undefined');
    expect(source.termsSummary).toBe('undefined');
    expect(source.effectiveFrom).toBe('undefined');
    expect(source.effectiveTo).toBe('undefined');
    expect(ancillaryTermsPayload(source).priceVersion.effectiveTo).toBe('undefined');
  });

  it('detects exact single-field mutations through golden disclosure hashes', () => {
    const vectors: Array<{ name: string; row: AncillaryTermsSource; expectedHash: string }> = [
      { name: 'service key', row: { ...baseTerms, serviceKey: 'synthetic_consent_service_mutated' }, expectedHash: '3ba337ea9a06b38e3a97cea33c49699f656f502c7db25b68e40abec4f5da8202' },
      { name: 'contractor price', row: { ...baseTerms, contractorPriceCents: '012300.51' }, expectedHash: '58d8920b65334d041fa98c886945e573c82722cd80141025a9923bc467100481' },
      { name: 'cancellation method', row: { ...baseTerms, cancellationProrationMethod: 'no_refund' }, expectedHash: 'aa5054cb027f45172c5b2414ed85a05cd3c9ba05362db55529079fcf3d226b7a' },
      { name: 'terms unicode', row: { ...baseTerms, termsSummary: 'Synthetic exact terms — cafe' }, expectedHash: '308d6cc1e7ae1344f32c0776724d8e7db6c43caf07ffe589ac0ee9b596011775' },
      { name: 'effective from', row: { ...baseTerms, effectiveFrom: '2026-01-02' }, expectedHash: '99074a2b7a5744bf794eaad26871e15fcbe7e3096adfb47fb726c3d4fcb8265c' },
      { name: 'effective to disclosure', row: { ...baseTerms, effectiveTo: '2026-12-31' }, expectedHash: 'e6efbf9c4ce983bad2244a3088add005d67d4ce1b6fc2b6cc24c330060815f09' },
      { name: 'version hash', row: { ...baseTerms, versionHash: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdee' }, expectedHash: '5287aaa7be5d9d07feb37beb6e9f85c121cd624001f6afee67f9adc86f171080' },
      { name: 'revenue classification', row: { ...baseTerms, revenueClassification: 'provider_cost' }, expectedHash: '46d3fc903896fb9e390777007528411cde7ff56628f4ecb7169687c00751922e' },
      { name: 'version', row: { ...baseTerms, version: '03' }, expectedHash: 'a61cf290928aff94315b9eaae32415511e66e3588119d99e16dc3470d29d3179' },
      { name: 'third-party provider disclosure', row: { ...baseTerms, thirdPartyProvider: 'Synthetic Provider LLC' }, expectedHash: '321c22596bf6eb5c795069472e02a1ec71f8630e864918579448df7d96efcf31' }
    ];

    expect(vectors).toHaveLength(10);
    for (const vector of vectors) {
      expect(ancillaryTermsDisclosureHash(vector.row), vector.name).toBe(vector.expectedHash);
      expect(vector.expectedHash).not.toBe(baseHash);
    }
  });
});
