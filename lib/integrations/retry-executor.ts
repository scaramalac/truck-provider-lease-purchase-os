import type { IntegrationOperationResult } from '@/lib/integrations/contracts';
import { integrationRetryDelayMs, shouldRetryIntegrationResult, syntheticIntegrationRetryPolicy, type IntegrationRetryPolicy } from '@/lib/integrations/retry';

function defaultSleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function executeIntegrationOperationWithRetry<T>(input: {
  operation: (attempt: number) => Promise<IntegrationOperationResult<T>>;
  policy?: IntegrationRetryPolicy;
  sleep?: (ms: number) => Promise<void>;
}): Promise<IntegrationOperationResult<T>> {
  const policy = input.policy ?? syntheticIntegrationRetryPolicy;
  const sleep = input.sleep ?? defaultSleep;
  for (let attempt = 1; attempt <= policy.maxAttempts; attempt += 1) {
    const result = await input.operation(attempt);
    if (!shouldRetryIntegrationResult(result, attempt, policy)) return result;
    const requestedDelay = result.outcome === 'retryable_failure' ? result.failure.retryAfterMs : undefined;
    await sleep(Math.min(policy.maxDelayMs, requestedDelay ?? integrationRetryDelayMs(policy, attempt)));
  }
  throw new Error('integration retry executor exited unexpectedly');
}
