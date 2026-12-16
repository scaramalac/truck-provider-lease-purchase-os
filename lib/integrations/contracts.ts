import { sha256Canonical } from '@/lib/canonical-json';

export type IntegrationProviderKey = 'datatruck' | 'eld_provider' | 'gps_provider' | 'accounting_system' | 'electronic_signature' | 'fuel_card' | 'tms_provider';
export type IntegrationEnvironment = 'development' | 'staging' | 'production';
export type IntegrationOperationKind = 'pull' | 'push' | 'reconcile' | 'health';
export type IntegrationDirection = 'inbound' | 'outbound' | 'bidirectional';

export type IntegrationProviderCapabilities = {
  provider: IntegrationProviderKey;
  direction: IntegrationDirection;
  supportedOperations: readonly IntegrationOperationKind[];
  supportedEntityTypes: readonly string[];
  mockOnly: true;
  productionActivated: false;
  productionWritebackEnabled: false;
  idempotencyRequired: true;
  retryOwnership: 'application';
  webhookAuthentication: 'provider_specific_required' | 'not_applicable';
};

export type IntegrationRecordEnvelope = {
  entityType: string;
  externalRecordId: string;
  revisionIdentifier: string | null;
  occurredAt: string;
  payload: Record<string, unknown>;
  payloadHash: string;
};

export type IntegrationControlTotals = {
  recordCount: number;
  payloadSha256: string;
};

export type IntegrationRequest = {
  provider: IntegrationProviderKey;
  operation: Exclude<IntegrationOperationKind, 'health'>;
  /** Caller-declared only for synthetic mocks; real adapters must derive environment from server configuration. */
  environment: IntegrationEnvironment;
  idempotencyKey: string;
  entityType?: string;
  cursor?: string;
  limit?: number;
  payload?: Record<string, unknown>;
  /** Must describe the exact cursor/entity/limit window being reconciled before financial reconciliation may rely on it. */
  expectedControlTotals?: IntegrationControlTotals;
};

export type IntegrationFailure = {
  category: 'retryable' | 'permanent';
  code: string;
  message: string;
  retryAfterMs?: number;
};

export type IntegrationOperationResult<T> = {
  outcome: 'success';
  synthetic: true;
  production: false;
  value: T;
} | {
  outcome: 'retryable_failure' | 'permanent_failure';
  synthetic: true;
  production: false;
  failure: IntegrationFailure;
};

export type IntegrationPullResult = {
  records: IntegrationRecordEnvelope[];
  nextCursor: string;
  controlTotals: IntegrationControlTotals;
};

export type IntegrationPushResult = {
  providerReference: string;
  payloadSha256: string;
  accepted: true;
};

export type IntegrationReconciliationResult = {
  matched: boolean;
  expected: IntegrationControlTotals;
  actual: IntegrationControlTotals;
  differences: string[];
};

/** Synthetic projection of legal_required_document_instances joined through signature_envelope_documents to signature_envelopes. */
export type ElectronicSignatureEnvelopeStateProjection = {
  providerEnvelopeId?: string;
  signatureEnvelopeId?: string;
  requiredDocumentInstanceId?: string;
  status?: string;
  documentHash?: string;
};

/** Synthetic settlement-ledger deduction projection used only for reconciliation diffs, never deduction application. */
export type FuelCardSettlementDeductionLinkageProjection = {
  fuelTransactionExternalRecordId?: string;
  transactionExternalRecordId?: string;
  contractorExternalRecordId?: string;
  cardholderExternalRecordId?: string;
  serviceExternalRecordId?: string;
  serviceKey?: string;
  electionExternalRecordId?: string;
  electionId?: string;
  electionSignedAffirmatively?: boolean;
  amountCents?: number;
};

/** Synthetic TMS settlement-import projection used only for reconciliation diffs, never settlement application. */
export type TmsSettlementImportProjection = {
  settlementExportExternalRecordId?: string;
  loadExternalRecordId?: string;
  dispatchExternalRecordId?: string;
  contractorExternalRecordId?: string;
  amountCents?: number;
  revisionIdentifier?: string | null;
};

