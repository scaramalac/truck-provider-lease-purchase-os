// Integrated exact-commit validation — canonical machine probe registry.
//
// Implements noe's integrated-validation threat model
// (lane-evidence/noe/integrated-validation-threat-model-2026-12-17.md) and the
// machine-readable probe matrix companion as machine-native registry data.
// Semantic rebase drift is a first-class threat: the exact-commit integrated
// candidate must prove cross-domain invariants at its own SHA, and inherited
// intermediate merge-train validation is never sufficient.
//
// This module is registry data only — the evaluator lives in
// lib/integrated-validation-gate.ts. Synthetic development evidence only;
// nothing here authorizes production use.

export const INTEGRATED_VALIDATION_PACK_SCHEMA = 'integrated-validation-pack/v1' as const;
export const INTEGRATED_VALIDATION_PROBE_SCHEMA = 'integrated-validation-probe/v1' as const;

export type IntegratedProbeClass =
  | 'provenance'
  | 'provenance/composition'
  | 'provenance/surface'
  | 'migration'
  | 'migration/catalog'
  | 'schema-integrity'
  | 'fixture'
  | 'finance-invariant'
  | 'finance-legal-invariant'
  | 'security-isolation'
  | 'legal-signature-security'
  | 'legal-document-security'
  | 'document-security'
  | 'auth-security'
  | 'evidence-security'
  | 'operational-security'
  | 'validation-infrastructure';

export interface IntegratedProbeDefinition {
  id: string;
  class: IntegratedProbeClass;
  required: true;
  // Every probe must produce positive-control evidence; probes whose assurance
  // is substantially negative (isolation/refusal/rejection shapes) additionally
  // require a negative control with full non-vacuity evidence.
  requiresNegativeControl: boolean;
  artifactKey: string;
  existingCoverage: readonly string[];
}

