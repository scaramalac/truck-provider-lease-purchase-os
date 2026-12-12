import type { IntegrationOperationResult } from '@/lib/integrations/contracts';

export type IntegrationRetryPolicy = {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
};

export const syntheticIntegrationRetryPolicy: IntegrationRetryPolicy = {
  maxAttempts: 3,
  baseDelayMs: 250,
  maxDelayMs: 2000,
  backoffMultiplier: 2
};

export function integrationRetryDelayMs(policy: IntegrationRetryPolicy, attempt: number) {
  if (attempt < 1) throw new Error('retry attempt starts at 1');
  return Math.min(policy.maxDelayMs, policy.baseDelayMs * policy.backoffMultiplier ** (attempt - 1));
}

export function shouldRetryIntegrationResult(result: IntegrationOperationResult<unknown>, attempt: number, policy: IntegrationRetryPolicy = syntheticIntegrationRetryPolicy) {
  return result.outcome === 'retryable_failure' && attempt < policy.maxAttempts;
}
