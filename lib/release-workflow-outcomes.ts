export type WorkflowOutcomeCheckStatus = 'pass' | 'warn' | 'fail';

export const requiredCiOutcomeSteps = [
  'checkout',
  'setup_node',
  'npm_ci',
  'npm_audit',
  'secret_scan',
  'host_absolute_path_scan',
  'create_ci_database_roles',
  'configure_ci_environment',
  'provision_runtime_actor_roles',
  'database_migrations',
  'migration_repeatability',
  'migration_list_governance',
  'database_seed',
  'backup_restore_verification',
  'backup_restore_evidence_upload',
  'align_runtime_database_access',
  'verify_runtime_role_topology',
  'verify_actor_runtime_privileges',
  'runtime_conformance_scratch',
  'gate_c_scan',
  'lint',
  'public_export',
  'typecheck',
  'legal_validation',
  'phase12_validation',
  'unit_tests',
  'cut_auth_suite',
  'build',
  'frontend_performance',
  'request_server_environment_probe',
  'request_server_environment_attestation',
  'request_server_environment_attestation_upload',
  'playwright_install',
  'e2e_tests',
  'lifecycle_simulation',
  'synthetic_lifecycle_evidence_upload',
  'performance_smoke',
  'performance_smoke_evidence_upload',
  'audit_chain',
  'integration_contracts'
] as const;

export function evaluateRequiredCiOutcomeSteps(stepOutcomes: Record<string, string>, ciRun: boolean) {
  const outcomeEntries = requiredCiOutcomeSteps.map((step) => `${step}=${stepOutcomes[step] ?? 'not_reported'}`);
  const unsuccessfulOutcomes = outcomeEntries.filter((entry) => !entry.endsWith('=success'));
  const status: WorkflowOutcomeCheckStatus = !ciRun ? 'warn' : unsuccessfulOutcomes.length ? 'fail' : 'pass';
  return { outcomeEntries, unsuccessfulOutcomes, status };
}
