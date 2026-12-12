import { sha256Canonical } from '@/lib/canonical-json';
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

export type MockProviderFixture = {
  syntheticOnly: true;
  providers: Partial<Record<IntegrationProviderKey, { records: FixtureRecord[] }>>;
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
  }
};

function cursorOffset(cursor: string | undefined) {
  if (!cursor) return 0;
  if (!/^cursor:[0-9]+$/.test(cursor)) throw new Error('invalid synthetic integration cursor');
  return Number(cursor.slice('cursor:'.length));
}

function failure(code: string, message: string): IntegrationOperationResult<never> {
  return { outcome: 'permanent_failure', synthetic: true, production: false, failure: { category: 'permanent', code, message } };
}

export class MockIntegrationProviderAdapter implements IntegrationProviderAdapter {
  readonly capabilities: IntegrationProviderCapabilities;
  private readonly records: IntegrationRecordEnvelope[];

  constructor(provider: IntegrationProviderKey, fixture: MockProviderFixture) {
    if (!fixture.syntheticOnly) throw new Error('mock integration fixtures must be explicitly synthetic-only');
    this.capabilities = Object.freeze({ provider, ...providerCapabilities[provider] });
    this.records = (fixture.providers[provider]?.records ?? []).map((record) => {
      const normalized = createIntegrationRecord({
        entityType: record.entityType,
        externalRecordId: record.externalRecordId,
        revisionIdentifier: record.revisionIdentifier,
        occurredAt: record.occurredAt,
        payload: record.payload
      });
      if (record.payloadHash && record.payloadHash !== normalized.payloadHash) throw new Error(`fixture payload hash mismatch for ${provider} ${record.externalRecordId}`);
      return normalized;
    });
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
    return {
      outcome: 'success',
      synthetic: true,
      production: false,
      value: { providerReference: `synthetic-${this.capabilities.provider}-${payloadSha256.slice(0, 24)}`, payloadSha256, accepted: true }
    };
  }

  async reconcile(request: IntegrationRequest): Promise<IntegrationOperationResult<IntegrationReconciliationResult>> {
    const invalid = this.validate(request, 'reconcile');
    if (invalid) return invalid;
    if (!request.expectedControlTotals) return failure('control_totals_required', 'reconciliation requires expected control totals');
    const { limit: _limit, ...reconciliationRequest } = request;
    const records = this.selectedRecords(reconciliationRequest);
    const actual = integrationControlTotals(records);
    const differences = [
      ...(actual.recordCount === request.expectedControlTotals.recordCount ? [] : [`recordCount expected ${request.expectedControlTotals.recordCount} but provider fixture has ${actual.recordCount}`]),
      ...(actual.payloadSha256 === request.expectedControlTotals.payloadSha256 ? [] : ['payload hash mismatch'])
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
