import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const productFiles = execSync('git ls-files app lib db tests scripts legal-package', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(ts|tsx|sql|mjs|js|json)$/.test(file));
const docFiles = execSync('git ls-files docs', { encoding: 'utf8' })
  .split(/\r?\n/).filter(Boolean).filter((file) => /\.(md|csv|txt)$/.test(file));

const acceptanceNeedles = [
  'two tenants with same load number',
  'same load number and separate ledgers',
  'commercial intelligence-only customer',
  'feature flag off denies transaction route',
  'tenant deletion and provider revoke',
  'commercial capability/entitlement matrix',
  'capability/entitlement matrix',
  'cross-company ip register',
  'movestrata source/data/ip reuse',
  'partner conflict disclosures',
  'affiliated partner proposal',
  'unsupported provider',
  'signed historical contract remains reproducible',
  'unapproved signature template',
  'partner referral requiring regulated activity',
  'customer advisory, partner disclosures, data-use authorization',
  'api retrieval cannot cross',
  'jobs, caches, exports and ai retrieval cannot cross'
];

function scanNeedles(files, needles) {
  const counts = Object.fromEntries(needles.map((needle) => [needle, 0]));
  const hitFiles = Object.fromEntries(needles.map((needle) => [needle, []]));
  for (const file of files) {
    const lower = fs.readFileSync(file, 'utf8').toLowerCase();
    for (const needle of needles) {
      if (lower.includes(needle.toLowerCase())) {
        counts[needle] += 1;
        hitFiles[needle].push(file);
      }
    }
  }
  return { counts, hitFiles };
}

function cooccurrence(files, needleSets) {
  const result = {};
  for (const [name, needles] of Object.entries(needleSets)) {
    result[name] = [];
    for (const file of files) {
      const lower = fs.readFileSync(file, 'utf8').toLowerCase();
      if (needles.every((needle) => lower.includes(needle.toLowerCase()))) result[name].push(file);
    }
  }
  return result;
}

const productScan = scanNeedles(productFiles, acceptanceNeedles);
const docsScan = scanNeedles(docFiles, acceptanceNeedles);
const productCooccurrence = cooccurrence(productFiles, {
  commercialTenantBoundaryImplementation: ['tenant', 'entitlement', 'transaction', 'server-side'],
  entitlementMatrixImplementation: ['capability', 'entitlement', 'matrix'],
  crossCompanyIpRegisterImplementation: ['cross-company', 'ip', 'register'],
  movestrataReuseProhibitionImplementation: ['movestrata', 'source', 'ip'],
  partnerConflictDisclosureImplementation: ['partner', 'conflict', 'disclosure'],
  tenantDeletionProviderRevokeImplementation: ['tenant', 'deletion', 'revoke', 'access'],
  commercialReadOnlyTransactionGate: ['commercial', 'read-only', 'settlement', 'escrow'],
  legalExecutionBlockingImplementation: ['licensed_counsel_review_required', 'executionblocked', 'gap-privacy-001', 'gap-esign-001'],
  organizationSelectionRuntime: ['auth_select_session_organization', 'auth_session_access_context', 'organization_memberships', 'membership_status']
});
const docsCooccurrence = cooccurrence(docFiles, {
  commercialTenantBoundaryPlan: ['tenant', 'entitlement', 'transaction', 'server-side'],
  entitlementMatrixPlan: ['capability', 'entitlement', 'matrix'],
  crossCompanyIpRegisterPlan: ['cross-company', 'ip', 'register'],
  movestrataReuseProhibitionPlan: ['movestrata', 'source', 'ip'],
  partnerConflictDisclosurePlan: ['partner', 'conflict', 'disclosure'],
  tenantIsolationAdversarialPlan: ['cross-organization reads', 'cross-organization writes', 'rls bypass probing']
});

