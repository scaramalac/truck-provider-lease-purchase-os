import { sha256Canonical } from '@/lib/canonical-json';
import { createSignatureProviderAdapter, type ProviderWebhookEvent } from '@/lib/legal-workflow/signature-provider';
import {
  createIntegrationRecord,
  integrationControlTotals,
  validateIntegrationRequest,
  type IntegrationHealthResult,
  type IntegrationOperationResult,
  type IntegrationProviderAdapter,
  type IntegrationProviderCapabilities,
  type IntegrationProviderKey,
  type IntegrationPullResult,
  type IntegrationPushResult,
  type IntegrationReconciliationResult,
  type IntegrationRecordEnvelope,
  type IntegrationRequest
} from '@/lib/integrations/contracts';

type FixtureRecord = Omit<IntegrationRecordEnvelope, 'payloadHash'> & { payloadHash?: string };

export type MockProviderWebhookFixture = {
  event: Record<string, unknown>;
  secret: string;
  occurredAtOffsetSeconds?: number;
};

export type MockProviderFixture = {
  syntheticOnly: true;
  providers: Partial<Record<IntegrationProviderKey, { records: FixtureRecord[]; webhookFixtures?: MockProviderWebhookFixture[] }>>;
};

const providerCapabilities: Record<IntegrationProviderKey, Omit<IntegrationProviderCapabilities, 'provider'>> = {
  datatruck: {
    direction: 'inbound',
    supportedOperations: ['pull', 'reconcile', 'health'],
    supportedEntityTypes: ['contractor', 'truck', 'trailer', 'equipment_assignment', 'freight_transaction', 'delivery_document'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'not_applicable'
  },
  eld_provider: {
    direction: 'inbound',
    supportedOperations: ['pull', 'reconcile', 'health'],
    supportedEntityTypes: ['eld_status', 'mileage'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'not_applicable'
  },
  gps_provider: {
    direction: 'inbound',
    supportedOperations: ['pull', 'reconcile', 'health'],
    supportedEntityTypes: ['location_event'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'not_applicable'
  },
  accounting_system: {
    direction: 'outbound',
    supportedOperations: ['push', 'reconcile', 'health'],
    supportedEntityTypes: ['journal_entry', 'account_mapping', 'reconciliation'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'not_applicable'
  },
  electronic_signature: {
    direction: 'bidirectional',
    supportedOperations: ['push', 'pull', 'reconcile', 'health'],
    supportedEntityTypes: ['contract_envelope', 'signature_evidence'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'provider_specific_required'
  },
  fuel_card: {
    direction: 'inbound',
    supportedOperations: ['pull', 'reconcile', 'health'],
    supportedEntityTypes: ['fuel_card_account', 'fuel_transaction', 'fuel_card_status', 'settlement_deduction_linkage'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'not_applicable'
  },
  tms_provider: {
    direction: 'inbound',
    supportedOperations: ['pull', 'reconcile', 'health'],
    supportedEntityTypes: ['dispatch_order', 'load_tender', 'settlement_export'],
    mockOnly: true,
    productionActivated: false,
    productionWritebackEnabled: false,
    idempotencyRequired: true,
    retryOwnership: 'application',
    webhookAuthentication: 'not_applicable'
  }
};

// Providers whose projection-based specialized reconcilers merge control-total
// diffs with projection diffs when a request carries both — a request supplying
// expectedControlTotals never silently ignores the projection, and vice versa.
const projectionControlTotalMergeProviders: readonly IntegrationProviderKey[] = ['fuel_card', 'tms_provider', 'eld_provider', 'gps_provider', 'accounting_system'];

function cursorOffset(cursor: string | undefined) {
  if (!cursor) return 0;
  if (!/^cursor:[0-9]+$/.test(cursor)) throw new Error('invalid synthetic integration cursor');
  return Number(cursor.slice('cursor:'.length));
}

function failure(code: string, message: string): IntegrationOperationResult<never> {
  return { outcome: 'permanent_failure', synthetic: true, production: false, failure: { category: 'permanent', code, message } };
}

function objectRows(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter((row): row is Record<string, unknown> => typeof row === 'object' && row !== null && !Array.isArray(row)) : [];
}

function stringField(row: Record<string, unknown>, key: string) {
  const value = row[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

// nullableString is the single normalization predicate for nullable event
// metadata on BOTH sides of projection reconciliation: missing keys, non-string
// values, and empty strings all canonicalize to null, so undefined/empty-string
// never yield false-positive diffs against a null projection side.
function nullableString(value: unknown) {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function totals(rows: Record<string, unknown>[]) {
  return { recordCount: rows.length, payloadSha256: sha256Canonical(rows) };
}

function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) return value.map((entry) => cloneValue(entry)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, entry]) => [key, cloneValue(entry)])) as T;
  }
  return value;
}

function deepFreezeValue<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const entry of Object.values(value as Record<string, unknown>)) deepFreezeValue(entry);
    Object.freeze(value);
  }
  return value;
}

function immutableIntegrationRecord(input: Omit<IntegrationRecordEnvelope, 'payloadHash'>) {
  return deepFreezeValue(createIntegrationRecord({ ...input, payload: cloneValue(input.payload) }));
}

export function validateSyntheticIntegrationWebhookFixture(input: { rawBody: string; secret: string; signature: string }): ProviderWebhookEvent {
  return createSignatureProviderAdapter('synthetic').validateWebhook({
    headers: { 'x-synthetic-signature': input.signature },
    rawBody: input.rawBody,
    secret: input.secret
  });
}

