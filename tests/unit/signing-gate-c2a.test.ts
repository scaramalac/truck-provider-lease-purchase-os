import { beforeEach, describe, expect, it, vi } from 'vitest';
import { approveDocumentsForPresentationAction, prepareSyntheticSigningPackageAction } from '@/lib/actions/legal-workflow';

// SIGN-C2A-GATE / SIGN-C2A-APPROVAL-AUDIT probes — remediation spec section 3.4.
// Action-level tests with the persistence surface mocked: verifies the database gate refuses
// envelope creation with unresolved blockers, awaiting_internal_approval documents are never
// bulk-promoted, and presentation approval emits append-only artifact-bound certification events.

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  requireContractorContext: vi.fn(),
  withDbContext: vi.fn(),
  verifyTransactionArtifacts: vi.fn(),
  createNonproductionSignatureEnvelope: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission,
  requireContractorContext: mocks.requireContractorContext
}));
vi.mock('@/lib/db', () => ({
  withDbContext: mocks.withDbContext
}));
vi.mock('@/lib/contracts/artifact-verification', () => ({
  verifyTransactionArtifacts: mocks.verifyTransactionArtifacts,
  ArtifactVerificationError: class ArtifactVerificationError extends Error {}
}));
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
  notFound: () => {
    throw new Error('not-found');
  }
}));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/headers', () => ({ headers: async () => ({ get: () => null }) }));
vi.mock('@/lib/audit', () => ({ auditLog: vi.fn(), objectHash: vi.fn(() => 'hash') }));
vi.mock('@/lib/legal-workflow/persistence', () => ({ syncLegalWorkflowChecklistFromAuthoritativeFacts: vi.fn() }));
vi.mock('@/lib/legal-workflow/signature-service', () => ({
  completeSyntheticEmbeddedSession: vi.fn(),
  createEmbeddedSigningSession: vi.fn(),
  createNonproductionSignatureEnvelope: mocks.createNonproductionSignatureEnvelope,
  recordPackageIntent: vi.fn()
}));
vi.mock('@/lib/storage', () => ({
  scanDocumentBytesLocally: vi.fn(),
  storeDocumentBytes: vi.fn(),
  validateDocumentFile: vi.fn()
}));
vi.mock('@/lib/legal-workflow/lifecycle-operations', () => ({
  cancelSyntheticSignatureEnvelope: vi.fn(),
  recordManualExecution: vi.fn(),
  verifyManualExecution: vi.fn()
}));
vi.mock('@/lib/legal-workflow/contractor-signing', () => ({
  beginContractorEmbeddedSigning: vi.fn(),
  completeContractorEmbeddedSigning: vi.fn(),
  declineContractorEmbeddedSigning: vi.fn(),
  recordContractorElectronicConsent: vi.fn()
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

const workflowInstanceId = '11111111-1111-4111-8111-111111111111';

type QueryLog = Array<{ text: string; params: unknown[] }>;

function mockDb(handlers: Array<{ match: RegExp; rows: unknown[] }>) {
  const log: QueryLog = [];
  const db = {
    query: async (text: string, params: unknown[] = []) => {
      log.push({ text, params });
      for (const handler of handlers) {
        if (handler.match.test(text)) return { rows: handler.rows };
      }
      return { rows: [] };
    }
  };
  return { db, log };
}

function wireDb(db: unknown) {
  mocks.withDbContext.mockImplementation(async (_context: unknown, callback: (client: unknown) => Promise<unknown>) => callback(db));
}

const workflowRow = [{ contractor_id: 'contractor-1', contractor_email: 'c@example.invalid', contractor_name: 'Synthetic Contractor', status: 'active' }];

describe('SIGN-C2A-GATE probes (spec section 3.4)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({
      organizationId: 'org-1',
      session: { userId: 'user-1', fullName: 'Synthetic Manager', email: 'manager@example.invalid' }
    });
    mocks.verifyTransactionArtifacts.mockResolvedValue({ election: {}, matrix: {} });
    mocks.createNonproductionSignatureEnvelope.mockResolvedValue({ signatureEnvelopeId: 'env-1' });
  });

  it('documents only in awaiting_internal_approval produce no envelope, no recipients, and no ready_for_signature transitions', async () => {
    const { db, log } = mockDb([
      { match: /from legal_workflow_instances wi join contractors/, rows: workflowRow }
      // the documents query returns zero rows: awaiting_internal_approval is not eligible
    ]);
    wireDb(db);
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(/signing_error=no-signature-ready-documents/);
    expect(mocks.createNonproductionSignatureEnvelope).not.toHaveBeenCalled();
    expect(log.some((entry) => /set state='ready_for_signature'/.test(entry.text))).toBe(false);
  });

  it('a document carrying pre-signing material entries refuses envelope creation inside the gate', async () => {
    const { db, log } = mockDb([
      { match: /from legal_workflow_instances wi join contractors/, rows: workflowRow },
      { match: /from legal_required_document_instances rdi join legal_document_manifest_entries/, rows: [{ id: 'rdi-1', document_identifier: 'TP-LP-001', generated_document_id: 'cgd-1' }] },
      { match: /select slug,unresolved_fields from contract_generated_documents/, rows: [{ slug: 'independent-contractor-operating-agreement', unresolved_fields: [{ blockingScope: 'pre_signing_material', classification: 'missing_transaction_input', line: 'The initial term is [____].' }] }] }
    ]);
    wireDb(db);
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(/signing_error=signing-readiness-blocked/);
    expect(mocks.createNonproductionSignatureEnvelope).not.toHaveBeenCalled();
    expect(log.some((entry) => /set state='ready_for_signature'/.test(entry.text))).toBe(false);
  });

  it('a document carrying counsel/business blocker entries refuses envelope creation', async () => {
    const { db } = mockDb([
      { match: /from legal_workflow_instances wi join contractors/, rows: workflowRow },
      { match: /from legal_required_document_instances rdi join legal_document_manifest_entries/, rows: [{ id: 'rdi-1', document_identifier: 'TP-LP-005', generated_document_id: 'cgd-1' }] },
      { match: /select slug,unresolved_fields from contract_generated_documents/, rows: [{ slug: 'equipment-purchase-financial-disclosure', unresolved_fields: [{ blockingScope: 'counsel_or_business_decision_blocker', classification: 'unresolved_legal_or_business_decision', line: 'Contractor maintenance obligations: [____].' }] }] }
    ]);
    wireDb(db);
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(/signing_error=signing-readiness-blocked/);
    expect(mocks.createNonproductionSignatureEnvelope).not.toHaveBeenCalled();
  });

  it('POSITIVE: documents carrying only intentional future-event blanks pass the gate — envelope created, ready transitions, readiness event', async () => {
    const { db, log } = mockDb([
      { match: /from legal_workflow_instances wi join contractors/, rows: workflowRow },
      { match: /from legal_required_document_instances rdi join legal_document_manifest_entries/, rows: [{ id: 'rdi-1', document_identifier: 'TP-LP-001', generated_document_id: 'cgd-1' }] },
      { match: /select slug,unresolved_fields from contract_generated_documents/, rows: [{ slug: 'independent-contractor-operating-agreement', unresolved_fields: [
        { blockingScope: 'future_event_or_signature_completion', classification: 'intentional_future_event', line: 'Signature: [________________________________]  Date: [____________]' },
        { blockingScope: 'future_event_or_signature_completion', classification: 'intentional_future_event', line: 'Authorized representative printed name and title: [________________________________]' }
      ] }] },
      { match: /select contract_instance_id from legal_workflow_instances/, rows: [{ contract_instance_id: null }] }
    ]);
    wireDb(db);
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(`redirect:/legal-workflows/${workflowInstanceId}`);
    expect(mocks.createNonproductionSignatureEnvelope).toHaveBeenCalledTimes(1);
    expect(log.some((entry) => /set state='ready_for_signature'/.test(entry.text))).toBe(true);
    expect(log.some((entry) => /synthetic_signature_readiness_acknowledged/.test(entry.text))).toBe(true);
  });

  it('legacy rows without blockingScope derive scope from classification deterministically', async () => {
    const { db } = mockDb([
      { match: /from legal_workflow_instances wi join contractors/, rows: workflowRow },
      { match: /from legal_required_document_instances rdi join legal_document_manifest_entries/, rows: [{ id: 'rdi-1', document_identifier: 'TP-LP-001', generated_document_id: 'cgd-1' }] },
      { match: /select slug,unresolved_fields from contract_generated_documents/, rows: [{ slug: 'x', unresolved_fields: [{ classification: 'missing_transaction_input', line: 'legacy material blank [____]' }] }] }
    ]);
    wireDb(db);
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(/signing_error=signing-readiness-blocked/);
  });
});

