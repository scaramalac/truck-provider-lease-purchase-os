import { describe, expect, it } from 'vitest';
import type { ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { validateContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { populateTemplateSections } from '@/lib/contracts/rendering';
import { basePayload } from './base-payload';

// INS-POS probes: positive insurance elections render with exact canonical cost facts;
// missing facts fail validation closed upstream — never a fabricated or modeled cost.
// Stable identifiers INS-POS-* per spec §6.1 doctrine.

function positivePayload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  return basePayload({
    insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: false, occupationalAccident: true, nonTruckingLiability: true },
    insuranceCoverageFacts: {
      physicalDamage: { weeklyCostCents: 18500, deductibleCents: 250000, insurer: 'Synthetic Mutual Insurance Co', coverageLimitsSummary: 'actual cash value of the scheduled equipment', exclusionsSummary: 'wear and tear, mechanical breakdown, diminution in value', cancellationRightsSummary: 'contractor may cancel with 30 days written notice without penalty', administrativeMarginCents: 0 },
      occupationalAccident: { weeklyCostCents: 4200, insurer: 'Synthetic Occupational Underwriters', coverageLimitsSummary: 'accidental death benefit $100,000; medical expense limit $500,000', exclusionsSummary: 'non-occupational injury, self-inflicted injury', cancellationRightsSummary: 'contractor may cancel at any time without penalty', administrativeMarginCents: 0 },
      nonTruckingLiability: { weeklyCostCents: 3800, insurer: 'Synthetic Liability Exchange', coverageLimitsSummary: '$1,000,000 combined single limit for non-trucking use', exclusionsSummary: 'use while under dispatch or hauling freight', cancellationRightsSummary: 'contractor may cancel at any time without penalty', administrativeMarginCents: 0 }
    },
    ...overrides
  });
}

const INSURANCE_TEMPLATE_LINES = [
  '- Physical damage: [elected / declined / independently provided]. Weekly cost: $[____]. Deductible: $[____].',
  '- Bobtail / non-trucking liability: [elected / declined / independently provided]. Weekly cost: $[____].',
  '- Occupational accident: [elected / declined]. Weekly cost: $[____].'
];