// Envelope statuses in this set are explicitly unsigned; any other status is
// treated as potential signature evidence so consent verification fails closed.
const unsignedEnvelopeStatuses = new Set(['draft', 'created', 'sent', 'delivered', 'viewed', 'declined', 'voided', 'expired', 'failed', 'cancelled']);
function envelopeHasSignatureEvidence(status: string | null): boolean {
  if (!status) return false;
  return !unsignedEnvelopeStatuses.has(status);
}

export class MockIntegrationProviderAdapter implements IntegrationProviderAdapter {
  readonly capabilities: IntegrationProviderCapabilities;
  private readonly records: IntegrationRecordEnvelope[] = [];

  constructor(provider: IntegrationProviderKey, fixture: MockProviderFixture) {
    if (!fixture.syntheticOnly) throw new Error('mock integration fixtures must be explicitly synthetic-only');
    this.capabilities = deepFreezeValue({ provider, ...providerCapabilities[provider] });
    this.records.push(...(fixture.providers[provider]?.records ?? []).map((record) => {
      const normalized = immutableIntegrationRecord({
        entityType: record.entityType,
        externalRecordId: record.externalRecordId,
        revisionIdentifier: record.revisionIdentifier,
        occurredAt: record.occurredAt,
        payload: record.payload
      });
      if (record.payloadHash && record.payloadHash !== normalized.payloadHash) throw new Error(`fixture payload hash mismatch for ${provider} ${record.externalRecordId}`);
      return normalized;
    }));
  }

  private validate(request: IntegrationRequest, operation: IntegrationRequest['operation']) {
    if (request.operation !== operation) return failure('operation_mismatch', `request operation ${request.operation} cannot be executed as ${operation}`);
    const validationError = validateIntegrationRequest(this, request);
    return validationError ? failure(validationError.code, validationError.message) : null;
  }

  private selectedRecords(request: IntegrationRequest) {
    const start = cursorOffset(request.cursor);
    const filtered = this.records.filter((record) => !request.entityType || record.entityType === request.entityType);
    return filtered.slice(start, start + (request.limit ?? 100));
  }

  private upsertRecord(record: IntegrationRecordEnvelope) {
    const existing = this.records.findIndex((candidate) => candidate.entityType === record.entityType && candidate.externalRecordId === record.externalRecordId);
    if (existing >= 0) this.records[existing] = record;
    else this.records.push(record);
  }

  private reconcileElectronicSignature(request: IntegrationRequest): IntegrationReconciliationResult | null {
    // localEnvelopeStates is the synthetic caller-supplied projection of
    // legal_required_document_instances joined to signature_envelopes. The adapter
    // compares that read-only projection with provider envelope state and reports
    // diffs; it never writes legal or signature state.
    if (!request.payload || !Array.isArray(request.payload.localEnvelopeStates)) return null;
    const localRows = objectRows(request.payload.localEnvelopeStates).map((row) => ({
      providerEnvelopeId: stringField(row, 'providerEnvelopeId'),
      signatureEnvelopeId: stringField(row, 'signatureEnvelopeId'),
      documentInstanceId: stringField(row, 'requiredDocumentInstanceId') ?? stringField(row, 'documentInstanceId'),
      status: stringField(row, 'status'),
      documentSha256: stringField(row, 'documentHash') ?? stringField(row, 'documentSha256'),
      consentAction: stringField(row, 'consentAction'),
      consentIntentConfirmed: row.consentIntentConfirmed === true ? true : row.consentIntentConfirmed === false ? false : null
    }));
    const providerRows = this.records
      .filter((record) => record.entityType === 'contract_envelope')
      .map((record) => ({
        providerEnvelopeId: record.externalRecordId,
        signatureEnvelopeId: stringField(record.payload, 'signatureEnvelopeId'),
        documentInstanceId: stringField(record.payload, 'requiredDocumentInstanceId') ?? stringField(record.payload, 'documentInstanceId'),
        status: stringField(record.payload, 'envelopeStatus') ?? stringField(record.payload, 'status'),
        documentSha256: stringField(record.payload, 'documentHash') ?? stringField(record.payload, 'documentSha256')
      }));
    const identityKeys = ['providerEnvelopeId', 'signatureEnvelopeId', 'documentInstanceId'] as const;
    const sharesIdentity = (left: typeof localRows[number], right: typeof providerRows[number]) =>
      identityKeys.some((key) => left[key] && right[key] && left[key] === right[key]);
    const compatibleIdentity = (left: typeof localRows[number], right: typeof providerRows[number]) =>
      identityKeys.every((key) => !left[key] || !right[key] || left[key] === right[key]);
    const matches = (left: typeof localRows[number], right: typeof providerRows[number]) => sharesIdentity(left, right) && compatibleIdentity(left, right);
    const differences: string[] = [];
    for (const local of localRows) {
      const providers = providerRows.filter((row) => matches(local, row));
      const contradictory = providerRows.filter((row) => sharesIdentity(local, row) && !compatibleIdentity(local, row));
      for (const row of contradictory) {
        differences.push(`envelope ${row.providerEnvelopeId} composite identity conflicts with legal required-document state`);
      }
      if (providers.length === 0) {
        if (!contradictory.length) differences.push(`legal document instance ${local.documentInstanceId ?? local.providerEnvelopeId ?? 'unknown'} has no provider envelope`);
        continue;
      }
      if (providers.length > 1) {
        differences.push(`legal document instance ${local.documentInstanceId ?? local.providerEnvelopeId ?? 'unknown'} has duplicate provider envelope states`);
        continue;
      }
      const provider = providers[0]!;
      if (local.status && provider.status && local.status !== provider.status) differences.push(`envelope ${provider.providerEnvelopeId} status differs: legal=${local.status} provider=${provider.status}`);
      if (local.documentSha256 && provider.documentSha256 && local.documentSha256 !== provider.documentSha256) differences.push(`envelope ${provider.providerEnvelopeId} document hash differs`);
      // B-1 consent-state reconciliation: signature evidence must rest on current
      // affirmative electronic consent. Evidence is presumed whenever either side's
      // status is outside the explicitly-unsigned set (fail-closed on unknown states);
      // withdrawn/expired/unprojected consent surfaces as a governed read-only diff
      // and is never auto-applied.
      const envelopeLabel = provider.providerEnvelopeId ?? local.signatureEnvelopeId ?? local.documentInstanceId ?? 'unknown';
      if (envelopeHasSignatureEvidence(local.status) || envelopeHasSignatureEvidence(provider.status)) {
        if (!local.consentAction) {
          differences.push(`envelope ${envelopeLabel} signature evidence has no projected affirmative consent state`);
        } else if (local.consentAction === 'withdrawn' || local.consentAction === 'expired') {
          differences.push(`envelope ${envelopeLabel} signature evidence rests on ${local.consentAction} electronic consent`);
        } else if (local.consentAction !== 'granted') {
          // The canonical consent domain is CHECK-bounded to granted/withdrawn/
          // expired; anything else reaching reconciliation is exactly the kind of
          // unexpected state this control exists to catch, so it fails closed with
          // a distinct diff rather than reading as a recognized lifecycle state.
          differences.push(`envelope ${envelopeLabel} signature evidence consent action '${local.consentAction}' is not a recognized consent state`);
        } else if (local.consentIntentConfirmed !== true) {
          differences.push(`envelope ${envelopeLabel} signature evidence consent lacks confirmed affirmative intent`);
        }
      }
    }
    for (const provider of providerRows) {
      if (!localRows.some((row) => sharesIdentity(row, provider))) differences.push(`provider envelope ${provider.providerEnvelopeId} has no legal required-document state`);
    }
    return { matched: differences.length === 0, expected: totals(localRows), actual: totals(providerRows), differences };
  }

