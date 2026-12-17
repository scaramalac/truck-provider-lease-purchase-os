import { beforeEach, describe, expect, it, vi } from 'vitest';
import { approveGeneratedDocumentForPresentationAction, completeSyntheticSigningAction, prepareSyntheticSigningPackageAction } from '@/lib/actions/legal-workflow';
import { signingOperatorMessage } from '@/lib/legal-workflow/signing-action-errors';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  requireContractorContext: vi.fn(),
  withDbContext: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission,
  requireContractorContext: mocks.requireContractorContext
}));

vi.mock('@/lib/db', () => ({
  withDbContext: mocks.withDbContext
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
  createNonproductionSignatureEnvelope: vi.fn(),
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
const embeddedSigningSessionId = '22222222-2222-4222-8222-222222222222';

describe('controlled signing action errors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({
      organizationId: 'org-1',
      session: { userId: 'user-1', fullName: 'Synthetic Manager', email: 'manager@example.invalid' }
    });
    mocks.requireContractorContext.mockResolvedValue({
      organizationId: 'org-1',
      contractorId: 'contractor-1',
      session: { userId: 'user-1' }
    });
  });

  it.each([
    ['no generated transaction-specific signature-ready documents exist for this workflow', 'no-signature-ready-documents'],
    ['current affirmative electronic signature consent and intent are required before creating a signing envelope', 'contractor-consent-required'],
    ['material unresolved generated-document fields hard-block signing preparation: equipment-schedule: acquisition cost blank', 'material-unresolved-fields'],
    ['artifact-hash-bound presentation approval evidence is required before signing readiness: TP-LP-003/lease-purchase-agreement', 'presentation-approval-required'],
    ['signature-ready generated documents reference missing package assembly evidence', 'canonical-artifact-verification-failed'],
    ['synthetic package manifest canonical evidence does not match the locked payload/authoritative artifacts: financing_election_artifact_sha256', 'canonical-artifact-verification-failed']
  ])('redirects controlled prepare failure %s to an operator-visible error instead of crashing', async (databaseMessage, code) => {
    mocks.withDbContext.mockRejectedValue(new Error(databaseMessage));
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(`redirect:/legal-workflows/${workflowInstanceId}?signing_error=${code}`);
  });


  it('approves an exact generated document for presentation only after separate business and counsel attestations', async () => {
    const calls: Array<{ sql: string; params: unknown[] | undefined }> = [];
    mocks.withDbContext.mockImplementation(async (_context: unknown, fn: (db: { query: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }> }) => Promise<unknown>) => fn({
      query: async (sql: string, params?: unknown[]) => {
        calls.push({ sql, params });
        if (sql.includes('from legal_required_document_instances rdi')) return { rows: [{
          id: '33333333-3333-4333-8333-333333333333',
          state: 'awaiting_internal_approval',
          execution_blocked: false,
          blocking_exceptions: [],
          generated_document_id: '44444444-4444-4444-8444-444444444444',
          document_identifier: 'TP-LP-003',
          slug: 'master-independent-contractor-operating-agreement',
          unresolved_fields: [{ classification: 'future_event_or_signature_completion', line: 'Signature: [____]' }],
          html_sha256: 'a'.repeat(64),
          template_snapshot_id: '55555555-5555-4555-8555-555555555555'
        }] };
        return { rows: [] };
      }
    }));

    await expect(approveGeneratedDocumentForPresentationAction(form({
      workflowInstanceId,
      requiredDocumentInstanceId: '33333333-3333-4333-8333-333333333333',
      returnPath: `/legal-workflows/${workflowInstanceId}`,
      businessPresentationApproval: 'on',
      counselPresentationApproval: 'on'
    }))).rejects.toThrow(`redirect:/legal-workflows/${workflowInstanceId}`);

    expect(calls.some((call) => call.sql.includes("set state='approved_for_presentation'"))).toBe(true);
    const approvalRow = calls.find((call) => call.sql.includes('insert into generated_document_presentation_approvals'));
    expect(approvalRow).toBeTruthy();
    expect(approvalRow?.params?.[5]).toBe('a'.repeat(64));
    expect(String(approvalRow?.params?.[7])).toContain('preSigningMaterialCount');
    const approvalEvent = calls.find((call) => call.sql.includes("'generated_document_approved_for_presentation'"));
    expect(approvalEvent).toBeTruthy();
    expect(String(approvalEvent?.params?.[4])).toContain('"businessPresentationApproval":true');
    expect(String(approvalEvent?.params?.[4])).toContain('"counselPresentationApproval":true');
    expect(String(approvalEvent?.params?.[4])).toContain(`"generatedHtmlSha256":"${'a'.repeat(64)}"`);
  });

  it('hard-blocks presentation approval when a pre-signing material blank remains', async () => {
    mocks.withDbContext.mockImplementation(async (_context: unknown, fn: (db: { query: (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }> }) => Promise<unknown>) => fn({
      query: async (sql: string) => {
        if (sql.includes('from legal_required_document_instances rdi')) return { rows: [{
          id: '33333333-3333-4333-8333-333333333333',
          state: 'awaiting_internal_approval',
          execution_blocked: false,
          blocking_exceptions: [],
          generated_document_id: '44444444-4444-4444-8444-444444444444',
          document_identifier: 'TP-LP-003',
          slug: 'master-independent-contractor-operating-agreement',
          unresolved_fields: [{ classification: 'pre_signing_material', line: 'Cash price: $[____]' }],
          html_sha256: 'a'.repeat(64),
          template_snapshot_id: '55555555-5555-4555-8555-555555555555'
        }] };
        return { rows: [] };
      }
    }));

    await expect(approveGeneratedDocumentForPresentationAction(form({
      workflowInstanceId,
      requiredDocumentInstanceId: '33333333-3333-4333-8333-333333333333',
      returnPath: `/legal-workflows/${workflowInstanceId}`,
      businessPresentationApproval: 'on',
      counselPresentationApproval: 'on'
    }))).rejects.toThrow('material unresolved generated-document fields block presentation approval');
  });

  it('requires both presentation attestations before touching the database', async () => {
    await expect(approveGeneratedDocumentForPresentationAction(form({
      workflowInstanceId,
      requiredDocumentInstanceId: '33333333-3333-4333-8333-333333333333',
      returnPath: `/legal-workflows/${workflowInstanceId}`,
      businessPresentationApproval: 'on'
    }))).rejects.toThrow('counsel presentation approval attestation is required');
    expect(mocks.withDbContext).not.toHaveBeenCalled();
  });

  it('rethrows unexpected prepare failures', async () => {
    mocks.withDbContext.mockRejectedValue(new Error('database exploded'));
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow('database exploded');
  });

  it('redirects the exact typed-name completion mismatch back to the active signing session', async () => {
    mocks.withDbContext.mockRejectedValue(new Error('typed legal name does not match the package-specific intent evidence'));
    await expect(completeSyntheticSigningAction(form({ embeddedSigningSessionId, typedLegalName: 'Wrong Legal Name', signatureIntent: 'on', identityAssertion: 'on' })))
      .rejects.toThrow(`redirect:/portal/agreements/sign/${embeddedSigningSessionId}?signing_error=typed-name-mismatch`);
  });

  it('rethrows unexpected completion failures', async () => {
    mocks.withDbContext.mockRejectedValue(new Error('database exploded'));
    await expect(completeSyntheticSigningAction(form({ embeddedSigningSessionId, typedLegalName: 'Synthetic Contractor Signer', signatureIntent: 'on', identityAssertion: 'on' })))
      .rejects.toThrow('database exploded');
  });

  it('renders only approved operator messages for known controlled error codes', () => {
    expect(signingOperatorMessage('no-signature-ready-documents')).toContain('generate the transaction-specific signature-ready documents first');
    expect(signingOperatorMessage('contractor-consent-required')).toContain('contractor must first grant current affirmative electronic signature consent');
    expect(signingOperatorMessage('typed-name-mismatch')).toContain('typed legal name must exactly match');
    expect(signingOperatorMessage('material-unresolved-fields')).toContain('material unresolved generated-document fields hard-block signing');
    expect(signingOperatorMessage('unexpected-database-error')).toBeNull();
    expect(signingOperatorMessage('toString')).toBeNull();
    expect(signingOperatorMessage(undefined)).toBeNull();
  });
});