describe('INS-POS: positive insurance election canonical rendering', () => {
  it('INS-POS-VALIDATES: positive election with complete cost facts passes validation', () => {
    expect(validateContractTransactionPayload(positivePayload())).toEqual([]);
  });

  it('INS-POS-FAILCLOSED-1: physical damage election without cost facts fails validation naming the missing facts', () => {
    const errors = validateContractTransactionPayload(basePayload({
      insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false }
    }));
    expect(errors.some((e) => e.includes('insuranceCoverageFacts.physicalDamage'))).toBe(true);
  });

  it('INS-POS-FAILCLOSED-2: occupational accident and non-trucking liability elections without facts each fail validation', () => {
    const errors = validateContractTransactionPayload(basePayload({
      insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: true, nonTruckingLiability: true },
      insuranceCoverageFacts: { occupationalAccident: { weeklyCostCents: 4200, insurer: 'Synthetic Occupational Underwriters', coverageLimitsSummary: 'x', exclusionsSummary: 'x', cancellationRightsSummary: 'x', administrativeMarginCents: 0 } }
    }));
    expect(errors.some((e) => e.includes('insuranceCoverageFacts.nonTruckingLiability'))).toBe(true);
    expect(errors.some((e) => e.includes('insuranceCoverageFacts.occupationalAccident'))).toBe(false);
  });

  it('INS-POS-FAILCLOSED-3: zero or negative weekly cost is not a valid canonical cost fact', () => {
    const errors = validateContractTransactionPayload(positivePayload({
      insuranceCoverageFacts: {
        physicalDamage: { weeklyCostCents: 0, deductibleCents: 250000, insurer: 'Synthetic Mutual Insurance Co', coverageLimitsSummary: 'x', exclusionsSummary: 'x', cancellationRightsSummary: 'x', administrativeMarginCents: 0 },
        occupationalAccident: { weeklyCostCents: 4200, insurer: 'Synthetic Occupational Underwriters' },
        nonTruckingLiability: { weeklyCostCents: 3800, insurer: 'Synthetic Liability Exchange' }
      }
    }));
    expect(errors.some((e) => e.includes('weeklyCostCents must be positive integer cents'))).toBe(true);
  });

  it('INS-POS-RENDERS: positive election lines render exact cost, deductible, insurer — zero blanks remain', () => {
    const sections = populateTemplateSections(
      [{ heading: '2. Elections', body: INSURANCE_TEMPLATE_LINES.join(String.fromCharCode(10)) }],
      positivePayload(),
      'insurance-elections-certificates'
    );
    const rendered = sections[0]!.body;
    expect(rendered).toContain('- Physical damage: elected. Weekly cost: $185.00. Deductible: $2,500.00. Insurer: Synthetic Mutual Insurance Co. Coverage limits: actual cash value of the scheduled equipment. Exclusions: wear and tear, mechanical breakdown, diminution in value. Cancellation rights: contractor may cancel with 30 days written notice without penalty. Administrative margin portion of the weekly cost: $0.00.');
    expect(rendered).toContain('- Bobtail / non-trucking liability: elected. Weekly cost: $38.00. Insurer: Synthetic Liability Exchange. Coverage limits: $1,000,000 combined single limit for non-trucking use. Exclusions: use while under dispatch or hauling freight. Cancellation rights: contractor may cancel at any time without penalty. Administrative margin portion of the weekly cost: $0.00.');
    expect(rendered).toContain('- Occupational accident: elected. Weekly cost: $42.00. Insurer: Synthetic Occupational Underwriters. Coverage limits: accidental death benefit $100,000; medical expense limit $500,000. Exclusions: non-occupational injury, self-inflicted injury. Cancellation rights: contractor may cancel at any time without penalty. Administrative margin portion of the weekly cost: $0.00.');
    expect(rendered).not.toContain('[____]');
    expect(rendered).not.toContain('elected / declined');
  });

  it('INS-POS-NEGATIVE-UNCHANGED: non-elected lines still render the honest no-election machine state', () => {
    const sections = populateTemplateSections(
      [{ heading: '2. Elections', body: INSURANCE_TEMPLATE_LINES.join(String.fromCharCode(10)) }],
      basePayload(),
      'insurance-elections-certificates'
    );
    const rendered = sections[0]!.body;
    expect(rendered).toContain('no affirmative election recorded — no coverage is provided through the program');
    expect(rendered).not.toContain('[____]');
  });

  it('INS-POS-DISCLOSURE-REQUIRED: positive election facts missing coverage limits, exclusions, cancellation rights, or margin disclosure each fail validation', () => {
    const incomplete = positivePayload({
      insuranceCoverageFacts: {
        physicalDamage: { weeklyCostCents: 18500, deductibleCents: 250000, insurer: 'Synthetic Mutual Insurance Co' } as never,
        occupationalAccident: positivePayload().insuranceCoverageFacts!.occupationalAccident,
        nonTruckingLiability: positivePayload().insuranceCoverageFacts!.nonTruckingLiability
      }
    });
    const errors = validateContractTransactionPayload(incomplete);
    expect(errors.some((e) => e.includes('physicalDamage.coverageLimitsSummary is required'))).toBe(true);
    expect(errors.some((e) => e.includes('physicalDamage.exclusionsSummary is required'))).toBe(true);
    expect(errors.some((e) => e.includes('physicalDamage.cancellationRightsSummary is required'))).toBe(true);
    expect(errors.some((e) => e.includes('physicalDamage.administrativeMarginCents'))).toBe(true);
  });

  it('INS-POS-MARGIN-BOUND: administrative margin portion exceeding the weekly cost fails validation', () => {
    const base = positivePayload();
    const errors = validateContractTransactionPayload(positivePayload({
      insuranceCoverageFacts: {
        ...base.insuranceCoverageFacts!,
        physicalDamage: { ...base.insuranceCoverageFacts!.physicalDamage!, administrativeMarginCents: 999999 }
      }
    }));
    expect(errors.some((e) => e.includes('administrativeMarginCents cannot exceed weeklyCostCents'))).toBe(true);
  });

  it('INS-POS-BASELINE-REPLACED: with positive exact-cost elections the $250/week modeling amount is affirmatively replaced', () => {
    const baseline = 'If using the program baseline, the contractor-elected physical damage/bobtail/occupational accident package is modeled at $250 per week until actual quotes replace it. Cargo and auto liability are included in Carrier margin and must not be included in this deduction.';
    const sections = populateTemplateSections(
      [{ heading: '3. Baseline insurance deduction', body: baseline }],
      positivePayload(),
      'insurance-elections-certificates'
    );
    const rendered = sections[0]!.body;
    expect(rendered).toContain('actual canonical program costs apply from the effective date');
    expect(rendered).toContain('modeling amount is not used, is not a premium, and may not be charged');
    expect(rendered).not.toContain('modeled at $250 per week until actual quotes replace it');
    expect(rendered).toContain('Cargo and auto liability are included in Carrier margin');
  });

  it('INS-POS-BASELINE-UNCHANGED-NEGATIVE: with no positive election the baseline modeling paragraph is unchanged', () => {
    const baseline = 'If using the program baseline, the contractor-elected physical damage/bobtail/occupational accident package is modeled at $250 per week until actual quotes replace it.';
    const sections = populateTemplateSections(
      [{ heading: '3. Baseline insurance deduction', body: baseline }],
      basePayload(),
      'insurance-elections-certificates'
    );
    expect(sections[0]!.body).toContain('modeled at $250 per week until actual quotes replace it');
  });

  it('INS-POS-TP007-POSITIVE: deduction line renders exact sum of signed election costs — never a management input', () => {
    const line = 'physical damage / bobtail / occupational accident package: $[250 modeling placeholder] weekly or actual policy cost';
    const sections = populateTemplateSections(
      [{ heading: 'Deductions', body: line }],
      positivePayload(),
      'carrier-lease-compensation-addendum'
    );
    // 18500 + 4200 + 3800 = 26500 cents = $265.00
    expect(sections[0]!.body).toContain('$265.00 weekly — exact sum of signed affirmative election line costs');
    expect(sections[0]!.body).not.toContain('[250 modeling placeholder]');
  });

  it('INS-POS-TP007-NEGATIVE: with no elections the deduction line renders exact zero — unchanged regression', () => {
    const line = 'physical damage / bobtail / occupational accident package: $[250 modeling placeholder] weekly or actual policy cost';
    const sections = populateTemplateSections(
      [{ heading: 'Deductions', body: line }],
      basePayload(),
      'carrier-lease-compensation-addendum'
    );
    expect(sections[0]!.body).toContain('$0.00 weekly — no affirmative contractor election recorded; no deduction applies');
  });

  it('INS-POS-NEVER-FABRICATES: elected line without facts leaves the bracket visible at render layer (defense in depth)', () => {
    // validation refuses this payload upstream; the render layer invariant is defense-in-depth
    const sections = populateTemplateSections(
      [{ heading: '2. Elections', body: INSURANCE_TEMPLATE_LINES.join(String.fromCharCode(10)) }],
      basePayload({
        insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false }
      }),
      'insurance-elections-certificates'
    );
    const rendered = sections[0]!.body;
    expect(rendered).toContain('- Physical damage: [elected / declined / independently provided]');
    expect(rendered).not.toContain('Weekly cost: $0.00');
  });
});
