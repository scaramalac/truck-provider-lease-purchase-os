import { describe, expect, it } from 'vitest';
import { calculateSettlement } from '@/lib/settlements';

const baseInput = {
  grossLinehaulCents: 100_000,
  accessorialPassThroughCents: 0,
  contractorPercent: 77,
  revenueProducingWorkAcceptedCompleted: true,
  tractorPaymentCents: 0,
  trailerRentalCents: 0,
  irpChargeCents: 0,
  eldChargeCents: 0,
  fuelAdministrationChargeCents: 0,
  insuranceChargeCents: 0,
  iftaAdministrationChargeCents: 0,
  supplementalInsuranceChargeCents: 0,
  authorizedDeductionCents: 0,
  maintenanceReserveContributionCents: 0,
  tireReserveContributionCents: 0,
  adjustmentCreditCents: 0,
  adjustmentDebitCents: 0,
  fuelAdministrationBasis: 'documented fuel authorization',
  insuranceBasis: 'documented insurance authorization',
  iftaAdministrationBasis: 'documented IFTA authorization',
  supplementalInsuranceBasis: 'documented supplemental insurance authorization',
  authorizedDeductionBasis: 'documented deduction authorization',
  maintenanceReserveBasis: 'documented maintenance reserve authorization',
  tireReserveBasis: 'documented tire reserve authorization',
  adjustmentCreditBasis: 'documented credit authorization',
  adjustmentDebitBasis: 'documented debit authorization'
};