/** Synthetic ELD hours-of-service event projection used only for reconciliation diffs, never hours-of-service application. */
export type EldHoursOfServiceEventProjection = {
  eldStatusExternalRecordId?: string;
  equipmentExternalRecordId?: string;
  operationalStatus?: string;
  occurredAt?: string;
  revisionIdentifier?: string | null;
};

/** Synthetic GPS position/ping projection used only for reconciliation diffs, never location-state application. */
export type GpsPositionEventProjection = {
  locationEventExternalRecordId?: string;
  equipmentExternalRecordId?: string;
  generalizedLocation?: string;
  occurredAt?: string;
  revisionIdentifier?: string | null;
};

/**
 * Synthetic accounting-export journal-line projection. Lines are single-sided
 * per the ledger doctrine: exactly one of debitCents/creditCents is a
 * non-negative integer and the other is absent or zero. Used only for
 * reconciliation diffs, never journal application.
 */
export type AccountingJournalLineProjection = {
  accountCode?: string;
  debitCents?: number;
  creditCents?: number;
  contractorExternalRecordId?: string;
  memo?: string;
};

/** Synthetic accounting-export journal-entry projection used only for reconciliation diffs, never journal application. */
export type AccountingJournalEntryProjection = {
  entryExternalRecordId?: string;
  entryDate?: string;
  sourceReference?: string;
  memo?: string;
  lines?: AccountingJournalLineProjection[];
};

/**
 * Synthetic accounting-export journal-batch projection. Settlement exports
 * toward the accounting provider are journal-entry-shaped batches that must be
 * double-entry consistent per the ledger doctrine — every entry balances
 * debits to credits exactly in integer cents. Used only for reconciliation
 * diffs, never export application.
 */
export type AccountingJournalBatchProjection = {
  batchExternalRecordId?: string;
  entries?: AccountingJournalEntryProjection[];
};

export type IntegrationHealthResult = {
  status: 'mock_ready' | 'disabled';
  productionConnectivity: 'not_configured';
  detail: string;
  capabilities: IntegrationProviderCapabilities;
};

/**
 * Framework invariant for inbound cost-bearing integrations: provider-derived
 * deduction candidates are evidence inputs only. Every derived deduction must
 * trace to a signed affirmative election row at the exact contractor/service
 * election grain. Missing or invalid linkage is a reconciliation difference and
 * must never be auto-applied to settlement state. The fuel-card adapter is the
 * canonical implementation of this doctrine for all inbound cost-bearing adapters.
 */
export interface IntegrationProviderAdapter {
  capabilities: IntegrationProviderCapabilities;
  pull(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationPullResult>>;
  push(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationPushResult>>;
  reconcile(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationReconciliationResult>>;
  health(environment: IntegrationEnvironment): Promise<IntegrationHealthResult>;
}

export function createIntegrationRecord(input: Omit<IntegrationRecordEnvelope, 'payloadHash'>): IntegrationRecordEnvelope {
  return { ...input, payloadHash: sha256Canonical(input.payload) };
}

export function integrationControlTotals(records: IntegrationRecordEnvelope[]): IntegrationControlTotals {
  return {
    recordCount: records.length,
    payloadSha256: sha256Canonical(records.map((record) => [record.entityType, record.externalRecordId, record.revisionIdentifier, record.payloadHash]))
  };
}

export function validateIntegrationRequest(adapter: IntegrationProviderAdapter, request: IntegrationRequest): IntegrationFailure | null {
  if (request.provider !== adapter.capabilities.provider) return { category: 'permanent', code: 'provider_mismatch', message: 'request provider does not match adapter provider' };
  if (request.environment !== 'development') return { category: 'permanent', code: 'production_activation_disabled', message: 'mock integration adapters are restricted to synthetic development fixtures' };
  if (!adapter.capabilities.supportedOperations.includes(request.operation)) return { category: 'permanent', code: 'operation_unsupported', message: `${request.operation} is outside declared provider capabilities` };
  if (!request.idempotencyKey || request.idempotencyKey.length < 12) return { category: 'permanent', code: 'idempotency_key_required', message: 'integration operations require a stable idempotency key' };
  if (request.entityType && !adapter.capabilities.supportedEntityTypes.includes(request.entityType)) return { category: 'permanent', code: 'entity_type_unsupported', message: `${request.entityType} is outside declared provider capabilities` };
  return null;
}
