import { describe, expect, it } from 'vitest';
import { ancillaryCatalogRowsToScenarioInputs, type AncillaryCatalogScenarioRow } from '@/lib/finance/catalog-scenario';

function catalogRow(patch: Partial<AncillaryCatalogScenarioRow> = {}): AncillaryCatalogScenarioRow {
  return { service_key: 'synthetic_service', name: 'Synthetic Service', category: 'other', ...patch };
}

function transformed(rows: AncillaryCatalogScenarioRow[], fleetSize?: number) {
  return ancillaryCatalogRowsToScenarioInputs(rows, fleetSize);
}

describe('ancillary catalog scenario transformation boundaries', () => {
  it('maps a fully populated catalog row to the exact scenario input object', () => {
    const output = transformed([
      catalogRow({
        service_key: 'vendor_neutral_recovery_support',
        name: 'Synthetic Recovery Support',
        category: 'compliance_permit',
        responsible_entity: '  Acme-Service, LLC!!  ',
        legal_approval_status: 'approved',
        participation_rate_percent: '42.5',
        contractor_price_cents: '12345',
        actual_cost_cents: 23456,
        government_fee_cents: '0',
        premium_reimbursement_cents: -15,
        fixed_administration_fee_cents: '501',
        pricing_mode: 'cost_plus_percentage_markup',
        percentage_markup: '11.25',
        percentage_markup_percent: 99,
        target_gross_margin_percent: '33.5',
        authorized_compensation_percent: '7.5',
        authorized_referral_compensation_cents: '987',
        incremental_administration_cost_cents: '65',
        discount_credit_cents: '43',
        billing_frequency: 'weekly'
      })
    ], 7);

    expect(output).toEqual([
      {
        key: 'vendor_neutral_recovery_support',
        name: 'Synthetic Recovery Support',
        category: 'compliance_permit',
        fleetSize: 7,
        participationRatePercent: 42.5,
        eventsPerTruckPerYear: 52,
        contractorPriceCents: 12345,
        actualCostCents: 23456,
        governmentFeeCents: 0,
        premiumReimbursementCents: -15,
        fixedAdministrationFeeCents: 501,
        pricingMode: 'cost_plus_percentage_markup',
        percentageMarkupPercent: 11.25,
        targetGrossMarginPercent: 33.5,
        authorizedCompensationPercent: 7.5,
        authorizedReferralCompensationCents: 987,
        incrementalAdministrationCostCents: 65,
        discountCreditCents: 43,
        billingFrequency: 'weekly',
        legalApprovalStatus: 'approved',
        responsibleEntityKey: 'acme_service_llc',
        enabled: true,
        alreadyIncludedInLegacyModel: false
      }
    ]);
  });

  it('normalizes responsible entities with exact precedence, fallback, sanitization, and truncation', () => {
    const longEntity = 'X'.repeat(90);
    const cases: Array<[string | undefined, string]> = [
      [undefined, 'truck_provider'],
      ['', 'truck_provider'],
      [null as unknown as string, 'truck_provider'],
      ['Truck Provider LLC', 'truck_provider'],
      ['Equipment Group LLC', 'equipment_group'],
      ['GFS Maintenance Cooperative', 'gfs_maintenance'],
      ['Truck Provider Equipment Group GFS', 'truck_provider'],
      ['Equipment Group and GFS', 'equipment_group'],
      ['  Acme-Service, LLC!!  ', 'acme_service_llc'],
      ['!!!', ''],
      [longEntity, 'x'.repeat(80)]
    ];

    const output = transformed(cases.map(([responsibleEntity], index) => catalogRow({
      service_key: `entity_${index}`,
      ...(responsibleEntity === undefined ? {} : { responsible_entity: responsibleEntity })
    })));

    expect(output.map((service) => service.responsibleEntityKey)).toEqual(cases.map(([, expected]) => expected));
  });

  it('maps event frequency boundaries exactly and keeps unknown frequencies as twelve-event pass-throughs', () => {
    const rows = [
      catalogRow({ service_key: 'oversize_overweight_permits', billing_frequency: 'annual' }),
      catalogRow({ service_key: 'annual_service', billing_frequency: 'annual' }),
      catalogRow({ service_key: 'quarterly_service', billing_frequency: 'quarterly' }),
      catalogRow({ service_key: 'monthly_service', billing_frequency: 'monthly' }),
      catalogRow({ service_key: 'weekly_service', billing_frequency: 'weekly' }),
      catalogRow({ service_key: 'transaction_service', billing_frequency: 'per_transaction' }),
      catalogRow({ service_key: 'mile_service', billing_frequency: 'per_mile' }),
      catalogRow({ service_key: 'usage_service', billing_frequency: 'usage' }),
      catalogRow({ service_key: 'missing_frequency' }),
      catalogRow({ service_key: 'null_frequency', billing_frequency: null }),
      catalogRow({ service_key: 'spaced_frequency', billing_frequency: 'quarterly ' }),
      catalogRow({ service_key: 'empty_frequency', billing_frequency: '' })
    ];

    const output = transformed(rows);

    expect(output.map((service) => service.key)).toEqual(rows.map((row) => row.service_key));
    expect(output.map((service) => service.eventsPerTruckPerYear)).toEqual([120, 1, 4, 12, 52, 12, 12, 12, 12, 12, 12, 12]);
    expect(output.map((service) => service.billingFrequency)).toEqual(['annual', 'annual', 'quarterly', 'monthly', 'weekly', 'per_transaction', 'per_mile', 'usage', 'usage', 'usage', 'quarterly ', '']);
  });

  it('uses exact category participation defaults and treats explicit zero or non-numeric input as missing', () => {
    const output = transformed([
      catalogRow({ service_key: 'compliance_missing', category: 'compliance_permit' }),
      catalogRow({ service_key: 'rental_missing', category: 'equipment_rental' }),
      catalogRow({ service_key: 'maintenance_missing', category: 'maintenance' }),
      catalogRow({ service_key: 'other_missing', category: 'other' }),
      catalogRow({ service_key: 'compliance_zero', category: 'compliance_permit', participation_rate_percent: 0 }),
      catalogRow({ service_key: 'rental_zero_string', category: 'equipment_rental', participation_rate_percent: '0' }),
      catalogRow({ service_key: 'maintenance_nonnumeric', category: 'maintenance', participation_rate_percent: 'not-a-number' }),
      catalogRow({ service_key: 'other_null', category: 'other', participation_rate_percent: null }),
      catalogRow({ service_key: 'other_negative', category: 'other', participation_rate_percent: -7.5 }),
      catalogRow({ service_key: 'other_numeric_string', category: 'other', participation_rate_percent: '42.5' }),
      catalogRow({ service_key: 'compliance_fraction', category: 'compliance_permit', participation_rate_percent: 0.25 })
    ]);

    expect(output.map((service) => service.participationRatePercent)).toEqual([100, 20, 60, 35, 100, 20, 60, 35, -7.5, 42.5, 0.25]);
  });

  it('coerces null, zero, numeric-string, and invalid numeric fields exactly', () => {
    const output = transformed([
      catalogRow({
        service_key: 'null_numeric_fields',
        contractor_price_cents: null,
        actual_cost_cents: null,
        government_fee_cents: null,
        premium_reimbursement_cents: null,
        fixed_administration_fee_cents: null,
        target_gross_margin_percent: null,
        authorized_compensation_percent: null,
        authorized_referral_compensation_cents: null,
        incremental_administration_cost_cents: null,
        discount_credit_cents: null
      }),
      catalogRow({
        service_key: 'string_numeric_fields',
        contractor_price_cents: '12.5',
        actual_cost_cents: '-7',
        government_fee_cents: '0',
        premium_reimbursement_cents: '3',
        fixed_administration_fee_cents: '4',
        target_gross_margin_percent: '5.5',
        authorized_compensation_percent: '6.5',
        authorized_referral_compensation_cents: '7',
        incremental_administration_cost_cents: '8',
        discount_credit_cents: '9'
      }),
      catalogRow({
        service_key: 'invalid_numeric_fields',
        contractor_price_cents: 'not-a-price',
        fixed_administration_fee_cents: 'not-a-fee',
        target_gross_margin_percent: ''
      })
    ]);

    expect(output[0]).toMatchObject({
      contractorPriceCents: 0,
      actualCostCents: 0,
      governmentFeeCents: 0,
      premiumReimbursementCents: 0,
      fixedAdministrationFeeCents: 0,
      targetGrossMarginPercent: 0,
      authorizedCompensationPercent: 0,
      authorizedReferralCompensationCents: 0,
      incrementalAdministrationCostCents: 0,
      discountCreditCents: 0
    });
    expect(output[1]).toMatchObject({
      contractorPriceCents: 12.5,
      actualCostCents: -7,
      governmentFeeCents: 0,
      premiumReimbursementCents: 3,
      fixedAdministrationFeeCents: 4,
      targetGrossMarginPercent: 5.5,
      authorizedCompensationPercent: 6.5,
      authorizedReferralCompensationCents: 7,
      incrementalAdministrationCostCents: 8,
      discountCreditCents: 9
    });
    expect(output[2]!.contractorPriceCents).toBeNaN();
    expect(output[2]!.fixedAdministrationFeeCents).toBeNaN();
    expect(output[2]!.targetGrossMarginPercent).toBe(0);
  });

  it('pins exact percentage markup precedence including empty, null, and invalid sentinels', () => {
    const output = transformed([
      catalogRow({ service_key: 'markup_wins', percentage_markup: 11, percentage_markup_percent: 22 }),
      catalogRow({ service_key: 'zero_markup_wins', percentage_markup: 0, percentage_markup_percent: 22 }),
      catalogRow({ service_key: 'null_markup_falls_through', percentage_markup: null, percentage_markup_percent: 22 }),
      catalogRow({ service_key: 'missing_markup_falls_through', percentage_markup_percent: 22 }),
      catalogRow({ service_key: 'empty_markup_wins_as_zero', percentage_markup: '', percentage_markup_percent: 22 }),
      catalogRow({ service_key: 'invalid_markup_wins_as_nan', percentage_markup: 'bad', percentage_markup_percent: 22 }),
      catalogRow({ service_key: 'percent_only', percentage_markup_percent: '17.5' }),
      catalogRow({ service_key: 'neither_markup' })
    ]);
    const values = output.map((service) => service.percentageMarkupPercent);

    expect(values.slice(0, 5)).toEqual([11, 0, 22, 22, 0]);
    expect(values[5]).toBeNaN();
    expect(values.slice(6)).toEqual([17.5, 0]);
  });

  it('pins the exact legal-status whitelist and pricing-mode property presence boundary', () => {
    const legalOutput = transformed([
      catalogRow({ service_key: 'not_required', legal_approval_status: 'not_required' }),
      catalogRow({ service_key: 'pending', legal_approval_status: 'pending' }),
      catalogRow({ service_key: 'approved', legal_approval_status: 'approved' }),
      catalogRow({ service_key: 'rejected', legal_approval_status: 'rejected' }),
      catalogRow({ service_key: 'uppercase', legal_approval_status: 'APPROVED' }),
      catalogRow({ service_key: 'unknown', legal_approval_status: 'unknown' }),
      catalogRow({ service_key: 'missing' })
    ]);
    const priced = transformed([
      catalogRow({ service_key: 'subscription', pricing_mode: 'subscription' }),
      catalogRow({ service_key: 'invented', pricing_mode: 'invented_mode' }),
      catalogRow({ service_key: 'null_pricing', pricing_mode: null }),
      catalogRow({ service_key: 'empty_pricing', pricing_mode: '' }),
      catalogRow({ service_key: 'missing_pricing' })
    ]);

    expect(legalOutput.map((service) => service.legalApprovalStatus)).toEqual(['not_required', 'pending', 'approved', 'rejected', 'pending', 'pending', 'pending']);
    expect(priced[0]!.pricingMode).toBe('subscription');
    expect(priced[1]!.pricingMode).toBe('invented_mode');
    expect(Object.prototype.hasOwnProperty.call(priced[2]!, 'pricingMode')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(priced[3]!, 'pricingMode')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(priced[4]!, 'pricingMode')).toBe(false);
    expect(priced.every((service) => service.enabled === true)).toBe(true);
  });

  it('pins exact legacy-key membership and prefix boundaries', () => {
    const keys = [
      'irp_registration_service',
      'eld_service',
      'fuel_administration',
      'ifta_administration',
      'tractor_physical_damage_insurance',
      'trailer_physical_damage_insurance',
      'legacy_custom',
      'legacy_',
      'legacy',
      'x_legacy_custom',
      'irp_registration_servicex',
      'IRP_REGISTRATION_SERVICE',
      'ordinary_service'
    ];

    const output = transformed(keys.map((key) => catalogRow({ service_key: key })));

    expect(output.map((service) => service.alreadyIncludedInLegacyModel)).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      false,
      false,
      false,
      false,
      false
    ]);
  });

  it('uses fleet size one by default, preserves row order, and does not mutate input rows', () => {
    const rows = [
      catalogRow({ service_key: 'z_first', name: 'Z First' }),
      catalogRow({ service_key: 'a_second', name: 'A Second' })
    ];
    const before = structuredClone(rows);

    const output = transformed(rows);

    expect(rows).toEqual(before);
    expect(output.map((service) => service.key)).toEqual(['z_first', 'a_second']);
    expect(output.map((service) => service.fleetSize)).toEqual([1, 1]);
    expect(output[0]).toEqual({
      key: 'z_first',
      name: 'Z First',
      category: 'other',
      fleetSize: 1,
      participationRatePercent: 35,
      eventsPerTruckPerYear: 12,
      contractorPriceCents: 0,
      actualCostCents: 0,
      governmentFeeCents: 0,
      premiumReimbursementCents: 0,
      fixedAdministrationFeeCents: 0,
      percentageMarkupPercent: 0,
      targetGrossMarginPercent: 0,
      authorizedCompensationPercent: 0,
      authorizedReferralCompensationCents: 0,
      incrementalAdministrationCostCents: 0,
      discountCreditCents: 0,
      billingFrequency: 'usage',
      legalApprovalStatus: 'pending',
      responsibleEntityKey: 'truck_provider',
      enabled: true,
      alreadyIncludedInLegacyModel: false
    });
  });
});
