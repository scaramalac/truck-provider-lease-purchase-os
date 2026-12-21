import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const text = (path) => fs.readFileSync(path, 'utf8');
const lower = (path) => text(path).toLowerCase();
const hasAll = (source, needles) => needles.every((needle) => source.toLowerCase().includes(needle.toLowerCase()));
const controlsPass = (controls) => Object.entries(controls).filter(([key]) => key !== 'pass').every(([, value]) => typeof value !== 'boolean' || value === true);
const finish = (controls) => ({ ...controls, pass: controlsPass(controls) });
const sourceFiles = () => execSync('git ls-files app lib db scripts tests package.json', { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }).split(/\r?\n/).filter(Boolean);

function parseCsvRow(row) {
  const out = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < row.length; index += 1) {
    const char = row[index];
    if (quoted) {
      if (char === '"' && row[index + 1] === '"') {
        current += '"';
        index += 1;
      } else if (char === '"') quoted = false;
      else current += char;
    } else if (char === '"') quoted = true;
    else if (char === ',') {
      out.push(current);
      current = '';
    } else current += char;
  }
  out.push(current);
  return out;
}

const mdRow = text('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split(/\r?\n/).find((line) => line.includes('| Synthetic demonstration transactions |')) ?? '';
const csvRow = text('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').split(/\r?\n/).find((line) => line.startsWith('P11-034,')) ?? '';
const csvFields = parseCsvRow(csvRow);
const prepareActionSource = text('lib/actions/legal-workflow.ts');
const browserPrepareActionIncludesAwaitingInternalApproval = prepareActionSource.includes("rdi.state in ('awaiting_internal_approval','approved_for_presentation','ready_for_signature')");
const browserPrepareActionLacksTpLp001Restriction = !prepareActionSource.includes("me.document_identifier='TP-LP-001'") && !prepareActionSource.includes('TP-LP-001');
const browserSingleDocumentEnvelopeClaimCorroborated = !(browserPrepareActionIncludesAwaitingInternalApproval && browserPrepareActionLacksTpLp001Restriction);
const architecture = text('docs/PHASE11_ARCHITECTURE.md');
const traceabilityConsistency = finish({
  phase11AndPhase12RowsPresent: mdRow.length > 3000 && csvRow.length > 4500,
  rowsShareSeedChecklistBoundary: hasAll(mdRow, ['up to eight contractor checklist workflows', 'contractInstanceId: null', 'produce no generated documents, envelopes, or executed event scenarios']) && hasAll(csvRow, ['up to eight contractor checklist workflows', 'contractInstanceId: null', 'produce no generated documents, envelopes, or executed event scenarios']),
  rowsShareSinglePackageBoundary: hasAll(mdRow, ['generates one B_STANDARD accelerated lease-purchase package', 'marks only TP-LP-001 ready for signature', 'single-document envelope']) && hasAll(csvRow, ['generates one B_STANDARD accelerated lease-purchase package', 'marks only TP-LP-001 ready for signature', 'single-document envelope']),
  rowsShareMissingEndToEndBoundary: hasAll(mdRow, ['No committed test executes end-to-end legal lifecycle demonstrations', 'termination closeout with final-settlement legal evidence']) && hasAll(csvRow, ['No committed test executes end-to-end legal lifecycle demonstrations', 'termination closeout with final-settlement legal evidence']),
  csvStatusIsPartialAndBlocking: csvFields[9] === 'Partially implemented' && csvFields[11] === 'yes',
  csvHasSeventeenFieldsAndDistinctTestInventory: csvFields.length === 17 && csvFields[6].includes('tests/unit/legal-fact-derivation.test.ts') && csvFields[6].includes('tests/e2e/legal-signing.spec.ts') && csvFields[7].startsWith('Seed inspection and') && csvFields[6] !== csvFields[7],
  architectureRequirementPreserved: architecture.includes('Synthetic demonstrations will cover successful lease-purchase completion, walk-away return, optional services, equipment financing, disputes/corrections, multi-party countersignature, wet-signature fallback, notarization-pending documents and termination closeout'),
  rowIsHonestPartialNotCompleteImplementationClaim: browserSingleDocumentEnvelopeClaimCorroborated
});

const seed = text('scripts/seed.ts');
const factDerivation = text('lib/legal-workflow/fact-derivation.ts');
const manifestGenerator = text('scripts/generate-phase11-legal-manifest.ts');
const workflowRulesTest = text('tests/unit/legal-workflow-rules.test.ts');
const seedAndChecklistApplicability = finish({
  seedSelectsUpToEightPerformanceContractors: hasAll(seed, ["legal_name like 'Synthetic Performance Contractor %'", 'order by legal_name limit 8', 'legalWorkflowCount += 1']),
  seedRotatesAllFourProgramCodes: seed.includes("(['A_OWNER', 'B_STANDARD', 'C_NEWER', 'D_INCLUSIVE'] as const)[index % 4]"),
  seedVariesEntityDriverEquipmentAndOptionalServiceFacts: hasAll(seed, ['contractorEntityType: index % 3 === 0', 'driverStructure: index % 5 === 0', 'equipmentOwnershipStructure: financedEquipment', 'optionalServiceSlugs', 'ifta_administration', 'tractor_physical_damage_insurance', 'fuel_administration']),
  seedTriggerEventFactsExact: hasAll(seed, ["index === 4 ? ['cargo_or_property_damage_claim']", "index === 5 ? ['voluntary_or_walkaway_exit', 'equipment_return']", "index === 6 ? ['equipment_delivery']", "index === 7 ? ['payoff_or_title_transfer', 'final_settlement']"]),
  seedPassesNullContractInstance: seed.includes('contractInstanceId: null'),
  seedDoesNotGenerateDocumentsOrEnvelopes: !seed.includes('generatePopulatedContractPackage') && !seed.includes('createNonproductionSignatureEnvelope') && !seed.includes('signature_envelopes') && !seed.includes('contract_generated_documents'),
  factDerivationNormalizesCanonicalTriggerEvents: hasAll(factDerivation, ["'equipment_delivery','cargo_or_property_damage_claim','voluntary_or_walkaway_exit','equipment_return','final_settlement','payoff_or_title_transfer','settlement_dispute','launch_review'", "['walkaway_exit','voluntary_exit'].includes(normalized)", "['equipment_returned','return_completed'].includes(normalized)", "['title_transferred','payoff_completed'].includes(normalized)"]),
  manifestMapsEventDrivenDocuments: hasAll(manifestGenerator, ["'TP-LP-017'", "triggerEvent: 'voluntary_or_walkaway_exit'", "'TP-LP-018'", "triggerEvent: 'equipment_return'", "'TP-LP-019'", "triggerEvent: 'final_settlement'", "'TP-LP-020'", "triggerEvent: 'payoff_or_title_transfer'"]),
  workflowRulesTestPinsEventDrivenApplicability: hasAll(workflowRulesTest, ['keeps internal policies internal and incident/exit forms event-driven', "triggerEvents: ['cargo_or_property_damage_claim', 'voluntary_or_walkaway_exit']", "expect(item(withEvents, 'TP-LP-016').requiredStatus).toBe('conditionally_required')", "expect(item(withEvents, 'TP-LP-017').requiredStatus).toBe('conditionally_required')"]),
  checklistApplicabilityIsNotLifecycleExecution: true
});

const signatureFixture = text('tests/unit/legal-signature-fixture.ts');
const legalSigningE2e = text('tests/e2e/legal-signing.spec.ts');
const signatureLifecycle = text('tests/unit/signature-lifecycle.test.ts');
const lifecycleOperations = text('tests/unit/legal-lifecycle-operations.test.ts');
const singlePackageSigningAndFallback = finish({
  fixtureUsesBstandardAcceleratedPayload: hasAll(signatureFixture, ["programCode: 'B_STANDARD'", "transactionType: 'accelerated_lease_purchase'", "where po.organization_id=$1 and po.code='B_STANDARD' limit 1"]),
  fixtureLinksOnlyTpLp001ReadyForSignature: hasAll(signatureFixture, ["me.document_identifier='TP-LP-001' limit 1", "state='ready_for_signature'", 'generated package did not link TP-LP-001 to the legal workflow']),
  fixtureCreatesSingleDocumentEnvelopeInputs: hasAll(signatureFixture, ['documentInstanceIds: [fixture.required_document_instance_id]', 'createDedicatedWebhookTargetEnvelope']) && hasAll(signatureLifecycle, ['documentInstanceIds: [fixture.required_document_instance_id]']),
  browserPrepareActionIncludesAwaitingInternalApproval,
  browserPrepareActionLacksTpLp001Restriction,
  browserSingleDocumentEnvelopeClaimCorroborated,
  e2eCompletesContractorAndCarrierCountersignature: hasAll(legalSigningE2e, ['synthetic signing wizard completes contractor signature and carrier countersignature with execution evidence', 'Begin carrier countersignature', '2/2 signers', 'executed copy delivered']),
  e2eAssertsSingleExecutedRecordAndTwoDeliveredCopies: hasAll(legalSigningE2e, ["document_state: 'executed_copy_delivered'", "envelope_status: 'completed'", "executed: '1'", "delivered: '2'"]),
  e2eMarksSyntheticNonproductionBoundary: hasAll(legalSigningE2e, ['not production execution', 'Review and sign synthetic package', 'Sign synthetic package']),
  e2eCoversDeclineAndWetSignatureFallback: hasAll(legalSigningE2e, ['contractor decline creates an explicit terminal synthetic lifecycle outcome', 'manual wet-signature evidence requires review before lifecycle completion evidence', "selectOption('wet_signature')", 'Verify manual execution']),
  unitLifecycleCoversCompletionEvidence: hasAll(signatureLifecycle, ['requires package intent before embedded access and creates validated nonbinding execution/delivery evidence only after all recipients sign', "delivered: '2'", "document_state: 'executed_copy_delivered'"]),
  unitOperationsCoverDeclineCancelExpiryConcurrency: hasAll(lifecycleOperations, ['records contractor decline as an explicit terminal lifecycle outcome', 'cancels an incomplete synthetic package without touching completed evidence', 'expires active embedded sessions and expires the envelope only when no active recipients remain', 'serializes concurrent decline and completion so terminal state cannot be resurrected']),
  unitOperationsCoverIndependentWetManualVerification: hasAll(lifecycleOperations, ['verifies wet/manual execution separately from electronic completion and creates delivered nonbinding evidence', 'independent review', "execution_method: 'wet_signature'", "delivered: '2'"]),
  signingEvidenceIsSinglePackageNarrowPassNotBroadLifecycle: true
});

const contractGeneration = text('tests/unit/contract-generation.test.ts');
const contractRendering = text('tests/unit/contract-rendering.test.ts');
const settlementE2e = text('tests/e2e/settlement-escrow.spec.ts');
const lifecycleE2e = text('tests/e2e/lifecycle.spec.ts');
const ancillaryE2e = text('tests/e2e/ancillary-services.spec.ts');
const lifecycleUnit = text('tests/unit/lifecycle.test.ts');
const robGates = text('tests/unit/rob-management-lifecycle-gates.test.ts');
const adjacentFiles = [settlementE2e, lifecycleE2e, ancillaryE2e, lifecycleUnit, robGates];
const representativeRenderingAndAdjacentOperations = finish({
  contractGenerationCoversAllFourProgramsAndWalkaway: hasAll(contractGeneration, ['generates representative rendered packages for all four programs and the walk-away financing structure', "toEqual(['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'])", "transactionType: 'walkaway_lease'", 'walk-away-lease-option-addendum']),
  contractRenderingCoversWalkawayBracketPopulation: hasAll(contractRendering, ['populates walk-away bracket forms including the modeled-range variant', 'never renders a single transaction payment into both TP-LP-007 track slots', "for (const transactionType of ['accelerated_lease_purchase', 'walkaway_lease'] as const)"]),
  settlementE2eCoversPostingReversalAndEscrowCloseout: hasAll(settlementE2e, ['synthetic settlement posts through three-person separation and escrow workflow calculates provisional interest', 'Settlement posted to the balanced synthetic ledger.', 'Settlement correction reversal posted; original history preserved.', 'Start termination refund', 'Synthetic escrow refund recorded; no real funds moved.', 'final_accounting_document_id']),
  lifecycleE2eCoversPurchasePaymentAndPortalDispute: hasAll(lifecycleE2e, ['owner can manage synthetic contractor application, equipment history, and ownership progress', 'Record payment', 'Append-only payment events', 'contractor portal shows scoped lifecycle, ownership, documents, statement, and dispute workflow', 'Submit confidential dispute']),
  ancillaryE2eCoversOptionalServiceElection: hasAll(ancillaryE2e, ['contractor portal exposes safe optional-service disclosures without internal economics', 'Optional service election recorded as pending legal/activation review.', 'elected_pending_activation']),
  lifecycleAndRobTestsCoverTransitionAndTitleRetentionGates: hasAll(lifecycleUnit, ['blocks non-synthetic title-transfer events without launch-gate approval']) && hasAll(robGates, ['post_title_retention from completed still requires a transferred title record']),
  adjacentOperationalFixturesAreDecoupledFromLegalExecution: adjacentFiles.every((source) => !source.includes('createGeneratedSignatureFixture') && !source.includes('createNonproductionSignatureEnvelope') && !source.includes('legal_workflow_instances') && !source.includes('signature_envelopes')),
  adjacentOperationalEvidenceIsNotLegalLifecycleCompletion: true
});

const files = sourceFiles().filter((file) => /\.(ts|tsx|mts|js|sql|json)$/.test(file));
const testFiles = files.filter((file) => file.startsWith('tests/')).map((file) => ({ file, text: text(file) }));
const executionNeedles = ['createGeneratedSignatureFixture', 'createNonproductionSignatureEnvelope', 'completeSyntheticEmbeddedSession', 'recordManualExecution', 'verifyManualExecution'];
const eventNeedles = ['TP-LP-017', 'TP-LP-018', 'TP-LP-019', 'TP-LP-020', 'TP-LP-023', 'payoff_or_title_transfer', 'voluntary_or_walkaway_exit', 'equipment_return', 'final_settlement', 'settlement_dispute'];
const executionEventHits = testFiles.flatMap(({ file, text: source }) => {
  const execution = executionNeedles.filter((needle) => source.includes(needle));
  const events = eventNeedles.filter((needle) => source.includes(needle));
  return execution.length && events.length ? [{ file, execution, events }] : [];
});
const notarizationExecutionHits = testFiles.filter(({ text: source }) => source.includes("executionMethod: 'notarized'") || source.includes("selectOption('notarized')") || /execution_method\s*[=:].{0,40}notarized/.test(source)).map(({ file }) => file);
const endToEndPhraseNeedles = [
  'full lease-purchase completion through payoff/title transfer',
  'walk-away return execution through closeout',
  'optional-services execution tied to legal workflows',
  'equipment-financing completion tied to legal execution',
  'dispute/correction legal workflows',
  'restricted/notarization-pending documents',
  'termination closeout with final-settlement legal evidence'
];
const missingEndToEndBoundary = finish({
  zeroExecutionMachineryEventScenarioCooccurrenceHits: executionEventHits.length === 0,
  executionEventHits,
  zeroNotarizedExecutionTestHits: notarizationExecutionHits.length === 0,
  notarizationExecutionHits,
  seedHasNoGeneratedArtifactOrEnvelopeExecution: !seed.includes('generatePopulatedContractPackage') && !seed.includes('createNonproductionSignatureEnvelope'),
  rowsEnumerateEveryMissingScenarioClass: endToEndPhraseNeedles.every((needle) => mdRow.includes(needle) && csvRow.includes(needle)),
  testCorpusNonVacuous: testFiles.length > 100 && testFiles.some(({ text: source }) => source.includes('createGeneratedSignatureFixture')) && testFiles.some(({ text: source }) => source.includes('payoff_or_title_transfer')),
  absenceScanIsBoundedNotMathematicalProof: true
});

const groups = {
  traceabilityConsistency,
  seedAndChecklistApplicability,
  singlePackageSigningAndFallback,
  representativeRenderingAndAdjacentOperations,
  missingEndToEndBoundary
};
const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'positive/static/negative development evidence on a Windows host. It verifies exact source surfaces, test-file presence/content, bounded co-occurrence absence scans, and consistency of the expanded P11-034 row. It does not execute browser journeys, database-backed signing/package generation, or a production legal lifecycle. Zero-hit absence scans are bounded by the enumerated needles and are not mathematical proof of absence. Non-certifying under the CTO Linux pivot.',
  groups,
  summary: {
    pass: Object.values(groups).every((group) => group.pass),
    groupsPassed: Object.values(groups).filter((group) => group.pass).length,
    groupCount: Object.keys(groups).length,
    controlsPassed: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).filter(([, value]) => value === true).length,
    controlCount: Object.values(groups).flatMap((group) => Object.entries(group).filter(([key, value]) => key !== 'pass' && typeof value === 'boolean')).length,
    p11034DeltaAssessment: 'expanded row partially corroborated with a material precision defect: seed checklist trigger facts, direct unit single-document signing inputs, wet-signature fallback, representative rendering, and decoupled operational demonstrations are real adjacent/narrow evidence, and required end-to-end legal lifecycle scenarios remain absent under bounded exact-source scans; however the browser preparation action selects all generated signature-eligible documents in awaiting_internal_approval/approved/ready states and is not restricted to TP-LP-001, so the shared row browser single-document-envelope wording is not corroborated; no CO20 matrix upgrade'
  }
};
const outputPath = 'lane-evidence/dana/probe-co20-synthetic-demonstration-delta-positive-output.json';
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ pass: result.summary.pass, outputPath, outputSha256: sha256(fs.readFileSync(outputPath)), summary: result.summary }, null, 2));
if (!result.summary.pass) process.exit(1);
