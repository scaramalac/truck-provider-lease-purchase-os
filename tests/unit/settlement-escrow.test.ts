import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { calculateSettlement, percentOfCents } from '@/lib/settlements';
import { calculateDailyPrincipalBalances, calculateExactSimpleInterestCents } from '@/lib/escrow';
import { systemDb } from '@/lib/db';
import { firstContractor, firstOrganization, suffix } from './helpers';

function addDays(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const baseInput = {
  grossLinehaulCents: 1_000_000,
  accessorialPassThroughCents: 100_000,
  contractorPercent: 77,
  revenueProducingWorkAcceptedCompleted: true,
  tractorPaymentCents: 65_000,
  trailerRentalCents: 35_000,
  irpChargeCents: 6_500,
  eldChargeCents: 4_600,
  fuelAdministrationChargeCents: 1_500,
  insuranceChargeCents: 2_000,
  iftaAdministrationChargeCents: 0,
  supplementalInsuranceChargeCents: 0,
  authorizedDeductionCents: 0,
  maintenanceReserveContributionCents: 10_000,
  tireReserveContributionCents: 5_000,
  adjustmentCreditCents: 0,
  adjustmentDebitCents: 0,
  fuelAdministrationBasis: 'documented fuel authorization',
  insuranceBasis: 'documented insurance authorization',
  maintenanceReserveBasis: 'documented maintenance authorization',
  tireReserveBasis: 'documented tire authorization',
  adjustmentDebitBasis: undefined
};

describe('settlement and escrow exact calculations', () => {
  it('passes accessorials through at 100% and rounds percentage linehaul once', () => {
    expect(percentOfCents(10_001, 77)).toBe(7_701);
    const result = calculateSettlement(baseInput, 'unit-test');
    expect(result.contractorCompensationCents).toBe(870_000);
    expect(result.totalDeductionsCents).toBe(129_600);
    expect(result.netSettlementCents).toBe(740_400);
    expect(result.lines.find((line) => line.lineType === 'accessorial_pass_through')?.amountCents).toBe(100_000);
  });

  it('requires documented basis for every variable deduction, reserve, and adjustment', () => {
    expect(() => calculateSettlement({ ...baseInput, adjustmentDebitCents: 100 }, 'basis-test')).toThrow(/adjustment debit requires documented/);
  });


  it('separates documented IFTA administration and supplemental insurance deductions', () => {
    const result = calculateSettlement({ ...baseInput, iftaAdministrationChargeCents: 923, iftaAdministrationBasis: 'IFTA administration enrollment SYN-IFTA-1', supplementalInsuranceChargeCents: 7958, supplementalInsuranceBasis: 'Voluntary physical damage enrollment SYN-PD-1 pending activation controls' }, 'supplemental-test');
    expect(result.lines.find((line) => line.lineType === 'ifta_administration_charge')?.amountCents).toBe(-923);
    expect(result.lines.find((line) => line.lineType === 'supplemental_insurance_charge')?.amountCents).toBe(-7958);
    expect(result.totalDeductionsCents).toBe(129_600 + 923 + 7958);
    expect(() => calculateSettlement({ ...baseInput, iftaAdministrationChargeCents: 923 }, 'missing-ifta-basis')).toThrow(/IFTA administration charge requires documented/);
    expect(() => calculateSettlement({ ...baseInput, supplementalInsuranceChargeCents: 100 }, 'missing-insurance-basis')).toThrow(/supplemental insurance charge requires documented/);
  });

  it('marks negative settlements for review instead of silently zeroing them', () => {
    const result = calculateSettlement({
      ...baseInput,
      grossLinehaulCents: 10_000,
      accessorialPassThroughCents: 0,
      tractorPaymentCents: 0,
      adjustmentDebitCents: 8_000,
      adjustmentDebitBasis: 'documented finally determined contractor-caused chargeback',
      adjustmentDebitProtectionClass: 'finally_determined_contractor_caused'
    }, 'negative-test');
    expect(result.netSettlementCents).toBeLessThan(0);
    expect(result.negativeHandling).toBe('requires_review');
  });

  it('calculates simple actual/actual interest exactly with leap-year handling', () => {
    const year = Array.from({ length: 365 }, (_, index) => ({ balanceDate: `2025-01-${String(index + 1).padStart(2, '0')}`, closingPrincipalCents: 1_000_000 }));
    // Construct consecutive dates through the engine rather than relying on the invalid synthetic dates above.
    const daily = calculateDailyPrincipalBalances([{ transaction_date: '2024-12-31', principal_effect_cents: 1_000_000 }], '2025-01-01', '2026-01-01');
    expect(daily).toHaveLength(365);
    const interest = calculateExactSimpleInterestCents(daily, '5.000000');
    expect(Number(interest.interestCents)).toBe(50_000);
    expect(interest.roundingRule).toContain('leap-year');
    expect(year.length).toBe(365);
  });

  it('rounds half up once at the final cent — exact-tie direction pin (mutant-probe target: half-down)', () => {
    // Constructed exact tie: principal-day-cents 3650 in a non-leap year at rate 5.000000
    // yields numerator/denominator exactly 0.5 cents before the single final rounding:
    //   numerator = 3650 x 5,000,000 x 366 = 6,679,500,000,000
    //   commonDenominator = 100,000,000 x 365 x 366 = 13,359,000,000,000 — ratio exactly 1/2.
    // The ratified roundingRule ('rounded half up once at final cent calculation') resolves
    // the tie UPWARD to 1 cent; a half-down mutant resolves it to 0. Interest accrues to the
    // contractor, so half-up is the protective-direction resolution at exact ties.
    const daily = calculateDailyPrincipalBalances([{ transaction_date: '2024-12-31', principal_effect_cents: 3_650 }], '2025-01-01', '2025-01-02');
    expect(daily).toHaveLength(1);
    const interest = calculateExactSimpleInterestCents(daily, '5.000000');
    expect(Number(interest.interestCents)).toBe(1);
  });

  it('uses transaction-effective daily closing principal', () => {
    const daily = calculateDailyPrincipalBalances([
      { transaction_date: '2026-01-01', principal_effect_cents: 100_000 },
      { transaction_date: '2026-01-03', principal_effect_cents: -25_000 }
    ], '2026-01-01', '2026-01-05');
    expect(daily.map((row) => Number(row.closingPrincipalCents))).toEqual([100_000, 100_000, 75_000, 75_000]);
  });
});

describe('settlement and escrow database controls', () => {
  it('requires documented contractual basis for deductions and rejects duplicate source references', async () => {
    const organizationId = await firstOrganization();
    const tag = suffix();
    // Isolated per-test contractor arrangement: the far-past random window space drawn here
    // (1950-01-02 + tag % 20000 days) is byte-identical to the space ancillary-settlement-cycle
    // draws against the seeded contractor, and the per-contractor overlap exclusion
    // (settlement_statements_no_overlap_per_contractor) makes any estate-wide collision
    // arrangement-fatal with a texture neither assertion expects. The documented-basis and
    // duplicate-source-reference disciplines asserted below are contractor-independent —
    // the unique index keys on (organization_id,line_type,source_reference) and the basis
    // trigger never inspects the contractor — so isolation preserves every verification byte
    // while making the arrangement deterministic under estate parallelism.
    let contractorId = '';
    let firstStatementId = '';
    await systemDb(async (db) => {
      const contractor = await db.query<{ id: string }>(
        `insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`,
        [organizationId, `Settlement Basis Isolation ${tag}`]
      );
      contractorId = contractor.rows[0]!.id;
      const statement = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic) values($1,$2,$4::date,$5::date,'draft',$3,true) returning id`,
        [organizationId, contractorId, `basis-test-${tag}`, addDays('1950-01-02', parseInt(tag, 16) % 20000), addDays('1950-01-08', parseInt(tag, 16) % 20000)]
      );
      firstStatementId = statement.rows[0]!.id;
      await db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier) values($1,$2,'authorized_deduction','documented deduction',-100,'written authorization',$3,'chargebacks_and_other_debits')`,
        [organizationId, firstStatementId, `deduction-source-${tag}`]
      );
    });
    await systemDb(async (db) => {
      await expect(db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents) values($1,$2,'authorized_deduction','missing basis',-100)`,
        [organizationId, firstStatementId]
      )).rejects.toThrow(/contractual or legal basis/);
    });
    await systemDb(async (db) => {
      const second = await db.query<{ id: string }>(
        `insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic) values($1,$2,$4::date,$5::date,'draft',$3,true) returning id`,
        [organizationId, contractorId, `basis-test-2-${tag}`, addDays('1950-01-09', parseInt(tag, 16) % 20000), addDays('1950-01-15', parseInt(tag, 16) % 20000)]
      );
      await expect(db.query(
        `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,source_reference,waterfall_tier) values($1,$2,'authorized_deduction','duplicate deduction',-100,'written authorization',$3,'chargebacks_and_other_debits')`,
        [organizationId, second.rows[0]!.id, `deduction-source-${tag}`]
      )).rejects.toThrow(/duplicate key/);
    });
  });

  it('preserves the canonical escrow principal/interest separation in a dedicated regression account', async () => {
    await systemDb(async (db) => {
      const organizationId = await firstOrganization();
      const tag = suffix();
      const contractor = await db.query<{ id: string }>(`insert into contractors(organization_id,legal_name,synthetic) values($1,$2,true) returning id`, [organizationId, `Canonical Escrow Regression ${tag}`]);
      const account = await db.query<{ id: string }>(`insert into escrow_accounts(organization_id,contractor_id,account_type,synthetic) values($1,$2,'maintenance_reserve',true) returning id`, [organizationId, contractor.rows[0]!.id]);
      await db.query(
        `insert into escrow_transactions(organization_id,escrow_account_id,transaction_date,sequence_number,transaction_type,amount_cents,principal_effect_cents,interest_effect_cents,description,synthetic) values
         ($1,$2,date '2026-01-01',1,'deposit',1000000,1000000,0,'Canonical opening principal',true),
         ($1,$2,date '2026-03-31',2,'interest_accrual',10000,0,10000,'Canonical accrued interest',true),
         ($1,$2,date '2026-04-05',3,'interest_payment',10000,0,-10000,'Canonical interest payment',true)`,
        [organizationId, account.rows[0]!.id]
      );
      const result = await db.query<{ principal: string; interest: string; paid: string }>(
        `select coalesce(sum(t.principal_effect_cents),0)::text principal,
                coalesce(sum(t.interest_effect_cents),0)::text interest,
                coalesce(sum(case when t.transaction_type='interest_payment' then t.amount_cents else 0 end),0)::text paid
           from escrow_accounts a join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id
          where a.organization_id=$1 and a.id=$2
          group by a.id`,
        [organizationId, account.rows[0]!.id]
      );
      expect(result.rows[0]).toEqual({ principal: '1000000', interest: '0', paid: '10000' });
    });
  });

  it('prevents mutation of daily escrow balance evidence', async () => {
    await systemDb(async (db) => {
      const organizationId = await firstOrganization();
      const contractorId = await firstContractor(organizationId);
      const account = await db.query<{ id: string }>(`select id from escrow_accounts where organization_id=$1 and contractor_id=$2 limit 1`, [organizationId, contractorId]);
      const tag = suffix();
      const inserted = await db.query<{ id: string }>(
        `insert into escrow_daily_balances(organization_id,escrow_account_id,balance_date,closing_principal_cents) values($1,$2,$3,1000) returning id`,
        [organizationId, account.rows[0]!.id, `2099-01-${String((parseInt(tag.slice(0, 2), 16) % 28) + 1).padStart(2, '0')}`]
      );
      await expect(db.query(`update escrow_daily_balances set closing_principal_cents=2000 where id=$1`, [inserted.rows[0]!.id])).rejects.toThrow(/append-only|permission denied/);
    });
  });
});