// Canonical probe inventory — exactly the 32 probes of the noe matrix at
// integrated-validation-probe-matrix-2026-12-17.json (8ce1c72 series plus migration hash-lineage probe).
// Negative-control requirement is derived from the matrix negativeControl
// field semantics: probes whose negative control is an isolation/refusal/
// rejection shape that could pass vacuously require the full non-vacuity
// evidence pack; composition/provenance probes whose negative shape is pure
// fail-closed absence detection are marked false.
export const INTEGRATED_PROBES: readonly IntegratedProbeDefinition[] = Object.freeze([
  { id: 'exact-commit-provenance', class: 'provenance', required: true, requiresNegativeControl: false, artifactKey: 'exactCommitProvenance', existingCoverage: Object.freeze([]) },
  { id: 'migration-chain-integrity', class: 'migration', required: true, requiresNegativeControl: true, artifactKey: 'migrationChainIntegrity', existingCoverage: Object.freeze(['tests/unit/migration-runner.test.ts', 'tests/unit/database-foundation.test.ts']) },
  { id: 'migration-upgrade-path-replay', class: 'migration', required: true, requiresNegativeControl: true, artifactKey: 'migrationUpgradePathReplay', existingCoverage: Object.freeze([]) },
  { id: 'database-object-live-catalog', class: 'migration/catalog', required: true, requiresNegativeControl: true, artifactKey: 'databaseObjectLiveCatalog', existingCoverage: Object.freeze([]) },
  { id: 'seed-readiness-premutation', class: 'fixture', required: true, requiresNegativeControl: false, artifactKey: 'seedReadinessPremutation', existingCoverage: Object.freeze([]) },
  { id: 'settlement-double-entry-integrity', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'settlementDoubleEntryIntegrity', existingCoverage: Object.freeze(['tests/unit/settlement-escrow.test.ts', 'tests/unit/tms-settlement-import-reconciliation.test.ts']) },
  { id: 'settlement-protected-floor-recoupment', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'settlementProtectedFloorRecoupment', existingCoverage: Object.freeze(['tests/unit/settlement-protected-floor-waterfall-db.test.ts', 'tests/unit/settlement-floor-lifecycle-repair-db.test.ts']) },
  { id: 'settlement-reversal-lineage', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'settlementReversalLineage', existingCoverage: Object.freeze(['tests/unit/settlement-floor-lifecycle-repair-db.test.ts']) },
  { id: 'escrow-reserve-integrity', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'escrowReserveIntegrity', existingCoverage: Object.freeze(['tests/unit/escrow-interest-concurrency.test.ts']) },
  { id: 'ancillary-consent-activation-integrity', class: 'finance-legal-invariant', required: true, requiresNegativeControl: true, artifactKey: 'ancillaryConsentActivationIntegrity', existingCoverage: Object.freeze([]) },
  { id: 'rls-cross-tenant-isolation', class: 'security-isolation', required: true, requiresNegativeControl: true, artifactKey: 'rlsCrossTenantIsolation', existingCoverage: Object.freeze(['tests/unit/signature-rls.test.ts', 'tests/unit/contractor-signing-isolation.test.ts', 'tests/unit/legal-workflow-rls.test.ts', 'tests/unit/legal-management-rls.test.ts']) },
  { id: 'auth-control-plane-forced-rls', class: 'security-isolation', required: true, requiresNegativeControl: true, artifactKey: 'authControlPlaneForcedRls', existingCoverage: Object.freeze(['tests/unit/auth-control-plane-forced-rls-migration.test.ts', 'tests/unit/auth-production-isolation.test.ts', 'tests/unit/auth-security.test.ts']) },
  { id: 'signature-webhook-intake-isolation', class: 'legal-signature-security', required: true, requiresNegativeControl: true, artifactKey: 'signatureWebhookIntakeIsolation', existingCoverage: Object.freeze([]) },
  { id: 'signature-execution-boundary', class: 'legal-signature-security', required: true, requiresNegativeControl: true, artifactKey: 'signatureExecutionBoundary', existingCoverage: Object.freeze([]) },
  { id: 'integration-merge-composition-reconciliation', class: 'provenance/composition', required: true, requiresNegativeControl: false, artifactKey: 'integrationMergeCompositionReconciliation', existingCoverage: Object.freeze([]) },
  { id: 'migration-dynamic-manifest-governance', class: 'migration', required: true, requiresNegativeControl: true, artifactKey: 'migrationDynamicManifestGovernance', existingCoverage: Object.freeze(['tests/unit/migration-list-sync.test.ts', 'tests/unit/database-foundation.test.ts']) },
  { id: 'migration-renumber-preservation', class: 'migration', required: true, requiresNegativeControl: true, artifactKey: 'migrationRenumberPreservation', existingCoverage: Object.freeze([]) },
  { id: 'migration-immutability-hash-lineage', class: 'schema-integrity', required: true, requiresNegativeControl: true, artifactKey: 'migrationImmutabilityHashLineage', existingCoverage: Object.freeze([]) },
  { id: 'product-evidence-surface-separation', class: 'provenance/surface', required: true, requiresNegativeControl: false, artifactKey: 'productEvidenceSurfaceSeparation', existingCoverage: Object.freeze([]) },
  { id: 'identity-token-invitation-integrity', class: 'auth-security', required: true, requiresNegativeControl: true, artifactKey: 'identityTokenInvitationIntegrity', existingCoverage: Object.freeze([]) },
  { id: 'purchase-payment-idempotency-integrity', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'purchasePaymentIdempotencyIntegrity', existingCoverage: Object.freeze([]) },
  { id: 'document-upload-tenant-idempotency', class: 'document-security', required: true, requiresNegativeControl: true, artifactKey: 'documentUploadTenantIdempotency', existingCoverage: Object.freeze([]) },
  { id: 'evidence-approval-primitives-integrity', class: 'evidence-security', required: true, requiresNegativeControl: true, artifactKey: 'evidenceApprovalPrimitivesIntegrity', existingCoverage: Object.freeze([]) },
  { id: 'signature-envelope-concurrency-immutability', class: 'legal-signature-security', required: true, requiresNegativeControl: true, artifactKey: 'signatureEnvelopeConcurrencyImmutability', existingCoverage: Object.freeze([]) },
  { id: 'output-download-export-security', class: 'document-security', required: true, requiresNegativeControl: true, artifactKey: 'outputDownloadExportSecurity', existingCoverage: Object.freeze([]) },
  { id: 'contract-legal-generation-immutability', class: 'legal-document-security', required: true, requiresNegativeControl: true, artifactKey: 'contractLegalGenerationImmutability', existingCoverage: Object.freeze([]) },
  { id: 'ancillary-verification-reconciliation-independence', class: 'finance-legal-invariant', required: true, requiresNegativeControl: true, artifactKey: 'ancillaryVerificationReconciliationIndependence', existingCoverage: Object.freeze([]) },
  { id: 'ancillary-financial-correction-ledger-integrity', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'ancillaryFinancialCorrectionLedgerIntegrity', existingCoverage: Object.freeze([]) },
  { id: 'runtime-privilege-control-plane', class: 'security-isolation', required: true, requiresNegativeControl: true, artifactKey: 'runtimePrivilegeControlPlane', existingCoverage: Object.freeze(['tests/unit/rob-permission-resolvers-rls.test.ts']) },
  { id: 'launch-gate-admin-lifecycle-integrity', class: 'operational-security', required: true, requiresNegativeControl: true, artifactKey: 'launchGateAdminLifecycleIntegrity', existingCoverage: Object.freeze(['tests/unit/admin-optimistic-concurrency.test.ts']) },
  { id: 'settlement-reconciliation-exception-disposition', class: 'finance-invariant', required: true, requiresNegativeControl: true, artifactKey: 'settlementReconciliationExceptionDisposition', existingCoverage: Object.freeze(['tests/unit/settlement-reconciliation-approval.test.ts']) },
  { id: 'uat-harness-machine-input-presence', class: 'validation-infrastructure', required: true, requiresNegativeControl: true, artifactKey: 'uatHarnessMachineInputPresence', existingCoverage: Object.freeze([]) }
] as const);