const expectedSurfaces = {
  legalExecutionBoundary: [
    { file: 'legal-package/phase11-legal-document-manifest.json', needles: ['licensed_counsel_review_required', '"executionApproval": "not_approved"', '"attorneyApproval": "pending"', 'GAP-PRIVACY-001', 'GAP-ESIGN-001'] },
    { file: 'lib/legal-parity.ts', needles: ['validateApprovalExecutionStatusManifest', 'manifest executable flag is not false', 'pending independent attorney and business approval', 'verifyZipArtifacts', 'hash mismatch'] },
    { file: 'lib/legal-workflow/rules-engine.ts', needles: ['resolveLegalChecklist', 'awaiting_information', 'activationBlocked', 'blockingExceptions', 'resolutionHash'] },
    { file: 'tests/unit/phase11-legal-manifest.test.ts', needles: ['covers every document in the authoritative 49-document inventory exactly once', 'executionApproval', 'licensed_counsel_review_required'] },
    { file: 'tests/unit/legal-workflow-rules.test.ts', needles: ['preserves execution blockers and missing workflow document gaps', 'is deterministic for identical facts', 'blocks contradictory equipment facts'] },
    { file: 'tests/unit/legal-parity.test.ts', needles: ['preserves and detects mutations to approval and execution status semantics', 'verifies ZIP members against artifact hashes', 'detects semantic currency'] }
  ],
  organizationTenantBoundaryAdjacent: [
    { file: 'app/select-organization/page.tsx', needles: ['explicit tenant boundary', 'reauthorized against organization membership on every request', 'Unauthorized organization selection'] },
    { file: 'lib/auth/session.ts', needles: ['auth_select_session_organization($1,$2)', 'auth_session_access_context($1,$2)', 'selectedOrganizationId'] },
    { file: 'lib/auth/guard.ts', needles: ['session.selectedOrganizationId', 'requireManagementContext', 'requireContractorContext', 'requiredPermission'] },
    { file: 'db/migrations/0225_auth_control_plane_foundation.sql', needles: ['auth_select_session_organization', 'organization_memberships', "membership_status='active'", 'auth.organization_selected', 'auth_session_access_context'] },
    { file: 'db/migrations/0230_auth_control_plane_forced_rls.sql', needles: ['force row level security', 'migration_owner_control_plane', 'auth_sessions'] }
  ],
  signatureOrganizationWebhookAdjacent: [
    { file: 'app/api/webhooks/signature/[provider]/[organizationId]/route.ts', needles: ['x-lpos-webhook-endpoint', 'approved_for_sandbox', 'webhook_endpoint_identifier', 'resolveWebhookSecretReferences'] },
    { file: 'lib/legal-workflow/signature-service.ts', needles: ['getSignatureWebhookConfiguration', 'deriveWebhookSecret', 'resolveWebhookSecretReference', 'organizationId', 'ingestSignatureWebhook'] },
    { file: 'db/migrations/0227_signature_webhook_control_plane.sql', needles: ['signature_provider_configurations', 'webhook_endpoint_identifier', 'approved_for_sandbox'] },
    { file: 'tests/unit/signature-webhook-hardening.test.ts', needles: ['route requires the configured per-organization endpoint identity', 'redacts quarantined payload bytes', 'accepts and deduplicates a verified synthetic webhook'] }
  ],
  commercializationAndSecurityPlanning: [
    { file: 'docs/phase18-bi-saas-architecture-spec.md', needles: ['This is a planning document', 'single-carrier in operation', 'no cross-tenant aggregate table may exist in the single-carrier phase', 'legal document package is not a licensable asset without counsel disposition', 'authorizes no KPI publication, no external representation of metrics, no multi-tenant onboarding, no licensing, and no commercialization activity'] },
    { file: 'docs/phase19-extreme-qa-plan.md', needles: ['this plan authorizes nothing', 'Cross-organization reads', 'Cross-organization writes', 'RLS bypass probing', 'synthetic-data-only environments'] },
    { file: 'docs/counsel-decision-matrix-rr026.md', needles: ['not legal advice', 'Every document in the current legal package remains execution-blocked and counsel-review-required', 'licensing'] },
    { file: 'docs/PHASE11_LEGAL_RESEARCH_REGISTER.md', needles: ['privacy, electronic-consent', 'Required counsel verification before production', 'Electronic execution must be document-specific'] }
  ]
};

