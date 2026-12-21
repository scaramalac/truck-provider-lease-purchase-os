import { describe, expect, it } from 'vitest';
import goldenFixtures from '../fixtures/financial-assurance-golden.json';
import { referenceDailyPrincipalBalances, referenceEquipmentFinancing, referenceExactSimpleInterestCents, referenceSettlement } from '../helpers/financial-assurance-reference';
import { calculateSettlement } from '@/lib/settlements';
import { calculateDailyPrincipalBalances, calculateExactSimpleInterestCents } from '@/lib/escrow';
import { DEFAULT_FINANCIAL_INPUTS } from '@/lib/finance/engine';
import { equipmentFinancingModel } from '@/lib/finance/equipment-group';

type EquipmentOverride = (typeof goldenFixtures.equipmentFinancing)[number]['overrides'];

function expectMoneyClose(actual: number, expected: number) {
  expect(actual).toBeCloseTo(expected, 5);
}

describe('golden financial assurance vectors', () => {
  describe('settlement exact arithmetic and documented deduction reconciliation', () => {
    for (const fixture of goldenFixtures.settlements) {
      it(`${fixture.name}: independent reference, stored golden vector, and engine reconcile exactly`, () => {
        const reference = referenceSettlement(fixture.input);
        expect(reference.linehaulCompensationCents).toBe(fixture.expected.linehaulCompensationCents);
        expect(reference.contractorCompensationCents).toBe(fixture.expected.contractorCompensationCents);
        expect(reference.totalDeductionsCents).toBe(fixture.expected.totalDeductionsCents);
        expect(reference.adjustmentCreditsCents).toBe(fixture.expected.adjustmentCreditsCents);
        expect(reference.ancillaryDeductionCents).toBe(fixture.expected.ancillaryDeductionCents);
        expect(reference.netSettlementCents).toBe(fixture.expected.netSettlementCents);
        expect(reference.negativeSettlement).toBe(fixture.expected.negativeSettlement);
        expect(reference.negativeHandling).toBe(fixture.expected.negativeHandling);

        const actual = calculateSettlement(fixture.input as unknown as Parameters<typeof calculateSettlement>[0], `golden-${fixture.name}`);
        expect(actual.contractorCompensationCents).toBe(fixture.expected.contractorCompensationCents);
        expect(actual.totalDeductionsCents).toBe(fixture.expected.totalDeductionsCents);
        expect(actual.adjustmentCreditsCents).toBe(fixture.expected.adjustmentCreditsCents);
        expect(actual.netSettlementCents).toBe(fixture.expected.netSettlementCents);
        expect(actual.negativeSettlement).toBe(fixture.expected.negativeSettlement);
        expect(actual.negativeHandling).toBe(fixture.expected.negativeHandling);
        expect(actual.lines).toHaveLength(fixture.expected.lineCount);

        const lineTotalByType = (lineType: string) => actual.lines.filter((line) => line.lineType === lineType).reduce((sum, line) => sum + line.amountCents, 0);
        expect(lineTotalByType('ancillary_service_charge') + 0).toBe(-fixture.expected.ancillaryDeductionCents + 0);
        expect(lineTotalByType('tractor_payment')).toBe(fixture.expected.tractorPaymentLineCents);
        expect(lineTotalByType('adjustment_debit')).toBe(fixture.expected.adjustmentDebitLineCents);
        expect(lineTotalByType('adjustment_credit')).toBe(fixture.expected.adjustmentCreditLineCents);
        const signedLineSum = actual.lines
          .filter((line) => !['linehaul_revenue', 'accessorial_pass_through', 'contractor_compensation'].includes(line.lineType))
          .reduce((sum, line) => sum + line.amountCents, 0);
        expect(actual.contractorCompensationCents + signedLineSum).toBe(actual.netSettlementCents);
      });
    }
  });

  describe('escrow daily principal and exact actual/actual interest', () => {
    for (const fixture of goldenFixtures.escrow) {
      it(`${fixture.name}: independent reference, stored golden vector, and engine reconcile exactly`, () => {
        const referenceDaily = referenceDailyPrincipalBalances(fixture.transactions, fixture.periodStart, fixture.periodEnd);
        expect(referenceDaily).toHaveLength(fixture.expected.dailyBalanceCount);
        expect(Number(referenceDaily[0]!.closingPrincipalCents)).toBe(fixture.expected.firstClosingPrincipalCents);
        expect(Number(referenceDaily.at(-1)!.closingPrincipalCents)).toBe(fixture.expected.lastClosingPrincipalCents);
        const referenceInterest = referenceExactSimpleInterestCents(referenceDaily, fixture.ratePercent);
        expect(Number(referenceInterest.principalDayCents)).toBe(fixture.expected.principalDayCents);
        expect(Number(referenceInterest.interestCents)).toBe(fixture.expected.interestCents);

        const actualDaily = calculateDailyPrincipalBalances(
          fixture.transactions.map((transaction) => ({ transaction_date: transaction.transactionDate, principal_effect_cents: transaction.principalEffectCents })),
          fixture.periodStart,
          fixture.periodEnd
        );
        expect(actualDaily).toHaveLength(fixture.expected.dailyBalanceCount);
        expect(actualDaily.map((row) => [row.balanceDate, row.closingPrincipalCents.toString()])).toEqual(
          referenceDaily.map((row) => [row.balanceDate, row.closingPrincipalCents.toString()])
        );
        const actualInterest = calculateExactSimpleInterestCents(actualDaily, fixture.ratePercent);
        expect(Number(actualInterest.principalDayCents)).toBe(fixture.expected.principalDayCents);
        expect(Number(actualInterest.interestCents)).toBe(fixture.expected.interestCents);
        expect(actualInterest.roundingRule).toContain('actual/actual leap-year');
      });
    }
  });

  describe('equipment financing allocation and payoff reconciliation', () => {
    for (const fixture of goldenFixtures.equipmentFinancing) {
      it(`${fixture.name}: independent reference, stored golden vector, and engine reconcile exactly`, () => {
        const overrides = fixture.overrides as EquipmentOverride;
        const reference = referenceEquipmentFinancing({ ...DEFAULT_FINANCIAL_INPUTS, ...overrides });
        expectMoneyClose(reference.financedBalanceDollars, fixture.expected.financedBalanceDollars);
        expectMoneyClose(reference.totalScheduledPaymentsDollars, fixture.expected.totalScheduledPaymentsDollars);
        expectMoneyClose(reference.totalFinancingChargesDollars, fixture.expected.totalFinancingChargesDollars);
        expectMoneyClose(reference.finalOutstandingBalanceDollars, fixture.expected.finalOutstandingBalanceDollars);
        expectMoneyClose(reference.finalOutstandingPrincipalDollars, fixture.expected.finalOutstandingPrincipalDollars);
        expectMoneyClose(reference.finalUncollectedAccruedIncomeDollars, fixture.expected.finalUncollectedAccruedIncomeDollars);
        expect(reference.principalPaymentSumCents).toBe(fixture.expected.principalPaymentSumCents);

        const actual = equipmentFinancingModel({ ...DEFAULT_FINANCIAL_INPUTS, ...overrides });
        expectMoneyClose(actual.financedBalance, fixture.expected.financedBalanceDollars);
        expectMoneyClose(actual.totalScheduledPaymentsExcludingDownPayment, fixture.expected.totalScheduledPaymentsDollars);
        expectMoneyClose(actual.totalFinancingCharges, fixture.expected.totalFinancingChargesDollars);
        expectMoneyClose(actual.finalOutstandingBalance, fixture.expected.finalOutstandingBalanceDollars);
        expectMoneyClose(actual.finalOutstandingPrincipal, fixture.expected.finalOutstandingPrincipalDollars);
        expectMoneyClose(actual.finalUncollectedAccruedIncome, fixture.expected.finalUncollectedAccruedIncomeDollars);
        expect(actual.schedule.reduce((sum, row) => sum + row.principalCents, 0)).toBe(fixture.expected.principalPaymentSumCents);

        const expectedRows = Object.entries(fixture.expected).filter(([key]) => /^week\d+$/.test(key)) as Array<[string, {
          paymentCents: number;
          principalCents: number;
          financingIncomeCents: number;
          incomePaymentCents: number;
          endingPrincipalCents: number;
          accruedIncomeCents: number;
        }]>;
        for (const [key, expectedRow] of expectedRows) {
          const week = Number(key.slice(4));
          for (const row of [reference.schedule[week - 1]!, actual.schedule[week - 1]!]) {
            expect(row.paymentCents).toBe(expectedRow.paymentCents);
            expect(row.principalCents).toBe(expectedRow.principalCents);
            expect(row.financingIncomeCents).toBe(expectedRow.financingIncomeCents);
            expect(row.incomePaymentCents).toBe(expectedRow.incomePaymentCents);
            expect(row.endingPrincipalCents).toBe(expectedRow.endingPrincipalCents);
            expect(row.accruedIncomeCents).toBe(expectedRow.accruedIncomeCents);
            expect(row.incomePaymentCents + row.principalCents).toBeLessThanOrEqual(row.paymentCents);
          }
        }

        for (const row of actual.schedule) {
          expect(row.endingPrincipalCents + row.accruedIncomeCents).toBe(row.endingBalanceCents);
          expect(row.incomePaymentCents).toBeLessThanOrEqual(row.paymentCents);
          expect(row.principalCents).toBeGreaterThanOrEqual(0);
        }
      });
    }
  });
});
