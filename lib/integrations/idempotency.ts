import { sha256Canonical } from '@/lib/canonical-json';

type StoredIntegrationResult = {
  requestHash: string;
  result: unknown;
};

export interface IntegrationIdempotencyStore {
  get(scope: string, key: string): Promise<StoredIntegrationResult | undefined>;
  set(scope: string, key: string, value: StoredIntegrationResult): Promise<void>;
}

export class InMemoryIntegrationIdempotencyStore implements IntegrationIdempotencyStore {
  readonly developmentOnly = true;
  private readonly records = new Map<string, StoredIntegrationResult>();

  async get(scope: string, key: string) {
    return this.records.get(`${scope}:${key}`);
  }

  async set(scope: string, key: string, value: StoredIntegrationResult) {
    this.records.set(`${scope}:${key}`, value);
  }
}

export function integrationRequestFingerprint(request: unknown) {
  return sha256Canonical(request);
}

export async function executeIdempotentIntegrationOperation<T>(input: {
  store: IntegrationIdempotencyStore;
  scope: string;
  idempotencyKey: string;
  request: unknown;
  operation: () => Promise<T>;
}): Promise<{ result: T; replayed: boolean }> {
  if (!input.idempotencyKey || input.idempotencyKey.length < 12) throw new Error('integration idempotency keys must be stable and at least 12 characters');
  const requestHash = integrationRequestFingerprint(input.request);
  const existing = await input.store.get(input.scope, input.idempotencyKey);
  if (existing) {
    if (existing.requestHash !== requestHash) throw new Error('integration idempotency key conflict: same key used for a different request');
    return { result: existing.result as T, replayed: true };
  }
  const result = await input.operation();
  await input.store.set(input.scope, input.idempotencyKey, { requestHash, result });
  return { result, replayed: false };
}