describe('protected settlement floor waterfall', () => {
  it('orders deductions deterministically before applying the floor', () => {
    const result = calculateSettlement({
      ...baseInput,
      fuelAdministrationChargeCents: 500,
      tractorPaymentCents: 50_000,
      trailerRentalCents: 10_000,
      eldChargeCents: 1_000,
      insuranceChargeCents: 1_000,
      supplementalInsuranceChargeCents: 500,
      ancillaryServiceCharges: [{ chargeEventId: '00000000-0000-4000-8000-000000000001', description: 'documented ancillary service', amountCents: 4_000, contractualBasis: 'active ancillary election', sourceReference: 'ancillary-order-proof' }],
      maintenanceReserveContributionCents: 5_000,
      tireReserveContributionCents: 2_000,
      irpChargeCents: 1_000,
      iftaAdministrationChargeCents: 500,
      authorizedDeductionCents: 10_000,
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven',
      adjustmentDebitCents: 300,
      adjustmentDebitProtectionClass: 'carrier_controlled_market_driven'
    }, 'waterfall-order-proof');

    expect(result.waterfallProof.map((row) => row.lineType)).toEqual([
      'fuel_administration_charge',
      'tractor_payment',
      'trailer_rental',
      'eld_charge',
      'insurance_charge',
      'supplemental_insurance_charge',
      'ancillary_service_charge',
      'irp_charge',
      'ifta_administration_charge',
      'maintenance_reserve_contribution',
      'tire_reserve_contribution',
      'authorized_deduction',
      'adjustment_debit'
    ]);
    expect(result.protectedFloorCents).toBe(10_000);
    expect(result.netSettlementCents).toBe(10_000);
  });

  it('collects tax and filing obligations before contractor-owned reserve contributions', () => {
    const result = calculateSettlement({
      ...baseInput,
      tractorPaymentCents: 65_500,
      irpChargeCents: 1_000,
      maintenanceReserveContributionCents: 1_000,
      maintenanceReserveBasis: 'documented maintenance reserve authorization'
    }, 'tax-before-reserve-proof');

    const irp = result.waterfallProof.find((row) => row.lineType === 'irp_charge')!;
    const reserve = result.waterfallProof.find((row) => row.lineType === 'maintenance_reserve_contribution')!;
    expect(irp).toMatchObject({ originalAmountCents: 1_000, collectedAmountCents: 1_000, deferredAmountCents: 0, skippedAmountCents: 0 });
    expect(reserve).toMatchObject({ originalAmountCents: 1_000, collectedAmountCents: 0, deferredAmountCents: 0, skippedAmountCents: 1_000, floorTreatment: 'reserve_skip_not_defer' });
    expect(result.deferralsCreated).toEqual([]);
    expect(result.netSettlementCents).toBe(10_500);
  });

  it('partially defers carrier-controlled deductions to preserve the exact 10 percent cash floor', () => {
    const result = calculateSettlement({
      ...baseInput,
      tractorPaymentCents: 37_000,
      fuelAdministrationChargeCents: 10_000,
      trailerRentalCents: 25_000
    }, 'partial-deferral-proof');

    expect(result.contractorCompensationCents).toBe(77_000);
    expect(result.protectedFloorCents).toBe(10_000);
    expect(result.netSettlementCents).toBe(10_000);
    const trailer = result.waterfallProof.find((row) => row.lineType === 'trailer_rental');
    expect(trailer).toMatchObject({ originalAmountCents: 25_000, collectedAmountCents: 20_000, deferredAmountCents: 5_000, skippedAmountCents: 0 });
    expect(result.deferralsCreated).toEqual([expect.objectContaining({ lineType: 'trailer_rental', amountCents: 5_000 })]);
  });

  it('skips reserve contributions rather than deferring them or creating carryforward debt', () => {
    const result = calculateSettlement({
      ...baseInput,
      grossLinehaulCents: 2_000,
      maintenanceReserveContributionCents: 1_500,
      tireReserveContributionCents: 1_400
    }, 'reserve-skip-proof');

    expect(result.contractorCompensationCents).toBe(1_540);
    expect(result.protectedFloorCents).toBe(200);
    expect(result.netSettlementCents).toBe(1_540);
    expect(result.waterfallProof.find((row) => row.lineType === 'maintenance_reserve_contribution')).toMatchObject({ collectedAmountCents: 0, deferredAmountCents: 0, skippedAmountCents: 1_500 });
    expect(result.waterfallProof.find((row) => row.lineType === 'tire_reserve_contribution')).toMatchObject({ collectedAmountCents: 0, deferredAmountCents: 0, skippedAmountCents: 1_400 });
    expect(result.deferralsCreated).toEqual([]);
    expect(result.lines.some((line) => line.lineType.includes('reserve_contribution'))).toBe(false);
  });

  it('recoups prior deferrals only up to 25 percent of the positive amount above the floor', () => {
    const result = calculateSettlement({
      ...baseInput,
      priorFloorDeferrals: [
        { deferralId: 'deferral-old-1', amountOutstandingCents: 30_000 },
        { deferralId: 'deferral-old-2', amountOutstandingCents: 20_000 }
      ]
    }, 'recoupment-cap-proof');

    expect(result.protectedFloorCents).toBe(10_000);
    expect(result.cashBeforeRecoupmentCents).toBe(77_000);
    expect(result.recoupmentCapCents).toBe(16_750);
    expect(result.recoupmentTotalCents).toBe(16_750);
    expect(result.recoupments).toEqual([
      expect.objectContaining({ deferralId: 'deferral-old-1', amountCents: 16_750 })
    ]);
    expect(result.netSettlementCents).toBe(60_250);
    expect(result.lines.find((line) => line.lineType === 'protected_floor_recoupment')?.amountCents).toBe(-16_750);
  });

  it('does not let post-waterfall adjustment credits create deduction capacity', () => {
    const result = calculateSettlement({
      ...baseInput,
      adjustmentCreditCents: 10_000,
      adjustmentCreditBasis: 'documented post-waterfall credit',
      authorizedDeductionCents: 70_000,
      authorizedDeductionProtectionClass: 'carrier_controlled_market_driven'
    }, 'credit-no-deduction-capacity-proof');

    const deduction = result.waterfallProof.find((row) => row.lineType === 'authorized_deduction')!;
    expect(deduction).toMatchObject({ originalAmountCents: 70_000, collectedAmountCents: 67_000, deferredAmountCents: 3_000, skippedAmountCents: 0 });
    expect(result.deferralsCreated).toEqual([expect.objectContaining({ lineType: 'authorized_deduction', amountCents: 3_000 })]);
    expect(result.netSettlementCents).toBe(20_000);
  });

  it('does not let post-waterfall adjustment credits create recoupment capacity', () => {
    const result = calculateSettlement({
      ...baseInput,
      tractorPaymentCents: 67_000,
      adjustmentCreditCents: 10_000,
      adjustmentCreditBasis: 'documented post-waterfall credit',
      priorFloorDeferrals: [{ deferralId: 'deferral-credit-shield-probe', amountOutstandingCents: 5_000 }]
    }, 'credit-no-recoupment-capacity-proof');

    expect(result.cashBeforeRecoupmentCents).toBe(10_000);
    expect(result.recoupmentCapCents).toBe(0);
    expect(result.recoupments).toEqual([]);
    expect(result.lines.some((line) => line.lineType === 'protected_floor_recoupment')).toBe(false);
    expect(result.netSettlementCents).toBe(20_000);
  });

  it('fails tractor pass-through closed when exact payment cannot preserve the protected floor', () => {
    expect(() => calculateSettlement({
      ...baseInput,
      fuelAdministrationChargeCents: 76_000,
      fuelAdministrationBasis: 'documented fuel administration authorization',
      tractorPaymentCents: 1_000
    }, 'tractor-floor-fail-closed-proof')).toThrow(/preserving the protected floor/);
  });

  it('does not recoup deferrals in a week without accepted revenue-producing work', () => {
    const result = calculateSettlement({
      ...baseInput,
      revenueProducingWorkAcceptedCompleted: false,
      priorFloorDeferrals: [{ deferralId: 'deferral-old', amountOutstandingCents: 20_000 }]
    }, 'no-work-no-recoup-proof');

    expect(result.protectedFloorApplies).toBe(false);
    expect(result.protectedFloorCents).toBe(0);
    expect(result.recoupmentTotalCents).toBe(0);
    expect(result.recoupments).toEqual([]);
  });

  it('freezes disputed chargebacks instead of collecting or deferring them', () => {
    expect(() => calculateSettlement({
      ...baseInput,
      authorizedDeductionCents: 500,
      authorizedDeductionProtectionClass: 'disputed_chargeback'
    }, 'disputed-chargeback-proof')).toThrow(/disputed charge-backs remain frozen/);
  });

  it('does not floor-protect fraud, intentional damage, or finally determined contractor-caused chargebacks', () => {
    const result = calculateSettlement({
      ...baseInput,
      grossLinehaulCents: 10_000,
      adjustmentDebitCents: 8_000,
      adjustmentDebitProtectionClass: 'finally_determined_contractor_caused'
    }, 'unprotected-chargeback-proof');

    expect(result.deferralsCreated).toEqual([]);
    expect(result.netSettlementCents).toBe(-300);
    expect(result.negativeSettlement).toBe(true);
  });

  it('requires explicit protection classification for manual chargeback-like debits', () => {
    expect(() => calculateSettlement({ ...baseInput, authorizedDeductionCents: 100 }, 'classification-required-proof')).toThrow(/protection classification/);
    expect(() => calculateSettlement({ ...baseInput, adjustmentDebitCents: 100 }, 'classification-required-proof-2')).toThrow(/protection classification/);
  });

  it('rejects prohibited security-escrow deduction inputs fail-closed', () => {
    expect(() => calculateSettlement({ ...baseInput, escrowContributionCents: 1, escrowBasis: 'prohibited' } as never, 'security-escrow-proof')).toThrow(/security escrow is prohibited/);
  });
});
