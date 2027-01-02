import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import {
  approvedGovernedFunctionNames,
  explainedNonExemptExecutableGovernedFunctions
} from '@/lib/cut-call-path-inventory';

function governedFunctionName(functionIdentity: string) {
  const match = /^public\.([a-z][a-z0-9_]*)\(/.exec(functionIdentity);
  if (!match) throw new Error(`unexpected governed function identity shape: ${functionIdentity}`);
  return match[1]!;
}

describe('governed function inventory comprehensiveness', () => {
  it('registers the reviewed AUTH identity projection and signature webhook functions as approved outer governed functions', () => {
    expect(approvedGovernedFunctionNames).toEqual(expect.arrayContaining([
      'auth_identity_user_projection',
      'signature_webhook_consume_rate_limit',
      'signature_webhook_resolve_configuration',
      'signature_webhook_ingest'
    ]));
  });

  it('pins the exact explained non-exempt executable function inventory', () => {
    expect(explainedNonExemptExecutableGovernedFunctions).toEqual({
      legal_record_contractor_consent: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
      legal_withdraw_contractor_consent: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
      legal_begin_contractor_embedded_signing: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
      legal_complete_contractor_embedded_signing: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
      legal_decline_contractor_embedded_signing: 'contractor-transaction-internal governed function invoked through a caller-supplied transaction client, not an approved bare outer direct-access exemption',
      settlement_floor_deferral_dispute_initiate_scoped: 'contractor-transaction-internal governed initiation mediation invoked through a caller-supplied transaction client inside withDbContext from the protected-floor dispute initiation lane only, not an approved bare outer direct-access exemption',
      user_has_permission: 'enforcement-chain-internal boolean permission oracle invoked inside governed write enforcement chains, never called directly from request lanes',
      approval_actor_has_permission: 'enforcement-chain-internal boolean permission oracle invoked inside approval enforcement triggers, never called directly from request lanes',
      evidence_submission_org_permission: 'enforcement-chain-internal boolean permission oracle invoked inside evidence-reference validating triggers, never called directly from request lanes',
      legal_record_synthetic_reconciliation_confirmation: 'management-transaction-internal governed ceremony function invoked through a caller-supplied transaction client inside withDbContext, not an approved bare outer direct-access exemption',
      record_privileged_step_up_ceremony: 'management-transaction-internal governed ceremony function invoked through a caller-supplied transaction client inside withDbContext, not an approved bare outer direct-access exemption',
      app_session_bound_organization_id: 'enforcement-chain-internal session-binding resolution oracle invoked inside governed definer validation chains, never called directly from request lanes',
      app_session_bound_user_id: 'enforcement-chain-internal session-binding identity resolution oracle invoked inside governed definer validation chains, never called directly from request lanes',
      app_session_bound_contractor_id: 'enforcement-chain-internal session-binding contractor identity resolution oracle invoked inside audit write policy enforcement chains, never called directly from request lanes',
      app_validate_org_session_binding: 'enforcement-chain-internal session-binding validation oracle invoked inside governed definer write and derivation chains, never called directly from request lanes',
      record_enforcement_flash: 'management-transaction-internal governed function invoked through a caller-supplied transaction client inside withDbContext from enforcement-error handling only, not an approved bare outer direct-access exemption',
      settlement_negative_balance_outstanding: 'transaction-internal derivation oracle invoked inside governed settlement posting, sweep-recovery and write-off closure chains through a caller-supplied transaction client, never called directly from request lanes',
      step_up_record_attempt_scoped: 'management-transaction-internal governed ceremony-throttle function invoked through a caller-supplied transaction client inside withDbContext from the step-up verification lane only, not an approved bare outer direct-access exemption',
      step_up_recent_failure_count_scoped: 'management-transaction-internal governed throttle-count oracle invoked through a caller-supplied transaction client inside withDbContext from the step-up verification lane only, not an approved bare outer direct-access exemption',
      enforce_status_transition: 'enforcement-chain-internal SECURITY INVOKER transition guard invoked by database trigger attachments in the invoking lane, never called directly from request lanes'
    });
  });

  it('machine-reconciles executable registry rows with approved and explained inventories with zero unexplained delta', async () => {
    await systemDb(async (db) => {
      const result = await db.query<{ function_identity: string }>(
        `select function_identity
           from (
             select function_identity
               from runtime_security_definer_function_policy
              where allow_management_execute
                 or allow_contractor_execute
                 or allow_system_execute
                 or allow_anonymous_execute
             union all
             select function_identity
               from runtime_invoker_enforcement_function_policy
              where allow_management_execute
                 or allow_contractor_execute
                 or allow_system_execute
                 or allow_anonymous_execute
           ) executable_registry
          order by function_identity`
      );
      const executableNames = result.rows.map((row) => governedFunctionName(row.function_identity));
      expect(new Set(executableNames).size).toBe(executableNames.length);

      const approved = new Set<string>(approvedGovernedFunctionNames);
      const explained = new Set<string>(Object.keys(explainedNonExemptExecutableGovernedFunctions));
      const delta = {
        executableButUnexplained: executableNames.filter((name) => !approved.has(name) && !explained.has(name)),
        approvedButNotExecutable: [...approved].filter((name) => !executableNames.includes(name)).sort(),
        explainedButNotExecutable: [...explained].filter((name) => !executableNames.includes(name)).sort()
      };
      expect(delta).toEqual({
        executableButUnexplained: [],
        approvedButNotExecutable: [],
        explainedButNotExecutable: []
      });
    });
  });
});