export const INTEGRATED_PROBE_IDS: readonly string[] = Object.freeze(INTEGRATED_PROBES.map((probe) => probe.id));

// Machine-recorded non-goals (pluto hardening): a green integrated-validation
// pack certifies ONLY the items in `certifies`. The exact wording is part of
// the machine contract so a green engineering artifact can never be misread as
// legal, production, provider, or customer-data authorization.
export const INTEGRATED_VALIDATION_CERTIFIES =
  'integrated engineering composition and control execution at the exact candidate only' as const;
export const INTEGRATED_VALIDATION_DOES_NOT_CERTIFY: readonly string[] = Object.freeze([
  'legal/canon compliance of generated documents or economics',
  'legal approval or contract enforceability',
  'production readiness, deployment authorization, or live external transactions',
  'external provider compatibility',
  'customer-data readiness or operational security approval'
] as const);

// Non-vacuity evidence required for every negative probe result
// (machineNonVacuityEvidence). Absence of any field makes the negative result
// non-evidence and fails closed.
export const NEGATIVE_NONVACUITY_REQUIRED_FIELDS: readonly string[] = Object.freeze([
  'controlPairingId',
  'preStateEvidence',
  'positiveControlWitness',
  'observedReasonCode',
  'reasonCodeAllowlisted',
  'postStateEvidence',
  'isolationSemantics',
  'artifactRefs'
] as const);

// Known certification-machinery defect registry (artifactIdentityHardening
// knownDefectRule): any defect listed here fails closed until the pack carries
// an explicit machine-readable disposition for it.
export const KNOWN_MACHINERY_DEFECTS: readonly { id: string; detail: string }[] = Object.freeze([
  {
    id: 'RT-G24V-01',
    detail: 'G14 cross-reference control dead in production CLI path (no canon applicability injection) — release-tester differential proof P1a/P1b'
  }
] as const);

export interface IntegratedValidationWaiver {
  waiverId: string;
  probeIds: string[];
  scope: string;
  expiry: string;
  owner: string;
  applicability: string;
  decisionArtifactRef: unknown;
  productionInferenceForbidden: true;
}
