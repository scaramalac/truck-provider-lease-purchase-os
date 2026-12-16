export const SETTLEMENT_DEDUCTION_TYPES = [
  'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge',
  'ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution'
] as const;

export type SettlementDeductionType = typeof SETTLEMENT_DEDUCTION_TYPES[number];

export type SettlementComponentInput = {
  grossLinehaulCents: number;
  accessorialPassThroughCents: number;
  contractorPercent: number;
  tractorPaymentCents: number;
  trailerRentalCents: number;
  irpChargeCents: number;
  eldChargeCents: number;
  fuelAdministrationChargeCents: number;
  insuranceChargeCents: number;
  iftaAdministrationChargeCents: number;
  supplementalInsuranceChargeCents: number;
  authorizedDeductionCents: number;
  authorizedDeductionBasis?: string | undefined;
  fuelAdministrationBasis?: string | undefined;
  insuranceBasis?: string | undefined;
  iftaAdministrationBasis?: string | undefined;
  supplementalInsuranceBasis?: string | undefined;
  maintenanceReserveBasis?: string | undefined;
  tireReserveBasis?: string | undefined;
  escrowBasis?: string | undefined;
  adjustmentCreditBasis?: string | undefined;
  adjustmentDebitBasis?: string | undefined;
  maintenanceReserveContributionCents: number;
  tireReserveContributionCents: number;
  escrowContributionCents: number;
  adjustmentCreditCents: number;
  adjustmentDebitCents: number;
  ancillaryServiceCharges?: Array<{ chargeEventId: string; description: string; amountCents: number; contractualBasis: string; sourceReference: string }>;
};

export type SettlementLineInput = {
  lineType: string;
  description: string;
  amountCents: number;
  contractualBasis?: string | undefined;
  deductionCategory?: string | undefined;
  sourceReference?: string | undefined;
  chargeEventId?: string | undefined;
};

function cents(value: number) {
  if (!Number.isSafeInteger(value)) throw new Error('settlement amounts must be integer cents');
  return BigInt(value);
}

export function percentOfCents(amountCents: number, percent: number) {
  if (!Number.isSafeInteger(amountCents) || !Number.isFinite(percent) || percent < 0 || percent > 100) throw new Error('invalid percentage compensation input');
  const numerator = BigInt(amountCents) * BigInt(Math.round(percent * 100));
  return Number((numerator + 5000n) / 10000n);
}

function deductionLine(type: SettlementDeductionType, amountCents: number, description: string, contractualBasis: string, sourceReference?: string): SettlementLineInput[] {
  if (amountCents === 0) return [];
  if (amountCents < 0) throw new Error(`${description} must be entered as a positive cent amount`);
  return [{ lineType: type, description, amountCents: -amountCents, contractualBasis, deductionCategory: type, sourceReference }];
}

