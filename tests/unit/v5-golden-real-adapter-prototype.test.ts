import { describe, expect, it } from 'vitest';
import { executeV5GoldenCases, detectCentDivergences } from '../helpers/v5-golden-executor';
import { calculateSettlement } from '../../lib/settlements';

// G1 REAL-ADAPTER PROTOTYPE (cycle-128) â€” first wiring of golden fixture cases
// to the canon settlement engine. Scope: V5-F06 only â€” the semantically clean
// case (independent_contractor_1099 matches the engine's contractor-settlement
// domain exactly; zero deductions; positive inputs). W-2 cases excluded: the
// engine is a CONTRACTOR settlement engine â€” using it as oracle for employee
// wages would be a semantic overreach registered in the impedance assessment.

function zeroedContractorInput(overrides: Record<string, unknown>) {
  return {
    grossLinehaulCents: 0,
    contractorPercent: 0,
    accessorialPassThroughCents: 0,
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
    ...overrides
  };
}

describe('v5 golden real-adapter prototype (canon engine execution)', () => {
  it('V5-F06 executes against the real canon engine', async () => {
    const record = await executeV5GoldenCases({
      adapter: {
        'V5-F06': (fixtureCase) => {
          const inputs = fixtureCase.inputs as { linehaulCents: number; percentageBasisPoints: number };
          const result = calculateSettlement(
            zeroedContractorInput({
              grossLinehaulCents: inputs.linehaulCents,
              contractorPercent: inputs.percentageBasisPoints / 100
            }) as never,
            'g1-real-adapter-prototype:f06'
          );
          return {
            grossCompensationCents: result.contractorCompensationCents,
            withholdingCents: 0,
            netSettlementCents: result.netSettlementCents
          };
        }
      }
    });
    const f06 = record.cases.find((c) => c.caseId === 'V5-F06');
    const divergences = f06?.status === 'executed' ? detectCentDivergences(f06.expected, f06.actual) : [];
    console.log('F06 status:', f06?.status);
    console.log('F06 expected:', JSON.stringify(f06?.expected));
    console.log('F06 actual:', JSON.stringify(f06?.actual));
    console.log('F06 cent-divergences:', JSON.stringify(divergences));
    expect(f06).toBeDefined();
    expect(f06?.status).toBe('executed');
    expect(divergences).toEqual([]);
  });

  it('exact-half rounding discriminator executes against the real engine (F14 pre-registered values)', () => {
    // F14-staged values: linehaul 4375 at 7000bp -> numerator 30,625,000 -> exact half 3062.5
    // Pre-registered oracle expectation: half-up/half-away-zero yields 3063 (half-even/truncation 3062)
    // Provenance honestly registered: expectation implementation-informed (staged batch) BUT
    // independently blind-committed in gino oracle lattice as R2-discriminator=3063 — non-circular wing.
    const result = calculateSettlement(
      zeroedContractorInput({ grossLinehaulCents: 4375, contractorPercent: 70 }) as never,
      'g1-real-adapter-prototype:f14-rounding-probe'
    );
    console.log('F14-probe contractorCompensation:', result.contractorCompensationCents, '(pre-registered oracle: 3063; half-even/truncation would give 3062)');
    expect(result.contractorCompensationCents).toBe(3063);
  });

  it('V5-F02 multi-edge floor/deferral execution against the real canon engine (post-regeneration)', () => {
    // Post-regeneration F02 inputs map fully onto existing engine surfaces (fuel/insurance/ifta).
    // QA recompute pre-verified all three edges match engine semantics exactly; this executes
    // the real implementation for behavioral confirmation — waterfall + deferral + floor + negative.
    const scenarios = [
      { edge: 'exact_boundary', fuel: 40000, insurance: 42500, ifta: 25500,
        expect: { net: 18000, collected: 108000, deferred: 0 } },
      { edge: 'exceeding', fuel: 60000, insurance: 42500, ifta: 28000,
        expect: { net: 18000, collected: 108000, deferred: 22500 } },
      { edge: 'zero_gross', fuel: 10000, insurance: 0, ifta: 0,
        expect: { net: -10000, collected: 10000, deferred: 0 }, zeroGross: true }
    ];
    for (const sc of scenarios) {
      const result = calculateSettlement(
        zeroedContractorInput({
          grossLinehaulCents: sc.zeroGross ? 0 : 180000,
          contractorPercent: 70,
          revenueProducingWorkAcceptedCompleted: !sc.zeroGross,
          fuelAdministrationChargeCents: sc.fuel,
          fuelAdministrationBasis: 'synthetic probe basis — fixture F02 execution',
          insuranceChargeCents: sc.insurance,
          insuranceBasis: 'synthetic probe basis — fixture F02 execution',
          iftaAdministrationChargeCents: sc.ifta,
          iftaAdministrationBasis: 'synthetic probe basis — fixture F02 execution'
        }) as never,
        `g1-real-adapter-prototype:f02:${sc.edge}`
      );
      const deferredTotal = result.waterfallProof.reduce((sum: number, row: { deferredAmountCents: number }) => sum + row.deferredAmountCents, 0);
      console.log(`F02 ${sc.edge}: net`, result.netSettlementCents, 'collected', result.totalDeductionsCents, 'deferred', deferredTotal, `(expect net ${sc.expect.net}, collected ${sc.expect.collected}, deferred ${sc.expect.deferred})`);
      expect(result.netSettlementCents).toBe(sc.expect.net);
      expect(result.totalDeductionsCents).toBe(sc.expect.collected);
      expect(deferredTotal).toBe(sc.expect.deferred);
    }
  });

  it('V5-F08 revenue-truth doctrine atoms — independent replication wing (schema-born classification)', () => {
    // F08: linehaul 431000 percentage-bearing at 7000bp; detention+layover 69000 non-percentage-bearing.
    // Classification schema-born (inputs pre-decomposed); doctrine atoms: percentage on linehaul only,
    // accessorial passthrough at 100%. Independent replication of gino's engine measurements.
    const result = calculateSettlement(
      zeroedContractorInput({
        grossLinehaulCents: 431000,
        contractorPercent: 70,
        accessorialPassThroughCents: 69000
      }) as never,
      'g1-real-adapter-prototype:f08'
    );
    console.log('F08 compensation:', result.contractorCompensationCents, '(doctrine: 301700+69000=370700; percentage-bearing-accessorial mutant would yield 350000 — 20700 divergence)');
    expect(result.contractorCompensationCents).toBe(370700);
    // mutant positive control: if accessorial were percentage-bearing at 70%, divergence exactly 20700
    expect(370700 - (301700 + Math.round(69000 * 0.7))).toBe(20700);
  });
});