  private reconcileFuelCardElectionLinkage(request: IntegrationRequest): IntegrationReconciliationResult {
    // settlementDeductionLinkages is the synthetic caller-supplied settlement-ledger
    // deduction projection. Reconciliation only reports missing/invalid election
    // linkage as diffs; it never applies or mutates a deduction line.
    const requestPayload = request.payload ?? {};
    const transactions = this.records.filter((record) => record.entityType === 'fuel_transaction');
    const requiredTransactions = transactions.filter((record) => record.payload.deriveSettlementDeduction === true);
    const hasSuppliedLinkages = Object.prototype.hasOwnProperty.call(requestPayload, 'settlementDeductionLinkages');
    const linkageSourceRows: unknown = hasSuppliedLinkages
      ? requestPayload.settlementDeductionLinkages
      : this.records.filter((record) => record.entityType === 'settlement_deduction_linkage').map((record) => record.payload);
    const hasMalformedLinkageRows = hasSuppliedLinkages && (!Array.isArray(linkageSourceRows) || linkageSourceRows.some((row) => typeof row !== 'object' || row === null || Array.isArray(row)));
    const linkageRows = objectRows(linkageSourceRows)
      .map((row) => ({
        fuelTransactionExternalRecordId: stringField(row, 'fuelTransactionExternalRecordId') ?? stringField(row, 'transactionExternalRecordId'),
        contractorExternalRecordId: stringField(row, 'contractorExternalRecordId') ?? stringField(row, 'cardholderExternalRecordId'),
        serviceExternalRecordId: stringField(row, 'serviceExternalRecordId') ?? stringField(row, 'serviceKey'),
        electionExternalRecordId: stringField(row, 'electionExternalRecordId') ?? stringField(row, 'electionId'),
        electionSignedAffirmatively: row.electionSignedAffirmatively === true,
        amountCents: typeof row.amountCents === 'number' ? row.amountCents : null
      }));
    const differences: string[] = [];
    if (hasMalformedLinkageRows) differences.push('settlement deduction linkage projection contains malformed rows');
    const validRows: typeof linkageRows = [];
    const linkagesByTransaction = new Map<string, typeof linkageRows>();
    for (const linkage of linkageRows) {
      if (!linkage.fuelTransactionExternalRecordId) continue;
      const rows = linkagesByTransaction.get(linkage.fuelTransactionExternalRecordId) ?? [];
      rows.push(linkage);
      linkagesByTransaction.set(linkage.fuelTransactionExternalRecordId, rows);
    }
    for (const transaction of requiredTransactions) {
      const matches = linkagesByTransaction.get(transaction.externalRecordId) ?? [];
      if (matches.length === 0) {
        differences.push(`fuel transaction ${transaction.externalRecordId} missing signed affirmative election linkage`);
        continue;
      }
      if (matches.length > 1) {
        differences.push(`fuel transaction ${transaction.externalRecordId} has duplicate election linkage projections`);
        continue;
      }
      const linkage = matches[0]!;
      if (!linkage.electionExternalRecordId || !linkage.electionSignedAffirmatively) {
        differences.push(`fuel transaction ${transaction.externalRecordId} deduction lacks signed affirmative election linkage`);
        continue;
      }
      const transactionContractor = stringField(transaction.payload, 'cardholderExternalRecordId') ?? stringField(transaction.payload, 'contractorExternalRecordId');
      const transactionService = stringField(transaction.payload, 'serviceExternalRecordId') ?? 'fuel_card';
      if (!linkage.contractorExternalRecordId || !linkage.serviceExternalRecordId || linkage.contractorExternalRecordId !== transactionContractor || linkage.serviceExternalRecordId !== transactionService) {
        differences.push(`fuel transaction ${transaction.externalRecordId} election linkage grain mismatch`);
        continue;
      }
      const transactionAmount = typeof transaction.payload.amountCents === 'number' ? transaction.payload.amountCents : null;
      if (!Number.isInteger(transactionAmount) || !Number.isInteger(linkage.amountCents) || transactionAmount !== linkage.amountCents) {
        differences.push(`fuel transaction ${transaction.externalRecordId} deduction amount differs from settlement linkage`);
        continue;
      }
      validRows.push(linkage);
    }
    for (const linkage of linkageRows) {
      if (!linkage.fuelTransactionExternalRecordId) {
        differences.push('settlement deduction linkage row missing fuel transaction external record id');
      } else if (!requiredTransactions.some((record) => record.externalRecordId === linkage.fuelTransactionExternalRecordId)) {
        differences.push(`settlement deduction linkage ${linkage.fuelTransactionExternalRecordId} has no derived fuel transaction`);
      }
    }
    const expectedRows = requiredTransactions.map((record) => ({
      fuelTransactionExternalRecordId: record.externalRecordId,
      amountCents: typeof record.payload.amountCents === 'number' ? record.payload.amountCents : null
    }));
    return { matched: differences.length === 0, expected: totals(expectedRows), actual: totals(validRows), differences };
  }

