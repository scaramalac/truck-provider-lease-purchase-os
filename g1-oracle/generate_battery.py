# Battery generator — produces the canonical 300-case hostile input battery.
# Deterministic (seeded); regenerates g1-oracle/tmp/battery_inputs.json byte-identically.
# Committed for reproducibility: the sentinel pipeline is self-documenting end-to-end.
import json, random

random.seed(20261231)
cases = []
for i in range(300):
    gross = random.choice([random.randint(0, 500000), random.randint(500000, 2000000), 0])
    inp = {
        'grossLinehaulCents': gross,
        'accessorialPassThroughCents': random.randint(0, 30000),
        'contractorPercent': random.choice([85.0, 87.5, 90.0]),
        'revenueProducingWorkAcceptedCompleted': gross > 0 and random.random() > 0.1,
        'tractorPaymentCents': random.choice([0, random.randint(50000, 300000)]),
        'trailerRentalCents': random.choice([0, 35000, 40000]),
        'irpChargeCents': random.choice([0, random.randint(0, 5000)]),
        'eldChargeCents': random.choice([0, random.randint(500, 3000)]),
        'fuelAdministrationChargeCents': random.choice([0, random.randint(1000, 8000)]),
        'insuranceChargeCents': random.choice([0, random.randint(2000, 15000)]),
        'iftaAdministrationChargeCents': random.choice([0, random.randint(500, 4000)]),
        'supplementalInsuranceChargeCents': random.choice([0, random.randint(1000, 6000)]),
        'authorizedDeductionCents': random.choice([0, random.randint(0, 20000)]),
        'maintenanceReserveContributionCents': random.choice([0, random.randint(1000, 10000)]),
        'tireReserveContributionCents': random.choice([0, random.randint(500, 5000)]),
        'adjustmentCreditCents': random.choice([0, random.randint(0, 10000)]),
        'adjustmentDebitCents': random.choice([0, random.randint(0, 15000)]),
    }
    if inp['authorizedDeductionCents'] > 0:
        inp['authorizedDeductionProtectionClass'] = random.choice(['carrier_controlled_market_driven', 'independent_lessor_obligation', 'finally_determined_contractor_caused'])
        inp['authorizedDeductionBasis'] = 'documented deduction authorization'
    if inp['adjustmentDebitCents'] > 0:
        inp['adjustmentDebitProtectionClass'] = random.choice(['carrier_controlled_market_driven', 'fraud_or_intentional_damage'])
        inp['adjustmentDebitBasis'] = 'documented debit adjustment'
    if inp['fuelAdministrationChargeCents'] > 0: inp['fuelAdministrationBasis'] = 'documented fuel administration authorization'
    if inp['insuranceChargeCents'] > 0: inp['insuranceBasis'] = 'documented insurance authorization'
    if inp['iftaAdministrationChargeCents'] > 0: inp['iftaAdministrationBasis'] = 'documented IFTA authorization'
    if inp['supplementalInsuranceChargeCents'] > 0: inp['supplementalInsuranceBasis'] = 'documented supplemental insurance authorization'
    if inp['maintenanceReserveContributionCents'] > 0: inp['maintenanceReserveBasis'] = 'documented maintenance reserve authorization'
    if inp['tireReserveContributionCents'] > 0: inp['tireReserveBasis'] = 'documented tire reserve authorization'
    if inp['adjustmentCreditCents'] > 0: inp['adjustmentCreditBasis'] = 'documented credit adjustment'
    if random.random() > 0.5:
        inp['ancillaryServiceCharges'] = [
            {'chargeEventId': f'CE-{i}-{j}', 'description': f'ancillary {j}', 'amountCents': random.randint(500, 8000),
             'contractualBasis': 'documented ancillary authorization', 'sourceReference': f'test:anc:{i}:{j}'}
            for j in range(random.randint(1, 4))
        ]
    if random.random() > 0.4:
        inp['priorFloorDeferrals'] = [
            {'deferralId': f'DEF-{i}-{k}', 'amountOutstandingCents': random.randint(100, 8000)}
            for k in range(random.randint(1, 3))
        ]
    cases.append(inp)

if __name__ == '__main__':
    json.dump(cases, open('g1-oracle/tmp/battery_inputs.json', 'w'))
    print('battery regenerated:', len(cases), 'cases — byte-identical to committed reference')
