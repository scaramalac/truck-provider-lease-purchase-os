import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  CONTRACT_FIELD_DICTIONARY,
  validateContractTransactionPayload
} from '@/lib/contracts/field-dictionary';
import { populateTemplateSections, money } from '@/lib/contracts/rendering';
import { resolveLegalChecklist, type LegalManifest, type LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';
import manifestJson from '@/legal-package/phase11-legal-document-manifest.json';
import { allocateLevelPayment, purchaseScheduleSummary } from '@/lib/lifecycle';
import { basePayload } from './base-payload';

const manifest = manifestJson as unknown as LegalManifest;

// Spec section 6.1: probe identifiers must remain stable so Compliance can compare
// before/after output mechanically. Every test title in this file embeds the exact
// spec probe identifier it implements. Do not rename tests without updating the spec.

function acceleratedFacts(overrides: Partial<LegalTransactionFacts> = {}): LegalTransactionFacts {
  return {
    contractorType: 'independent_contractor',
    driverStructure: 'single_driver',
    programCode: 'B_STANDARD',
    jurisdiction: 'Illinois',
    equipmentTransactionPresent: true,
    equipmentOwnershipStructure: 'third_party_financed_tractor',
    equipmentFinancingProviderType: 'independent_financing_provider',
    equipmentTransactionType: 'lease_purchase',
    ownershipPath: 'accelerated_lease_purchase',
    walkawaySelected: false,
    maintenanceReserveRequired: true,
    tireReserveRequired: true,
    securityEscrowRequired: false,
    optionalServiceSlugs: [],
    ...overrides
  };
}

function applicableSlugs(facts: LegalTransactionFacts): string[] {
  return resolveLegalChecklist(manifest, facts).documents
    .filter((entry) => entry.applicabilityStatus === 'applicable')
    .map((entry) => entry.slug);
}

describe('spec probe identifiers — stable acceptance oracle (spec section 6.1)', () => {
  it('APPLY-1: accelerated-ownership applicability resolves the canonical document set', () => {
    const slugs = applicableSlugs(acceleratedFacts());
    expect(slugs).toContain('equipment-schedule');
    expect(slugs).toContain('equipment-purchase-agreement');
    expect(slugs).not.toContain('walk-away-lease-option-addendum');
    for (const slug of slugs) expect(slug).not.toMatch(/^internal-/);
  });

  it('APPLY-C1-WALK: walk-away selection separates ownership artifacts from the lease set', () => {
    const slugs = applicableSlugs(acceleratedFacts({
      ownershipPath: 'walkaway_lease',
      equipmentTransactionType: 'lease',
      walkawaySelected: true
    }));
    expect(slugs).toContain('walk-away-lease-option-addendum');
    expect(slugs).not.toContain('equipment-purchase-agreement');
    // the financing disclosure remains applicable for financed walk-away leases — it renders
    // the no-ownership negation (probed in WALK-1 below); the spec oracle is content-level:
    // no purchase-price, residual, financing-charge, or ownership representations.
  });

  it('UI-C1-NO-DEFAULTS: contractor-facing election controls ship with no pre-selected state', () => {
    const candidates = [
      path.join(process.cwd(), 'app', 'portal', 'agreements', 'page.tsx'),
      ...fs.readdirSync(path.join(process.cwd(), 'components'))
        .filter((name) => /financing|election/i.test(name))
        .map((name) => path.join(process.cwd(), 'components', name))
    ].filter((candidate) => fs.existsSync(candidate));
    expect(candidates.length).toBeGreaterThan(0);
    for (const file of candidates) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source).not.toMatch(/defaultChecked/);
      expect(source).not.toMatch(/checked=\{true\}/);
      // bare `checked` without a binding is hard-checked JSX state — never acceptable on election controls
      expect(source).not.toMatch(/<input[^>]*\schecked[\s=>]/);
    }
  });

  it('FIN-1: validation hard-fails any nonzero financing-charge, rate, or residual input', () => {
    expect(validateContractTransactionPayload(basePayload())).toEqual([]);
    const withCharge = { ...basePayload(), financingChargeCents: 1 };
    expect(validateContractTransactionPayload(withCharge).join('\n')).toMatch(/financing.?charge/i);
    const withRate = { ...basePayload(), nominalAnnualFinancingRatePercent: 0.01 };
    expect(validateContractTransactionPayload(withRate).join('\n')).toMatch(/financing rate|annual/i);
    const withResidual = { ...basePayload(), residualAmountCents: 1 };
    expect(validateContractTransactionPayload(withResidual).join('\n')).toMatch(/residual/i);
  });

  it('MARKUP-1: the field dictionary binds acquisition economics to evidence requirements', () => {
    const keys = CONTRACT_FIELD_DICTIONARY.map((entry) => entry.key);
    for (const key of ['documentedVehiclePurchaseCostCents', 'documentedReconditioningCostCents', 'vehiclePurchaseEvidence', 'reconditioningEvidence', 'valuationEvidence']) {
      expect(keys).toContain(key);
    }
    const purchaseCost = CONTRACT_FIELD_DICTIONARY.find((entry) => entry.key === 'documentedVehiclePurchaseCostCents');
    expect(purchaseCost?.validation).toMatch(/evidence/i);
    expect(purchaseCost?.validation).toMatch(/valuation-fallback price forbidden/i);
  });

  it('MARKUP-2: F-ACC exact economics render as visible itemized lines and evidence gaps hard-fail', () => {
    // F-ACC: documented acquisition basis exactly $54,080.00 (purchase $51,080.00 + reconditioning $3,000.00);
    // markup exactly 25 percent = $13,520.00; cash price exactly $67,600.00.
    const payload = basePayload({
      weeklyPaymentCents: 65000,
      documentedVehiclePurchaseCostCents: 5108000,
      documentedReconditioningCostCents: 300000
    });
    expect(validateContractTransactionPayload(payload)).toEqual([]);
    const econ = payload.acceleratedOwnershipEconomics!;
    expect(econ.acquisitionCostBasisCents).toBe(5408000);
    expect(econ.markupAmountCents).toBe(1352000);
    expect(econ.cashPriceCents).toBe(6760000);
    expect(econ.markupAmountCents * 4).toBe(econ.acquisitionCostBasisCents);

    const templateBody = [
      'Agreed cash value: $[____] within the program range of $30,000–$70,000.',
      '',
      'Lessor acquisition cost: $[____] — mandatory pre-signing disclosure to Contractor, never omitted or left blank. Markup or margin over acquisition cost: $[____], stated as a distinct visible line item.'
    ].join('\n');
    const rendered = populateTemplateSections([{ heading: 'Economics', body: templateBody }], payload, 'equipment-schedule');
    expect(rendered.length).toBeGreaterThanOrEqual(1);
    const economicsRenderedBody = rendered[0]!.body;
    expect(economicsRenderedBody).toContain(money(6760000));
    expect(economicsRenderedBody).toContain(money(5408000));
    expect(economicsRenderedBody).toContain(money(1352000));
    expect(economicsRenderedBody).not.toContain('[____]');

    const missingEvidence = { ...payload, vehiclePurchaseEvidence: undefined as never };
    expect(validateContractTransactionPayload(missingEvidence).length).toBeGreaterThan(0);
  });

  it('STARTUP-1: startup deferral other than the canonical two-week constant is rejected', () => {
    const twoWeeks = { ...basePayload(), startupDeferralWeeks: 2 };
    expect(validateContractTransactionPayload(twoWeeks).filter((error) => /deferral/i.test(error))).toEqual([]);
    // canonical program term: exactly two deferred startup payments — no other value is valid
    for (const weeks of [1, 3, 8, 9]) {
      const invalid = { ...basePayload(), startupDeferralWeeks: weeks };
      const errors = validateContractTransactionPayload(invalid);
      expect(errors.join('\n'), `deferral ${weeks} weeks`).toMatch(/deferral/i);
    }
  });

  it('WALK-1: walk-away inputs reject purchase representations and render no ownership economics', () => {
    const walkaway = basePayload({ transactionType: 'walkaway_lease' });
    expect(walkaway.walkawayStructure).toBe('no_purchase_right');
    expect(validateContractTransactionPayload(walkaway)).toEqual([]);

    for (const key of ['purchasePriceCents', 'residualAmountCents', 'financingChargeCents'] as const) {
      const contaminated = { ...walkaway, [key]: 1000 };
      expect(validateContractTransactionPayload(contaminated).length, key).toBeGreaterThan(0);
    }

    // spec-exact contaminated fixture: purchase price $45,000, residual $1, ownership-completion type
    const contaminated = { ...walkaway, purchasePriceCents: 4500000, residualAmountCents: 100, purchaseOptionType: 'ownership_completion' as never };
    expect(validateContractTransactionPayload(contaminated).length).toBeGreaterThanOrEqual(3);

    const templateBody = 'Lessor acquisition cost, if required for review: $[____]';
    const rendered = populateTemplateSections([{ heading: 'Review', body: templateBody }], walkaway, 'equipment-purchase-financial-disclosure');
    expect(rendered.length).toBeGreaterThanOrEqual(1);
    const renderedBody = rendered[0]!.body;
    expect(renderedBody).toMatch(/no purchase right/);
    expect(renderedBody).not.toMatch(/\$[\d,]+\.\d\d/);
    expect(renderedBody).not.toContain('[____]');
    expect(renderedBody).not.toMatch(/months months/);

    // cost disclosure: no total-cost-to-own dollar representation for walk-away — the entire
    // line resolves to the no-ownership negation (end-to-end zero-blank generation is pinned
    // separately in UNRESOLVED-1; this pins the walk-away content-level oracle)
    const costLine = 'Total cost to own, including purchase option and $0 prepayment penalty: $[____].';
    const costRendered = populateTemplateSections([{ heading: 'Cost', body: costLine }], walkaway, 'equipment-schedule');
    expect(costRendered.length).toBeGreaterThanOrEqual(1);
    const costRenderedBody = costRendered[0]!.body;
    expect(costRenderedBody).toMatch(/no purchase right/);
    expect(costRenderedBody).not.toMatch(/\$[\d,]+\.\d\d/);
    expect(costRenderedBody).not.toContain('[____]');

    // separate-purchase-option variant missing exact schedule identity/version/hash fails closed
    const separateMissing = { ...walkaway, walkawayStructure: 'separate_purchase_option' as const };
    expect(validateContractTransactionPayload(separateMissing).join('\n')).toMatch(/separate_purchase_option structure requires/);
  });

  it('REL-H0-IN-HOUSE: in-house Equipment Group financing cannot be represented as independent', () => {
    const inhouse = basePayload({
      financingProviderType: 'equipment_group_in_house',
      lessorIndependenceConfirmed: false,
      lessorLegalName: 'Equipment Group LLC',
      relatedPartyRelationshipSummary: 'Equipment Group LLC is the in-house financing affiliate of the carrier group; common ownership documented.'
    });
    expect(validateContractTransactionPayload(inhouse)).toEqual([]);

    const misrepresented = { ...inhouse, lessorIndependenceConfirmed: true };
    expect(validateContractTransactionPayload(misrepresented).join('\n')).toMatch(/must not be represented as independent/i);

    const labeledIndependent = { ...basePayload(), lessorLegalName: 'Equipment Group LLC' };
    expect(validateContractTransactionPayload(labeledIndependent).join('\n')).toMatch(/must not be labeled as an independent financing provider/i);
  });

  it('PURCH-1: after all 104 canonical payments remaining obligation is exactly zero and fullyPaid is true', () => {
    // F-ACC canonical economics through the real installment/summary machinery.
    const payload = basePayload({ weeklyPaymentCents: 65000 });
    const econ = payload.acceleratedOwnershipEconomics!;
    expect(econ.cashPriceCents).toBe(6760000);
    const schedule = {
      agreedEquipmentValueCents: econ.cashPriceCents,
      initialPaymentCents: 0,
      weeklyPaymentCents: 65000,
      termWeeks: 104,
      deferredPaymentWeeks: 2,
      financingChargeCents: 0,
      purchaseOptionCents: 0,
      residualObligationCents: 0
    };
    const installments = allocateLevelPayment(schedule);
    expect(installments).toHaveLength(104);
    expect(installments.reduce((sum, row) => sum + row.principalCents, 0)).toBe(6760000);
    expect(installments.reduce((sum, row) => sum + row.financingChargeCents, 0)).toBe(0);
    expect(installments.every((row) => row.principalCents === 65000)).toBe(true);

    const payments = installments.map((row) => ({ amountCents: row.scheduledAmountCents, principalCents: row.principalCents, interestCents: 0, feeCents: 0 }));
    const summary = purchaseScheduleSummary(schedule, payments);
    expect(summary.remainingPrincipal).toBe(0);
    expect(summary.remainingContractualObligation).toBe(0);
    expect(summary.fullyPaid).toBe(true);
    expect(schedule.purchaseOptionCents).toBe(0);
    expect(schedule.residualObligationCents).toBe(0);
    expect(payload.residualAmountCents).toBe(0);
    expect(payload.financingChargeCents).toBe(0);
  });
});