  private reconcileTmsSettlementExport(request: IntegrationRequest): IntegrationReconciliationResult | null {
    // settlementImportProjection is the synthetic caller-supplied settlement-import
    // projection. Reconciliation only reports missing, mismatched, or unmapped
    // settlement-export rows as read-only diffs; it never applies or mutates
    // settlement state. Control totals mismatches surface as differences and are
    // never auto-applied in either direction.
    if (!request.payload || !Object.prototype.hasOwnProperty.call(request.payload, 'settlementImportProjection')) return null;
    const projectionSource = request.payload.settlementImportProjection;
    const malformedProjection = !Array.isArray(projectionSource) || projectionSource.some((row) => typeof row !== 'object' || row === null || Array.isArray(row));
    const localRows = objectRows(projectionSource).map((row) => ({
      settlementExportExternalRecordId: stringField(row, 'settlementExportExternalRecordId'),
      loadExternalRecordId: stringField(row, 'loadExternalRecordId'),
      dispatchExternalRecordId: stringField(row, 'dispatchExternalRecordId'),
      contractorExternalRecordId: stringField(row, 'contractorExternalRecordId'),
      amountCents: typeof row.amountCents === 'number' ? row.amountCents : null,
      revisionIdentifier: typeof row.revisionIdentifier === 'string' ? row.revisionIdentifier : null
    }));
    const providerRows = this.records
      .filter((record) => record.entityType === 'settlement_export')
      .map((record) => ({
        settlementExportExternalRecordId: record.externalRecordId,
        loadExternalRecordId: stringField(record.payload, 'loadExternalRecordId'),
        dispatchExternalRecordId: stringField(record.payload, 'dispatchExternalRecordId'),
        contractorExternalRecordId: stringField(record.payload, 'contractorExternalRecordId'),
        amountCents: typeof record.payload.amountCents === 'number' ? record.payload.amountCents : null,
        revisionIdentifier: record.revisionIdentifier
      }));

    type SettlementRow = typeof localRows[number];
    const groupBySettlementId = (rows: SettlementRow[]) => {
      const grouped = new Map<string, SettlementRow[]>();
      for (const row of rows) {
        if (!row.settlementExportExternalRecordId) continue;
        const matches = grouped.get(row.settlementExportExternalRecordId) ?? [];
        matches.push(row);
        grouped.set(row.settlementExportExternalRecordId, matches);
      }
      return grouped;
    };
    const localBySettlementId = groupBySettlementId(localRows);
    const providerBySettlementId = groupBySettlementId(providerRows);
    const duplicateLocalIds = [...localBySettlementId.entries()].filter(([, rows]) => rows.length > 1).map(([id]) => id);
    const duplicateProviderIds = [...providerBySettlementId.entries()].filter(([, rows]) => rows.length > 1).map(([id]) => id);
    const ambiguousIds = new Set([...duplicateLocalIds, ...duplicateProviderIds]);
    const differences: string[] = [];
    if (malformedProjection) differences.push('settlement import projection contains malformed rows');
    for (const id of duplicateLocalIds) differences.push(`settlement export ${id} has duplicate settlement import projection rows`);
    for (const id of duplicateProviderIds) differences.push(`settlement export ${id} has duplicate provider settlement export states`);

    for (const local of localRows) {
      if (!local.settlementExportExternalRecordId) {
        differences.push('settlement import projection row missing settlement export external record id');
        continue;
      }
      if (ambiguousIds.has(local.settlementExportExternalRecordId)) continue;
      const provider = providerBySettlementId.get(local.settlementExportExternalRecordId)?.[0];
      if (!provider) {
        differences.push(`settlement import row ${local.settlementExportExternalRecordId} has no provider settlement export`);
        continue;
      }
      if (local.revisionIdentifier !== provider.revisionIdentifier) {
        differences.push(`settlement export ${provider.settlementExportExternalRecordId} revision differs: import=${local.revisionIdentifier ?? 'missing'} provider=${provider.revisionIdentifier ?? 'missing'}`);
      }
      if (!Number.isInteger(local.amountCents) || !Number.isInteger(provider.amountCents) || local.amountCents !== provider.amountCents) {
        differences.push(`settlement export ${provider.settlementExportExternalRecordId} amount differs: import=${local.amountCents ?? 'missing'} provider=${provider.amountCents ?? 'missing'}`);
      }
      if (local.loadExternalRecordId !== provider.loadExternalRecordId) {
        differences.push(`settlement export ${provider.settlementExportExternalRecordId} load linkage differs`);
      }
      if (local.dispatchExternalRecordId !== provider.dispatchExternalRecordId) {
        differences.push(`settlement export ${provider.settlementExportExternalRecordId} dispatch linkage differs`);
      }
      if (local.contractorExternalRecordId !== provider.contractorExternalRecordId) {
        differences.push(`settlement export ${provider.settlementExportExternalRecordId} contractor linkage differs`);
      }
    }
    for (const provider of providerRows) {
      if (!localRows.some((row) => row.settlementExportExternalRecordId === provider.settlementExportExternalRecordId)) {
        differences.push(`provider settlement export ${provider.settlementExportExternalRecordId} has no settlement import row`);
      }
    }
    return { matched: differences.length === 0, expected: totals(localRows), actual: totals(providerRows), differences };
  }