export function calculateSettlement(input: SettlementComponentInput, sourceReference: string) {
  for (const [key, value] of Object.entries(input)) {
    if (key.endsWith('Cents') && (!Number.isSafeInteger(value as number) || (value as number) < 0)) throw new Error(`${key} must be nonnegative integer cents`);
  }
  const documentedVariableDeductions: Array<[string, number, string | undefined]> = [
    ['fuel administration charge', input.fuelAdministrationChargeCents, input.fuelAdministrationBasis],
    ['insurance charge', input.insuranceChargeCents, input.insuranceBasis],
    ['IFTA administration charge', input.iftaAdministrationChargeCents, input.iftaAdministrationBasis],
    ['supplemental insurance charge', input.supplementalInsuranceChargeCents, input.supplementalInsuranceBasis],
    ['maintenance reserve contribution', input.maintenanceReserveContributionCents, input.maintenanceReserveBasis],
    ['tire reserve contribution', input.tireReserveContributionCents, input.tireReserveBasis],
    ['security escrow contribution', input.escrowContributionCents, input.escrowBasis],
    ['adjustment credit', input.adjustmentCreditCents, input.adjustmentCreditBasis],
    ['adjustment debit', input.adjustmentDebitCents, input.adjustmentDebitBasis]
  ];
  for (const [label, amount, basis] of documentedVariableDeductions) {
    if (amount > 0 && !basis?.trim()) throw new Error(`${label} requires documented contractual or legal basis`);
  }
  const linehaulCompensation = percentOfCents(input.grossLinehaulCents, input.contractorPercent);
  const contractorCompensation = linehaulCompensation + input.accessorialPassThroughCents;
  const lines: SettlementLineInput[] = [
    { lineType: 'linehaul_revenue', description: 'Documented all-in linehaul gross revenue', amountCents: input.grossLinehaulCents, sourceReference: `${sourceReference}:linehaul` },
    { lineType: 'accessorial_pass_through', description: 'Documented customer-billed accessorials passed through at 100%', amountCents: input.accessorialPassThroughCents, sourceReference: `${sourceReference}:accessorial` },
    { lineType: 'contractor_compensation', description: `${input.contractorPercent}% linehaul compensation plus 100% accessorial pass-through`, amountCents: contractorCompensation, contractualBasis: 'Approved compensation program; documented accessorials passed through at 100%', sourceReference: `${sourceReference}:compensation` }
  ];
  lines.push(
    ...deductionLine('tractor_payment', input.tractorPaymentCents, 'Tractor payment deduction', 'Equipment Schedule / purchase-option lease payment authorization', `${sourceReference}:tractor`),
    ...deductionLine('trailer_rental', input.trailerRentalCents, 'Program trailer rental deduction', 'Compensation and Accessorial Addendum trailer-program selection', `${sourceReference}:trailer-rent`),
    ...deductionLine('irp_charge', input.irpChargeCents, 'IRP registration charge', 'Approved settlement deduction authorization: IRP charge', `${sourceReference}:irp`),
    ...deductionLine('eld_charge', input.eldChargeCents, 'ELD charge', 'Approved settlement deduction authorization: ELD charge', `${sourceReference}:eld`),
    ...deductionLine('fuel_administration_charge', input.fuelAdministrationChargeCents, 'Fuel administration charge', input.fuelAdministrationBasis ?? '', `${sourceReference}:fuel-admin`),
    ...deductionLine('insurance_charge', input.insuranceChargeCents, 'Contractor-elected insurance charge', input.insuranceBasis ?? '', `${sourceReference}:insurance`),
    ...deductionLine('ifta_administration_charge', input.iftaAdministrationChargeCents, 'IFTA administration service charge', input.iftaAdministrationBasis ?? '', `${sourceReference}:ifta-admin`),
    ...deductionLine('supplemental_insurance_charge', input.supplementalInsuranceChargeCents, 'Optional supplemental insurance charge', input.supplementalInsuranceBasis ?? '', `${sourceReference}:supplemental-insurance`),
    ...deductionLine('authorized_deduction', input.authorizedDeductionCents, 'Other authorized deduction', input.authorizedDeductionBasis ?? '', `${sourceReference}:authorized-deduction`),
    ...deductionLine('maintenance_reserve_contribution', input.maintenanceReserveContributionCents, 'Maintenance reserve contribution', input.maintenanceReserveBasis ?? '', `${sourceReference}:maintenance-reserve`),
    ...deductionLine('tire_reserve_contribution', input.tireReserveContributionCents, 'Tire reserve contribution', input.tireReserveBasis ?? '', `${sourceReference}:tire-reserve`),
    ...deductionLine('escrow_contribution', input.escrowContributionCents, 'Security escrow contribution', input.escrowBasis ?? '', `${sourceReference}:security-escrow`)
  );
  for (const charge of input.ancillaryServiceCharges ?? []) {
    if (!Number.isSafeInteger(charge.amountCents) || charge.amountCents < 0) throw new Error('ancillary service charges must be nonnegative integer cents');
    if (!charge.contractualBasis.trim()) throw new Error('ancillary service charges require documented contractual authorization');
    lines.push(...deductionLine('ancillary_service_charge', charge.amountCents, charge.description, charge.contractualBasis, charge.sourceReference).map((line) => ({ ...line, chargeEventId: charge.chargeEventId })));
  }
  if (input.adjustmentCreditCents) lines.push({ lineType: 'adjustment_credit', description: 'Documented settlement credit adjustment', amountCents: input.adjustmentCreditCents, contractualBasis: input.adjustmentCreditBasis ?? '', sourceReference: `${sourceReference}:adjustment-credit` });
  if (input.adjustmentDebitCents) lines.push({ lineType: 'adjustment_debit', description: 'Documented settlement debit adjustment', amountCents: -input.adjustmentDebitCents, contractualBasis: input.adjustmentDebitBasis ?? '', sourceReference: `${sourceReference}:adjustment-debit` });
  const totalDeductions = -lines.filter((line) => SETTLEMENT_DEDUCTION_TYPES.includes(line.lineType as SettlementDeductionType) || line.lineType === 'adjustment_debit').reduce((sum, line) => sum + line.amountCents, 0);
  const adjustmentCredits = lines.filter((line) => line.lineType === 'adjustment_credit').reduce((sum, line) => sum + line.amountCents, 0);
  const netSettlement = contractorCompensation - totalDeductions + adjustmentCredits;
  return {
    lines,
    grossLinehaulCents: input.grossLinehaulCents,
    accessorialPassThroughCents: input.accessorialPassThroughCents,
    contractorCompensationCents: contractorCompensation,
    totalDeductionsCents: totalDeductions,
    adjustmentCreditsCents: adjustmentCredits,
    netSettlementCents: netSettlement,
    negativeSettlement: netSettlement < 0,
    negativeHandling: netSettlement < 0 ? 'requires_review' : 'not_negative',
    roundingRule: 'Percentage compensation uses exact integer-cent arithmetic, rounding half up to the nearest cent. Accessorial pass-through is not percentage-reduced.'
  };
}

export function addDaysIso(dateIso: string, days: number) {
  const date = new Date(`${dateIso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error('invalid ISO date');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Inclusive count of UTC calendar days between two ISO dates (both endpoints counted). */
export function inclusiveUtcDayCount(startIso: string, endIso: string) {
  return Math.round((new Date(`${endIso}T00:00:00Z`).getTime() - new Date(`${startIso}T00:00:00Z`).getTime()) / 86400000) + 1;
}

/** Prorates a weekly cents rate across the inclusive day span, rounding to whole cents. */
export function weekProratedCents(weeklyCents: number, startIso: string, endIso: string) {
  return Math.round(weeklyCents * inclusiveUtcDayCount(startIso, endIso) / 7);
}

/** Prorates a monthly cents rate across the inclusive day span using a 365-day year, rounding to whole cents. */
export function monthProratedCents(monthlyCents: number, startIso: string, endIso: string) {
  return Math.round(monthlyCents * inclusiveUtcDayCount(startIso, endIso) * 12 / 365);
}
