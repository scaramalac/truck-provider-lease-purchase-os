import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

type Manifest = {
  lifecycleStages: string[];
  coverage: {
    inventoryDocumentCount: number;
    manifestDocumentCount: number;
    unassignedInventoryDocumentIds: string[];
    completeInventoryCoverage: boolean;
  };
  missingWorkflowDocumentTypes: Array<{ gapId: string; documentType: string; status: string; blockingEffect: string }>;
  documents: Array<{
    documentId: string;
    slug: string;
    lifecycleStage: string;
    requiredStatus: string;
    applicabilityRule: { ruleType: string; description: string };
    approvalStatus: { executionApproval: string; attorneyApproval: string };
    blockingExceptions: string[];
    dependencies: Array<{ referencedDocumentId: string | null; resolutionStatus: string }>;
  }>;
};

const manifest = JSON.parse(fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8')) as Manifest;
const inventory = JSON.parse(fs.readFileSync('legal-package/document-inventory.json', 'utf8')) as Array<{ document_id: string; slug: string }>;

describe('Phase 11 legal document manifest', () => {
  it('covers every document in the authoritative 47-document inventory exactly once', () => {
    expect(manifest.coverage.inventoryDocumentCount).toBe(47);
    expect(manifest.coverage.manifestDocumentCount).toBe(47);
    expect(manifest.coverage.completeInventoryCoverage).toBe(true);
    expect(manifest.coverage.unassignedInventoryDocumentIds).toEqual([]);
    expect(new Set(manifest.documents.map((document) => document.documentId)).size).toBe(47);
    expect(manifest.documents.map((document) => document.documentId).sort()).toEqual(inventory.map((document) => document.document_id).sort());
  });

  it('assigns every document a lifecycle stage, applicability rule and accountable purpose without inferring execution approval', () => {
    for (const document of manifest.documents) {
      expect(manifest.lifecycleStages).toContain(document.lifecycleStage);
      expect(document.applicabilityRule.ruleType.length).toBeGreaterThan(3);
      expect((document as { applicabilityConfidence?: string }).applicabilityConfidence).toContain('pending');
      expect(document.requiredStatus).toMatch(/mandatory|conditional|optional|informational|internal_only/);
      expect(document.approvalStatus.executionApproval).toBe('not_approved');
      expect(document.approvalStatus.attorneyApproval).toBe('pending');
    }
  });

  it('keeps missing application, privacy, electronic-consent and screening authorizations explicit and blocking', () => {
    const types = manifest.missingWorkflowDocumentTypes.map((gap) => gap.documentType);
    expect(types).toEqual(expect.arrayContaining([
      'contractor_application_and_business_entity_intake',
      'privacy_and_information_collection_disclosure',
      'electronic_communication_consent',
      'electronic_signature_consent_and_esign_disclosure',
      'screening_authorizations_fcra_psp_dppa_clearinghouse'
    ]));
    for (const gap of manifest.missingWorkflowDocumentTypes) {
      expect(gap.status).toBe('missing_from_current_inventory');
      expect(gap.blockingEffect).toContain('blocked');
    }
  });

  it('preserves legal approval blockers and flags unresolved dependency references', () => {
    for (const document of manifest.documents) {
      expect(document.blockingExceptions).toContain('licensed_counsel_review_required');
      for (const dependency of document.dependencies) {
        if (dependency.resolutionStatus === 'resolved_in_inventory') expect(dependency.referencedDocumentId).toMatch(/^TP-LP-/);
      }
    }
  });
});