  private reconcileProjectionEvents(input: {
    request: IntegrationRequest;
    projectionKey: 'hoursOfServiceProjection' | 'positionProjection';
    providerEntityType: 'eld_status' | 'location_event';
    identityField: 'eldStatusExternalRecordId' | 'locationEventExternalRecordId';
    contentField: 'operationalStatus' | 'generalizedLocation';
    noun: string;
  }): IntegrationReconciliationResult | null {
    // The projection is the synthetic caller-supplied local-event projection
    // (hours-of-service events for ELD, position/ping events for GPS).
    // Reconciliation only reports missing, mismatched, duplicated, or orphaned
    // event rows as read-only diffs; it never applies or mutates hours-of-service
    // or location state in either direction.
    if (!input.request.payload || !Object.prototype.hasOwnProperty.call(input.request.payload, input.projectionKey)) return null;
    const projectionSource = input.request.payload[input.projectionKey];
    const malformedProjection = !Array.isArray(projectionSource) || projectionSource.some((row) => typeof row !== 'object' || row === null || Array.isArray(row));
    const projectRow = (row: Record<string, unknown>) => ({
      externalRecordId: stringField(row, input.identityField),
      equipmentExternalRecordId: stringField(row, 'equipmentExternalRecordId'),
      content: stringField(row, input.contentField),
      occurredAt: nullableString(row.occurredAt),
      revisionIdentifier: nullableString(row.revisionIdentifier)
    });
    const localRows = objectRows(projectionSource).map(projectRow);
    const providerRows = this.records
      .filter((record) => record.entityType === input.providerEntityType)
      .map((record) => ({
        externalRecordId: record.externalRecordId,
        equipmentExternalRecordId: stringField(record.payload, 'equipmentExternalRecordId'),
        content: stringField(record.payload, input.contentField),
        occurredAt: nullableString(record.occurredAt),
        revisionIdentifier: nullableString(record.revisionIdentifier)
      }));

    type EventRow = typeof localRows[number];
    const groupById = (rows: EventRow[]) => {
      const grouped = new Map<string, EventRow[]>();
      for (const row of rows) {
        if (!row.externalRecordId) continue;
        const matches = grouped.get(row.externalRecordId) ?? [];
        matches.push(row);
        grouped.set(row.externalRecordId, matches);
      }
      return grouped;
    };
    const localById = groupById(localRows);
    const providerById = groupById(providerRows);
    const duplicateLocalIds = [...localById.entries()].filter(([, rows]) => rows.length > 1).map(([id]) => id);
    const duplicateProviderIds = [...providerById.entries()].filter(([, rows]) => rows.length > 1).map(([id]) => id);
    const ambiguousIds = new Set([...duplicateLocalIds, ...duplicateProviderIds]);
    const differences: string[] = [];
    if (malformedProjection) differences.push(`${input.noun} projection contains malformed rows`);
    for (const id of duplicateLocalIds) differences.push(`${input.noun} event ${id} has duplicate projection rows`);
    for (const id of duplicateProviderIds) differences.push(`${input.noun} event ${id} has duplicate provider states`);

    for (const local of localRows) {
      if (!local.externalRecordId) {
        differences.push(`${input.noun} projection row missing external record id`);
        continue;
      }
      if (ambiguousIds.has(local.externalRecordId)) continue;
      const provider = providerById.get(local.externalRecordId)?.[0];
      if (!provider) {
        differences.push(`${input.noun} projection row ${local.externalRecordId} has no provider event`);
        continue;
      }
      if (local.revisionIdentifier !== provider.revisionIdentifier) {
        differences.push(`${input.noun} event ${provider.externalRecordId} revision differs: projection=${local.revisionIdentifier ?? 'missing'} provider=${provider.revisionIdentifier ?? 'missing'}`);
      }
      if (local.equipmentExternalRecordId !== provider.equipmentExternalRecordId) {
        differences.push(`${input.noun} event ${provider.externalRecordId} equipment linkage differs`);
      }
      if (local.content !== provider.content) {
        differences.push(`${input.noun} event ${provider.externalRecordId} ${input.contentField === 'operationalStatus' ? 'operational status' : 'generalized location'} differs`);
      }
      if (local.occurredAt !== provider.occurredAt) {
        differences.push(`${input.noun} event ${provider.externalRecordId} occurred-at differs`);
      }
    }
    for (const provider of providerRows) {
      if (!localRows.some((row) => row.externalRecordId === provider.externalRecordId)) {
        differences.push(`provider ${input.noun} event ${provider.externalRecordId} has no projection row`);
      }
    }
    return { matched: differences.length === 0, expected: totals(localRows), actual: totals(providerRows), differences };
  }

  private reconcileEldHoursOfService(request: IntegrationRequest): IntegrationReconciliationResult | null {
    return this.reconcileProjectionEvents({
      request,
      projectionKey: 'hoursOfServiceProjection',
      providerEntityType: 'eld_status',
      identityField: 'eldStatusExternalRecordId',
      contentField: 'operationalStatus',
      noun: 'hours-of-service'
    });
  }

