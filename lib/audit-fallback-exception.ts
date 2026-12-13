export type ControlledSystemAuditFallbackException = {
  id: 'audit-log-system-fallback';
  file: 'lib/audit.ts';
  functionName: 'auditLog';
  lane: 'controlled-system-nonrequest';
  directAccessKind: 'systemdb';
  residualBranchActorTypes: readonly ['system', 'anonymous'];
  permittedFallbackActorTypes: readonly ['system', 'anonymous'];
  prohibitedRequestRuntimeActorTypes: readonly ['system', 'anonymous'];
  justification: string;
  boundary: string;
};

export const controlledSystemAuditFallbackException: ControlledSystemAuditFallbackException = {
  id: 'audit-log-system-fallback',
  file: 'lib/audit.ts',
  functionName: 'auditLog',
  lane: 'controlled-system-nonrequest',
  directAccessKind: 'systemdb',
  residualBranchActorTypes: ['system', 'anonymous'],
  permittedFallbackActorTypes: ['system', 'anonymous'],
  prohibitedRequestRuntimeActorTypes: ['system', 'anonymous'],
  justification: 'Controlled non-request system jobs can require append-only audit evidence when no caller transaction client exists; audit_insert_scoped intentionally supports only management and contractor request-runtime actors. No active anonymous fallback use is justified or present.',
  boundary: 'The fallback branch inside auditLog is the sole permitted direct systemDb audit insertion exception in request-runtime source. Management/contractor no-client calls must use audit_insert_scoped, and system/anonymous no-client request-runtime call sites must remain zero.'
};
