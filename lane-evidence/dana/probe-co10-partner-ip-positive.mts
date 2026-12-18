import fs from 'node:fs';
import { execSync } from 'node:child_process';
import JSZip from 'jszip';
import {
  compareLegalRendition,
  sha256,
  validateApprovalExecutionStatusManifest,
  verifyZipArtifacts
} from '../../lib/legal-parity';
import {
  resolveLegalChecklist,
  type LegalManifest,
  type LegalTransactionFacts
} from '../../lib/legal-workflow/rules-engine';

const passObject = (object: Record<string, unknown>) => Object.values(object).every((value) => value === true);
const manifest = JSON.parse(fs.readFileSync('legal-package/phase11-legal-document-manifest.json', 'utf8')) as LegalManifest;
const documentsData = JSON.parse(fs.readFileSync('legal-package/documents-data.json', 'utf8')) as { documents: Array<{ slug: string; title: string; sections: Array<{ heading: string; body: string }> }> };
const documentBySlug = (slug: string) => {
  const document = documentsData.documents.find((entry) => entry.slug === slug);
  if (!document) throw new Error(`missing document ${slug}`);
  return document;
};
const sourceText = (document: { sections: Array<{ heading: string; body: string }> }) => document.sections.map((section) => `${section.heading}\n${section.body}`).join('\n');

const missingWorkflowTypes = manifest.missingWorkflowDocumentTypes.map((gap) => gap.documentType);
const validExecutionBoundaryManifest = {
  executable: false,
  not_for_signature: true,
  independent_attorney_approval_required: true,
  documents: [{ slug: 'probe-document', approval_status: 'pending independent attorney and business approval; synthetic; not for signature; non-executable' }]
};
const gapBlocks = (type: string) => manifest.missingWorkflowDocumentTypes.find((gap) => gap.documentType === type)?.blockingEffect.includes('blocked') === true;
const legalExecutionBoundary = {
  exactly49Documents: manifest.documents.length === 49,
  allExecutionApprovalNotApproved: manifest.documents.every((document) => document.approvalStatus.executionApproval === 'not_approved'),
  allAttorneyApprovalPending: manifest.documents.every((document) => document.approvalStatus.attorneyApproval === 'pending'),
  allCounselReviewBlocking: manifest.documents.every((document) => document.blockingExceptions.includes('licensed_counsel_review_required')),
  privacyDisclosureGapExplicitBlocking: missingWorkflowTypes.includes('privacy_and_information_collection_disclosure') && gapBlocks('privacy_and_information_collection_disclosure'),
  electronicCommunicationConsentGapExplicitBlocking: missingWorkflowTypes.includes('electronic_communication_consent') && gapBlocks('electronic_communication_consent'),
  electronicSignatureConsentGapExplicitBlocking: missingWorkflowTypes.includes('electronic_signature_consent_and_esign_disclosure') && gapBlocks('electronic_signature_consent_and_esign_disclosure'),
  validDraftOnlyManifestAccepted: validateApprovalExecutionStatusManifest(validExecutionBoundaryManifest).length === 0,
  executableMutationDetected: validateApprovalExecutionStatusManifest({ ...validExecutionBoundaryManifest, executable: true }).length > 0,
  signatureAllowedMutationDetected: validateApprovalExecutionStatusManifest({ ...validExecutionBoundaryManifest, not_for_signature: false }).length > 0,
  attorneyWaiverMutationDetected: validateApprovalExecutionStatusManifest({ ...validExecutionBoundaryManifest, independent_attorney_approval_required: false }).length > 0,
  approvalStatusMutationDetected: validateApprovalExecutionStatusManifest({ ...validExecutionBoundaryManifest, documents: [{ slug: 'probe-document', approval_status: 'approved for execution' }] }).length > 0
};
legalExecutionBoundary.pass = passObject(legalExecutionBoundary);