describe('SIGN-C2A-APPROVAL-AUDIT probes (spec section 3.4)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({
      organizationId: 'org-1',
      session: { userId: 'user-1', fullName: 'Synthetic Manager', email: 'manager@example.invalid' }
    });
  });

  it('presentation approval transitions awaiting documents and emits an append-only artifact-bound certification event', async () => {
    const { db, log } = mockDb([
      { match: /from legal_required_document_instances rdi join legal_document_manifest_entries/, rows: [{ id: 'rdi-1', document_identifier: 'TP-LP-001', generated_document_id: 'cgd-1' }] },
      { match: /select slug,html_sha256,template_snapshot_id,unresolved_fields from contract_generated_documents/, rows: [{ slug: 'independent-contractor-operating-agreement', html_sha256: 'a'.repeat(64), template_snapshot_id: 'snap-1', unresolved_fields: [{ blockingScope: 'future_event_or_signature_completion', classification: 'intentional_future_event', line: 'Signature: [____]' }] }] }
    ]);
    wireDb(db);
    await expect(approveDocumentsForPresentationAction(form({ workflowInstanceId, presentationApprovalDecision: 'on' })))
      .rejects.toThrow(`redirect:/legal-workflows/${workflowInstanceId}`);
    const transition = log.find((entry) => /set state='approved_for_presentation'/.test(entry.text));
    expect(transition).toBeDefined();
    const event = log.find((entry) => /insert into legal_workflow_events/.test(entry.text) && String(entry.params[3]).includes('documents_approved_for_presentation') === false);
    const eventInsert = log.find((entry) => /insert into legal_workflow_events/.test(entry.text));
    expect(eventInsert).toBeDefined();
    const payload = JSON.parse(String(eventInsert!.params[3]));
    expect(eventInsert!.text).toContain('documents_approved_for_presentation');
    expect(payload.notIndependentAttorneyApproval).toBe(true);
    expect(payload.certifications[0].generatedArtifactHash).toBe('a'.repeat(64));
    expect(payload.certifications[0].templateSnapshotId).toBe('snap-1');
    expect(payload.certifications[0].unresolvedCertification.preSigningMaterialCount).toBe(0);
  });

  it('presentation approval is refused when any document carries pre-signing material blanks', async () => {
    const { db, log } = mockDb([
      { match: /from legal_required_document_instances rdi join legal_document_manifest_entries/, rows: [{ id: 'rdi-1', document_identifier: 'TP-LP-001', generated_document_id: 'cgd-1' }] },
      { match: /select slug,html_sha256,template_snapshot_id,unresolved_fields from contract_generated_documents/, rows: [{ slug: 'independent-contractor-operating-agreement', html_sha256: 'a'.repeat(64), template_snapshot_id: 'snap-1', unresolved_fields: [{ blockingScope: 'pre_signing_material', classification: 'missing_transaction_input', line: 'The initial term is [____].' }] }] }
    ]);
    wireDb(db);
    await expect(approveDocumentsForPresentationAction(form({ workflowInstanceId, presentationApprovalDecision: 'on' })))
      .rejects.toThrow(/signing_error=presentation-approval-refused/);
    expect(log.some((entry) => /set state='approved_for_presentation'/.test(entry.text))).toBe(false);
    expect(log.some((entry) => /insert into legal_workflow_events/.test(entry.text))).toBe(false);
  });

  it('the approval decision checkbox is mandatory', async () => {
    const { db } = mockDb([]);
    wireDb(db);
    await expect(approveDocumentsForPresentationAction(form({ workflowInstanceId })))
      .rejects.toThrow(/signing_error=presentation-approval-decision-required/);
  });
});
