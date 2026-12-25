import type { PoolClient } from 'pg';

// R-4: privileged-action step-up enforcement-point machinery. Privileged action
// completion requires a fresh step-up verification record per the policy registry
// (migration 0253). The oracle is the database function assert_privileged_step_up;
// this helper invokes it and normalizes the refusal into a controlled error class
// actions can map to operator-visible outcomes.

export type PrivilegedActionClass = 'financial_approval' | 'legal_execution' | 'administrative_configuration';

export class PrivilegedStepUpRequiredError extends Error {
  constructor(public readonly actionClass: PrivilegedActionClass, cause: string) {
    super(`privileged-step-up-required:${actionClass}:${cause}`);
    this.name = 'PrivilegedStepUpRequiredError';
  }
}

export async function requirePrivilegedStepUp(db: PoolClient, organizationId: string, userId: string, actionClass: PrivilegedActionClass): Promise<void> {
  try {
    await db.query('select assert_privileged_step_up($1,$2,$3)', [organizationId, userId, actionClass]);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('step-up')) throw new PrivilegedStepUpRequiredError(actionClass, message);
    throw error;
  }
}