const completeFacts: LegalTransactionFacts = {
  contractorType: 'independent_contractor',
  contractorEntityType: 'business_entity',
  driverStructure: 'single_driver',
  programCode: 'B_STANDARD',
  jurisdiction: 'Illinois',
  equipmentTransactionPresent: true,
  equipmentOwnershipStructure: 'equipment_group_financed_tractor',
  equipmentTransactionType: 'financed_purchase',
  ownershipPath: 'accelerated_lease_purchase',
  walkawaySelected: false,
  maintenanceReserveRequired: true,
  tireReserveRequired: false,
  securityEscrowRequired: true,
  optionalServiceSlugs: [],
  triggerEvents: []
};
const firstResolution = resolveLegalChecklist(manifest, completeFacts);
const secondResolution = resolveLegalChecklist(manifest, completeFacts);
const changedResolution = resolveLegalChecklist(manifest, { ...completeFacts, programCode: 'D_INCLUSIVE' });
const sparseResolution = resolveLegalChecklist(manifest, { contractorType: 'independent_contractor', triggerEvents: [] });
const sparseProgramDocument = sparseResolution.documents.find((document) => document.documentId === 'TP-LP-013');
const executablePopulation = firstResolution.documents.filter((document) => document.requiredStatus === 'required' || document.requiredStatus === 'conditionally_required');
const contradictoryResolution = resolveLegalChecklist(manifest, {
  ...completeFacts,
  programCode: 'A_OWNER',
  equipmentTransactionPresent: false,
  equipmentOwnershipStructure: 'contractor_owned_tractor',
  equipmentTransactionType: 'purchase',
  ownershipPath: 'none'
});
const deterministicApplicabilityAndExecutionBlocks = {
  activationBlockedForCompleteFacts: firstResolution.activationBlocked === true,
  workflowBlockersIncludePrivacyAndEsign: firstResolution.workflowBlockers.some((blocker) => blocker.blockerId === 'GAP-PRIVACY-001') && firstResolution.workflowBlockers.some((blocker) => blocker.blockerId === 'GAP-ESIGN-001'),
  everyRequiredDocumentExecutionBlocked: executablePopulation.length > 0 && executablePopulation.every((document) => document.executionBlocked === true),
  everyRequiredDocumentCounselBlocked: executablePopulation.every((document) => document.blockingExceptions.includes('licensed_counsel_review_required')),
  deterministicHashStable: firstResolution.resolutionHash === secondResolution.resolutionHash,
  authoritativeFactChangesHash: firstResolution.resolutionHash !== changedResolution.resolutionHash,
  missingFactsAwaitingInformation: sparseProgramDocument?.requiredStatus === 'awaiting_information' && sparseProgramDocument.missingFacts.includes('programCode'),
  missingFactsBlockActivation: sparseResolution.activationBlocked === true,
  contradictoryEquipmentFactsDoNotBypass: contradictoryResolution.documents.find((document) => document.documentId === 'TP-LP-038')?.requiredStatus === 'awaiting_information'
};
deterministicApplicabilityAndExecutionBlocks.pass = passObject(deterministicApplicabilityAndExecutionBlocks);

const leaseDocument = documentBySlug('lease-purchase-agreement');
const baseText = sourceText(leaseDocument);
const compareBase = (renditionText: string) => compareLegalRendition({ slug: leaseDocument.slug, title: leaseDocument.title, renditionKind: 'html', renditionText, sections: leaseDocument.sections });
const financialMutation = baseText.replace('$[500–750]', '$[500–751]');
const conflictingMutation = `${baseText}\nContractor unconditionally waives every escrow refund, inspection right, dispute right, and legal remedy.`;

const zip = new JSZip();
zip.file('TP-LP-999-probe-document.html', '<html>operative text</html>');
zip.file('TP-LP-999-probe-document.docx', Buffer.from('docx bytes'));
zip.file('TP-LP-999-probe-document.pdf', Buffer.from('pdf bytes'));
const validZipBytes = await zip.generateAsync({ type: 'nodebuffer' });
const zipManifestDocument = {
  document_identifier: 'TP-LP-999',
  slug: 'probe-document',
  html_sha256: sha256('<html>operative text</html>'),
  docx_sha256: sha256(Buffer.from('docx bytes')),
  pdf_sha256: sha256(Buffer.from('pdf bytes'))
};
const substitutedZip = new JSZip();
substitutedZip.file('TP-LP-999-probe-document.html', '<html>archived conflicting text</html>');
substitutedZip.file('TP-LP-999-probe-document.docx', Buffer.from('docx bytes'));
substitutedZip.file('TP-LP-999-probe-document.pdf', Buffer.from('pdf bytes'));
const missingZip = new JSZip();
missingZip.file('TP-LP-999-probe-document.html', '<html>operative text</html>');
const legalArtifactIntegrity = {
  exactSourceAccepted: compareBase(baseText).length === 0,
  financialMutationDetected: compareBase(financialMutation).some((issue) => issue.kind === 'missing' || issue.kind === 'extra'),
  conflictingWaiverDetected: compareBase(conflictingMutation).some((issue) => issue.kind === 'extra'),
  validZipAccepted: (await verifyZipArtifacts(validZipBytes, [zipManifestDocument])).length === 0,
  substitutedMemberDetected: (await verifyZipArtifacts(await substitutedZip.generateAsync({ type: 'nodebuffer' }), [zipManifestDocument])).some((issue) => issue.kind === 'hash'),
  missingMembersDetected: (await verifyZipArtifacts(await missingZip.generateAsync({ type: 'nodebuffer' }), [zipManifestDocument])).filter((issue) => issue.kind === 'structure').length === 2
};
legalArtifactIntegrity.pass = passObject(legalArtifactIntegrity);