const surfaceResults = {};
let missingExpectedSurfaceNeedleCount = 0;
const missingExpectedSurfaceNeedles = [];
for (const [group, rows] of Object.entries(expectedSurfaces)) {
  surfaceResults[group] = rows.map(({ file, needles }) => {
    if (!fs.existsSync(file)) {
      missingExpectedSurfaceNeedleCount += needles.length;
      missingExpectedSurfaceNeedles.push(...needles.map((needle) => ({ group, file, needle })));
      return { file, exists: false, missingNeedles: needles };
    }
    const buffer = fs.readFileSync(file);
    const text = buffer.toString('utf8');
    const lower = text.toLowerCase();
    const lines = text.split(/\r?\n/);
    const missingNeedles = needles.filter((needle) => !lower.includes(needle.toLowerCase()));
    const hits = {};
    for (const needle of needles.filter((needle) => !missingNeedles.includes(needle))) {
      hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(needle.toLowerCase()) ? [index + 1] : []).slice(0, 8);
    }
    missingExpectedSurfaceNeedleCount += missingNeedles.length;
    missingExpectedSurfaceNeedles.push(...missingNeedles.map((needle) => ({ group, file, needle })));
    return { file, exists: true, sha256: sha256(buffer), bytes: buffer.length, hits, missingNeedles };
  });
}

const productAcceptanceTotal = Object.values(productScan.counts).reduce((sum, count) => sum + count, 0);
const docsAcceptanceTotal = Object.values(docsScan.counts).reduce((sum, count) => sum + count, 0);
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static literal/co-occurrence scan only; zero-hit vocabulary is an evidence gap, not proof that no differently named capability exists; docs hits are design/plan evidence, not executed implementation evidence; DB/live/browser behavior not executed',
  scanned: { implementationAndLegalAssetFileCount: productFiles.length, docsFileCount: docFiles.length },
  co10AcceptanceNeedleHitCounts: { implementationAndLegalAssets: productScan.counts, docs: docsScan.counts },
  co10AcceptanceNeedleHitFiles: { implementationAndLegalAssets: productScan.hitFiles, docs: docsScan.hitFiles },
  cooccurrenceFiles: { implementationAndLegalAssets: productCooccurrence, docs: docsCooccurrence },
  expectedSurfaces: surfaceResults,
  summary: {
    implementationAcceptanceLiteralTotalHits: productAcceptanceTotal,
    docsAcceptanceLiteralTotalHits: docsAcceptanceTotal,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles,
    implementationCommercialTenantBoundaryCooccurrenceCount: productCooccurrence.commercialTenantBoundaryImplementation.length,
    implementationEntitlementMatrixCooccurrenceCount: productCooccurrence.entitlementMatrixImplementation.length,
    implementationCrossCompanyIpRegisterCooccurrenceCount: productCooccurrence.crossCompanyIpRegisterImplementation.length,
    implementationPartnerConflictDisclosureCooccurrenceCount: productCooccurrence.partnerConflictDisclosureImplementation.length,
    implementationTenantDeletionProviderRevokeCooccurrenceCount: productCooccurrence.tenantDeletionProviderRevokeImplementation.length,
    implementationOrganizationSelectionRuntimeCooccurrenceCount: productCooccurrence.organizationSelectionRuntime.length,
    docsTenantIsolationAdversarialPlanCount: docsCooccurrence.tenantIsolationAdversarialPlan.length
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co10-partner-ip-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co10-partner-ip-static.json', implementationAndLegalAssetFileCount: productFiles.length, docsFileCount: docFiles.length, implementationAcceptanceLiteralTotalHits: productAcceptanceTotal, docsAcceptanceLiteralTotalHits: docsAcceptanceTotal, missingExpectedSurfaceNeedleCount, cooccurrence: { commercialTenantBoundary: productCooccurrence.commercialTenantBoundaryImplementation.length, entitlementMatrix: productCooccurrence.entitlementMatrixImplementation.length, ipRegister: productCooccurrence.crossCompanyIpRegisterImplementation.length, organizationSelectionRuntime: productCooccurrence.organizationSelectionRuntime.length } }));