  private reconcileGpsPositionEvents(request: IntegrationRequest): IntegrationReconciliationResult | null {
    return this.reconcileProjectionEvents({
      request,
      projectionKey: 'positionProjection',
      providerEntityType: 'location_event',
      identityField: 'locationEventExternalRecordId',
      contentField: 'generalizedLocation',
      noun: 'position'
    });
  }

  private reconcileAccountingJournalExport(request: IntegrationRequest): IntegrationReconciliationResult | null {
    // journalExportProjection is the synthetic caller-supplied settlement-export
    // projection: journal-entry-shaped batches that must be double-entry
    // consistent per the ledger doctrine. Reconciliation reports read-only
    // diffs over exported journal batches — batch entry counts, batch amount
    // hashes, entry line composition, and projection-side integrity — and never
    // applies or mutates journal state in either direction.
    if (!request.payload || !Object.prototype.hasOwnProperty.call(request.payload, 'journalExportProjection')) return null;
    const projectionSource = request.payload.journalExportProjection;
    const malformedProjection = !Array.isArray(projectionSource) || projectionSource.some((row) => typeof row !== 'object' || row === null || Array.isArray(row));

    type LineShape = { accountCode: string | null; debitCents: number | null; creditCents: number | null; contractorExternalRecordId: string | null; memo: string | null };
    type EntryShape = { batchExternalRecordId: string | null; entryExternalRecordId: string | null; entryDate: string | null; sourceReference: string | null; memo: string | null; lines: LineShape[]; revisionIdentifier: string | null };
    const projectLine = (row: Record<string, unknown>): LineShape => ({
      accountCode: stringField(row, 'accountCode'),
      debitCents: typeof row.debitCents === 'number' ? row.debitCents : null,
      creditCents: typeof row.creditCents === 'number' ? row.creditCents : null,
      contractorExternalRecordId: stringField(row, 'contractorExternalRecordId'),
      memo: stringField(row, 'memo')
    });
    const projectEntry = (batchExternalRecordId: string | null, row: Record<string, unknown>): EntryShape => ({
      batchExternalRecordId,
      entryExternalRecordId: stringField(row, 'entryExternalRecordId'),
      entryDate: stringField(row, 'entryDate'),
      sourceReference: stringField(row, 'sourceReference'),
      memo: stringField(row, 'memo'),
      lines: objectRows(row.lines).map(projectLine),
      revisionIdentifier: typeof row.revisionIdentifier === 'string' ? row.revisionIdentifier : null
    });

    const differences: string[] = [];
    if (malformedProjection) differences.push('journal export projection contains malformed rows');

    // Projection flattening with batch linkage; malformed batch/entry structure
    // is itself a diff because an unexportable projection must never reconcile clean.
    const localEntries: EntryShape[] = [];
    const batchMalformed = new Set<string>();
    for (const batchRow of objectRows(projectionSource)) {
      const batchId = stringField(batchRow, 'batchExternalRecordId');
      if (!batchId) {
        differences.push('journal export projection batch missing batch external record id');
      }
      if (!Array.isArray(batchRow.entries) || batchRow.entries.some((row) => typeof row !== 'object' || row === null || Array.isArray(row))) {
        differences.push(`journal batch ${batchId ?? 'unknown'} projection contains malformed entries`);
        if (batchId) batchMalformed.add(batchId);
      }
      for (const entryRow of objectRows(batchRow.entries)) {
        localEntries.push(projectEntry(batchId, entryRow));
      }
    }
    const providerEntries: EntryShape[] = this.records
      .filter((record) => record.entityType === 'journal_entry')
      .map((record) => ({
        batchExternalRecordId: stringField(record.payload, 'batchExternalRecordId'),
        entryExternalRecordId: record.externalRecordId,
        entryDate: stringField(record.payload, 'entryDate'),
        sourceReference: stringField(record.payload, 'sourceReference'),
        memo: stringField(record.payload, 'memo'),
        lines: objectRows(record.payload.lines).map(projectLine),
        revisionIdentifier: record.revisionIdentifier
      }));

    // Projection-side double-entry integrity, fail-closed on amounts: a line
    // must be single-sided with a non-negative integer amount, and every entry
    // must balance debits to credits exactly. Unbalanced or non-integer exports
    // violate the ledger doctrine and can never be validly exported.
    const integrityCompromisedEntries = new Set<string>();
    for (const entry of localEntries) {
      const key = `${entry.batchExternalRecordId ?? 'missing'}/${entry.entryExternalRecordId ?? 'missing'}`;
      let debitTotal = 0;
      let creditTotal = 0;
      let compromised = false;
      for (const line of entry.lines) {
        const debit = line.debitCents ?? 0;
        const credit = line.creditCents ?? 0;
        if ((line.debitCents !== null && !Number.isInteger(line.debitCents)) || (line.creditCents !== null && !Number.isInteger(line.creditCents)) || debit < 0 || credit < 0) {
          differences.push(`journal entry ${key} line amount is not a non-negative integer`);
          compromised = true;
          continue;
        }
        if ((debit > 0 && credit > 0) || (debit === 0 && credit === 0)) {
          differences.push(`journal entry ${key} line violates single-sided debit/credit doctrine`);
          compromised = true;
          continue;
        }
        debitTotal += debit;
        creditTotal += credit;
      }
      if (!compromised && debitTotal !== creditTotal) {
        differences.push(`journal entry ${key} is not double-entry balanced: debits ${debitTotal} != credits ${creditTotal}`);
        compromised = true;
      }
      if (compromised) integrityCompromisedEntries.add(key);
    }

    const compositeKey = (entry: EntryShape) => entry.batchExternalRecordId && entry.entryExternalRecordId ? `${entry.batchExternalRecordId}/${entry.entryExternalRecordId}` : null;
    const groupByComposite = (rows: EntryShape[]) => {
      const grouped = new Map<string, EntryShape[]>();
      for (const row of rows) {
        const key = compositeKey(row);
        if (!key) continue;
        const matches = grouped.get(key) ?? [];
        matches.push(row);
        grouped.set(key, matches);
      }
      return grouped;
    };
    const localByComposite = groupByComposite(localEntries);
    const providerByComposite = groupByComposite(providerEntries);
    const duplicateLocalKeys = [...localByComposite.entries()].filter(([, rows]) => rows.length > 1).map(([key]) => key);
    const duplicateProviderKeys = [...providerByComposite.entries()].filter(([, rows]) => rows.length > 1).map(([key]) => key);
    const ambiguousKeys = new Set([...duplicateLocalKeys, ...duplicateProviderKeys]);
    for (const key of duplicateLocalKeys) differences.push(`journal entry ${key} has duplicate projection rows`);
    for (const key of duplicateProviderKeys) differences.push(`journal entry ${key} has duplicate provider states`);

    // Batch-level control totals: entry counts and canonical amount hashes per
    // batch, compared fail-closed. The hash covers exactly the amount-bearing
    // line composition — entry id, account, integer debit/credit, contractor —
    // so any drift in exported amounts surfaces even when counts match.
    // Amounts render with absent-as-zero normalization — the ledger doctrine
    // zero-fills the missing side (line.debitCents ?? 0 at posting), so absent
    // and explicit zero are semantically identical. Non-integer or negative
    // forms still render distinctly and therefore never compare equal silently.
    const amountHashLines = (entries: EntryShape[]) => entries
      .flatMap((entry) => entry.lines.map((line) => [entry.entryExternalRecordId ?? '', line.accountCode ?? '', String(line.debitCents ?? 0), String(line.creditCents ?? 0), line.contractorExternalRecordId ?? '']))
      .sort();
    const batchIds = new Set([...localEntries.map((entry) => entry.batchExternalRecordId), ...providerEntries.map((entry) => entry.batchExternalRecordId)].filter((id): id is string => typeof id === 'string'));
    for (const batchId of batchIds) {
      if (batchMalformed.has(batchId)) continue;
      const localBatch = localEntries.filter((entry) => entry.batchExternalRecordId === batchId && !ambiguousKeys.has(compositeKey(entry) ?? ''));
      const providerBatch = providerEntries.filter((entry) => entry.batchExternalRecordId === batchId && !ambiguousKeys.has(compositeKey(entry) ?? ''));
      if (localBatch.length !== providerBatch.length) {
        differences.push(`journal batch ${batchId} entry count differs: projection=${localBatch.length} provider=${providerBatch.length}`);
      }
      const localHash = sha256Canonical(amountHashLines(localBatch));
      const providerHash = sha256Canonical(amountHashLines(providerBatch));
      if (localHash !== providerHash) {
        differences.push(`journal batch ${batchId} amount hash differs`);
      }
    }

    // Entry-level composition comparison for unambiguous matched pairs.
    const canonicalLines = (entry: EntryShape) => entry.lines
      .map((line) => [line.accountCode ?? '', String(line.debitCents ?? 0), String(line.creditCents ?? 0), line.contractorExternalRecordId ?? '', line.memo ?? ''])
      .sort();
    for (const local of localEntries) {
      const key = compositeKey(local);
      if (!key) {
        differences.push('journal export projection entry missing batch or entry external record id');
        continue;
      }
      if (ambiguousKeys.has(key) || integrityCompromisedEntries.has(key)) continue;
      const provider = providerByComposite.get(key)?.[0];
      if (!provider) {
        differences.push(`journal export projection entry ${key} has no provider journal entry`);
        continue;
      }
      if (local.revisionIdentifier !== provider.revisionIdentifier) {
        differences.push(`journal entry ${key} revision differs: projection=${local.revisionIdentifier ?? 'missing'} provider=${provider.revisionIdentifier ?? 'missing'}`);
      }
      if (local.entryDate !== provider.entryDate) {
        differences.push(`journal entry ${key} entry date differs`);
      }
      if (local.sourceReference !== provider.sourceReference) {
        differences.push(`journal entry ${key} source reference differs`);
      }
      const localLines = canonicalLines(local);
      const providerLines = canonicalLines(provider);
      if (localLines.length !== providerLines.length) {
        differences.push(`journal entry ${key} line count differs: projection=${localLines.length} provider=${providerLines.length}`);
      } else if (JSON.stringify(localLines) !== JSON.stringify(providerLines)) {
        // Canonical tuple comparison is fail-closed by construction: amounts
        // compare as exact string forms, so non-integer, missing, or drifted
        // amounts always produce a diff and are never skipped. Projection-side
        // integer validity is separately diffed in the integrity pass above.
        let amountDiff = false;
        let accountDiff = false;
        let contractorDiff = false;
        let memoDiff = false;
        for (let index = 0; index < localLines.length; index += 1) {
          const localLine = localLines[index]!;
          const providerLine = providerLines[index]!;
          if (localLine[0] !== providerLine[0]) accountDiff = true;
          else if (localLine[1] !== providerLine[1] || localLine[2] !== providerLine[2]) amountDiff = true;
          else if (localLine[3] !== providerLine[3]) contractorDiff = true;
          else if (localLine[4] !== providerLine[4]) memoDiff = true;
        }
        if (accountDiff) differences.push(`journal entry ${key} line account code differs`);
        if (amountDiff) differences.push(`journal entry ${key} line amount differs`);
        if (contractorDiff) differences.push(`journal entry ${key} line contractor linkage differs`);
        if (memoDiff) differences.push(`journal entry ${key} line memo differs`);
      }
    }
    for (const provider of providerEntries) {
      const key = compositeKey(provider);
      if (!key) {
        // Mirror the projection-side missing-id diff: a provider journal entry
        // without batch/entry linkage must never escape reconciliation silently.
        differences.push('provider journal entry missing batch or entry external record id');
        continue;
      }
      if (!localByComposite.has(key)) {
        differences.push(`provider journal entry ${key} has no projection row`);
      }
    }
    return { matched: differences.length === 0, expected: totals(localEntries), actual: totals(providerEntries), differences };
  }

