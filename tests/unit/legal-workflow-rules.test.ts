import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { evaluateDocumentApplicability, resolveLegalChecklist, type LegalManifest, type LegalTransactionFacts } from '@/lib/legal-workflow/rules-engine';

const manifest = JSON.parse(fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8')) as LegalManifest;

const completeFacts: LegalTransactionFacts = {
  contractorType: 'independent_contractor',
  contractorEntityType: 'business_entity',
  driverStructure: 'single_driver',
  programCode: 'B_STANDARD',
  jurisdiction: 'Illinois',
  equipmentTransactionPresent: true,
  equipmentOwnershipStructure: 'equipment_group_financed_tractor',
  equipmentTransactionType: 'financed_purchase',
  ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false,
  maintenanceReserveRequired: true,
  tireReserveRequired: true,
  securityEscrowRequired: false,
  optionalServiceSlugs: [],
  triggerEvents: []
};

function item(resolution: ReturnType<typeof resolveLegalChecklist>, documentId: string) {
  const found = resolution.documents.find((document) => document.documentId === documentId);
  expect(found, documentId).toBeDefined();
  return found!;
}

describe('Phase 11 deterministic legal rules engine', () => {
  it('resolves the four approved compensation structures without inventing rejected structures', () => {
    for (const programCode of ['A_OWNER', 'B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'] as const) {
      const resolution = resolveLegalChecklist(manifest, { ...completeFacts, programCode });
      const trailer = item(resolution, 'TP-LP-013');
      if (programCode === 'A_OWNER') expect(trailer.requiredStatus).toBe('not_applicable');
      else expect(trailer.requiredStatus).toBe('conditionally_required');
      expect(item(resolution, 'TP-LP-031').requiredStatus).toBe('required');
    }
  });

  it('separates contractor-owned equipment from financed-equipment documents', () => {
    const contractorOwned = resolveLegalChecklist(manifest, {
      ...completeFacts,
      programCode: 'A_OWNER',
      equipmentTransactionPresent: false,
      equipmentOwnershipStructure: 'contractor_owned_tractor',
      equipmentTransactionType: undefined,
      ownershipPath: 'none'
    });
    expect(item(contractorOwned, 'TP-LP-003').requiredStatus).toBe('not_applicable');
    expect(item(contractorOwned, 'TP-LP-024').requiredStatus).toBe('not_applicable');
    expect(item(contractorOwned, 'TP-LP-039').requiredStatus).toBe('not_applicable');

    const financed = resolveLegalChecklist(manifest, completeFacts);
    expect(item(financed, 'TP-LP-003').requiredStatus).toBe('conditionally_required');
    expect(item(financed, 'TP-LP-024').requiredStatus).toBe('conditionally_required');
    expect(item(financed, 'TP-LP-039').requiredStatus).toBe('conditionally_required');
  });

  it('requires authoritative missing facts instead of silently skipping conditional documents', () => {
    const resolution = resolveLegalChecklist(manifest, {
      contractorType: 'independent_contractor',
      triggerEvents: []
    });
    expect(item(resolution, 'TP-LP-013').requiredStatus).toBe('awaiting_information');
    expect(item(resolution, 'TP-LP-013').missingFacts).toContain('programCode');
    expect(item(resolution, 'TP-LP-008').missingFacts).toContain('maintenanceReserveRequired');
    expect(resolution.activationBlocked).toBe(true);
  });

  it('applies optional service documents only when the covered service is actually elected', () => {
    const withoutServices = resolveLegalChecklist(manifest, completeFacts);
    expect(item(withoutServices, 'TP-LP-033').requiredStatus).toBe('not_applicable');
    const withIfta = resolveLegalChecklist(manifest, { ...completeFacts, optionalServiceSlugs: ['ifta_administration'] });
    expect(item(withIfta, 'TP-LP-033').requiredStatus).toBe('optional');
    expect(item(withIfta, 'TP-LP-037').requiredStatus).toBe('conditionally_required');
  });

  it('keeps internal policies internal and incident/exit forms event-driven', () => {
    const resolution = resolveLegalChecklist(manifest, completeFacts);
    expect(item(resolution, 'TP-LP-025').requiredStatus).toBe('internal_only');
    expect(item(resolution, 'TP-LP-035').requiredStatus).toBe('not_applicable');
    expect(item(resolution, 'TP-LP-035').applicabilityReason).toContain('NOT USED');
    expect(item(resolution, 'TP-LP-047').requiredStatus).toBe('not_applicable');
    expect(item(resolution, 'TP-LP-016').requiredStatus).toBe('not_yet_applicable');
    expect(item(resolution, 'TP-LP-017').requiredStatus).toBe('not_yet_applicable');

    const withEvents = resolveLegalChecklist(manifest, { ...completeFacts, triggerEvents: ['cargo_or_property_damage_claim', 'voluntary_or_walkaway_exit'] });
    expect(item(withEvents, 'TP-LP-016').requiredStatus).toBe('conditionally_required');
    expect(item(withEvents, 'TP-LP-017').requiredStatus).toBe('conditionally_required');
  });



  it('keeps security escrow informational reference-only even if legacy noncanonical facts assert it', () => {
    const resolution = resolveLegalChecklist(manifest, { ...completeFacts, securityEscrowRequired: true });
    expect(item(resolution, 'TP-LP-010').requiredStatus).toBe('informational');
    expect(item(resolution, 'TP-LP-010').applicabilityStatus).toBe('applicable');
    expect(item(resolution, 'TP-LP-010').signatureRequirement).toBe('not_applicable');
    expect(item(resolution, 'TP-LP-010').applicabilityReason).toContain('NOT USED');
    expect(item(resolution, 'TP-LP-010').applicabilityReason).toContain('reference-only');
  });

  it('blocks contradictory equipment facts instead of bypassing population restrictions', () => {
    const contradictory = resolveLegalChecklist(manifest, {
      ...completeFacts,
      programCode: 'A_OWNER',
      equipmentTransactionPresent: false,
      equipmentOwnershipStructure: 'contractor_owned_tractor',
      equipmentTransactionType: 'purchase',
      ownershipPath: 'none'
    });
    expect(item(contradictory, 'TP-LP-038').requiredStatus).toBe('awaiting_information');
    expect(item(contradictory, 'TP-LP-038').applicabilityReason).toContain('contradictory authoritative facts');

    const contractorOwnedPurchase = resolveLegalChecklist(manifest, {
      ...completeFacts,
      programCode: 'A_OWNER',
      equipmentOwnershipStructure: 'contractor_owned_tractor',
      equipmentTransactionType: 'purchase',
      ownershipPath: 'equipment_purchase'
    });
    expect(item(contractorOwnedPurchase, 'TP-LP-038').requiredStatus).toBe('not_applicable');
    expect(item(contractorOwnedPurchase, 'TP-LP-038').applicabilityReason).toContain('outside the rule population');
  });

  it('preserves execution blockers and missing workflow document gaps', () => {
    const resolution = resolveLegalChecklist(manifest, completeFacts);
    expect(resolution.activationBlocked).toBe(true);
    expect(resolution.workflowBlockers.map((blocker) => blocker.blockerId)).toEqual(expect.arrayContaining(['GAP-APPLICATION-001','GAP-PRIVACY-001','GAP-ECOMM-001','GAP-ESIGN-001','GAP-SCREENING-001']));
    for (const document of resolution.documents.filter((entry) => entry.requiredStatus === 'required' || entry.requiredStatus === 'conditionally_required')) {
      expect(document.executionBlocked).toBe(true);
      expect(document.blockingExceptions).toContain('licensed_counsel_review_required');
    }
  });

  it('is deterministic for identical facts and changes when authoritative facts change', () => {
    const first = resolveLegalChecklist(manifest, completeFacts);
    const second = resolveLegalChecklist(manifest, completeFacts);
    expect(second.resolutionHash).toBe(first.resolutionHash);
    const changed = resolveLegalChecklist(manifest, { ...completeFacts, programCode: 'D_INCLUSIVE' });
    expect(changed.resolutionHash).not.toBe(first.resolutionHash);
  });

  it('keeps Indiana relocation governance not-applicable even when a legacy trigger is supplied', () => {
    const resolution = resolveLegalChecklist(manifest, { ...completeFacts, triggerEvents: ['indiana_relocation_review'] });
    expect(item(resolution, 'TP-LP-035').requiredStatus).toBe('not_applicable');
    expect(item(resolution, 'TP-LP-047').requiredStatus).toBe('not_applicable');
  });

  it('directly evaluates missing contractor type as awaiting information', () => {
    const rule = manifest.documents.find((document) => document.documentId === 'TP-LP-001')!.applicabilityRule;
    expect(evaluateDocumentApplicability(rule, {}).status).toBe('awaiting_information');
  });
});
