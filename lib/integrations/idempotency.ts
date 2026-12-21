import { sha256Canonical } from '@/lib/canonical-json';
import type { IntegrationOperationResult } from '@/lib/integrations/contracts';

type StoredIntegrationResult = {
  requestHash: string;
  result: unknown;
};

/**
 * Real adapter stores must make `runExclusive` mutually exclude the check,
 * provider operation, and result write for the same scope/key across every
 * application instance. A non-atomic get-then-set contract is not acceptable
 * outside these development mocks.
 */
export interface IntegrationIdempotencyStore {
  get(scope: string, key: string): Promise<StoredIntegrationResult | undefined>;
  set(scope: string, key: string, value: StoredIntegrationResult): Promise<void>;
  runExclusive<T>(scope: string, key: string, operation: () => Promise<T>): Promise<T>;
}

export class InMemoryIntegrationIdempotencyStore implements IntegrationIdempotencyStore {
  readonly developmentOnly = true;
  private readonly records = new Map<string, StoredIntegrationResult>();
  private readonly locks = new Map<string, Promise<void>>();

  async get(scope: string, key: string) {
    return this.records.get(`${scope}:${key}`);
  }

  async set(scope: string, key: string, value: StoredIntegrationResult) {
    this.records.set(`${scope}:${key}`, value);
  }

  async runExclusive<T>(scope: string, key: string, operation: () => Promise<T>): Promise<T> {
    const lockKey = `${scope}:${key}`;
    const prior = this.locks.get(lockKey) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve) => { release = resolve; });
    this.locks.set(lockKey, prior.then(() => current));
    await prior;
    try {
      return await operation();
    } finally {
      release();
    }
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
  operation: () => Promise<IntegrationOperationResult<T>>;
}): Promise<{ result: IntegrationOperationResult<T>; replayed: boolean }> {
  if (!input.idempotencyKey || input.idempotencyKey.length < 12) throw new Error('integration idempotency keys must be stable and at least 12 characters');
  const requestHash = integrationRequestFingerprint(input.request);
  return input.store.runExclusive(input.scope, input.idempotencyKey, async () => {
    const existing = await input.store.get(input.scope, input.idempotencyKey);
    if (existing) {
      if (existing.requestHash !== requestHash) throw new Error('integration idempotency key conflict: same key used for a different request');
      return { result: existing.result as IntegrationOperationResult<T>, replayed: true };
    }
    const result = await input.operation();
    if (result.outcome !== 'retryable_failure') {
      await input.store.set(input.scope, input.idempotencyKey, { requestHash, result });
    }
    return { result, replayed: false };
  });
}
