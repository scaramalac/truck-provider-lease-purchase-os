import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeSyntheticSigningAction, prepareSyntheticSigningPackageAction } from '@/lib/actions/legal-workflow';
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
    ['current affirmative electronic signature consent and intent are required before creating a signing envelope', 'contractor-consent-required']
  ])('redirects controlled prepare failure %s to an operator-visible error instead of crashing', async (databaseMessage, code) => {
    mocks.withDbContext.mockRejectedValue(new Error(databaseMessage));
    await expect(prepareSyntheticSigningPackageAction(form({ workflowInstanceId, syntheticReadinessAcknowledgment: 'on' })))
      .rejects.toThrow(`redirect:/legal-workflows/${workflowInstanceId}?signing_error=${code}`);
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
    expect(signingOperatorMessage('unexpected-database-error')).toBeNull();
    expect(signingOperatorMessage('toString')).toBeNull();
    expect(signingOperatorMessage(undefined)).toBeNull();
  });
});