  async pull(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationPullResult>> {
    const invalid = this.validate(request, 'pull');
    if (invalid) return invalid;
    try {
      const start = cursorOffset(request.cursor);
      const records = this.selectedRecords(request);
      return {
        outcome: 'success',
        synthetic: true,
        production: false,
        value: { records, nextCursor: `cursor:${start + records.length}`, controlTotals: integrationControlTotals(records) }
      };
    } catch (error) {
      return failure('invalid_cursor', error instanceof Error ? error.message : 'invalid synthetic integration cursor');
    }
  }

  async push(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationPushResult>> {
    const invalid = this.validate(request, 'push');
    if (invalid) return invalid;
    if (!request.payload) return failure('payload_required', 'push requires a canonical payload');
    const payloadSha256 = sha256Canonical(request.payload);
    const providerReference = `synthetic-${this.capabilities.provider}-${payloadSha256.slice(0, 24)}`;
    if (this.capabilities.provider === 'electronic_signature') {
      const documentInstanceId = typeof request.payload.requiredDocumentInstanceId === 'string' ? request.payload.requiredDocumentInstanceId : typeof request.payload.documentInstanceId === 'string' ? request.payload.documentInstanceId : `synthetic-document-${payloadSha256.slice(0, 16)}`;
      const documentSha256 = typeof request.payload.documentHash === 'string' ? request.payload.documentHash : typeof request.payload.documentSha256 === 'string' ? request.payload.documentSha256 : null;
      this.upsertRecord(immutableIntegrationRecord({
        entityType: 'contract_envelope',
        externalRecordId: providerReference,
        revisionIdentifier: 'rev-1',
        occurredAt: typeof request.payload.occurredAt === 'string' ? request.payload.occurredAt : '2026-01-01T00:00:00.000Z',
        payload: {
          synthetic: true,
          nonbinding: true,
          requiredDocumentInstanceId: documentInstanceId,
          documentHash: documentSha256,
          signatureEnvelopeId: typeof request.payload.signatureEnvelopeId === 'string' ? request.payload.signatureEnvelopeId : null,
          envelopeStatus: typeof request.payload.envelopeStatus === 'string' ? request.payload.envelopeStatus : 'sent',
          realProviderField: request.payload.realProviderField ?? null,
          sourcePayload: request.payload
        }
      }));
    }
    return {
      outcome: 'success',
      synthetic: true,
      production: false,
      value: { providerReference, payloadSha256, accepted: true }
    };
  }

  async reconcile(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationReconciliationResult>> {
    const invalid = this.validate(request, 'reconcile');
    if (invalid) return invalid;
    const specialized = this.capabilities.provider === 'electronic_signature'
      ? this.reconcileElectronicSignature(request)
      : this.capabilities.provider === 'fuel_card'
        ? this.reconcileFuelCardElectionLinkage(request)
        : this.capabilities.provider === 'tms_provider'
          ? this.reconcileTmsSettlementExport(request)
          : this.capabilities.provider === 'eld_provider'
            ? this.reconcileEldHoursOfService(request)
            : this.capabilities.provider === 'gps_provider'
              ? this.reconcileGpsPositionEvents(request)
              : this.capabilities.provider === 'accounting_system'
                ? this.reconcileAccountingJournalExport(request)
                : null;
    if (specialized && !(projectionControlTotalMergeProviders.includes(this.capabilities.provider) && request.expectedControlTotals)) {
      return { outcome: 'success', synthetic: true, production: false, value: specialized };
    }
    if (!request.expectedControlTotals) return failure('control_totals_required', 'reconciliation requires expected control totals');
    let records: IntegrationRecordEnvelope[];
    try {
      records = this.selectedRecords(request);
    } catch (error) {
      return failure('invalid_cursor', error instanceof Error ? error.message : 'invalid synthetic integration cursor');
    }
    const actual = integrationControlTotals(records);
    const differences = [
      ...(actual.recordCount === request.expectedControlTotals.recordCount ? [] : [`recordCount expected ${request.expectedControlTotals.recordCount} but provider fixture has ${actual.recordCount}`]),
      ...(actual.payloadSha256 === request.expectedControlTotals.payloadSha256 ? [] : ['payload hash mismatch']),
      ...(projectionControlTotalMergeProviders.includes(this.capabilities.provider) && specialized ? specialized.differences : [])
    ];
    return {
      outcome: 'success',
      synthetic: true,
      production: false,
      value: { matched: differences.length === 0, expected: request.expectedControlTotals, actual, differences }
    };
  }

  async health(environment: 'development' | 'staging' | 'production'): Promise<IntegrationHealthResult> {
    if (environment !== 'development') {
      return { status: 'disabled', productionConnectivity: 'not_configured', detail: 'synthetic mock provider is disabled outside development', capabilities: this.capabilities };
    }
    return { status: 'mock_ready', productionConnectivity: 'not_configured', detail: `synthetic fixture loaded with ${this.records.length} records; no provider connectivity attempted`, capabilities: this.capabilities };
  }
}

export function createMockIntegrationProviderAdapter(provider: IntegrationProviderKey, fixture: MockProviderFixture) {
  return new MockIntegrationProviderAdapter(provider, fixture);
}
