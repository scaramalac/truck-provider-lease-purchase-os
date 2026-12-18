import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assignEquipmentAction } from '@/lib/actions/master-data';
import { createDraftContractAction } from '@/lib/actions/contracts';
import { addEquipmentHistoryEventAction, endEquipmentAssignmentAction, recordContractorLifecycleTransitionAction, updateDisputeStatusAction } from '@/lib/actions/lifecycle';
import { recordContractorServiceElectionAction, recordAncillaryConsentEvidenceAction } from '@/lib/actions/ancillary';
import { generateLifecycleTriggeredDocumentsForContractor } from '@/lib/contracts/generation';

const mocks = vi.hoisted(() => ({
  requirePermission: vi.fn(),
  requireContractorContext: vi.fn(),
  requireManagementContext: vi.fn(),
  withDbContext: vi.fn()
}));

vi.mock('@/lib/auth/guard', () => ({
  requirePermission: mocks.requirePermission,
  requireContractorContext: mocks.requireContractorContext,
  requireManagementContext: mocks.requireManagementContext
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
vi.mock('@/lib/contracts/generation', () => ({
  captureTemplateSnapshots: vi.fn(async () => 41),
  generateLifecycleTriggeredDocumentsForContractor: vi.fn(async () => []),
  generatePopulatedContractPackage: vi.fn(),
  saveTransactionInput: vi.fn()
}));

function form(input: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(input)) data.set(key, value);
  return data;
}

function fakeDb(handlers: Array<[match: RegExp, rows: Record<string, unknown>[], extra?: Record<string, unknown>]>) {
  const calls: string[] = [];
  const paramsCalls: unknown[][] = [];
  const db = {
    calls,
    paramsCalls,
    query: vi.fn(async (sql: string, params: unknown[] = []) => {
      calls.push(sql);
      paramsCalls.push(params);
      for (const [match, rows, extra] of handlers) if (match.test(sql)) return { rows, ...extra };
      return { rows: [] };
    })
  };
  return db;
}

const managementContext = {
  organizationId: 'org-1',
  session: { userId: 'manager-1', fullName: 'Synthetic Manager', email: 'manager@example.invalid' }
};

const eligibleServiceRow = {
  service_id: 'svc-1', service_key: 'svc', name: 'SVC', category: 'other', revenue_classification: 'commercial_revenue',
  description: 'd', third_party_provider: null, inclusion_key: null, contractor_display_price_cents: 100,
  contractor_display_billing_frequency: 'weekly', contractor_cancellation_summary: 'cancel anytime',
  price_version_id: 'pv-1', version: 1, contractor_price_cents: 100, billing_frequency: 'weekly',
  cancellation_proration_method: 'pro_rata', terms_summary: 'terms', effective_from: '2026-01-01',
  effective_to: null, version_hash: 'h', price_status: 'approved_for_modeling',
  active: true, legal_approval_status: 'approved', required_legal_approval: false
};

const uuid1 = '11111111-1111-4111-8111-111111111111';
const uuid2 = '22222222-2222-4222-8222-222222222222';

describe('DEFECT-E: assignEquipmentAction blocks new assignments on non-writable contractors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
  });

  it.each([
    ['terminated'],
    ['suspended'],
    ['completed'],
    ['post_title_retention'],
    ['missing']
  ])('denies a new equipment assignment for %s contractor', async () => {
    const db = fakeDb([
      [/insert into equipment_assignments/i, []],
      [/select exists\(select 1 from contractors/i, [{ contractor_active: false }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(assignEquipmentAction(form({ equipmentId: uuid1, contractorId: uuid2 })))
      .rejects.toThrow('redirect:/equipment?error=contractor-not-active');
    expect(db.calls.some((sql) => /update equipment_units set status='assigned'/i.test(sql))).toBe(false);
  });

  it('gates the assignment insert atomically on contractor writability', async () => {
    const db = fakeDb([
      [/insert into equipment_assignments/i, [{ id: 'assign-1' }]],
      [/update equipment_units set status='assigned'/i, [], { rowCount: 1 }]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(assignEquipmentAction(form({ equipmentId: uuid1, contractorId: uuid2 })))
      .rejects.toThrow('redirect:/equipment');
    const insert = db.calls.find((sql) => /insert into equipment_assignments/i.test(sql));
    expect(insert).toMatch(/select \$1,\$2,\$3/i);
    expect(insert).toMatch(/where exists\(select 1 from contractors/i);
    expect(insert).toMatch(/status not in \('terminated','suspended','completed','post_title_retention'\)/i);
    const lifecycleInsert = db.calls.find((sql) => /insert into contractor_lifecycle_events/i.test(sql));
    expect(lifecycleInsert).toContain('equipment_delivery');
  });

  it('distinguishes unit-unavailability from contractor-ineligibility with the equipment-not-available redirect', async () => {
    const db = fakeDb([
      [/insert into equipment_assignments/i, []],
      [/select exists\(select 1 from contractors/i, [{ contractor_active: true }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(assignEquipmentAction(form({ equipmentId: uuid1, contractorId: uuid2 })))
      .rejects.toThrow('redirect:/equipment?error=equipment-not-available');
    expect(db.calls.some((sql) => /update equipment_units set status='assigned'/i.test(sql))).toBe(false);
  });

  it('rolls the assignment back when the conditional unit flip loses a concurrent availability transition', async () => {
    const db = fakeDb([
      [/insert into equipment_assignments/i, [{ id: 'assign-1' }]],
      [/update equipment_units set status='assigned'/i, [], { rowCount: 0 }]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(assignEquipmentAction(form({ equipmentId: uuid1, contractorId: uuid2 })))
      .rejects.toThrow('redirect:/equipment?error=assignment-conflict');
  });
});

describe('lifecycle operational trigger wiring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
  });

  it('ending an equipment assignment writes the canonical equipment_return lifecycle trigger before generation', async () => {
    const db = fakeDb([
      [/update equipment_assignments set status='ended'/i, [{ equipment_unit_id: uuid1, contractor_id: uuid2 }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(endEquipmentAssignmentAction(form({ assignmentId: uuid1 }))).rejects.toThrow('redirect:/equipment');
    const lifecycleInsert = db.calls.find((sql) => /insert into contractor_lifecycle_events/i.test(sql));
    expect(lifecycleInsert).toContain('equipment_return');
  });

  it('recording an equipment cargo/property damage claim writes the canonical damage lifecycle trigger before generation', async () => {
    const db = fakeDb([
      [/select id,contractor_id from equipment_assignments/i, [{ id: 'assignment-1', contractor_id: uuid2 }]],
      [/insert into equipment_history_events/i, [{ id: 'history-1' }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(addEquipmentHistoryEventAction(form({ equipmentId: uuid1, eventType: 'property_damage_claim', notes: 'synthetic damage claim evidence' }))).rejects.toThrow('redirect:/equipment?event=recorded');
    const assignmentLookup = db.calls.find((sql) => /select id,contractor_id from equipment_assignments/i.test(sql));
    expect(assignmentLookup).toContain("status='active'");
    const historyInsert = db.calls.find((sql) => /insert into equipment_history_events/i.test(sql));
    expect(historyInsert).toContain('contractor_id');
    const lifecycleIndex = db.calls.findIndex((sql) => /insert into contractor_lifecycle_events/i.test(sql));
    expect(db.paramsCalls[lifecycleIndex]?.[3]).toBe('cargo_or_property_damage_claim');
  });

  it('recording a periodic PM inspection writes the canonical periodic_pm_inspection lifecycle trigger before generation', async () => {
    const db = fakeDb([
      [/select id,contractor_id from equipment_assignments/i, [{ id: 'assignment-1', contractor_id: uuid2 }]],
      [/insert into equipment_history_events/i, [{ id: 'history-1' }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(addEquipmentHistoryEventAction(form({ equipmentId: uuid1, eventType: 'periodic_pm_inspection', notes: 'synthetic 30-day inspection evidence' }))).rejects.toThrow('redirect:/equipment?event=recorded');
    const lifecycleIndex = db.calls.findIndex((sql) => /insert into contractor_lifecycle_events/i.test(sql));
    expect(db.paramsCalls[lifecycleIndex]?.[3]).toBe('periodic_pm_inspection');
  });

  it('management triage of a settlement dispute runs supplemental lifecycle generation in the management lane', async () => {
    const db = fakeDb([
      [/update contractor_disputes set status/i, [{ contractor_id: uuid2, category: 'settlement' }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(updateDisputeStatusAction(form({ disputeId: uuid1, status: 'under_review' }))).rejects.toThrow('redirect:/disputes');
    expect(vi.mocked(generateLifecycleTriggeredDocumentsForContractor)).toHaveBeenCalledWith(db, expect.objectContaining({ organizationId: 'org-1', contractorId: uuid2, userId: 'manager-1' }));
  });
});

describe('DEFECT-F: createDraftContractAction blocks drafts on non-writable contractors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireManagementContext.mockResolvedValue({ ...managementContext });
  });

  it.each([
    ['terminated'],
    ['suspended'],
    ['completed'],
    ['post_title_retention']
  ])('denies a new draft for %s contractor', async (status) => {
    const db = fakeDb([
      [/from contractors where organization_id=\$1 and id=\$2/i, []],
      [/from business_config_versions/i, [{ id: 'cfg-1', version: 'v' }]],
      [/from program_options/i, [{ id: 'prog-1' }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(createDraftContractAction(form({ contractorId: uuid1, programCode: 'A_OWNER' })))
      .rejects.toThrow('redirect:/lease-agreements?error=invalid');
    expect(db.calls.some((sql) => /insert into contract_instances/i.test(sql))).toBe(false);
    expect(db.calls.find((sql) => /from contractors/i.test(sql))).toMatch(/status not in \('terminated','suspended','completed','post_title_retention'\)/i);
    expect(db.calls.find((sql) => /from contractors/i.test(sql))).toMatch(/for update/i);
  });
});

describe('DEFECT-G: lifecycle transitions enforce source-state allowlist', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
  });

  const transitionForm = (transition: string) => form({
    contractorId: uuid1,
    transition,
    notes: 'synthetic lifecycle gate probe'
  });

  it.each([
    ['terminated', 'default_cured'],
    ['terminated', 'voluntary_termination'],
    ['completed', 'voluntary_termination'],
    ['post_title_retention', 'voluntary_termination'],
    ['active', 'default_cured'],
    ['suspended', 'default_review'],
    ['terminated', 'post_title_retention']
  ])('denies %s -> %s', async (status, transition) => {
    const db = fakeDb([[/select status from contractors/i, [{ status }]]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordContractorLifecycleTransitionAction(transitionForm(transition)))
      .rejects.toThrow('redirect:/contractors?error=invalid-lifecycle-transition');
    expect(db.calls.some((sql) => /insert into contractor_lifecycle_events/i.test(sql))).toBe(false);
  });

  it.each([
    ['suspended', 'default_cured'],
    ['active', 'voluntary_termination'],
    ['active', 'default_review'],
    ['active', 'successful_completion'],
    ['prospect', 'voluntary_termination'],
    ['onboarding', 'voluntary_termination']
  ])('allows %s -> %s', async (status, transition) => {
    const db = fakeDb([
      [/select status from contractors/i, [{ status }]],
      [/update contractors/i, [{ id: uuid1 }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordContractorLifecycleTransitionAction(transitionForm(transition)))
      .rejects.toThrow('redirect:/contractors');
    expect(db.calls.some((sql) => /insert into contractor_lifecycle_events/i.test(sql))).toBe(true);
  });

  it('pins the status write atomically to the observed source state', async () => {
    const db = fakeDb([
      [/select status from contractors/i, [{ status: 'active' }]],
      [/update contractors/i, [{ id: uuid1 }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordContractorLifecycleTransitionAction(transitionForm('voluntary_termination')))
      .rejects.toThrow('redirect:/contractors');
    expect(db.calls.find((sql) => /update contractors set status/i.test(sql))).toMatch(/status=\$4 returning id/i);
  });

  it('denies transition when the contractor row is missing', async () => {
    const db = fakeDb([[/select status from contractors/i, []]]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordContractorLifecycleTransitionAction(transitionForm('default_cured')))
      .rejects.toThrow('redirect:/contractors?error=invalid-lifecycle-transition');
  });

  it('post_title_retention from completed still requires a transferred title record', async () => {
    const db = fakeDb([
      [/select status from contractors/i, [{ status: 'completed' }]],
      [/from purchase_schedules ps join contract_instances/i, [{ count: '0' }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordContractorLifecycleTransitionAction(transitionForm('post_title_retention')))
      .rejects.toThrow('redirect:/contractors?error=invalid-lifecycle-transition');
    expect(db.calls.some((sql) => /insert into contractor_lifecycle_events/i.test(sql))).toBe(false);
  });
});

describe('STATIC: management-side new elections/consent blocked on non-writable contractors', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requirePermission.mockResolvedValue({ ...managementContext });
  });

  it.each([
    ['terminated'],
    ['suspended'],
    ['completed'],
    ['post_title_retention']
  ])('denies management election record for %s contractor', async (status) => {
    const db = fakeDb([
      [/from ancillary_service_catalog s\s*join ancillary_service_price_versions/i, [{ ...eligibleServiceRow }]],
      [/from contractors where id=\$1 and organization_id=\$2/i, [{ status }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordContractorServiceElectionAction(form({
      contractorId: uuid1, serviceCatalogId: uuid2, priceVersionId: '33333333-3333-4333-8333-333333333333',
      consentEvidenceReferenceId: '44444444-4444-4444-8444-444444444444', affirmativeElection: 'on'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=contractor-not-active');
    expect(db.calls.some((sql) => /insert into contractor_service_elections/i.test(sql))).toBe(false);
    expect(db.calls.find((sql) => /from contractors where id=/i.test(sql))).toMatch(/for update/i);
  });

  it.each([
    ['terminated'],
    ['suspended'],
    ['completed'],
    ['post_title_retention']
  ])('denies management consent evidence for %s contractor', async (status) => {
    const db = fakeDb([
      [/from ancillary_service_catalog s\s*join ancillary_service_price_versions/i, [{ ...eligibleServiceRow }]],
      [/from contractors where id=\$1 and organization_id=\$2/i, [{ status }]]
    ]);
    mocks.withDbContext.mockImplementation(async (_ctx: unknown, fn: (d: typeof db) => Promise<unknown>) => fn(db));
    await expect(recordAncillaryConsentEvidenceAction(form({
      contractorId: uuid1, serviceCatalogId: uuid2, priceVersionId: '33333333-3333-4333-8333-333333333333',
      consentRequestKey: 'mgmt-consent-probe-01', consentExternalReference: 'ext-ref-1'
    }))).rejects.toThrow('redirect:/ancillary-revenue?error=contractor-not-active');
  });
});
