import { beforeEach, describe, expect, it, vi } from 'vitest';
import { electOptionalServiceAction, createAncillaryChargeEventAction, upsertAncillaryServiceAction } from '@/lib/actions/ancillary';
import { submitContractorDisputeAction } from '@/lib/actions/lifecycle';
import { submitPerformanceDisputeAction } from '@/lib/actions/performance';
import { beginSyntheticSigningAction } from '@/lib/actions/legal-workflow';
import { reverseSettlementAction } from '@/lib/actions/settlements';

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
  }
}));

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/headers', () => ({ headers: async () => ({ get: () => null }) }));
vi.mock('@/lib/auth/session', () => ({ getSessionTokenHash: vi.fn(async () => 'token-hash') }));
vi.mock('@/lib/audit', () => ({ auditLog: vi.fn(), objectHash: vi.fn(() => 'hash') }));
vi.mock('@/lib/evidence/approval-primitives', () => ({ recordApprovalEvent: vi.fn(async () => ({ id: 'approval-1', status: 'recorded' })), recordEvidenceReference: vi.fn(async () => ({ id: 'evidence-1' })) }));
vi.mock('@/lib/finance/ancillary', () => ({ calculateAncillaryServiceEconomics: vi.fn(() => ({})) }));
vi.mock('@/lib/ancillary/terms', () => ({
  ancillaryTermsCanonicalJson: vi.fn(() => '{}'),
  ancillaryTermsDisclosureHash: vi.fn(() => 'a'.repeat(64)),
  ancillaryTermsPayload: vi.fn(() => ({})),
  ancillaryTermsSourceFromDb: vi.fn(() => ({}))
}));
vi.mock('@/lib/ancillary/tax-deadline-notifications', () => ({ createTaxDeadlineNotification: vi.fn() }));
vi.mock('@/lib/lifecycle', () => ({ allocateLevelPayment: vi.fn(() => ({})) }));
vi.mock('@/lib/finance/equipment-group', () => ({ financingRateEquivalentPercent: vi.fn(() => 0) }));
vi.mock('@/lib/finance/equipment-group-accounting', () => ({ postEquipmentFinancingOriginationJournal: vi.fn() }));
vi.mock('@/lib/lifecycle/purchase-payments', () => ({ isIsoDateString: vi.fn(() => true), MAX_PURCHASE_PAYMENT_CENTS: 1, recordPurchasePayment: vi.fn() }));
vi.mock('@/lib/settlements', () => ({ addDaysIso: vi.fn((d: string) => d), calculateSettlement: vi.fn() }));
vi.mock('@/lib/canonical-json', () => ({ sha256Canonical: vi.fn(() => 'hash') }));
vi.mock('@/lib/performance/scoring', () => ({ performanceCategoryWeights: vi.fn(() => ({})) }));
vi.mock('@/lib/performance/policy-config', () => ({ assertSafePerformanceDataQualityRules: vi.fn(), validatePerformancePolicyConfiguration: vi.fn() }));
vi.mock('@/lib/legal-workflow/persistence', () => ({ syncLegalWorkflowChecklistFromAuthoritativeFacts: vi.fn() }));
vi.mock('@/lib/legal-workflow/signature-service', () => ({
  completeSyntheticEmbeddedSession: vi.fn(),
  createEmbeddedSigningSession: vi.fn(),
  createNonproductionSignatureEnvelope: vi.fn(),
  recordPackageIntent: vi.fn()
}));
vi.mock('@/lib/storage', () => ({ scanDocumentBytesLocally: vi.fn(), storeDocumentBytes: vi.fn(), validateDocumentFile: vi.fn() }));
vi.mock('@/lib/legal-workflow/lifecycle-operations', () => ({
  cancelSyntheticSignatureEnvelope: vi.fn(),
  recordManualExecution: vi.fn(),
  verifyManualExecution: vi.fn()
}));
vi.mock('@/lib/legal-workflow/contractor-signing', () => ({
  beginContractorEmbeddedSigning: vi.fn(async () => ({ syntheticPath: '/portal/agreements/sign/x' })),
  completeContractorEmbeddedSigning: vi.fn(),
  declineContractorEmbeddedSigning: vi.fn(async () => ({})),
  recordContractorElectronicConsent: vi.fn(async () => 'consent-1')
}));
vi.mock('@/lib/legal-workflow/signing-action-errors', () => ({
  controlledContractorCompletionErrorCode: vi.fn(() => null),
  controlledPrepareSigningErrorCode: vi.fn(() => null),
  signingOperatorMessage: vi.fn(() => null)
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

function fakeDb(handlers: Array<[match: RegExp, rows: Record<string, unknown>[]]>) {
  const calls: string[] = [];
  const db = {
    calls,
    query: vi.fn(async (sql: string) => {
      calls.push(sql);
      for (const [match, rows] of handlers) if (match.test(sql)) return { rows };
      return { rows: [] };
    })
  };
  return db;
}

const contractorContext = {
  organizationId: 'org-1',
  contractorId: 'contractor-1',
  session: { userId: 'user-1', fullName: 'Synthetic Contractor', email: 'contractor@example.invalid' }
};
const managementContext = {
  organizationId: 'org-1',
  session: { userId: 'manager-1', fullName: 'Synthetic Manager', email: 'manager@example.invalid' }
};

describe('terminated/suspended contractor write gate', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireContractorContext.mockResolvedValue({ ...contractorContext });
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
  });

  it.each([
    ['terminated'],
    ['suspended']
  ])('blocks %s contractor from submitting a portal dispute', async (status) => {
    const db = fakeDb([[/from contractors where organization_id=\$1 and id=\$2/i, [{ status }]]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(submitContractorDisputeAction(form({ category: 'settlement', subject: 'blocked write probe', description: 'terminated contractors must not mutate portal state', priority: 'normal' })))
      .rejects.toThrow('redirect:/portal?error=contractor-not-active');
    expect(db.calls.some((sql) => /insert into contractor_disputes/i.test(sql))).toBe(false);
  });

  it('lets an active contractor submit a portal dispute', async () => {
    const db = fakeDb([
      [/from contractors where organization_id=\$1 and id=\$2/i, [{ status: 'active' }]],
      [/insert into contractor_disputes/i, [{ id: 'disp-1' }]],
      [/contractor_record_settlement_dispute_lifecycle_event/i, [{ id: 'lifecycle-1' }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(submitContractorDisputeAction(form({ category: 'settlement', subject: 'allowed write probe', description: 'active contractors keep portal write access', priority: 'normal' })))
      .rejects.toThrow('redirect:/portal?dispute=submitted');
    expect(db.calls.some((sql) => /insert into contractor_disputes/i.test(sql))).toBe(true);
    const controlledLifecycleWrite = db.calls.find((sql) => /contractor_record_settlement_dispute_lifecycle_event/i.test(sql));
    expect(controlledLifecycleWrite).toBeTruthy();
    expect(db.calls.some((sql) => /insert into contractor_lifecycle_events/i.test(sql))).toBe(false);
  });

  it('blocks terminated contractor from electing an optional service', async () => {
    const db = fakeDb([[/from contractors where organization_id=\$1 and id=\$2/i, [{ status: 'terminated' }]]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(electOptionalServiceAction(form({
      serviceCatalogId: '11111111-1111-4111-8111-111111111111',
      termsDisclosureHash: 'a'.repeat(64),
      electionRequestKey: 'probe-election-key-01',
      affirmativeElection: 'on'
    }))).rejects.toThrow('redirect:/portal?error=contractor-not-active');
  });

  it('fails closed when the contractor row is missing or RLS-invisible', async () => {
    const db = fakeDb([[/from contractors where organization_id=\$1 and id=\$2/i, []]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(submitContractorDisputeAction(form({ category: 'settlement', subject: 'fail-closed probe', description: 'missing contractor row must not be writable', priority: 'normal' })))
      .rejects.toThrow('redirect:/portal?error=contractor-not-active');
    expect(db.calls.some((sql) => /insert into contractor_disputes/i.test(sql))).toBe(false);
  });

  it('blocks suspended contractor from submitting a performance dispute', async () => {
    const db = fakeDb([[/from contractors where organization_id=\$1 and id=\$2/i, [{ status: 'suspended' }]]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(submitPerformanceDisputeAction(form({ disagreementText: 'suspended contractors must not dispute', supportingEvidence: '' })))
      .rejects.toThrow('redirect:/portal/performance?error=contractor-not-active');
  });

  it('blocks terminated contractor from beginning a signing session', async () => {
    const db = fakeDb([[/from contractors where organization_id=\$1 and id=\$2/i, [{ status: 'terminated' }]]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(beginSyntheticSigningAction(form({
      signatureEnvelopeRecipientId: '11111111-1111-4111-8111-111111111111',
      typedLegalName: 'Synthetic Signer',
      packageIntent: 'on',
      identityAssertion: 'on'
    }))).rejects.toThrow('redirect:/portal/agreements?error=contractor-not-active');
  });
});

describe('ancillary create-side validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
    mocks.requireContractorContext.mockResolvedValue({ ...contractorContext });
  });

  it('rejects service creation without a cancellation summary instead of hitting the NOT NULL constraint', async () => {
    await expect(upsertAncillaryServiceAction(form({
      serviceKey: 'probe-svc', name: 'Probe Service', category: 'maintenance', description: 'probe',
      responsibleLegalEntityId: '11111111-1111-4111-8111-111111111111', legalApprovalStatus: 'not_required',
      revenueClassification: 'commercial_revenue', contractorDisplayBillingFrequency: 'usage'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=cancellation-summary-required');
    expect(mocks.withDbContext).not.toHaveBeenCalled();
  });

  it('rejects charge creation without contractual basis instead of creating an un-authorizable charge', async () => {
    await expect(createAncillaryChargeEventAction(form({
      electionId: '11111111-1111-4111-8111-111111111111', invoiceNumber: 'INV-1', serviceDate: '2026-12-14',
      contractorChargeCents: '25000', commercialRevenueCents: '25000'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=contractual-basis-required');
    expect(mocks.withDbContext).not.toHaveBeenCalled();
  });
});

describe('settlement reversal gated errors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
  });

  it('redirects pass-through reopening without approved artifact lineage to a gated error instead of crashing', async () => {
    const db = fakeDb([
      [/from settlement_statements/i, [{ contractor_id: 'c1', period_end: '2026-12-09', journal_entry_id: 'je-1', status: 'posted' }]],
      [/from journal_entries/i, [{ legal_entity_id: 'le-1', posting_batch_id: 'pb-1', memo: 'm' }]],
      [/from posting_batches/i, [{ prepared_by: 'u1', approved_by: 'u2' }]],
      [/from settlement_lines sl\s*join ancillary_charge_ledger_links settlement_link[\s\S]*not exists/i, [{ charge_event_id: 'ce-1', cycle_number: '1', settlement_line_id: 'sl-1', revenue_classification: 'external_pass_through', charge_synthetic: true }]],
      [/from ancillary_charge_correction_artifacts/i, []],
      [/from approval_events/i, []]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(reverseSettlementAction(form({ settlementId: '11111111-1111-4111-8111-111111111111', reversalReason: 'dispute correction' })))
      .rejects.toThrow('redirect:/settlements?error=pass-through-lineage-required');
  });
});