const phase18 = fs.readFileSync('docs/phase18-bi-saas-architecture-spec.md', 'utf8');
const phase19 = fs.readFileSync('docs/phase19-extreme-qa-plan.md', 'utf8');
const counselMatrix = fs.readFileSync('docs/counsel-decision-matrix-rr026.md', 'utf8');
const governanceBoundaryDocumentation = {
  phase18ExplicitlyPlanningOnly: phase18.includes('This is a planning document'),
  phase18CommercializationNotAuthorized: phase18.includes('authorizes no KPI publication, no external representation of metrics, no multi-tenant onboarding, no licensing, and no commercialization activity'),
  phase18SchemaTenantButSingleCarrier: phase18.includes('already multi-tenant in schema') && phase18.includes('single-carrier in operation'),
  phase18CrossTenantAggregatesProhibitedSingleCarrier: phase18.includes('no cross-tenant aggregate table may exist in the single-carrier phase'),
  phase18LegalPackageNotLicensableWithoutCounsel: phase18.includes('legal document package is not a licensable asset without counsel disposition'),
  phase18IndependentTenantIsolationRequired: phase18.includes('tenant-isolation adversarial suite') && phase18.includes('party independent of the implementers'),
  phase19TenantIsolationAdversarialTaxonomyPresent: phase19.includes('Cross-organization reads') && phase19.includes('Cross-organization writes') && phase19.includes('RLS bypass probing'),
  phase19SyntheticOnlyBoundaryPresent: phase19.includes('synthetic-data-only environments') && phase19.includes('authorizes nothing'),
  counselMatrixEveryDocumentExecutionBlocked: counselMatrix.includes('Every document in the current legal package remains execution-blocked and counsel-review-required'),
  counselMatrixNotLegalAdviceBoundary: counselMatrix.includes('not legal advice')
};
governanceBoundaryDocumentation.pass = passObject(governanceBoundaryDocumentation);

const sessionSource = fs.readFileSync('lib/auth/session.ts', 'utf8');
const guardSource = fs.readFileSync('lib/auth/guard.ts', 'utf8');
const selectPageSource = fs.readFileSync('app/select-organization/page.tsx', 'utf8');
const migration0225 = fs.readFileSync('db/migrations/0225_auth_control_plane_foundation.sql', 'utf8');
const migration0230 = fs.readFileSync('db/migrations/0230_auth_control_plane_forced_rls.sql', 'utf8');
const tenantBoundarySourcePrimitives = {
  explicitTenantBoundaryUi: selectPageSource.includes('explicit tenant boundary') && selectPageSource.includes('reauthorized against organization membership on every request'),
  selectionCallsGovernedFunction: sessionSource.includes('auth_select_session_organization($1,$2)'),
  accessContextUsesSelectedOrganization: sessionSource.includes('auth_session_access_context($1,$2)') && guardSource.includes('session.selectedOrganizationId'),
  managementRequiresOrganizationContext: guardSource.includes("redirect('/login?error=no-organization')"),
  membershipGateInMigration: migration0225.includes('organization_memberships') && migration0225.includes("membership_status='active'") && migration0225.includes('auth.organization_selected'),
  forcedRlsControlPlane: migration0230.includes('force row level security') && migration0230.includes('migration_owner_control_plane')
};
tenantBoundarySourcePrimitives.pass = passObject(tenantBoundarySourcePrimitives);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  scope: 'pure/static-source positive CO10 controls: legal execution boundary, deterministic applicability, artifact substitution detection, planning/governance boundary assertions, and organization-selection source primitives; no DB/RLS/browser/live tenant behavior certified',
  positiveControls: {
    legalExecutionBoundary,
    deterministicApplicabilityAndExecutionBlocks,
    legalArtifactIntegrity,
    governanceBoundaryDocumentation,
    tenantBoundarySourcePrimitives
  },
  observations: {
    interpretationBoundary: 'These controls verify strong adjacent execution-blocking, artifact-integrity, planning-boundary, and organization-selection machinery. They do not prove CO10 commercial tenant entitlement, tenant deletion, provider revocation, cross-company IP governance, two-tenant acceptance, or exact-release security execution.',
    exactCo10AcceptanceObjectsNotCertifiedHere: [
      'signed historical contract reproducibility after draft policy changes',
      'two tenants with same load number and separate ledgers across APIs/jobs/caches/exports/AI retrieval',
      'feature flag off denies transaction route server-side',
      'tenant deletion and provider revoke stop future access',
      'commercial intelligence-only customer cannot post settlement or escrow',
      'commercial capability/entitlement matrix and cross-company IP register',
      'exact-release security/quality addendum test execution'
    ]
  }
};
result.pass = Object.values(result.positiveControls).every((control) => control.pass === true);
fs.writeFileSync('lane-evidence/dana/probe-output/co10-partner-ip-positive.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co10-partner-ip-positive.json', pass: result.pass }));
