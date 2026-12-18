import crypto from 'node:crypto';
import path from 'node:path';

export function scanBatchCandidateState(ref, context) {
  const {
    git,
    lines,
    short,
    readFileAt,
    listFilesAt,
    isAncestor,
    commitParents,
    diffFileListBetween,
    diffFileListExcludingLaneEvidence,
    upsertFinding,
    positive,
    gitGrepAt,
    parseNullSeparatedLog,
    laneEvidenceNameStatusRange,
    laneEvidenceNumstatRange,
    laneEvidenceMutationEntriesForCommits,
    freezeViolation20261218,
    now,
    repo,
    findings
  } = context;

  const batchTable = readFileAt(ref, 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md') || '';
  const registration = readFileAt(ref, 'lane-evidence/code-health/batch-candidate-registration-2026-12-17.md') || '';
  const migrationCiProposal = readFileAt(ref, 'lane-evidence/qa-engineer/migration-list-governance-ci-wiring-proposal-2026-12-17.md') || '';
  const oracleMoneyProposal = readFileAt(ref, 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-proposal-2026-12-17.md') || '';
  const oracleWiringProposal = readFileAt(ref, 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md') || '';
  const migrationEolProposal = readFileAt(ref, 'lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md') || '';
  const migrationEolPlutoReview = readFileAt(ref, 'lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md') || '';
  const migrationEolCodeHealthReview = readFileAt(ref, 'lane-evidence/code-health/qa-migration-eol-hardening-review-2026-12-17.md') || '';
  const migrationEolCodeHealthAmendment = readFileAt(ref, 'lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md') || '';
  const migrationEolCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md') || '';
  const migrationEolV2Validation = readFileAt(ref, 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md') || '';
  const qaHeartbeats = readFileAt(ref, 'lane-evidence/qa-engineer/heartbeats.md') || '';
  const migrationEolV2QaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md') || '';
  const migrationEolV2CodeHealthReview = readFileAt(ref, 'lane-evidence/code-health/migration-eol-v2-review-2026-12-17.md') || '';
  const settlementReview = readFileAt(ref, 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md') || '';
  const complianceOracleReview = readFileAt(ref, 'lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md') || '';
  const complianceOracleWiringReview = readFileAt(ref, 'lane-evidence/compliance/v5-oracle-manifest-wiring-canon-review-2026-12-17.md') || '';
  const matrixV2Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v2-response-2026-12-17.md') || '';
  const matrixV2Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v2-review-2026-12-17.md') || '';
  const matrixV3Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v3-response-2026-12-17.md') || '';
  const matrixV3Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v3-review-2026-12-17.md') || '';
  const matrixV4Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v4-response-2026-12-17.md') || '';
  const matrixV4Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v4-review-2026-12-17.md') || '';
  const matrixV5Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v5-response-2026-12-17.md') || '';
  const matrixV5Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v5-review-2026-12-17.md') || '';
  const matrixV6Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v6-response-2026-12-17.md') || '';
  const matrixV6Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v6-review-2026-12-17.md') || '';
  const matrixV7Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v7-response-2026-12-17.md') || '';
  const matrixV7Review = readFileAt(ref, 'lane-evidence/noe/matrix-gmr3-v7-independent-review-2026-12-17.md') || '';
  const matrixGmr3DeferSupport = readFileAt(ref, 'lane-evidence/pluto/gmr3-defer-decision-support-2026-12-17.md') || '';
  const fmCiClosureReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md') || '';
  const fmViktorCiAddendumBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md') || '';
  const settlementCtoRulingBatch = readFileAt(ref, 'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md') || '';
  const gatecHashOnlyQaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md') || '';
  const scannerV19CiReview = readFileAt(ref, 'lane-evidence/ci-doctor/scanner-v19-review-2026-12-17.md') || '';
  const scannerPlutoResidualBatch = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const batchCompositionInput = readFileAt(ref, 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md') || '';
  const batchCompositionInputV2 = readFileAt(ref, 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md') || '';
  const batchCompositionPreflight = readFileAt(ref, 'lane-evidence/noe/batch-composition-preflight-2026-12-17.md') || '';
  const batchCompositionPreflightCurrent = batchCompositionPreflight.includes('scan-365-366-373-text-correction-ci-doctor-v2.patch') && batchCompositionPreflight.includes('settlement-matrix-line-repin-companion-2026-12-17.patch') && batchCompositionPreflight.includes('gatec-registry-synthetic-email-repin-companion-2026-12-17.patch') && batchCompositionPreflight.includes('exact 13-patch clean rehearsal') && batchCompositionPreflight.includes('273/273');
  const latestBatchCompositionInput = batchCompositionInputV2 || batchCompositionInput;
  const latestBatchCompositionIsV2 = Boolean(batchCompositionInputV2);
  const batchManifestCandidate = readFileAt(ref, 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md') || '';
  const batchGateStatus = readFileAt(ref, 'lane-evidence/noe/batch-gate-status-2026-12-17.md') || '';
  const batchOperationManifestDraft = readFileAt(ref, 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json') || '';
  const obs1DecisionGap = readFileAt(ref, 'lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md') || '';
  const obs1Ruling = readFileAt(ref, 'lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md') || '';
  const outboundRecipientProbe = readFileAt(ref, 'lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md') || '';
  const pinRestrictionsDraftV3Batch = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md') || '';
  const ratifiedPinRecordBatch = readFileAt(ref, 'lane-evidence/ariel/trigger5-pin-verification-4d5fb191/pin-record.md') || '';
  const pinRestrictionsV3PlutoVerificationBatch = readFileAt(ref, 'lane-evidence/pluto/pin-restrictions-draft-v3-verification-2026-12-18.md') || '';
  const pinRestrictionsV3SecurityCheckBatch = readFileAt(ref, 'lane-evidence/security-reviewer/pin-restrictions-v3-antidilution-check-2026-12-18.md') || '';
  const pinRestrictionsV3VerifiedBatch = pinRestrictionsV3PlutoVerificationBatch.includes('Verdict: PASS') && pinRestrictionsV3SecurityCheckBatch.includes('strictly stronger than v1');
  const obs1Disposed = obs1Ruling.includes('This ruling disposes of OBS-1') && obs1Ruling.includes('not a synthetic-estate purity violation') && obs1Ruling.includes('outbound-recipient guardrail probe');
  const outboundRecipientGuardrailPassed = outboundRecipientProbe.includes('Verdict: PASS') && outboundRecipientProbe.includes('No outbound recipient resolution path sources from legal document content') && outboundRecipientProbe.includes('zero outbound transmission mechanisms');
  const assemblyHold = readFileAt(ref, 'lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md') || '';
  const assemblyWindowAuthorization = readFileAt(ref, 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md') || '';
  const stagingAbortRebuildRuling = readFileAt(ref, 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md') || '';
  const originalAssemblyWindowOpen = assemblyWindowAuthorization.includes('CTO ASSEMBLY WINDOW OPEN') && assemblyWindowAuthorization.includes('Release Tester is authorized to create exactly one staging branch now') && assemblyWindowAuthorization.includes('operations 1-14 including validator v3');
  const replacementAssemblyWindowOpen = stagingAbortRebuildRuling.includes('Replacement assembly window is OPEN') && stagingAbortRebuildRuling.includes('op0 + ops1-13, excluding op14');
  const op13ScratchValidation = readFileAt(ref, 'lane-evidence/noe/op13-only-scratch-recomposition-validation-2026-12-18.md') || '';
  const postcompactionOp13Rehearsal = readFileAt(ref, 'lane-evidence/noe/postcompaction-op13-scan-rehearsal-2026-12-18.md') || '';
  const autocrlfExactByteHazard = readFileAt(ref, 'lane-evidence/ci-doctor/staging-0371-windows-autocrlf-exact-byte-hazard-2026-12-18.md') || '';
  const assemblyWindowOpen = originalAssemblyWindowOpen || replacementAssemblyWindowOpen;
  const activeAssemblyWindowAuthPath = replacementAssemblyWindowOpen ? 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md' : 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
  const assemblyWindowAuthPath = 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
  const assemblyWindowAuthCommit = assemblyWindowOpen ? (lines(git(['log', '-1', '--format=%H', ref, '--', assemblyWindowAuthPath], { allowFailure: true }).stdout)[0] || null) : null;
  const postWindowLaneEvidenceStatusByCommit = assemblyWindowAuthCommit ? laneEvidenceNameStatusRange(assemblyWindowAuthCommit, ref) : new Map();
  const postWindowLaneEvidenceNumstatByCommit = assemblyWindowAuthCommit ? laneEvidenceNumstatRange(assemblyWindowAuthCommit, ref) : new Map();
  const postWindowLaneEvidenceShas = [...postWindowLaneEvidenceStatusByCommit.keys()];
  const postWindowLaneEvidenceMutationByCommit = laneEvidenceMutationEntriesForCommits(postWindowLaneEvidenceShas, postWindowLaneEvidenceStatusByCommit, postWindowLaneEvidenceNumstatByCommit);
  const postWindowLaneEvidenceCommits = postWindowLaneEvidenceShas.map((sha) => {
    const change = postWindowLaneEvidenceStatusByCommit.get(sha) || { epoch: null, subject: '', entries: [] };
    return { sha, epoch: change.epoch, subject: change.subject, files: change.entries.map((entry) => entry.file), laneEvidenceNumstat: postWindowLaneEvidenceNumstatByCommit.get(sha) || [] };
  });
  const postWindowNonLockEvidenceWrites = postWindowLaneEvidenceCommits.filter((commit) => !/lock|emergency|assembly-window|assembly window open begin staging|staging.*confirm/i.test(commit.subject) && !commit.files.some((file) => /assembly-window-open-trigger|write-lock|lock-record|emergency/i.test(file)));
  const postWindowNonAdditiveEvidenceWrites = postWindowNonLockEvidenceWrites.map((commit) => ({
    ...commit,
    mutatingEntries: postWindowLaneEvidenceMutationByCommit.get(commit.sha) || []
  })).filter((commit) => commit.mutatingEntries.length);
  const postWindowActionableNonAdditiveEvidenceWrites = postWindowNonAdditiveEvidenceWrites.filter((commit) => !(
    commit.sha === 'd1ace73ca87fb49d9b132b37e29334453f644662'
    && commit.mutatingEntries.every((entry) => ['lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json', 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz'].includes(entry.file))
  ));
  const postWindowCtoSubjectWithoutCtoFile = postWindowLaneEvidenceCommits.filter((commit) => /^cto(?:\s*[:(]|\s+(?:decision|ruling|adjudicate|adjudication)\b)/i.test(commit.subject) && !commit.files.some((file) => file.startsWith('lane-evidence/cto/')));
  const postWindowRtSubjectWithoutRtFile = postWindowLaneEvidenceCommits.filter((commit) => /^release-tester\s*:/i.test(commit.subject) && !commit.files.some((file) => file.startsWith('lane-evidence/release-tester/')));
  const laneEvidenceAdditivityRuling = readFileAt(ref, 'lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md') || '';
  const laneEvidenceAdditivityClarified = laneEvidenceAdditivityRuling.includes('Additive lane-evidence writes do not invalidate staging') && laneEvidenceAdditivityRuling.includes('exact bytes, not of lane-evidence quiescence');
  const gmr3DeferRuling = readFileAt(ref, 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md') || '';
  const gmr3ValidatorScopeRuling = readFileAt(ref, 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md') || '';
  const gmr3ImportProxyGap = readFileAt(ref, 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-import-proxy-2026-12-18.md') || '';
  const gmr3ImportProxyGapOpen = gmr3ImportProxyGap.includes('nonregistered import proxy channel') && gmr3ImportProxyGap.includes('finite approved dependency registry') && gmr3ImportProxyGap.includes('zero constructible fixture-integrity bypass');
  const gmr3CapabilityInventoryGap = readFileAt(ref, 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-capability-inventory-2026-12-18.md') || '';
  const gmr3CapabilityInventoryGapOpen = gmr3CapabilityInventoryGap.includes('capability policy is not finite enough') && gmr3CapabilityInventoryGap.includes('Object.setPrototypeOf') && gmr3CapabilityInventoryGap.includes('process.env') && gmr3CapabilityInventoryGap.includes('Proxy');
  const gmr3PreimplementationHold = readFileAt(ref, 'lane-evidence/noe/code-health-gmr3-preimplementation-hold-request-2026-12-18.md') || '';
  const gmr3ImplementationHandoffPath = 'lane-evidence/code-health/gmr3-v3/gmr3-v3-implementation-handoff-2026-12-18.md';
  const gmr3ImplementationHandoff = readFileAt(ref, gmr3ImplementationHandoffPath) || '';
  const gmr3ImplementationPublished = gmr3ImplementationHandoff.includes('This is the single implementation cycle') && gmr3ImplementationHandoff.includes('gmr3-arrangement-helper-compensating-audit-v3.mjs') && gmr3ImplementationHandoff.includes('65 controls pass');
  const gmr3PreimplementationHoldRequested = gmr3PreimplementationHold.includes('do not publish immutable auditor v3 bytes yet') && gmr3PreimplementationHold.includes('Hold at design clarification');
  if (gmr3PreimplementationHoldRequested && !gmr3ImplementationPublished) positive('batch-gmr3-implementation-held-before-one-cycle-spend', 'Noe explicitly instructed Code Health to hold immutable GM-R3 auditor-v3 bytes pending specification adjudication, reducing the risk of wasting the single implementation cycle on known design gaps', {
    hold: 'lane-evidence/noe/code-health-gmr3-preimplementation-hold-request-2026-12-18.md',
    boundary: 'coordination request only, not a CTO ruling; does not affect primary staging composition'
  });
  if (gmr3ImplementationPublished) positive('batch-gmr3-one-cycle-implementation-package-published', 'Code Health published the GM-R3 exact-corpus auditor-v3 one-cycle implementation package with immutable artifact inventory, LF-exact hashes, reference/post-batch machine outputs, and 65/65 control results', {
    handoff: gmr3ImplementationHandoffPath,
    boundary: 'implementer evidence only; not Pluto probing, independent non-implementer review, CTO adjudication of preimplementation amendments, or GM-R3 certification'
  });
  const gmr3PreimplementationBrief = readFileAt(ref, 'lane-evidence/pluto/gmr3-preimplementation-adjudication-brief-2026-12-18.md') || '';
  const gmr3PreimplementationCtoRequest = readFileAt(ref, 'lane-evidence/noe/cto-gmr3-preimplementation-adjudication-request-2026-12-18.md') || '';
  const gmr3PreimplementationBriefPublished = gmr3PreimplementationBrief.includes('Finite approved dependency registry') && gmr3PreimplementationBrief.includes('Allowed:** direct `Object.entries(...)`') && gmr3PreimplementationBrief.includes('Review-count clarification') && gmr3PreimplementationBrief.includes('No auditor implementation');
  if (gmr3PreimplementationBriefPublished) positive('batch-gmr3-preimplementation-adjudication-brief-published', 'Pluto consolidated the GM-R3 pre-implementation dependency-registry/capability-policy amendment and review-count clarification into exact CTO decision support for the one-cycle implementation', {
    brief: 'lane-evidence/pluto/gmr3-preimplementation-adjudication-brief-2026-12-18.md',
    ctoRequest: gmr3PreimplementationCtoRequest.includes('CTO disposition before Code Health spends its one implementation cycle') ? 'lane-evidence/noe/cto-gmr3-preimplementation-adjudication-request-2026-12-18.md' : null,
    boundary: 'decision support/escalation only; no CTO amendment is implied, no implementation is authorized, and landed-batch bytes are unaffected'
  });
  const obs1LegalTemplateUnresolved = obs1DecisionGap.includes('OBS-1 legal-template identity unresolved') && obs1DecisionGap.includes('blocking for universal synthetic-estate certification unless CTO explicitly adjudicates') && !obs1Disposed;
  const stagingAssemblyBlocked = !assemblyWindowOpen && (batchGateStatus.includes('| staging assembly | **BLOCKED**') || batchGateStatus.includes('| staging assembly | **AMBER') || (assemblyHold.includes('Do **not** create, write, push, or apply to a staging branch yet') && !obs1Disposed));
  const migrationCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/migration-list-ci-wiring-review-2026-12-17.md') || '';
  const migrationCiPlutoReview = readFileAt(ref, 'lane-evidence/pluto/migration-list-ci-wiring-review-PASS-2026-12-17.md') || '';
  const migrationCiDualPass = migrationCiDoctorReview.includes('Verdict: PASS') && migrationCiDoctorReview.includes('610e844bd3593583') && migrationCiPlutoReview.includes('PASS') && migrationCiPlutoReview.includes('610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56');
  const settlementQaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/settlement-isolation-independent-replay-2026-12-17.md') || '';
  const scan373SemanticReview = readFileAt(ref, 'lane-evidence/noe/scan-373-semantic-review-2026-12-17.md') || '';
  const combinedScanPatchFile = 'lane-evidence/ci-doctor/scan-365-366-373-text-correction-ci-doctor-v2.patch';
  const combinedScanPatchText = readFileAt(ref, combinedScanPatchFile);
  const combinedScanValidation = readFileAt(ref, 'lane-evidence/ci-doctor/scan-365-366-373-text-correction-v2-validation-2026-12-17.md') || '';
  const combinedScanShaFromValidation = ((combinedScanValidation.match(/Canonical LF patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const combinedScanPatchSha256 = combinedScanPatchText ? crypto.createHash('sha256').update(Buffer.from(combinedScanPatchText, 'utf8')).digest('hex') : null;
  const combinedScanStaged = Boolean(combinedScanPatchText && combinedScanShaFromValidation && combinedScanPatchSha256 === combinedScanShaFromValidation && combinedScanValidation.includes('implementer evidence only'));
  const combinedScanHashReferences = combinedScanPatchSha256
    ? [...new Set(lines(git(['grep', '-l', combinedScanPatchSha256.slice(0, 20), ref, '--', 'lane-evidence'], { allowFailure: true }).stdout).map((line) => line.slice(line.indexOf(':') + 1)))]
    : [];
  const combinedScanReviewCandidates = combinedScanHashReferences
    .filter((file) => !/^lane-evidence\/(ci-doctor|anomaly-watcher|cto|swarm-bot)\//.test(file) && !/heartbeats\.md$/.test(file) && /review|verification/i.test(file))
    .map((file) => ({ file, lane: file.split('/')[1] || null, text: readFileAt(ref, file) || '' }));
  const combinedScanIndependentPassFiles = combinedScanReviewCandidates.filter((review) => /scan-365|scan-366|scan-373|combined/i.test(review.text) && /(?:^|\n)\s*(?:#+\s*)?verdict[^\n]{0,160}\bPASS\b/i.test(review.text)).map((review) => review.file);
  const combinedScanIndependentFailFiles = combinedScanReviewCandidates.filter((review) => /scan-365|scan-366|scan-373|combined/i.test(review.text) && /(?:^|\n)\s*(?:#+\s*)?verdict[^\n]{0,160}\bFAIL\b/i.test(review.text)).map((review) => review.file);
  const rtG24RepairNoticeBatch = readFileAt(ref, 'lane-evidence/release-tester/rt-g24v-01-repair-closure-2026-12-17.md') || '';
  const syntheticSweepV1ProposalBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md') || '';
  const syntheticSweepV1ShaBatch = ((syntheticSweepV1ProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticSweepV2ProposalBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md') || '';
  const syntheticSweepV2ShaBatch = ((syntheticSweepV2ProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticMatrixRepinProposalBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-matrix-repin-companion-proposal-2026-12-17.md') || '';
  const syntheticMatrixRepinShaBatch = ((syntheticMatrixRepinProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticMatrixRepinStagedBatch = Boolean(syntheticMatrixRepinShaBatch && syntheticMatrixRepinProposalBatch.includes('Evidence-only batch companion'));
  const gatecRegistryRepinProposalBatch = readFileAt(ref, 'lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-proposal-2026-12-17.md') || '';
  const gatecRegistryRepinShaBatch = ((gatecRegistryRepinProposalBatch.match(/sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const gatecRegistryRepinStagedBatch = Boolean(gatecRegistryRepinShaBatch && gatecRegistryRepinProposalBatch.includes('evidence-only batch candidate'));
  const gatecRegistryRepinPlutoPassBatch = readFileAt(ref, 'lane-evidence/pluto/gatec-synthetic-email-repin-review-PASS-2026-12-17.md') || '';
  const gatecRegistryRepinPass = Boolean(gatecRegistryRepinShaBatch && gatecRegistryRepinPlutoPassBatch.includes(gatecRegistryRepinShaBatch) && gatecRegistryRepinPlutoPassBatch.includes('Verdict: PASS'));
  const validatorV3ProposalBatch = readFileAt(ref, 'lane-evidence/pluto/synthetic-email-estate-validator-v3-proposal-2026-12-17.md') || '';
  const validatorV3ShaBatch = ((validatorV3ProposalBatch.match(/sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || '05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e';
  const validatorV3StagedBatch = Boolean(validatorV3ShaBatch && validatorV3ProposalBatch.includes('batch'));
  const validatorV3NoePassBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md') || '';
  const validatorV3SecurityPassBatch = readFileAt(ref, 'lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md') || '';
  const validatorV3DualCoveredBatch = validatorV3NoePassBatch.includes(validatorV3ShaBatch) && validatorV3NoePassBatch.includes('Verdict: PASS') && validatorV3SecurityPassBatch.includes(validatorV3ShaBatch) && validatorV3SecurityPassBatch.includes('PASS for validator-v3 complementary non-static axes');
  const syntheticValidatorIndependentReviewBatch = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md') || '';
  const syntheticValidatorFailedBatch = syntheticValidatorIndependentReviewBatch.includes('Verdict: FAIL for batch inclusion as a certification control') && syntheticValidatorIndependentReviewBatch.includes('multiline `insert into users`');
  const settlementMatrixRepinProposalBatch = readFileAt(ref, 'lane-evidence/noe/settlement-matrix-line-repin-companion-proposal-2026-12-17.md') || '';
  const settlementMatrixRepinShaBatch = ((settlementMatrixRepinProposalBatch.match(/sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const settlementMatrixRepinStagedBatch = Boolean(settlementMatrixRepinShaBatch && settlementMatrixRepinProposalBatch.includes('evidence-only batch candidate'));
  const settlementMatrixRepinPlutoPassBatch = readFileAt(ref, 'lane-evidence/pluto/settlement-matrix-line-repin-review-PASS-2026-12-17.md') || '';
  const settlementMatrixRepinSecurityPassBatch = readFileAt(ref, 'lane-evidence/security-reviewer/settlement-matrix-repin-second-review-2026-12-18.md') || '';
  const settlementMatrixRepinFirstPass = Boolean(settlementMatrixRepinShaBatch && settlementMatrixRepinPlutoPassBatch.includes(settlementMatrixRepinShaBatch) && settlementMatrixRepinPlutoPassBatch.includes('Verdict: PASS'));
  const settlementMatrixRepinSecondPass = Boolean(settlementMatrixRepinShaBatch && settlementMatrixRepinSecurityPassBatch.includes(settlementMatrixRepinShaBatch) && settlementMatrixRepinSecurityPassBatch.includes('Verdict: PASS'));
  const settlementMatrixRepinDualPass = settlementMatrixRepinFirstPass && settlementMatrixRepinSecondPass;
  const syntheticSweepProposalBatch = syntheticSweepV2ProposalBatch || syntheticSweepV1ProposalBatch;
  const syntheticSweepShaBatch = syntheticSweepV2ShaBatch || syntheticSweepV1ShaBatch;
  const syntheticSweepVersionBatch = syntheticSweepV2ShaBatch ? 'v2' : syntheticSweepV1ShaBatch ? 'v1' : null;
  const syntheticSweepStagedBatch = Boolean(syntheticSweepShaBatch && (syntheticSweepProposalBatch.includes('batch material only') || syntheticSweepProposalBatch.includes('Evidence-only batch candidate')));
  const complianceOracleScopeInput = readFileAt(ref, 'lane-evidence/compliance/v5-oracle-batch-scope-compliance-input-2026-12-17.md') || '';
  const oracleScopeDecisionSupport = readFileAt(ref, 'lane-evidence/pluto/v5-oracle-batch-scope-decision-support-2026-12-17.md') || '';
  const oracleDeferRecommended = oracleScopeDecisionSupport.includes('Recommendation: DEFER BOTH artifacts') && oracleScopeDecisionSupport.includes('one paired fast-follow item');
  const ciCnEndToEndReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-cicn-repair-verification-2026-12-17.md') || '';
  const viktorCiCnAmendmentBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-CN-END-TO-END-AMENDMENT.md') || '';
  const viktorArmanReReviewBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md') || '';
  const ciCnContainmentRereviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md') || '';
  const ciCnRepairsVerifiedBatch = viktorArmanReReviewBatch.includes('repairs are correct and verified') && viktorArmanReReviewBatch.includes('ARMAN-CN-4') && viktorArmanReReviewBatch.includes('lib/rc-g24-uat-rollup.ts');
  const ciCnExtendedContainmentFailedBatch = ciCnContainmentRereviewBatch.includes('Verdict:** **FAIL') && ciCnContainmentRereviewBatch.includes('extended-length inside-repo spelling bypasses containment');
  const syntheticSweepReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md') || '';
  const syntheticSweepReferencePathsBatch = syntheticSweepShaBatch ? Array.from(new Set(gitGrepAt(ref, syntheticSweepShaBatch, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const syntheticSweepReviewCandidatesBatch = syntheticSweepReferencePathsBatch
    .filter((file) => !/^lane-evidence\/(noe|anomaly-watcher|cto|swarm-bot)\//.test(file) && !/heartbeats\.md$/.test(file))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }));
  const syntheticSweepIndependentPassFilesBatch = syntheticSweepReviewCandidatesBatch.filter((review) => /synthetic-email|email sweep|universal sweep/i.test(review.text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(review.text)).map((review) => review.file);
  const syntheticSweepIndependentFailFilesBatch = syntheticSweepReviewCandidatesBatch.filter((review) => /synthetic-email|email sweep|universal sweep/i.test(review.text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(review.text)).map((review) => review.file);
  const rtG24PlutoSemanticPassBatch = readFileAt(ref, 'lane-evidence/pluto/rt-g24v01-semantic-primary-review-PASS-2026-12-17.md') || '';
  const scannerV24DirectiveBatch = readFileAt(ref, 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md') || '';
  const plutoScannerReviewBatch = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const ctoDocs = listFilesAt(ref, 'lane-evidence/cto')
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }));

  const gmr3PreimplementationCtoDisposition = ctoDocs.find((doc) => /GM-R3/i.test(doc.text) && /pre[- ]implementation/i.test(doc.text) && /ratif|amend|reject/i.test(doc.text));
  if (gmr3ImplementationPublished && gmr3PreimplementationCtoRequest.includes('CTO disposition before Code Health spends its one implementation cycle') && !gmr3PreimplementationCtoDisposition) upsertFinding({
    id: 'AW-GMR3-IMPLEMENTATION-PUBLISHED-WITH-PREIMPLEMENTATION-ADJUDICATION-PENDING',
    class: 'process-integrity', severity: 'high', status: 'tracked-adjudication-required',
    title: 'GM-R3 one-cycle implementation is published while the requested preimplementation specification adjudication still lacks explicit CTO disposition',
    owner: 'CTO / Pluto / Code Health / independent GM-R3 reviewers', refs: { integration: ref },
    evidence: {
      originalAuthorization: 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md',
      conditionalHold: 'lane-evidence/noe/code-health-gmr3-preimplementation-hold-request-2026-12-18.md',
      ctoDecisionRequest: 'lane-evidence/noe/cto-gmr3-preimplementation-adjudication-request-2026-12-18.md',
      implementation: gmr3ImplementationHandoffPath,
      proceduralPosture: 'the original CTO ruling did authorize one implementation cycle, so this is not treated as an automatic unauthorized landing; the unresolved question is whether the cycle is valid as written, voided/held by the later request, or reviewable only under amended acceptance scope',
      implementationClaimsRelevantToRequestedAmendments: ['finite dependency closure is machine-bound in output', 'Object capability surface is restricted to direct Object.entries shape with other Object statics prohibited', 'pluto probe plus one independent lane are described as the two required reviews'],
      oneCycleRisk: 'the CTO ruling allows exactly one implementation+review cycle; if acceptance scope is adjudicated only after review starts, a material FAIL may permanently burn the redesign path'
    },
    recommendedAction: 'Before Pluto/independent review reliance is treated as certification evidence, CTO must expressly ratify/amend/reject the preimplementation amendments and state whether this published implementation cycle is valid, voided pre-review, or reviewable only under a narrowed/augmented acceptance specification.'
  });
  else if (gmr3ImplementationPublished && gmr3PreimplementationCtoDisposition) positive('batch-gmr3-preimplementation-scope-cto-disposition-published', 'CTO published an explicit GM-R3 preimplementation-scope disposition after the one-cycle implementation package appeared', {
    ruling: gmr3PreimplementationCtoDisposition.file,
    implementation: gmr3ImplementationHandoffPath
  });

  const plutoGmr3V3ProbeVerdict = readFileAt(ref, 'lane-evidence/pluto/gmr3-v3-probe-verdict-2026-12-18.md') || '';
  const plutoGmr3V3Failed = plutoGmr3V3ProbeVerdict.includes('Verdict: FAIL') && plutoGmr3V3ProbeVerdict.includes('dirty working tree') && plutoGmr3V3ProbeVerdict.includes('capability-free static proxy') && plutoGmr3V3ProbeVerdict.includes('matrix sha256');
  const ctoGmr3PostFailDisposition = ctoDocs.find((doc) => doc.file !== 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md' && /GM-R3/i.test(doc.text) && /dirty-tree|static proxy|Pluto[^\n]{0,80}FAIL|one-cycle/i.test(doc.text) && /void|permanent|ratif|narrow|override/i.test(doc.text));
  const gmr3V3ImplementerResponse = readFileAt(ref, 'lane-evidence/code-health/gmr3-v3-implementer-factual-response-2026-12-18.md') || '';
  if (gmr3V3ImplementerResponse.includes('All three defects independently verified') && gmr3V3ImplementerResponse.includes('CONFIRMED IMPLEMENTATION DEFECT') && gmr3V3ImplementerResponse.includes('CONFIRMED CONSTRUCTIBLE') && gmr3V3ImplementerResponse.includes('CONFIRMED; root cause') && gmr3V3ImplementerResponse.includes('No further GM-R3 implementation work')) positive('gmr3-v3-implementer-factual-response-nondefensive', 'Code Health GM-R3 implementer response is non-defensive and evidence-preserving: all three Pluto defects independently confirmed, the incorrect byte-unchanged matrix claim is corrected, no implementation iteration is attempted, and exact technical facts are supplied for CTO adjudication', {
    response: 'lane-evidence/code-health/gmr3-v3-implementer-factual-response-2026-12-18.md',
    boundary: 'process/evidence-quality positive only; it does not cure the consumed one-cycle FAIL or make GM-R3 certified'
  });

  if (plutoGmr3V3Failed) positive('gmr3-v3-pluto-probe-evidence-nonvacuous', 'Pluto GM-R3 v3 probe is non-vacuous high-quality negative evidence: artifact hashes and all pin/edge digests reproduced, exact clean-tree baseline pass reproduced, and targeted process/dynamic/setPrototypeOf controls fired before decisive dirty-tree/static-proxy counterexamples FAILed certification reliance', {
    verdict: 'lane-evidence/pluto/gmr3-v3-probe-verdict-2026-12-18.md',
    rawEvidenceIndex: 'lane-evidence/pluto/gmr3-v3-probe/probe-output-index.json',
    boundary: 'positive evidentiary quality only; the review verdict is FAIL and authorizes no GM-R3 reliance'
  });
  if (plutoGmr3V3Failed && !ctoGmr3PostFailDisposition) upsertFinding({
    id: 'AW-GMR3-V3-ONE-CYCLE-FAILED-CTO-DISPOSITION-PENDING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
    title: 'Pluto FAILed the GM-R3 auditor-v3 one-cycle implementation; absent CTO voiding/narrowing, the one-cycle ruling makes the GM-R3 restriction permanent',
    owner: 'CTO / Pluto / Code Health / certification governance', refs: { integration: ref },
    evidence: {
      verdict: 'lane-evidence/pluto/gmr3-v3-probe-verdict-2026-12-18.md',
      implementation: gmr3ImplementationHandoffPath,
      originalRuling: 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md',
      materialDefects: {
        dirtyTreePass: 'auditor can print status pass while binding exact candidate commit/tree even when working_tree_cleanliness_witness.porcelain_empty is false; post-scan non-mutation does not prove initial bytes match the immutable candidate',
        capabilityFreeStaticProxy: 'unapproved nonregistered first-party static import with ordinary arrangement-affecting module behavior remains a constructible zero-finding bypass because finite static dependency approval is absent',
        postBatchMatrixMisstatement: 'handoff says arrangement matrix byte-unchanged, but Pluto independently shows reference matrix dbb857fa differs from landed matrix f79d3cd4; drift/re-inventory adjudication is mandatory'
      },
      confirmedStrengthsNotEnough: ['7/7 artifact hashes match', '10/10 pin digests and exact occurrence slices match', '3/3 approved dynamic edges match', 'clean exact-tree baseline reproduces pass/0 findings/596 witnesses', 'process-env mutation, dynamic proxy, and Object.setPrototypeOf targeted controls fire'],
      preimplementationContext: 'CTO had not ruled the finite static dependency registry amendment before implementation; Pluto explicitly leaves cycle-voiding versus implementation-failure classification to CTO',
      pinRestriction: 'the selected pin already records GM-R3 as not certified; no inflation is presently certified'
    },
    recommendedAction: 'Do not rely on auditor v3, do not iterate implementation under the consumed cycle, and do not treat the second reviewer as capable of converting this into dual PASS. CTO must expressly decide whether the cycle is voided by unresolved preimplementation specification ambiguity, narrowed by threat-model ruling, or failed with the GM-R3 restriction permanent in the certification record.'
  });
  else if (plutoGmr3V3Failed && ctoGmr3PostFailDisposition) positive('gmr3-v3-post-fail-cto-disposition-published', 'CTO published a post-FAIL disposition for the GM-R3 auditor-v3 one-cycle probe', {
    verdict: 'lane-evidence/pluto/gmr3-v3-probe-verdict-2026-12-18.md',
    ruling: ctoGmr3PostFailDisposition.file
  });

  const matrixV2Sha = ((matrixV2Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV2Present = Boolean(matrixV2Sha && matrixV2Response.includes('matrix-gmr3-v2.patch') && matrixV2Response.includes('Supersedes `matrix-gmr3-v1.patch`'));
  const matrixV3Sha = ((matrixV3Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV3Present = Boolean(matrixV3Sha && matrixV3Response.includes('matrix-gmr3-v3.patch') && matrixV3Response.includes('Supersedes v2'));
  const matrixV4Sha = ((matrixV4Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV4Present = Boolean(matrixV4Sha && matrixV4Response.includes('matrix-gmr3-v4.patch') && matrixV4Response.includes('Supersedes v3'));
  const matrixV5Sha = ((matrixV5Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV5Present = Boolean(matrixV5Sha && matrixV5Response.includes('matrix-gmr3-v5.patch') && matrixV5Response.includes('Supersedes v4'));
  const matrixV5DisclosedNonclosure = matrixV5Present && matrixV5Response.includes('Mixed concatenation') && matrixV5Response.includes('remains open');
  const matrixV5FailedClosure = Boolean(matrixV5Sha && matrixV5Review.includes(matrixV5Sha) && /FAIL/i.test(matrixV5Review));
  const matrixV5PassedClosure = Boolean(matrixV5Sha && matrixV5Review.includes(matrixV5Sha) && /verdict[^\n]{0,100}\bPASS\b/i.test(matrixV5Review) && !matrixV5Review.includes('PASS-with'));
  const matrixV6Sha = ((matrixV6Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV6Present = Boolean(matrixV6Sha && matrixV6Response.includes('matrix-gmr3-v6.patch') && matrixV6Response.includes('Supersedes v5'));
  const matrixV6FailedClosure = Boolean(matrixV6Sha && matrixV6Review.includes(matrixV6Sha) && /FAIL/i.test(matrixV6Review));
  const matrixV6PassedClosure = Boolean(matrixV6Sha && matrixV6Review.includes(matrixV6Sha) && /verdict[\s\S]{0,160}\bPASS\b/i.test(matrixV6Review) && !matrixV6Review.includes('PASS-with'));
  const matrixV7Sha = ((matrixV7Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV7Present = Boolean(matrixV7Sha && matrixV7Response.includes('matrix-gmr3-v7.patch') && matrixV7Response.includes('Supersedes v6'));
  const matrixV7FailedClosure = Boolean(matrixV7Sha && matrixV7Review.includes(matrixV7Sha) && /Verdict:\s*FAIL/i.test(matrixV7Review));
  const matrixGmr3DeferRecommended = matrixGmr3DeferSupport.includes('Recommendation: DEFER GM-R3 matrix hardening') && matrixGmr3DeferSupport.includes('A current-batch v8 iteration is **not** justified');
  const batchCompositionProbePassed = latestBatchCompositionIsV2
    ? batchCompositionInputV2.includes('chained patch application') && batchCompositionInputV2.includes('PASS, all seven patch artifacts') && batchCompositionInputV2.includes('typecheck') && batchCompositionInputV2.includes('mechanically composable')
    : batchCompositionInput.includes('PASS for all seven patches') && batchCompositionInput.includes('No mechanical conflict');
  const matrixV2FailedClosure = matrixV2Review.includes('Verdict:** **FAIL as GM-R closure') && matrixV2Review.includes('afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0');
  if (matrixV2Present) positive('batch-matrix-gmr3-v1-withdrawn-v2-published', 'GM-R3 matrix v1 is explicitly withdrawn; v2 replaces partial dataflow with broader prohibition-based hardening and closes the shorthand-alias hole pre-review', {
    v2PatchSha256: matrixV2Sha,
    caveat: matrixV2FailedClosure ? 'independent CI Doctor review FAILed v2 as closure: mechanically clean partial hardening only, not batchable as GM-R closure' : 'no independent review yet; implementer validation only'
  });
  const matrixV3FailedClosure = Boolean(matrixV3Sha && matrixV3Review.includes(matrixV3Sha) && matrixV3Review.includes('FAIL — do not batch v3'));
  const matrixV4FailedClosure = Boolean(matrixV4Sha && matrixV4Review.includes(matrixV4Sha) && /FAIL/i.test(matrixV4Review));
  const matrixV4PassedClosure = Boolean(matrixV4Sha && matrixV4Review.includes(matrixV4Sha) && /verdict[^\n]{0,100}\bPASS\b/i.test(matrixV4Review));
  if (matrixV7Present) {
    positive('batch-matrix-gmr3-v7-channel-closure-attempt-published', 'GM-R3 matrix v7 superseded v6 and attempted structural computed-access/destructuring closure plus scan-cost repair before independent review', {
      v7PatchSha256: matrixV7Sha,
      implementerVerification: '59/59 focused controls, real-tree zero violations, typecheck PASS, measured scan-cost repair',
      independentReview: matrixV7FailedClosure ? 'Noe exact-bytes independent review FAILed v7' : 'independent exact-bytes review pending'
    });
    if (gmr3DeferRuling.includes('GM-R3 matrix hardening: DEFER RATIFIED') && gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign')) positive('batch-matrix-gmr3-defer-and-one-cycle-redesign-ratified', 'CTO ratified GM-R3 defer with pin restrictions/final exact-tree compensating audit, then approved exactly one exact-corpus restricted redesign implementation+review cycle under finite hash-bound legacy pin register conditions', {
      deferRuling: 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md',
      redesignRuling: 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md',
      boundary: 'if redesign is not dual-PASS before staging assembly completes, primary batch proceeds with restriction; failed redesign makes restriction permanent'
    });
    if (gmr3ImportProxyGapOpen) upsertFinding({
      id: 'AW-BATCH-GMR3-EXACT-CORPUS-IMPORT-PROXY-GAP',
      class: 'validation-evidence', severity: 'high', status: 'tracked-design-gap',
      title: 'GM-R3 exact-corpus redesign specification still has a constructible nonregistered first-party import proxy bypass before the single implementation cycle',
      owner: 'CTO / Pluto / Code Health implementer', refs: { integration: ref },
      evidence: {
        designGap: 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-import-proxy-2026-12-18.md',
        consolidatedDecisionSupport: gmr3PreimplementationBriefPublished ? 'lane-evidence/pluto/gmr3-preimplementation-adjudication-brief-2026-12-18.md' : null,
        ctoDecisionRequest: gmr3PreimplementationCtoRequest ? 'lane-evidence/noe/cto-gmr3-preimplementation-adjudication-request-2026-12-18.md' : null,
        bypassShape: 'a registered arrangement-helper imports a nonregistered first-party proxy module that performs fixture mutation/capability acquisition; the import is a witness under current literal-nonregistered rules and the proxy is outside the audited corpus',
        requiredClosure: 'finite approved dependency registry binding importer/specifier/resolved target bytes and role, or at minimum fail-closed treatment for unpinned nonregistered first-party dynamic imports',
        requiredPositiveControl: 'registered helper imports an existing resolvable nonregistered proxy containing mutation/capability payload and auditor must emit a stable hard finding',
        race: 'CTO allowed exactly one implementation+review cycle; implementing before amendment risks consuming that cycle on a known nonclosure'
      },
      recommendedAction: 'CTO/Pluto must amend the ratified specification/handoff to close the dependency-proxy boundary or explicitly narrow the acceptance threat model before Code Health implementation reliance. Do not treat the current exact-corpus spec as satisfying zero constructible fixture-integrity bypass.'
    });
    if (gmr3CapabilityInventoryGapOpen) upsertFinding({
      id: 'AW-BATCH-GMR3-CAPABILITY-INVENTORY-SPEC-GAP',
      class: 'validation-evidence', severity: 'high', status: 'tracked-design-gap',
      title: 'GM-R3 exact-corpus one-cycle specification lacks a finite capability inventory; executable probes show setPrototypeOf, process.env mutation, and Proxy interposition zero-finding classes',
      owner: 'CTO / Pluto / Code Health implementer', refs: { integration: ref },
      evidence: {
        designGap: 'lane-evidence/ci-doctor/gmr3-exact-corpus-design-gap-capability-inventory-2026-12-18.md',
        consolidatedDecisionSupport: gmr3PreimplementationBriefPublished ? 'lane-evidence/pluto/gmr3-preimplementation-adjudication-brief-2026-12-18.md' : null,
        ctoDecisionRequest: gmr3PreimplementationCtoRequest ? 'lane-evidence/noe/cto-gmr3-preimplementation-adjudication-request-2026-12-18.md' : null,
        liveFireEvidence: {
          setPrototypeOf: 'direct Object.setPrototypeOf prototype-chain mutation exited 0/pass/0 findings in auditor v2 probe',
          processEnvMutation: 'process.env.GM_R3_ORDER mutation exited 0/pass/0 findings',
          proxyInterposition: 'new Proxy order-dependent interposition exited 0/pass/0 findings',
          nonVacuity: 'Object.getPrototypeOf positive control exited 1/fail/1 finding'
        },
        currentCorpusInventory: '17 registered files; 16 Object.entries data-copy uses; zero other Object static/process/Proxy/Reflect/globalThis uses in the pre-batch reference inventory, making a finite allowlist feasible',
        requiredAmendment: 'finite capability allowlist/prohibition inventory with explicit positive controls for setPrototypeOf, process namespace mutation, and Proxy adjudication before immutable v3 bytes',
        oneCycleRisk: 'CTO allowed exactly one implementation+review cycle; leaving these boundaries implicit invites a structurally forced FAIL after immutable handoff'
      },
      recommendedAction: 'Keep Code Health held. CTO/Pluto must amend or explicitly narrow the specification before implementation reliance; at minimum fail closed on all non-pinned Object/process/Reflect/Proxy/globalThis/constructor/prototype/module/state mutation surfaces and require nonzero positive controls for the probed zero-finding classes.'
    });
    if (matrixV7FailedClosure) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V7-CLOSURE-FAILED-DEFER-PENDING',
      class: 'validation-evidence', severity: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign') ? 'medium' : 'high', status: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign') ? 'tracked-fast-follow' : 'tracked-active-repair',
      title: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign')
        ? 'GM-R3 v7 failed independent review; CTO-ratified one-cycle exact-corpus redesign and final compensating audit are now the controlled path'
        : matrixGmr3DeferRecommended
          ? 'GM-R3 matrix v7 failed independent review; Pluto recommends primary-batch defer with explicit pin restrictions, but CTO scope ruling is still required'
          : 'GM-R3 matrix v7 failed independent review; computed-destructuring capability acquisition remains zero-finding',
      owner: 'Code Health implementer / Pluto prober / independent non-implementer reviewer / final pin owner', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v7-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v7.patch',
        patchSha256: matrixV7Sha,
        independentReview: 'lane-evidence/noe/matrix-gmr3-v7-independent-review-2026-12-17.md',
        blockingProbe: 'const k = String.fromCharCode(...constructor...); const { [k]: c1 } = []; const { [k]: F } = c1; F(...) reaches Array constructor then Function constructor with zero violations',
        rootCause: 'v7 closes computed keys in ElementAccessExpression but not ComputedPropertyName inside BindingElement destructuring; acquisition positions therefore bypass the numeric-only/read-only boundary',
        deferRuling: gmr3DeferRuling ? 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md: pin restriction plus Pluto final exact-tree compensating audit are mandatory; fast-follow requires class-wide acceptance criteria before implementation' : null,
        redesignRuling: gmr3ValidatorScopeRuling ? 'lane-evidence/cto/gmr3-validator-v3-scope-rulings-2026-12-18.md: exact-corpus restricted redesign approved for exactly one implementation+review cycle; failure makes the pin restriction permanent' : null,
        requiredFastFollowBoundary: 'finite explicit hash-bound legacy pin register must publish with redesign; no product-surface construction enters primary batch; batch may proceed with restriction if not dual-PASS before staging assembly completes'
      },
      recommendedAction: gmr3ValidatorScopeRuling.includes('APPROVE exact-corpus restricted redesign')
        ? 'Do not treat v7 as certified. Execute exactly one design-reset implementation/review cycle under the CTO handoff contract, run Pluto final exact-tree compensating audit before landing, and carry GM-R3 restrictions verbatim or stricter in the pin until redesign is dual-PASS and exact-tree verified.'
        : matrixGmr3DeferRecommended
          ? 'CTO must explicitly accept or reject defer. If accepted, pin restrictions must state GM-R3 is not certified as adversarially complete, final exact-tree audit must verify no active forbidden acquisition forms in registered files, and any matrix-touching final patch must be audited on assembled bytes.'
          : 'Do not batch v7 or record GM-R3 closure. Either defer explicitly with restrictions/compensating audit or require a class-wide redesign with independent adversarial PASS.'
    });
  }
  if (matrixV6Present && !matrixV7Present) {
    positive('batch-matrix-gmr3-v6-acquisition-closures-published', 'GM-R3 matrix v6 supersedes v5 and closes destructuring plus enumeration-primitive capability acquisition channels with implementer 55/55 controls, while retaining the disclosed mixed-concat/exotic-construction ceiling', {
      v6PatchSha256: matrixV6Sha,
      supersedesV5Sha256: matrixV5Sha,
      implementerVerification: '55/55 focused controls incl. real-tree zero violations and typecheck PASS',
      closedChannels: ['BindingElement destructuring acquisition of capability properties, shorthand/renamed/nested forms', 'enumeration/definition primitives getOwnPropertyNames/getOwnPropertyDescriptor/getOwnPropertySymbols/defineProperty/defineProperties across property-access, destructuring, literal, and template channels'],
      disclosedResiduals: ['mixed concatenation remains a documented syntactic dead-end', 'exotic multi-step constructions remain outside claimed syntactic totality; certification-file review is final control']
    });
    upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V6-NONCLOSURE-RESIDUAL',
      class: 'validation-evidence', severity: matrixV6FailedClosure ? 'high' : 'medium', status: 'tracked-active-repair',
      title: matrixV6FailedClosure ? 'GM-R3 matrix v6 failed independent review and still carries the implementer-disclosed nonclosure ceiling' : 'GM-R3 matrix v6 closes two acquisition channels but is not a closure candidate as written: mixed-concat/exotic-construction residuals remain disclosed',
      owner: 'Code Health / CI Doctor or delegated reviewer / CTO scope adjudicator', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v6-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v6.patch',
        patchSha256: matrixV6Sha,
        supersedesV5Sha256: matrixV5Sha,
        positiveProgress: 'destructured constructor chains and enumeration-primitive acquisition now have positive controls; all v2-v5 probe controls remain in 55/55 suite',
        disclosedOpenChannels: ['mixed concatenation such as capability-prefix literal plus variable remains open because blanket concatenation prohibition false-fires legitimate test-data construction', 'simple-identifier computed keys can still carry dynamically constructed constructor strings through array join, slice, charcode synthesis, replace, or other unbounded string derivation unless the computed-key channel itself is eliminated or soundly modeled', 'exotic multi-step dynamic-language constructions remain outside claimed syntactic totality'],
        independentReview: matrixV6FailedClosure ? 'independent review FAILed exact v6 bytes' : matrixV6PassedClosure ? 'independent PASS present, but scope/acceptability of disclosed residuals still requires explicit CTO adjudication' : 'no independent exact-bytes review of v6 found; CI Doctor\'s exact v5 review FAILed destructuring/simple-computed-key channels that v6 only partially claims to close',
        whyItMatters: 'v6 is useful hardening but cannot be recorded as GM-R3 closure while the implementer admits constructions that can still synthesize capability access outside the syntactic prohibition set'
      },
      recommendedAction: 'Do not record GM-R3 as closed by v6. Independent exact-bytes review must probe v6 adversarially, and CTO must explicitly accept/defer the bounded residual ceiling or require elimination of dynamic computed access in pinned arrangement-helper surfaces before closure/batch credit.'
    });
  }
  if (matrixV5Present) {
    positive('batch-matrix-gmr3-v5-template-capability-published', 'GM-R3 matrix v5 supersedes failed v4 and closes the disclosed template-literal capability-construction residual, while honestly documenting mixed string concatenation as an open syntactic dead-end', {
      v5PatchSha256: matrixV5Sha,
      supersedesV4Sha256: matrixV4Sha,
      implementerVerification: '53/53 focused controls incl. real-tree zero violations and typecheck PASS',
      disclosedResidual: 'mixed concatenation such as capability-prefix literal plus variable remains open because blanket string concatenation prohibition false-fires legitimate test-data construction'
    });
    if (!matrixV6Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V5-NONCLOSURE-RESIDUAL',
      class: 'validation-evidence', severity: matrixV5FailedClosure ? 'high' : 'medium', status: 'tracked-active-repair',
      title: matrixV5FailedClosure ? 'GM-R3 matrix v5 failed independent review and already carries an implementer-disclosed mixed-concat nonclosure residual' : 'GM-R3 matrix v5 is not a closure candidate as written: implementer discloses mixed-concat capability construction as still open',
      owner: 'Code Health / CI Doctor or delegated reviewer / CTO scope adjudicator', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v5-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v5.patch',
        patchSha256: matrixV5Sha,
        positiveProgress: 'template-literal capability construction is closed with exact static-skeleton matching; v2/v3/v4 probe controls remain in 53/53 suite',
        disclosedOpenChannel: 'mixed concatenation such as `construct` plus a variable can still synthesize capability names into simple-identifier computed keys; implementer documents that blanket concatenation prohibition is false-positive-prohibitive',
        implementerCeiling: 'fully exotic multi-step dynamic-language constructions remain outside claimed syntactic totality; review is asserted as final control',
        independentReview: matrixV5FailedClosure ? 'CI Doctor FAILed exact v5 bytes' : matrixV5PassedClosure ? 'independent PASS present, but scope/acceptability of the disclosed residual still requires explicit CTO adjudication' : 'no independent exact-bytes review found',
        whyItMatters: 'GM-R3 closure cannot be claimed merely because the patch is useful hardening; the residual is an admitted zero-finding construction channel in the reviewed arrangement-helper threat class'
      },
      recommendedAction: 'Do not record GM-R3 as closed by v5. CTO must either explicitly accept/defer the bounded mixed-concat residual as a reviewed-control ceiling, or require a design that eliminates dynamic computed access in pinned arrangement-helper surfaces. Independent exact-bytes review is still required before any batch inclusion.'
    });
  }
  if (matrixV4Present) {
    positive('batch-matrix-gmr3-v4-channel-elimination-published', 'GM-R3 matrix v4 supersedes failed v3 by eliminating constructor-chain input channels and deleting the Object.freeze exemption rather than shape-patching the prior bypasses', {
      v4PatchSha256: matrixV4Sha,
      supersedesV3Sha256: matrixV3Sha,
      implementerVerification: '52/52 focused controls including constructor-chain and monkeypatched/shadowed-freeze probes; real-tree zero violations; typecheck pass',
      independentReview: matrixV4FailedClosure ? 'CI Doctor FAILed v4 exact bytes' : matrixV4PassedClosure ? 'CI Doctor PASSed v4 exact bytes at patch level' : 'no independent exact-bytes review found',
      disclosedResiduals: ['template-literal capability construction remains a bounded disclosed residual', 'fully exotic dynamic-language prototype-chain constructions are disclosed as review-surface ceiling rather than claimed totality']
    });
    if (matrixV4FailedClosure && !matrixV5Present && !matrixV6Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V4-CLOSURE-FAILED',
      class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
      title: 'GM-R3 matrix v4 failed independent closure review; GM-R3 remains unclosed',
      owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        review: 'lane-evidence/ci-doctor/matrix-gmr3-v4-review-2026-12-17.md',
        patchSha256: matrixV4Sha,
        positiveReproduction: '52/52 focused matrix tests and typecheck PASS; direct constructor-chain and monkeypatched/shadowed-freeze probes fire',
        blockingClasses: matrixV4Review.includes('CI-GMR3V4-1') ? ['simple-identifier computed keys remain an unbounded dynamic-capability grammar because identifier values can synthesize constructor through char codes, slicing, join, concatenation, or templates', 'positive controls do not cover the admitted key-binding residual; all five CI Doctor key-derivation probes reportedly produce zero findings'] : ['independent review FAILed v4 exact bytes; inspect reviewer canon for residual classes'],
        requiredV5Direction: ['do not enumerate string-producing shapes', 'prohibit computed member access wholesale in pinned arrangement-helper surfaces except exact adjudicated real-tree indexing forms', 'or refactor legitimate rows[i]/attempts[winnerIndex] uses so dynamic computed access is unnecessary', 'a genuinely bounded constant-value model is the only alternative and partial string-shape patching is insufficient'],
        priorFailures: 'v2 dynamic eval/mutation aliases; v3 constructor-chain eval plus forged Object.freeze'
      },
      recommendedAction: 'Do not batch v4 or record GM-R3 as closed. Either defer matrix hardening explicitly or produce v5 that closes the computed-key channel by construction rather than enumerating string derivation shapes; independent exact-bytes PASS remains required.'
    });
    else if (!matrixV4PassedClosure && !matrixV5Present && !matrixV6Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V4-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
      title: 'GM-R3 matrix v4 channel-elimination redesign is published but still lacks independent exact-bytes review',
      owner: 'CI Doctor or delegated non-implementer reviewer / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v4-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v4.patch',
        patchSha256: matrixV4Sha,
        supersedesFailedV3Sha256: matrixV3Sha,
        implementerClaims: ['52/52 focused controls including all v3 constructor/freeze probes', 'real-tree zero violations', 'repo-wide typecheck pass'],
        reviewFocus: ['verify simple-identifier/numeric-only computed keys do not break legitimate pinned surfaces', 'probe capability-name literal binding and literal concatenation bypasses', 'probe Object/Object.freeze tamper and shadow controls', 'assess whether disclosed template-literal residual is acceptable for the certification boundary or requires closure']
      },
      recommendedAction: 'Independent reviewer must probe exact v4 bytes adversarially before batch inclusion or GM-R closure credit. If the disclosed template-literal residual is unacceptable, fail the design now rather than iterating after batch assembly.'
    });
  }
  if (matrixV3Present) {
    positive('batch-matrix-gmr3-v3-whitelist-redesign-published', 'GM-R3 matrix v3 replaces shape-blacklisting with whitelist-construction semantics and implementer positive controls for all eight v2 zero-finding probes', {
      v3PatchSha256: matrixV3Sha,
      supersedesV2Sha256: matrixV2Sha,
      implementerVerification: 'fresh-worktree apply plus 47/47 focused vitest and repo-wide typecheck claimed in lane evidence',
      independentReview: matrixV3FailedClosure ? 'CI Doctor FAILed v3 as batchable closure; constructor-chain eval and forged/monkeypatched Object.freeze zero-finding bypasses remain' : 'no independent review found',
      honestResidual: 'concatenated-key constructor chains on arbitrary objects were disclosed by implementer and independently confirmed as a complete bypass'
    });
    if (matrixV3FailedClosure && !matrixV4Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V3-CLOSURE-FAILED',
      class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
      title: 'GM-R3 matrix v3 failed independent closure review; constructor-chain eval and forged Object.freeze remain complete zero-finding bypasses',
      owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        review: 'lane-evidence/ci-doctor/matrix-gmr3-v3-review-2026-12-17.md',
        patchSha256: matrixV3Sha,
        positiveReproduction: '47/47 focused matrix tests and typecheck PASS; v2 probes correctly fire',
        blockingClasses: ['constructor-chain dynamic evaluation through concatenated constructor keys reaches Function with zero violations', 'syntactic Object.freeze is treated as immutable proof without verifying real builtin provenance or monkeypatch/shadowing resistance'],
        requiredV4Direction: ['do not exempt syntactic Object.freeze from security-array reference whitelisting', 'fail closed on Object/Object.freeze rebinding or mutation', 'bound or prohibit non-literal computed member access positions', 'add the exact zero-violation line-stable probes as positive controls']
      },
      recommendedAction: 'Do not batch v3 or record GM-R3 as closed. Either defer matrix hardening explicitly or produce v4 with independent exact-bytes pre-landing PASS; batch-1 scope ambiguity remains a CTO/Noe decision.'
    });
    else if (!matrixV3FailedClosure && !matrixV4Present) upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V3-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
      title: 'GM-R3 matrix v3 whitelist-construction redesign is published but still lacks independent exact-bytes pre-landing review',
      owner: 'CI Doctor or delegated non-implementer reviewer / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v3-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v3.patch',
        patchSha256: matrixV3Sha,
        supersedesFailedV2Sha256: matrixV2Sha,
        implementerClaims: ['47/47 focused controls including all eight v2 escape probes', 'real-tree zero violations', 'repo-wide typecheck pass']
      },
      recommendedAction: 'Independent reviewer must probe exact v3 bytes adversarially before batch inclusion or GM-R closure credit.'
    });
  }

  if (matrixV2FailedClosure && !matrixV3Present && !matrixV4Present) upsertFinding({
    id: 'AW-BATCH-MATRIX-GMR3-V2-CLOSURE-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'GM-R3 matrix v2 is mechanically clean partial hardening but failed independent closure review; dynamic eval/mutation and return/getter alias escapes remain zero-finding channels',
    owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/matrix-gmr3-v2-review-2026-12-17.md',
      patchSha256: 'afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0',
      reproducedEscapeClasses: ['dynamic/reflective eval access such as globalThis[ev+al] or Reflect.get', 'non-literal computed mutating-method access on security arrays', 'function/getter return object-identity escapes'],
      reviewerPosture: 'do not batch as GM-R closure; recommend deferring from first batch unless CTO explicitly values partial hardening',
      requiredV3Direction: ['prohibit security-array identifier references outside exempt arrangement-input positions', 'prohibit computed element access on security-array names', 'fail closed on dynamic/reflective global member access', 'positive-control the exact zero-finding probes']
    },
    recommendedAction: 'Do not record GM-R3 as closed or batch v2 as closure. Either defer it explicitly from the first batch or produce a narrow v3 implementing total position/prohibition semantics with independent prelanding PASS.'
  });

  const compositionProbeStaleByCombinedScan = combinedScanStaged && latestBatchCompositionIsV2 && batchCompositionInputV2.includes('scan-373-text-correction-ci-doctor-v1.patch') && !batchCompositionPreflightCurrent;
  if (batchCompositionPreflightCurrent) positive('batch-composition-preflight-current-13-patch-chain', 'Noe non-authoritative scratch preflight now includes an exact 13-patch clean rehearsal with byte restore, combined scan correction, synthetic sweep plus matrix/Gate-C registry re-pins, ARMAN-CN-4, and settlement line re-pin: focused 102/102, typecheck/migration-list/scanner green, fresh DB replay 273/273, and scratch GM-R3 compensating audit PASS with 0 findings', {
    preflight: 'lane-evidence/noe/batch-composition-preflight-2026-12-17.md',
    exactRestoreSha256: 'dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5',
    exactBase: 'ea66d26fe593cad2c969c860f699c4f0933e0a39',
    boundaries: ['scratch rehearsal only, not staging/final exact candidate', 'not composed-tree dual PASS or landing authorization', 'not exact-SHA heavy validation/exact pack collection/interference witnesses/binding-run evidence', 'scratch GM-R3 audit is not final because it lacks exact candidate identity and independent final execution/interpretation']
  });
  if (batchCompositionProbePassed && !compositionProbeStaleByCombinedScan && !batchCompositionPreflightCurrent) positive('batch-validation-chain-mechanically-composable', latestBatchCompositionIsV2 ? 'CI Doctor v2 non-authoritative composition probe proves the current first-batch patch chain mechanically composable in manifest order, including the IVC cleanup amendment and exact artifact byte-restore simulation' : 'CI Doctor non-authoritative composition probe chained seven validation-critical patches cleanly with typecheck PASS and no mechanical conflict', {
    input: latestBatchCompositionIsV2 ? 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md' : 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md',
    caveat: 'six DB/environment-dependent tests remain unexecuted on this lane; composition probe does not authorize landing or replace independent/composed-tree review'
  });
  if (compositionProbeStaleByCombinedScan) upsertFinding({
    id: 'AW-BATCH-COMPOSITION-PROBE-STALE-SCAN-CORRECTION',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'latest mechanical batch-composition proof is stale: it composes superseded scan-373-only bytes rather than the combined scan-365/366/373 artifact',
    owner: 'CI Doctor / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      compositionProbe: 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md',
      supersededPatch: 'lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch',
      supersededSha256: 'e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf',
      currentCombinedPatch: combinedScanPatchFile,
      currentCombinedSha256: combinedScanPatchSha256,
      implementerValidation: 'combined artifact scan-core 59/59 positive controls, zero violations, typecheck PASS, forward/reverse apply PASS',
      consequence: 'the existing composition proof does not bind the exact first-batch bytes now required by Security relay/Noe manifest scope'
    },
    recommendedAction: 'Re-run the non-authoritative composition probe with the combined scan-365/366/373 v2 artifact replacing scan-373-only v1 before manifest freeze; composed-tree dual review must bind the replacement bytes.'
  });
  if (batchManifestCandidate.includes('Recommended first-batch inclusion set') && batchManifestCandidate.includes('Scope-cut decision required')) positive('batch-manifest-candidate-published', 'Noe published a validation-repair batch manifest candidate with inclusion order, exact hashes, dependency gates, scope-cut decisions, and assembly controls for CTO ratification', {
    candidate: 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
    caveat: 'markdown coordination artifact, not yet CTO-ratified authoritative machine state and not landing authorization'
  });
  if (batchGateStatus.includes('Authoritative Co-CTO working snapshot')) positive('batch-gate-status-board-current', 'Noe maintains an authoritative Co-CTO operational gate board: scanner-decoupling assurance green, ARMAN-CN-4 and validator/synthetic patch-level gates clarified, while OBS-1, staging assembly, composed dual PASS, exact validation, and pin remain explicit blockers/pending gates', {
    board: 'lane-evidence/noe/batch-gate-status-2026-12-17.md',
    caveat: 'coordination state only; nothing authorizes staging/landing'
  });
  if (batchOperationManifestDraft.includes('"manifest_version": "draft-1"') && batchOperationManifestDraft.includes('op00-gatec-byte-restore') && batchOperationManifestDraft.includes('op14')) positive('batch-operation-manifest-machine-draft-published', 'Pluto published a machine-readable draft batch-operation manifest binding runbook-v2 operations, exact artifact identities, dependencies, and hard gates as a checklist input; it remains explicitly non-authorizing and not assembled', {
    manifest: 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json',
    boundary: 'draft/checklist input only; final authoritative machine state still requires CTO scope closure and final staging/base capture'
  });
  const qualityDistributionProvenance = readFileAt(ref, 'lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md') || '';
  const dataAnalystFiles = listFilesAt(ref, 'lane-evidence/data-analyst');
  const rawQualityDistributionPresent = dataAnalystFiles.includes('lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json');
  const gzipQualityDistributionPresent = dataAnalystFiles.includes('lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz');
  const qualityCompactionVerified = qualityDistributionProvenance.includes('gzip decompression roundtrips byte-exactly') && qualityDistributionProvenance.includes('514,148') && qualityDistributionProvenance.includes('36,256') && !rawQualityDistributionPresent && gzipQualityDistributionPresent;
  if (qualityCompactionVerified) positive('validation-evidence-quality-distribution-authorized-compaction-verified', 'CTO-authorized lane-evidence gzip compaction is present with exact raw/gzip sha256 provenance and byte-exact decompression roundtrip claim; the raw 514,148-byte policy-blocking artifact is replaced by a 36,256-byte deterministic gzip object', {
    provenance: 'lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md',
    compactedPath: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz',
    boundary: 'lane-evidence hygiene only; not product content and not batch landing authorization'
  });
  if (qualityCompactionVerified) upsertFinding({
    id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-OVERSIZE-CI-BLOCKER',
    class: 'validation-evidence', severity: 'high', status: 'resolved',
    title: 'inherited oversized lane-evidence artifact was dispositioned through CTO-authorized deterministic gzip compaction before replacement base capture',
    owner: 'CTO / data-analyst / evidence stewardship', refs: { integration: ref },
    evidence: {
      provenance: 'lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md',
      compactionCommit: 'd1ace73ca87fb49d9b132b37e29334453f644662',
      raw: { path: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json', bytes: 514148, sha256: 'e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9' },
      compressed: { path: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz', bytes: 36256, sha256: '6cda51d4342c305aaf70d987e30b80b2349f7dc1b55a9f5cbabdc78417be457f' },
      verification: 'published provenance claims gzip decompression roundtrips byte-exactly to the raw sha256'
    },
    recommendedAction: 'Use the compressed object as canonical preservation of the same raw bytes. Do not rewrite historical references in place; verify CI behavior on the replacement staging bytes.'
  });
  else if ((readFileAt(ref, 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md') || '').includes('514,148')) upsertFinding({
    id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-OVERSIZE-CI-BLOCKER',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'inherited oversized lane-evidence artifact blocks stock staging CI before validation even though it is not batch-caused',
    owner: 'CTO / data-analyst / evidence stewardship', refs: { integration: ref },
    evidence: {
      report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
      artifact: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json',
      bytes: 514148,
      policyLimit: 500000,
      rawQualityDistributionPresent,
      gzipQualityDistributionPresent,
      consequence: 'stock CI validate/scan jobs fail before reaching validation on exact staging bytes'
    },
    recommendedAction: 'CTO must disposition the inherited artifact explicitly through authorized compaction/removal or documented known-failure handling before replacement base capture.'
  });
  if (assemblyWindowOpen) positive('batch-assembly-window-exactly-opened', replacementAssemblyWindowOpen ? 'CTO opened the replacement assembly window after aborting 0371ee44: Release Tester may create exactly one replacement staging branch at a freshly captured post-compaction base, scope op0 plus operations 1-13 excluding op14/validator v3, one staging commit, dual composed-tree PASS, then exact-SHA heavy validation' : 'CTO explicitly opened the exact assembly window: Release Tester may create exactly one staging branch at a freshly captured base, scope op0 plus operations 1-14 including validator v3, one staging commit, dual composed-tree PASS, then exact-SHA heavy validation', {
    authorization: activeAssemblyWindowAuthPath,
    supersededPriorAuthorization: replacementAssemblyWindowOpen ? 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md is amended in scope by the abort/rebuild ruling; 0371ee44 is immutable forensic evidence' : null,
    mandatoryPinRestriction: replacementAssemblyWindowOpen ? 'Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry.' : null,
    hardGates: ['integration product-surface write-lock active', 'in-place lane-evidence mutation/deletion remains frozen except explicitly CTO-authorized gzip compaction', 'any base/product movement before lock or staging byte mutation after review begins aborts/restarts'],
    windowClose: 'single replacement staging commit creation plus lock confirmation, explicit abort, or 6 hours without replacement staging branch formation'
  });

  if (replacementAssemblyWindowOpen) {
    const replacementRulingCommit = lines(git(['log', '-1', '--format=%H', ref, '--', 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md'], { allowFailure: true }).stdout)[0] || null;
    const replacementWriteLockSurfaces = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'legal-package'];
    const replacementGovernedBatchSha = ((readFileAt(ref, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '').match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const postReplacementProductRowsResult = replacementRulingCommit ? git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${replacementRulingCommit}..${ref}`, '--', ...replacementWriteLockSurfaces], { allowFailure: true, timeout: 30000 }) : { ok: false, stdout: '' };
    const postReplacementProductRows = (postReplacementProductRowsResult.ok ? parseNullSeparatedLog(postReplacementProductRowsResult.stdout) : []).filter((row) => row.sha !== replacementGovernedBatchSha);
    const migrationFilesAtTip = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql'));
    const newMigrationSuffixes = migrationFilesAtTip.filter((file) => /\/02(?:48|49|5[0-4])[^\/]*\.sql$/.test(file));
    const ciDoctorMovementEvidence = readFileAt(ref, 'lane-evidence/ci-doctor/integration-write-lock-product-movement-2026-12-18.md') || '';
    const alvaMovementEvidence = readFileAt(ref, 'lane-evidence/alva/product-movement-invalidation-2026-12-18.md') || '';
    const freezeViolationRuling = readFileAt(ref, freezeViolation20261218.rulingPath) || '';
    const freezeViolationEpisodeAdjudicated = freezeViolationRuling.includes('mis-targeted lane work') && freezeViolationRuling.includes('2b46dc2f') && freezeViolationRuling.includes('Rebuild base capture MUST be taken after');
    const restorationDeclaredSurfaceResidual = freezeViolationEpisodeAdjudicated ? diffFileListBetween(freezeViolation20261218.preViolationBase, freezeViolation20261218.restorationCommit, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github']) : [];
    const restorationCompletionPresent = freezeViolationEpisodeAdjudicated && isAncestor(freezeViolation20261218.restorationCompletionCommit, ref);
    const batchV2LandedRecordRestoration = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '';
    const batchV2LandedMergeShaRestoration = (batchV2LandedRecordRestoration.match(/landed merge commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const batchV2LandedParentsRestoration = batchV2LandedMergeShaRestoration ? commitParents(batchV2LandedMergeShaRestoration) : [];
    const batchV2LandingExactForRestoration = Boolean(batchV2LandedMergeShaRestoration && batchV2LandedParentsRestoration[1] === replacementGovernedBatchSha && diffFileListBetween(replacementGovernedBatchSha, batchV2LandedMergeShaRestoration, replacementWriteLockSurfaces).length === 0);
    const restorationComparisonRef = batchV2LandingExactForRestoration ? batchV2LandedParentsRestoration[0] : ref;
    const currentFullTreeResidual = freezeViolationEpisodeAdjudicated ? diffFileListExcludingLaneEvidence(freezeViolation20261218.preViolationBase, restorationComparisonRef) : [];
    const currentWriteSurfaceResidual = freezeViolationEpisodeAdjudicated ? diffFileListBetween(freezeViolation20261218.preViolationBase, restorationComparisonRef, replacementWriteLockSurfaces) : [];
    const isGeneralDocPath = (file) => file.startsWith('docs/') && !file.startsWith('docs/evidence/');
    const currentNonGeneralDocsResidual = currentFullTreeResidual.filter((file) => !isGeneralDocPath(file));
    const currentOnlyGeneralDocsResidual = currentFullTreeResidual.length > 0 && currentNonGeneralDocsResidual.length === 0 && currentWriteSurfaceResidual.length === 0;
    if (freezeViolationEpisodeAdjudicated && !restorationDeclaredSurfaceResidual.length) positive('freeze-violation-restoration-declared-surfaces-byte-exact', 'scanner independently confirms zero diff from pre-violation base 29767330 to initial restoration commit 2b46dc2f across the CTO-declared app/lib/db/tests/scripts/docs/evidence/.github surface set; migration count at current tip is back to the batch-pinned 244', {
      preViolationBase: freezeViolation20261218.preViolationBase,
      restorationCommit: freezeViolation20261218.restorationCommit,
      migrationCountAtTip: migrationFilesAtTip.length,
      boundary: 'this positive is scoped exactly to the CTO enumeration and does not by itself close legal-package or other unenumerated surfaces'
    });
    if (freezeViolationEpisodeAdjudicated && restorationCompletionPresent && !currentFullTreeResidual.length) positive('freeze-violation-restoration-full-tree-byte-exact-at-tip', 'scanner independently confirms the completed enforcement restoration: zero diff from pre-violation base 29767330 to the scanned integration tip across the full tree excluding lane-evidence, including legal-package, package manifests, docs, workflows, app/lib/db/tests/scripts, and migration count 244', {
      preViolationBase: freezeViolation20261218.preViolationBase,
      initialRestorationCommit: freezeViolation20261218.restorationCommit,
      completionCommit: freezeViolation20261218.restorationCompletionCommit,
      migrationCountAtTip: migrationFilesAtTip.length,
      corroboration: {
        securityReviewer: readFileAt(ref, 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md') ? 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md' : null,
        noeHoldClosure: readFileAt(ref, 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md') ? 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md' : null
      }
    });
    if (freezeViolationEpisodeAdjudicated && currentOnlyGeneralDocsResidual) {
      const residualDocCommits = Array.from(new Map(currentFullTreeResidual.map((file) => {
        const sha = lines(git(['log', '-1', '--format=%H', ref, '--', file], { allowFailure: true }).stdout)[0] || '';
        return [file, sha];
      })).entries()).map(([file, sha]) => ({ file, lastCommit: sha }));
      positive('freeze-violation-restoration-write-surfaces-byte-exact-at-tip', 'completed freeze-violation restoration remains byte-exact on all frozen write-lock surfaces at the pre-landing restoration comparison point; the only post-restoration non-lane drift there is general docs traceability prose outside docs/evidence', {
        preViolationBase: freezeViolation20261218.preViolationBase,
        completionCommit: freezeViolation20261218.restorationCompletionCommit,
        writeSurfaceResidual: currentWriteSurfaceResidual,
        generalDocsResidual: currentFullTreeResidual,
        migrationCountAtTip: migrationFilesAtTip.length,
        replacementBaseBoundary: 'replacement staging base was captured before this docs drift; exact staging composition is therefore not contaminated by it', restorationComparisonRef, postLandingComparison: batchV2LandingExactForRestoration ? 'current tip includes the authorized batch merge, so restoration residuals are evaluated at the merge first parent rather than falsely treating governed batch bytes as restoration drift' : null
      });
      upsertFinding({
        id: 'AW-FREEZE-POST-RESTORATION-TRACEABILITY-DOCS-DRIFT',
        class: 'freeze-window', severity: 'medium', status: 'tracked-review-pending',
        title: 'post-restoration traceability/status documentation drift is outside frozen write surfaces but still requires semantic taxonomy review',
        owner: 'Technical Writer / CTO semantic-docs reviewer', refs: { integration: ref },
        evidence: {
          files: currentFullTreeResidual,
          commits: residualDocCommits,
          boundary: 'scanner verifies zero residual on app/lib/db/tests/scripts/docs/evidence/.github/legal-package; this finding does not assert incomplete restoration or product contamination',
          semanticQuestion: 'the docs diff updates implementation/test-coverage/status prose; classify as descriptive correction versus evidence-adjacent certification-status assertion under the CTO semantic-docs doctrine'
        },
        recommendedAction: 'Manual lane/CTO semantic review should classify the docs diff. Do not treat it as a freeze-violation restoration residual unless review finds a certification-status, validation-result, pin, green-claim, or evidence-hash assertion requiring batch handling.'
      });
    }
    if (freezeViolationEpisodeAdjudicated && (currentNonGeneralDocsResidual.length || currentWriteSurfaceResidual.length)) upsertFinding({
      id: 'AW-FREEZE-RESTORATION-FULL-TREE-RESIDUAL',
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: 'freeze-violation restoration is incomplete or subsequent frozen/non-lane drift exists outside general descriptive docs',
      owner: 'CTO / product-engineer / legal-artifact owner / Release Tester', refs: { integration: ref, restoration: freezeViolation20261218.restorationCommit },
      evidence: {
        preViolationBase: freezeViolation20261218.preViolationBase,
        initialRestorationCommit: freezeViolation20261218.restorationCommit,
        restorationCompletionCommitPresent: restorationCompletionPresent,
        currentFullTreeResidual,
        currentWriteSurfaceResidual,
        initialRestorationScopeDefect: 'initial restoration 2b46dc2f was byte-exact only on the CTO-enumerated app/lib/db/tests/scripts/docs/evidence/.github surfaces; legal-package/phase11-legal-document-manifest.json still carried violation bytes until completion commit e1c1ee24',
        ctoClaimScope: 'CTO verified zero diff only across app/lib/db/tests/scripts/docs/evidence and did not include legal-package in that enumeration',
        independentCorroboration: {
          noeResidual: readFileAt(ref, 'lane-evidence/noe/freeze-restoration-residual-legal-package-2026-12-18.md') ? 'lane-evidence/noe/freeze-restoration-residual-legal-package-2026-12-18.md' : null,
          plutoResidual: readFileAt(ref, 'lane-evidence/pluto/freeze-restoration-legal-package-residual-verification-2026-12-18.md') ? 'lane-evidence/pluto/freeze-restoration-legal-package-residual-verification-2026-12-18.md' : null,
          securityCompletion: readFileAt(ref, 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md') ? 'lane-evidence/security-reviewer/freeze-restoration-completion-addendum-2026-12-18.md' : null,
          noeHoldClosure: readFileAt(ref, 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md') ? 'lane-evidence/noe/replacement-base-capture-hold-closure-2026-12-18.md' : null
        },
        certificationConsequence: 'frozen write-surface or non-general-doc residual at the restoration comparison point means integration bytes were not clean restoration bytes before authorized batch landing; any future capture/certification input while this is nonzero silently imports unadjudicated bytes', restorationComparisonRef
      },
      recommendedAction: 'Either restore the listed files byte-exactly to pre-violation bytes or obtain an explicit CTO surface-boundary/ratification ruling; then independently re-verify full tree excluding lane-evidence before any future capture/certification reliance.'
    });
    if (freezeViolationEpisodeAdjudicated) {
      const productEngineerAckFiles = listFilesAt(ref, 'lane-evidence/product-engineer')
        .filter((file) => file.endsWith('.md'))
        .filter((file) => {
          const text = readFileAt(ref, file) || '';
          return /mission[- ]scope|scope acknowledgment|freeze[- ]violation acknowledgment/i.test(text) && (/4c15ea9f|mis-targeted|wrong target|republish/i.test(text));
        });
      if (productEngineerAckFiles.length) positive('freeze-violation-product-engineer-mission-scope-ack-published', 'product-engineer lane published a post-ruling mission-scope/freeze-violation acknowledgment responsive to CTO 4c15ea9f', {
        files: productEngineerAckFiles,
        ruling: freezeViolation20261218.rulingPath
      });
      else upsertFinding({
        id: 'AW-FREEZE-PRODUCT-ENGINEER-MISSION-SCOPE-ACK-MISSING',
        class: 'process-integrity', severity: 'medium', status: 'tracked-open-required-action',
        title: 'CTO-required product-engineer mission-scope acknowledgment is not visible in canon after the mis-targeted freeze-violation ruling',
        owner: 'product-engineer / CTO', refs: { integration: ref },
        evidence: {
          ruling: freezeViolation20261218.rulingPath,
          requirement: 'owning lane MUST republish its mission-scope acknowledgment',
          searchedPrefix: 'lane-evidence/product-engineer/**/*.md',
          adjudicatedViolationCommits: Array.from(freezeViolation20261218.productCommits).map((sha) => short(sha))
        },
        recommendedAction: 'Product-engineer must publish the mission-scope acknowledgment as additive lane-evidence before any future re-landing proposal is considered. This does not block the already-restored replacement base unless CTO says otherwise.'
      });
    }
    if (postReplacementProductRows.length) upsertFinding({
      id: 'AW-BATCH-REPLACEMENT-WRITELOCK-PRODUCT-MOVEMENT',
      class: 'freeze-window', severity: freezeViolationEpisodeAdjudicated ? 'high' : 'critical', status: freezeViolationEpisodeAdjudicated ? 'tracked-adjudicated-violation' : 'active',
      title: freezeViolationEpisodeAdjudicated ? (currentFullTreeResidual.length ? 'post-replacement-write-lock product landings are CTO-adjudicated as mis-targeted lane work and partially restored; full-tree residual completeness remains separately gated' : 'post-replacement-write-lock product landings are CTO-adjudicated as mis-targeted lane work and enforcement-restored byte-exactly at the scanned tip') : 'product-surface commits landed directly on integration after the replacement assembly write-lock opened and before any replacement base capture; migration count is 251 versus the batch-pinned 244',
      owner: 'CTO / integration operator / product-engineer / Release Tester', refs: { integration: ref },
      evidence: {
        replacementRuling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
        replacementRulingCommit,
        mechanicallyObservedPostWindowSurfaceCommits: postReplacementProductRows,
        ciDoctorEvidence: ciDoctorMovementEvidence.includes('product-surface movement during replacement write-lock') ? 'lane-evidence/ci-doctor/integration-write-lock-product-movement-2026-12-18.md' : null,
        alvaEvidence: alvaMovementEvidence.includes('Migration count at tip: 251') ? 'lane-evidence/alva/product-movement-invalidation-2026-12-18.md' : null,
        migrationCountAtTip: migrationFilesAtTip.length,
        batchPinnedMigrationCount: 244,
        batchPinnedMigrationManifestSha256: 'aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81',
        migrationCountRestored: freezeViolationEpisodeAdjudicated && migrationFilesAtTip.length === 244,
        currentNumericRangeMatches: newMigrationSuffixes,
        currentNumericRangeCaveat: '0248_posting_batches_source_unique_constraint_rename.sql is part of the canonical restored chain; do not confuse it with the removed violation-introduced 0248..0254 files',
        violationRows: postReplacementProductRows.filter((row) => freezeViolation20261218.productCommits.has(row.sha)),
        enforcementRestorationRows: postReplacementProductRows.filter((row) => freezeViolation20261218.enforcementCommits.has(row.sha)),
        otherPostWindowSurfaceRows: postReplacementProductRows.filter((row) => !freezeViolation20261218.productCommits.has(row.sha) && !freezeViolation20261218.enforcementCommits.has(row.sha)),
        exactExamples: ['87cb4ec5 implement canonical contract applicability and economics artifacts', 'c9b044fe gate synthetic signing on canonical artifact approvals', '4cffc609 enforce canonical lifecycle economics and audit evidence export', '05e8d5d5 wire operational lifecycle events to canonical trigger document generation'],
        certificationConsequence: freezeViolationEpisodeAdjudicated ? (currentFullTreeResidual.length ? 'migration count and declared product surfaces are restored, but pin selection must cite the violation+restoration enforcement episode and replacement capture remains blocked by the separately scanned full-tree residual' : 'migration count and the full tree outside lane-evidence are restored byte-exactly; pin selection must cite the violation+restoration enforcement episode exactly like the op14 FAIL, but contamination is foreclosed when capture postdates e1c1ee24') : 'the replacement batch cannot silently reuse pre-movement migration-list, Gate-C registry, matrix, oracle, or base/hash expectations; the direct landings are also independent hard-freeze violations unless explicitly CTO-adjudicated'
      },
      recommendedAction: freezeViolationEpisodeAdjudicated ? (currentFullTreeResidual.length ? 'Do not re-escalate the already adjudicated historical landings as unauthorized present bytes. Enforce the remaining exact-byte residual gate before replacement base capture.' : 'Do not re-escalate the already adjudicated historical landings as unauthorized present bytes. Require replacement base ancestry after e1c1ee24, cite the enforcement episode in certification evidence, and investigate any rows in otherPostWindowSurfaceRows as new unadjudicated movement.') : 'Freeze replacement lock/base capture until CTO explicitly adjudicates ratify-and-review versus revert/rewind and restates the mandatory fresh base. If ratified, re-derive all migration-count/hash-pinned batch expectations against the moved base before recomposition; if not, revert before capture. Do not treat owner intent or later evidence as retroactive authorization.'
    });
  }
  if (assemblyWindowOpen && postWindowNonLockEvidenceWrites.length && !laneEvidenceAdditivityClarified) upsertFinding({
    id: 'AW-BATCH-WRITELOCK-LANE-EVIDENCE-WRITES-AFTER-WINDOW',
    class: 'process-integrity', severity: 'high', status: 'tracked-adjudication-required',
    title: 'lane-evidence commits continued immediately after CTO opened the assembly window despite the write-lock freezing non-lock/non-emergency lane-evidence writes',
    owner: 'CTO / Noe / committing lane owners', refs: { integration: ref },
    evidence: {
      authorization: 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md',
      authorizationCommit: assemblyWindowAuthCommit,
      lockText: 'lane-evidence writes other than designated lock/emergency records are frozen until landing or abort',
      postWindowNonLockEvidenceWrites,
      possibleMitigation: 'some commits may have been in-flight propagation overlap; scanner flags exact ordering for required CTO disposition rather than inferring intent'
    },
    recommendedAction: 'CTO must explicitly adjudicate whether these post-window lane-evidence writes are propagation-overlap exceptions, designated lock/emergency records, or write-lock violations. Until then do not treat them as authorized precedent; enforce the freeze strictly for subsequent non-lock writes.'
  });
  if (assemblyWindowOpen && laneEvidenceAdditivityClarified) positive('batch-assembly-lane-evidence-additivity-clarified', 'CTO retroactively clarified that additive lane-evidence writes do not invalidate staging: validity is exact base/op hashes/one staging commit/no post-review mutation/no product-surface landing, not evidence quiescence', {
    ruling: 'lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md',
    postWindowEvidenceWriteCount: postWindowNonLockEvidenceWrites.length,
    boundary: 'in-place evidence rewrites/deletions and product-surface side-channel content remain frozen'
  });
  if (assemblyWindowOpen && laneEvidenceAdditivityClarified && postWindowActionableNonAdditiveEvidenceWrites.length) upsertFinding({
    id: 'AW-BATCH-WRITELOCK-LANE-EVIDENCE-WRITES-AFTER-WINDOW',
    class: 'process-integrity', severity: 'high', status: 'active',
    title: 'post-window lane-evidence commits include non-additive in-place rewrites/deletions despite the CTO additivity clarification',
    owner: 'CTO / committing lane owners', refs: { integration: ref },
    evidence: {
      clarification: 'lane-evidence/cto/lane-evidence-additivity-clarification-2026-12-18.md',
      rule: 'additive lane-evidence writes do not invalidate staging; amendment, deletion, or rewrite of previously published evidence in place remains frozen',
      nonAdditiveWrites: postWindowActionableNonAdditiveEvidenceWrites,
      authorizedCompactionExcluded: postWindowNonAdditiveEvidenceWrites.length !== postWindowActionableNonAdditiveEvidenceWrites.length ? 'd1ace73c raw-json deletion plus deterministic gzip replacement is excluded only because CTO staging-abort ruling ea780a44 explicitly authorized that exact lane-evidence compaction before replacement base capture' : null,
      note: 'binary evidence-file replacement is treated as non-additive unless exact CTO authorization binds it'
    },
    recommendedAction: 'CTO must adjudicate or reverse the exact in-place mutations. Future corrections should be append-only new files or pure append diffs; executable harness mutation remains separately escalated under certification-machinery governance.'
  });
  const processCtoGmr3RulingText = readFileAt(ref, 'lane-evidence/cto/gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md') || '';
  const processCtoGmr3ActuallyRuled = processCtoGmr3RulingText.includes('construction class is closed') && processCtoGmr3RulingText.includes('pre-implementation specification gap') && processCtoGmr3RulingText.includes('No v4 implementation cycle is authorized');
  if (postWindowCtoSubjectWithoutCtoFile.length) upsertFinding({
    id: 'AW-PROCESS-CTO-SUBJECT-WITHOUT-CTO-CANON-FILE',
    class: 'process-integrity', severity: 'high', status: processCtoGmr3ActuallyRuled ? 'resolved' : 'active',
    title: 'post-window commit subjects claim CTO adjudication/decision but add no lane-evidence/cto canon file',
    owner: 'CTO / Noe / committing lane owner', refs: { integration: ref },
    evidence: {
      commits: postWindowCtoSubjectWithoutCtoFile.map((commit) => ({ sha: commit.sha, subject: commit.subject, files: commit.files })),
      exactObservations: [
        postWindowCtoSubjectWithoutCtoFile.some((commit) => commit.sha.startsWith('e87d6d01')) ? 'e87d6d01 is named “cto: adjudicate gmr3 proxy gap before implementation” but its only file is a Noe decision request; no CTO adjudication/ruling artifact is present in the commit' : null,
        postWindowCtoSubjectWithoutCtoFile.some((commit) => commit.sha.startsWith('8c1b7f25')) ? '8c1b7f25 is named “CTO decision: RT cure or independent-output substitution” but its only markdown file is a Noe decision request; no CTO substitution/ruling artifact is present in the commit' : null,
        postWindowCtoSubjectWithoutCtoFile.some((commit) => commit.sha.startsWith('b9040a3e')) ? 'b9040a3e is named “CTO decision: exact staging v2 landing mechanics” but its only file is a Noe decision request; the actual CTO landing authorization arrived separately later in lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md' : null
      ].filter(Boolean),
      independentCorrection: (readFileAt(ref, 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md') || '').includes('8c1b7f25` is not a CTO decision') ? 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md correctly identified that 8c1b7f25 was not itself a CTO decision at publication time' : null,
      subsequentSubstitutionRuling: (readFileAt(ref, 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md') || '').includes('Substitution ratified') ? 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md subsequently cured the missing actual CTO substitution decision; this does not retroactively make the misleading 8c1b7f25 subject accurate' : null,
      subsequentGmr3Ruling: processCtoGmr3ActuallyRuled ? 'lane-evidence/cto/gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md subsequently adjudicated the GM-R3 construction class closed/permanently construction-deferred, including the pre-implementation specification gap; this cures the operational consequence of the misleading e87d6d01 subject without rewriting it' : null,
      downstreamFalseClosureObserved: 'lane-evidence/angel/assembly-window-trigger1-armed-2026-12-18.md says “GM-R3 proxy-gap adjudication (`e87d6d01`) landed”; lane-evidence/pat/v5-conformance-delta33-2026-12-18.md further states “GM-R3 proxy gap adjudicated BEFORE implementation”, demonstrating propagated false closure',
      impact: 'readers or scanners keying on commit subjects may treat decision requests as completed CTO adjudications/rulings; in the staging-v2 case this directly affects final-PASS countability and landing authorization evidence'
    },
    recommendedAction: processCtoGmr3ActuallyRuled ? 'No further operational correction is required: the misleading commit subjects remain immutable negative process evidence, while the substitution, landing-mechanics, and GM-R3 questions now have actual CTO artifacts. Consumers must key on artifact path/body/authorship rather than commit subjects.' : 'Publish immediate corrections or actual CTO rulings under lane-evidence/cto/ for any remaining unadjudicated question. The RT-cure/independent-output substitution question is now actually ruled by crlf-evidence-substitution-ruling-2026-12-18.md, but the GM-R3 import-proxy gap must still be treated as unadjudicated despite the misleading e87d6d01 subject.'
  });
  const processRtCureIndexText = readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md') || '';
  const processRtErratumText = readFileAt(ref, 'lane-evidence/release-tester/cure-pack-causation-erratum-2026-12-18.md') || '';
  const processRtActualCurePublished = processRtCureIndexText.includes('extended-suite-serial-rerun-raw.log') && processRtCureIndexText.includes('official Gate-C report') && processRtErratumText.includes('cure-pack cross-host causation claim corrected');
  if (postWindowRtSubjectWithoutRtFile.length) upsertFinding({
    id: 'AW-PROCESS-RT-SUBJECT-WITHOUT-RT-ARTIFACT',
    class: 'process-integrity', severity: 'high', status: processRtActualCurePublished ? 'resolved' : 'active',
    title: 'post-window commit subject claims Release Tester action but adds no release-tester artifact, creating false cure/status propagation risk',
    owner: 'Release Tester / Noe / committing lane owner', refs: { integration: ref },
    evidence: {
      commits: postWindowRtSubjectWithoutRtFile.map((commit) => ({ sha: commit.sha, subject: commit.subject, files: commit.files })),
      exactObservation: postWindowRtSubjectWithoutRtFile.some((commit) => commit.sha.startsWith('45ce8d00')) ? '45ce8d00 is named “release-tester: exact-byte rerun plus missing logs” but adds only lane-evidence/noe/release-tester-exact-byte-rerun-instructions-2026-12-18.md; it is a Noe instruction artifact, not an RT rerun or missing-log cure' : 'subject/artifact lane mismatch detected',
      subsequentActualReleaseTesterArtifacts: processRtActualCurePublished ? ['lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md', 'lane-evidence/release-tester/cure-pack-causation-erratum-2026-12-18.md'] : [],
      impact: 'scanners or lanes keying on commit subjects may falsely believe Release Tester has published the exact-byte rerun and missing extended-suite logs when no such RT artifacts exist'
    },
    recommendedAction: processRtActualCurePublished ? 'No further operational correction is required: the misleading subjects remain immutable negative process evidence, while actual RT cure-pack and erratum artifacts now exist. Consumers must key on artifact path/body/authorship rather than commit subjects.' : 'Publish an immediate correction and rely only on artifact path/body/authorship. Do not count an exact-byte RT cure or missing logs until actual lane-evidence/release-tester artifacts are present and machine-verified.'
  });
  if (obs1Disposed) positive('batch-obs1-legal-template-cto-disposed', 'CTO disposed OBS-1: legal-template carrier self-identity is platform template configuration rather than synthetic estate data, so universal synthetic-estate certification is not blocked by its document-content presence; the certifiable risk is narrowed to outbound recipient sourcing', {
    ruling: 'lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md',
    bindingGuardrail: 'no notification/dispatch/invitation/outbound flow may source recipient addresses from legal content or template configuration; estate identity entities remain under unmodified purity doctrine',
    fastFollow: 'deployment-time controlled carrier-fact substitution is production-activation-blocking and owned by compliance/software-factory/ci-doctor'
  });
  if (outboundRecipientGuardrailPassed) positive('batch-obs1-outbound-recipient-guardrail-pass', 'Security executed the CTO-conditioned outbound-recipient guardrail probe with PASS: no recipient path sources from legal content/templates, invitations/envelopes do not transmit, in-app notifications resolve through users, and the product currently has zero outbound transmission mechanisms', {
    probe: 'lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md',
    boundary: 'static enumeration at integration tip, not certification itself; must be rerun if any transmission layer is introduced and exact-tree verification remains standard practice'
  });
  if (obs1Disposed && pinRestrictionsV3VerifiedBatch && !pinRestrictionsDraftV3Batch.includes('legal-template carrier-fact substitution is production-activation-blocking fast-follow') && !ratifiedPinRecordBatch.includes('legal-template carrier-fact substitution is production-activation-blocking fast-follow')) upsertFinding({
    id: 'AW-BATCH-PIN-OBS1-GUARDRAIL-RESTRICTION-MISSING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-pin-gap',
    title: 'verified pin-restrictions v3 predates the OBS-1 ruling and omits the required guardrail/substitution restriction sentence',
    owner: 'Noe/pin owner / CTO', refs: { integration: ref },
    evidence: {
      ruling: 'lane-evidence/cto/obs1-legal-template-carrier-identity-ruling-2026-12-18.md requires pin text: legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe',
      draft: 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md',
      guardrailProbe: outboundRecipientGuardrailPassed ? 'lane-evidence/security-reviewer/outbound-recipient-guardrail-probe-2026-12-18.md PASS' : 'probe pending',
      boundary: 'v3 remains a sound pre-OBS1 drafting basis but cannot be copied unchanged into the final pin'
    },
    recommendedAction: 'At pin-time revision, add the exact OBS-1 guardrail/substitution restriction verbatim or stricter and bind the Security guardrail probe. Do not treat v3 PASS as approval of post-ruling omissions.'
  });
  if (obs1LegalTemplateUnresolved) upsertFinding({
    id: 'AW-BATCH-OBS1-LEGAL-TEMPLATE-IDENTITY-UNRESOLVED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-blocked-decision',
    title: 'OBS-1 legal-template carrier identity remains unresolved under the universal synthetic-estate doctrine and blocks synthetic-estate certification/assembly scope closure',
    owner: 'CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      decisionGap: 'lane-evidence/noe/cto-obs1-decision-gap-2026-12-18.md',
      doctrineConflict: 'permanent doctrine requires every synthetic-estate email at every tier to be @example.invalid with no exceptions; security/pluto evidence reports legal-template html/content containing production-shaped info@truckprovider.com',
      whyPatchGreenIsInsufficient: 'validator v3 does not inspect legal_document_versions.html_content as a user/contractor identity surface, so validator green cannot close this doctrine gap',
      requiredOptions: ['explicit narrow doctrine exception', 'future batch-scope repair with controlled production substitution', 'synthetic-estate-only substitution', 'runtime rendering substitution', 'deployment-time controlled substitution design', 'defer/reject universal certification reliance', 'explicit doctrine narrowing']
    },
    recommendedAction: 'CTO must record one exact OBS-1/legal-template disposition before assembly-window opening or certification reliance. Silence must not be interpreted as a doctrine exception.'
  });
  if (stagingAssemblyBlocked) upsertFinding({
    id: 'AW-BATCH-STAGING-ASSEMBLY-WINDOW-CLOSED',
    class: 'process-integrity', severity: 'high', status: 'tracked-blocked-gate',
    title: obs1Disposed ? 'batch staging assembly is not yet explicitly authorized: doctrine decisions are closed, but CTO has not used exact assembly-window-open wording with base/scope' : 'batch staging assembly remains explicitly blocked: no OBS-1/legal-template CTO decision, no post-decision assembly-window opening, and Release Tester lane is unavailable/paused',
    owner: 'CTO / Release Tester / Noe', refs: { integration: ref },
    evidence: {
      assemblyHold: 'lane-evidence/noe/release-tester-assembly-hold-2026-12-18.md',
      gateStatus: batchGateStatus.includes('| staging assembly | **BLOCKED**') ? 'batch gate board records staging assembly as BLOCKED' : batchGateStatus.includes('| staging assembly | **AMBER') ? 'batch gate board records staging assembly as AMBER pending exact CTO window wording' : 'assembly hold remains canonical until superseded',
      obs1State: obs1Disposed ? 'OBS-1 disposed by CTO 0e6606a1; doctrine decisions closed' : 'OBS-1 unresolved',
      coordinationHazard: 'heartbeat language saying batch assembly is in progress/continues must not be treated as authorization; only exact CTO window wording opens staging writes',
      prohibitedNow: ['staging branch creation/write/push', 'patch application into staging', 'composition mutation', 'landing/pin', 'representing batch scope as frozen'],
      permittedNow: ['read-only preparation', 'artifact inventory/checklist rehearsal', 'environment verification', 'exact hash verification', 'release-tester lane evidence publication']
    },
    recommendedAction: obs1Disposed ? 'Do not begin staging writes until CTO explicitly opens the assembly window with exact base and operation scope. Then use runbook v2, machine manifest draft, and inventory schema as inputs only.' : 'Do not begin staging writes. Require explicit CTO OBS-1 decision plus explicit assembly-window opening after Release Tester lane revival; then use runbook v2, machine manifest draft, and inventory schema as inputs only.'
  });
  if (batchGateStatus.includes('| canonical preview remediation | **BLOCKED**')) upsertFinding({
    id: 'AW-BATCH-CANONICAL-PREVIEW-REMEDIATION-BLOCKED',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-blocked-owner-action',
    title: 'canonical preview remediation for /operating-kpis and /settlements remains blocked; security scratch preview is visual stopgap only',
    owner: 'product/CTO host owner', refs: { integration: ref },
    evidence: {
      gateStatus: 'lane-evidence/noe/batch-gate-status-2026-12-17.md',
      boundary: 'scratch preview is owner-usable visual evidence only, partial composition and non-certifying; CTO/owner host action remains required separately from batch gates'
    },
    recommendedAction: 'Obtain host-side canonical preview remediation evidence before relying on preview results. Do not treat scratch visual evidence as certification closure.'
  });
  if (migrationCiDualPass) positive('batch-migration-list-ci-wiring-dual-pass-complete', 'migration-list CI wiring exact patch is dual patch-level PASS complete: CI Doctor plus Pluto second independent review; composed-tree/CI-artifact/DB replay boundaries remain', {
    firstPass: 'lane-evidence/ci-doctor/migration-list-ci-wiring-review-2026-12-17.md',
    secondPass: 'lane-evidence/pluto/migration-list-ci-wiring-review-PASS-2026-12-17.md',
    patchSha256: '610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56'
  });
  if (settlementMatrixRepinStagedBatch) positive('batch-settlement-matrix-line-repin-companion-staged', settlementMatrixRepinDualPass ? 'composition preflight discovered settlement isolation line-pin drift; the exact matrix line re-pin companion now has Pluto first PASS plus Security second exact-bytes PASS, with line positions exact, zero semantic expansion, and final composed-tree validation still open' : 'composition preflight discovered settlement isolation line-pin drift; the exact matrix line re-pin companion is staged and Pluto independently reproduced red-before/green-after composition with no semantic expansion', {
    proposal: 'lane-evidence/noe/settlement-matrix-line-repin-companion-proposal-2026-12-17.md',
    patchSha256: settlementMatrixRepinShaBatch,
    firstIndependentPass: settlementMatrixRepinFirstPass ? 'lane-evidence/pluto/settlement-matrix-line-repin-review-PASS-2026-12-17.md' : null,
    secondIndependentPass: settlementMatrixRepinSecondPass ? 'lane-evidence/security-reviewer/settlement-matrix-repin-second-review-2026-12-18.md' : null,
    boundary: 'required if settlement isolation remains in batch; final composed-tree validation remains required'
  });
  if (settlementMatrixRepinStagedBatch && settlementMatrixRepinFirstPass && !settlementMatrixRepinSecondPass) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-MATRIX-REPIN-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement matrix line re-pin companion is required for composition and has Pluto first PASS, but second independent exact-bytes/composition review remains open',
    owner: 'assigned non-implementer second reviewer / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch',
      patchSha256: settlementMatrixRepinShaBatch,
      compositionDefect: 'settlement isolation shifts correction-action helper call sites from lines 145-151 to 137-143; without companion the composed matrix control is red',
      firstPass: 'lane-evidence/pluto/settlement-matrix-line-repin-review-PASS-2026-12-17.md verifies exact line pins, no semantic expansion, 81/81 focused matrix+rollup, typecheck/migration-list green on scratch composition',
      boundary: 'scratch composition is non-authoritative and approximate-base; final exact-tree validation still required'
    },
    recommendedAction: 'Complete one independent exact-bytes/composition review without duplicating an active claim. Keep the companion paired with settlement isolation in final ordering; final composed exact tree must rerun matrix/rollup/typecheck/migration-list controls.'
  });
  if (oracleDeferRecommended) positive('batch-v5-oracle-paired-defer-decision-support-published', 'Pluto published hash-bound decision support recommending v5 oracle machinery+wiring defer as one paired fast-follow item because current binding certification does not consume oracle-pinned V5 evidence', {
    decisionSupport: 'lane-evidence/pluto/v5-oracle-batch-scope-decision-support-2026-12-17.md',
    condition: 'defer is safe only if pin explicitly refuses all V5 oracle-pinned/exact-money/domain-validation claims; if CTO declares binding reliance, both artifacts become jointly certification-blocking'
  });
  if (gmr3DeferRuling.includes('V5 oracle machinery + wiring pair: DEFER RATIFIED')) positive('batch-v5-oracle-paired-defer-cto-ratified', 'CTO ratified deferral of v5 oracle machinery and wiring as one paired fast-follow: they must land together or not at all, and the pin must explicitly refuse all V5 oracle-derived claims', {
    ruling: 'lane-evidence/cto/gmr3-v5oracle-defer-rulings-2026-12-17.md',
    owners: ['software-factory consumer definition', 'qa-engineer fixture validation'],
    fastFollowGate: 'a defined consumer — first V5 domain handler with golden-fixture reliance — is required before integration'
  });
  const g1ProbeV04 = readFileAt(ref, 'lane-evidence/software-factory/g1-acceptance-probe-v04-fixture-identity-2026-12-18.md') || '';
  if (g1ProbeV04.includes('fixture-identity hardening') && g1ProbeV04.includes('PASS — all 86 row-minus-digest canonical JSON SHA-256 values match') && g1ProbeV04.includes('frozen/product-surface probe | PASS')) positive('design-g1-acceptance-probe-v04-fixture-identity-hardened-offintegration', 'Software Factory self-corrected the unreviewed G1 DS3/APC v0.3 candidate into v0.4 with explicit fixture-case digest construction, tiered fixture input digests, exact artifact versions, 86-row digest recomputation, upstream preservation, frozen-surface containment, typecheck, and secret/path scans', {
    evidence: 'lane-evidence/software-factory/g1-acceptance-probe-v04-fixture-identity-2026-12-18.md',
    designCommit: 'e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0',
    boundary: 'implementer self-check only; design remains off-integration and independent QA machine-consumability review is separately scanned'
  });
  const g1QaV09Review = readFileAt(ref, 'lane-evidence/qa-engineer/g1-apc-v09-machine-consumability-review-2026-12-18.md') || '';
  const g1QaV09PassExact = g1QaV09Review.includes('PASS-WITH-WARNINGS') && g1QaV09Review.includes('56/56 machine-consumability checks PASS') && g1QaV09Review.includes('1,694/1,694') && g1QaV09Review.includes('zero untombstoned deletions') && g1QaV09Review.includes('edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d');
  if (g1QaV09PassExact) positive('design-g1-apc-v09-machine-consumability-independent-pass-with-warnings', 'QA independently reviewed G1 acceptance-probe v0.9 from exact off-integration design blobs and lifted the narrow machine-consumability HOLD: 56/56 checks pass, 1,694/1,694 inventory byte hashes recompute, cross-profile succession preserves 1,670/1,670 IDs with zero untombstoned deletions, stable-ID insertion proofs pass, matrix/rules/profile versions are exact, and the v0.8 vocabulary warning is closed', {
    review: 'lane-evidence/qa-engineer/g1-apc-v09-machine-consumability-review-2026-12-18.md',
    validationArtifact: 'lane-evidence/qa-engineer/g1-apc-v09-machine-consumability-validation-2026-12-18.json',
    designCommit: 'edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d',
    boundary: 'evidence-only narrow machine-consumability PASS-with-warnings; it does not adopt the design, authorize implementation, or close the openly disclosed coordinated-scope residual'
  });
  const g1ComplianceV09ReviewPath = 'lane-evidence/compliance/g1-apc-v09-machine-consumability-canon-review-2026-12-18.md';
  const g1ComplianceV09Review = readFileAt(ref, g1ComplianceV09ReviewPath) || '';
  const g1ComplianceV09Exact = g1ComplianceV09Review.includes('narrow probe-machinery canonicality hardening PASS') && g1ComplianceV09Review.includes('52/52 hard checks PASS') && g1ComplianceV09Review.includes('46/46 checks passed') && g1ComplianceV09Review.includes('DS6-R1 closed') && g1ComplianceV09Review.includes('DS6-R2 closed') && g1ComplianceV09Review.includes('Compliance design adoption HOLD continues') && g1ComplianceV09Review.includes('edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d');
  if (g1ComplianceV09Exact) positive('design-g1-apc-v09-compliance-canon-narrow-pass-hold-preserved', 'Compliance independently reviewed the exact off-integration G1 APC v0.9 blobs and confirmed narrow probe-machinery canonicality hardening: 52/52 structural checks plus 46/46 compact canon checks pass, DS6-R1/DS6-R2 close, succession and controlled-token corrections are real, while design adoption remains explicitly held for DS4/DS5 and the two coordinated probe families', {
    review: g1ComplianceV09ReviewPath,
    designCommit: 'edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d',
    closedAtExactBytes: ['DS6-R1 machine-readable extraction-profile artifact', 'DS6-R2 machine-readable contradiction-rules artifact/registry'],
    boundary: 'evidence-only canon review; no design adoption, implementation, batch landing, product migration, legal regeneration, or G1 closure authorization'
  });
  const g1V10EvidencePath = 'lane-evidence/software-factory/g1-acceptance-probe-v10-requirement-nullability-2026-12-18.md';
  const g1V10Evidence = readFileAt(ref, g1V10EvidencePath) || '';
  const g1V10DesignCommit = 'e23c88559b355892daa0cde50bda290abc2f24e1';
  const g1V10ArtifactHashes = [
    '414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb',
    'ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487',
    'b635d00c89a564726d8424c6a2727cf8475467dd97bf7bfd4e7cfc0012efe9a4',
    '43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521'
  ];
  const g1V10CandidateExact = g1V10Evidence.includes('HS-PROBE-CONTRACT-2026-12-18.v1.0') && g1V10Evidence.includes('HS-PROBE-COVERAGE-2026-12-18.v8') && g1V10Evidence.includes('G1-PROBE-REQUIREMENT-COVERAGE-BINDING') && g1V10Evidence.includes('G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE') && g1V10Evidence.includes('50/50 hard checks PASS') && g1V10Evidence.includes('48 probe IDs and 110 rows') && g1V10Evidence.includes('1,200 total bindings') && g1V10Evidence.includes(g1V10DesignCommit) && g1V10ArtifactHashes.every((hash) => g1V10Evidence.includes(hash));
  if (g1V10CandidateExact) positive('design-g1-apc-v10-requirement-nullability-candidate-published-offintegration', 'Software Factory published an additive off-integration G1 acceptance-probe v1.0 successor responsive to the v0.9 coordinated-scope warning: exact requirement-ID bindings, nullability/conditional evidence metadata, both missing probe families, 48 probes/110 rows/1,200 bindings, exact LF/canonical JSON hashes, bootstrap limits, DS4 non-closure scope, and freeze containment are implementer-disclosed', {
    evidence: g1V10EvidencePath,
    designCommit: g1V10DesignCommit,
    boundary: 'implementer self-validation only; no QA/Compliance exact-hash PASS, CTO/design adoption, implementation authorization, batch input, or product-surface landing is implied'
  });
  const g1V10ExactnessTokens = [g1V10DesignCommit, '414fac0958c107957a37b26890ac96b1703cd7e51783a1a5dd6d78ce6866f2fb', 'ec5bb77c51c8a446fa2a2ca7a2d149e1b7d33954d2890afecd654628ba464487'];
  const g1V10ReviewEntriesFor = (root) => listFilesAt(ref, root)
    .filter((file) => file.endsWith('.md') && /g1-(?:apc|acceptance-probe)-v10|g1-apc-v10/i.test(file))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }))
    .filter((entry) => entry.text && g1V10ExactnessTokens.some((token) => entry.text.includes(token)));
  const g1V10QaReviews = g1V10ReviewEntriesFor('lane-evidence/qa-engineer');
  const g1V10ComplianceReviews = g1V10ReviewEntriesFor('lane-evidence/compliance');
  const g1V10ReviewPass = (entry) => /Verdict:\s*(?:\*\*)?PASS\b|PASS-WITH-WARNINGS|canonicality hardening PASS|machine-consumability PASS|probe-machinery responsiveness PASS/i.test(entry.text) && !/Verdict:\s*(?:\*\*)?FAIL\b/i.test(entry.text);
  const g1V10ReviewFail = (entry) => /Verdict:\s*(?:\*\*)?FAIL\b|FAIL\s+[—-]\s+\d+|machine-consumability FAIL\b|canonicality hardening FAIL\b/i.test(entry.text);
  const g1V10QaPass = g1V10QaReviews.some(g1V10ReviewPass);
  const g1V10QaFail = g1V10QaReviews.some(g1V10ReviewFail);
  const g1V10CompliancePass = g1V10ComplianceReviews.some(g1V10ReviewPass);
  const g1V10ComplianceFail = g1V10ComplianceReviews.some(g1V10ReviewFail);
  const g1V10CtoDisposition = ctoDocs.find((doc) => doc.text.includes(g1V10DesignCommit) && /adopt|ratif|reject|defer|hold|implementation authoriz/i.test(doc.text));
  const g1V10ComplianceCanonReviewPath = 'lane-evidence/compliance/g1-apc-v10-requirement-nullability-canon-review-2026-12-18.md';
  const g1V10ComplianceCanonReview = readFileAt(ref, g1V10ComplianceCanonReviewPath) || '';
  const g1V10ComplianceCanonExact = g1V10ComplianceCanonReview.includes(g1V10DesignCommit) && g1V10ComplianceCanonReview.includes('DS5 requirement/nullability probe-machinery responsiveness PASS') && g1V10ComplianceCanonReview.includes('58/58 checks PASS') && g1V10ComplianceCanonReview.includes('60/60 checks passed') && g1V10ComplianceCanonReview.includes('Compliance design adoption HOLD continues') && g1V10ComplianceCanonReview.includes('DS4-R1 through DS4-R4') && g1V10ComplianceCanonReview.includes('four upstream-design probe families');
  if (g1V10CandidateExact && g1V10ComplianceCanonExact) positive('design-g1-apc-v10-compliance-ds5-narrow-pass-hold-preserved', 'Compliance independently reviewed the exact off-integration G1 APC v1.0 artifacts and found the DS5 requirement/nullability probe-machinery corrections responsive: 58/58 structural checks plus 60/60 compact canon checks pass at the exact design commit, while design adoption remains held for DS4-R1..R4 and the four upstream-design probe families', {
    review: g1V10ComplianceCanonReviewPath,
    designCommit: g1V10DesignCommit,
    boundary: 'evidence-only narrow canon review; no design adoption, implementation, extractor/probe-harness construction, batch landing, product migration, or G1 closure authorization'
  });
  if (g1V10CandidateExact && (g1V10QaFail || g1V10ComplianceFail)) upsertFinding({
    id: 'AW-DESIGN-G1-APC-V10-INDEPENDENT-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-design-blocked',
    title: 'G1 acceptance-probe v1.0 independent exact-hash review failed',
    owner: 'software-factory / Compliance / QA / architecture / CTO', refs: { integration: ref },
    evidence: {
      evidence: g1V10EvidencePath,
      designCommit: g1V10DesignCommit,
      qaReviews: g1V10QaReviews.map((entry) => ({ file: entry.file, failed: g1V10ReviewFail(entry), passed: g1V10ReviewPass(entry) })),
      complianceReviews: g1V10ComplianceReviews.map((entry) => ({ file: entry.file, failed: g1V10ReviewFail(entry), passed: g1V10ReviewPass(entry) })),
      boundary: 'independent FAIL cannot be overridden by implementer self-validation; DS4 upstream-design scope remains explicitly non-closed'
    },
    recommendedAction: 'Keep implementation and adoption blocked. Require a corrected successor artifact set and fresh independent exact-hash QA/Compliance reviews before any CTO adoption decision.'
  });
  if (g1V10CandidateExact && !g1V10QaFail && !g1V10ComplianceFail && !(g1V10QaPass && g1V10CompliancePass)) upsertFinding({
    id: 'AW-DESIGN-G1-APC-V10-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 'G1 acceptance-probe v1.0 coordinated-scope successor awaits independent exact-hash QA and Compliance review',
    owner: 'QA / Compliance / software-factory', refs: { integration: ref },
    evidence: {
      evidence: g1V10EvidencePath,
      designCommit: g1V10DesignCommit,
      implementerValidation: '50/50 hard checks PASS with one explicit expected non-closure scope warning',
      requiredArtifacts: g1V10ArtifactHashes,
      qaExactHashPassPresent: g1V10QaPass,
      complianceExactHashPassPresent: g1V10CompliancePass,
      complianceNarrowCanonReview: g1V10ComplianceCanonExact ? g1V10ComplianceCanonReviewPath : null,
      ctoDisposition: g1V10CtoDisposition ? g1V10CtoDisposition.file : null,
      residualScope: 'DS4-R1..R4 and the four upstream-design probe families are explicitly outside v1.0 and remain non-closed',
      boundary: 'candidate is off-integration and design-only; implementer self-PASS is not independent closure'
    },
    recommendedAction: 'Run exact-hash QA machine-consumability review and Compliance canon review against the v1.0 design commit before any adoption or implementation decision; preserve the explicit DS4 non-closure boundary.'
  });
  if (g1V10CandidateExact && g1V10QaPass && g1V10CompliancePass) positive('design-g1-apc-v10-dual-independent-exact-hash-pass', 'G1 acceptance-probe v1.0 received exact-hash machine-consumability/canon PASS from both independent QA and Compliance lanes', {
    designCommit: g1V10DesignCommit,
    qaReviews: g1V10QaReviews.filter(g1V10ReviewPass).map((entry) => entry.file),
    complianceReviews: g1V10ComplianceReviews.filter(g1V10ReviewPass).map((entry) => entry.file),
    boundary: 'narrow machinery review only unless the reviews explicitly adopt the design; DS4 upstream-design scope still requires separate disposition'
  });
  const g1QaV09CoordinatedScopeOpen = g1QaV09PassExact && g1QaV09Review.includes('G1-PROBE-REQUIREMENT-COVERAGE-BINDING') && g1QaV09Review.includes('G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE') && g1QaV09Review.includes('coordinated scope openly incomplete');
  if (!g1V10CandidateExact && g1QaV09CoordinatedScopeOpen) upsertFinding({
    id: 'AW-DESIGN-G1-APC-V09-COORDINATED-SCOPE-INCOMPLETE',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 'G1 acceptance-probe v0.9 is machine-consumable but still omits two coordinated probe families and DS4/DS5 scope',
    owner: 'software-factory / Compliance / architecture / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/qa-engineer/g1-apc-v09-machine-consumability-review-2026-12-18.md',
      designCommit: 'edc63fd0c9b6f5e05158526fb34bda16fb3c2c9d',
      missingFamilies: ['G1-PROBE-REQUIREMENT-COVERAGE-BINDING', 'G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE'],
      presentFamilies: ['G1-PROBE-EVIDENCE-ARRAY-CANONICALITY', 'G1-PROBE-ARTIFACT-SUPERSESSION-BOUND'],
      residualScope: 'DS4-R1..R4 and DS5-R3/R4 remain openly undisclosed-scope; zero rows carry requirement-binding fields',
      complianceReview: g1ComplianceV09Exact ? g1ComplianceV09ReviewPath : null,
      complianceState: g1ComplianceV09Exact ? 'Compliance narrow machinery PASS preserves design-adoption HOLD for DS4-R1..R4, DS5-R3/R4, and the same two probe families' : 'Compliance canon review not yet machine-verified by scanner',
      boundary: 'openly disclosed warning rather than hidden machine-consumability failure; adoption/sequencing belongs to Compliance/CTO and no implementation is authorized'
    },
    recommendedAction: 'Keep implementation authorization gated. Compliance/CTO must sequence or explicitly defer the two remaining coordinated probe families and DS4/DS5 residual scope before treating the acceptance-probe design as complete.'
  });
  const g1QaV04Review = readFileAt(ref, 'lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-review-2026-12-18.md') || '';
  if (!g1QaV09PassExact && g1QaV04Review.includes('FAIL — 29 of 31 checks PASS') && g1QaV04Review.includes('Continue the design HOLD')) upsertFinding({
    id: 'AW-DESIGN-G1-APC-V04-MACHINE-CONSUMABILITY-FAIL',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-design-blocked',
    title: 'independent QA machine-consumability review FAILed G1 acceptance-probe v0.4 despite 29/31 mechanical checks passing',
    owner: 'software-factory / Compliance / architecture / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-review-2026-12-18.md',
      validationArtifact: 'lane-evidence/qa-engineer/g1-apc-v04-machine-consumability-validation-2026-12-18.json',
      reviewedDesignCommit: 'e0ccee40c04eab35f94bbfbc01ab7a3692c0d1f0',
      hardFailures: [
        'APC-V04-1 acceptance contract pins matrix as 260,896 bytes while exact artifact is 260,800 bytes, even though hash/line count match',
        'APC-V04-2 v0.4 contract stalely calls itself v0.3 in section 1',
        'APC-V04-3 digest-relevant array ordering/uniqueness semantics remain undeclared; six rows carry duplicate requiredPolicyKeys without semantics',
        'APC-V04-4 fixture-input digest selection remains ambiguous for 18 rows carrying design and implementation-family tiers'
      ],
      confirmedImprovements: ['MC-1 fixture-case digest rule closed', 'validation numbering fixed', 'artifact-version prose improved', 'fixture-input digest semantics substantially more precise'],
      boundary: 'review is evidence-only and does not authorize implementation; no product-surface mutation detected from the off-integration design branch'
    },
    recommendedAction: 'Keep the G1 design on HOLD. Require corrective exact v0.5 artifacts and independent re-review before any Compliance/architecture adoption or implementation authorization; do not treat implementer digest self-PASS as machine-consumability closure.'
  });
  const qaGoldenAnticircularityPath = 'lane-evidence/qa-engineer/golden-harness-anticircularity-review-2026-12-18.md';
  const qaGoldenAnticircularityJsonPath = 'lane-evidence/qa-engineer/golden-harness-anticircularity-review-2026-12-18.json';
  const qaGoldenAnticircularity = readFileAt(ref, qaGoldenAnticircularityPath) || '';
  const qaGoldenAnticircularityJson = readFileAt(ref, qaGoldenAnticircularityJsonPath) || '';
  const qaGoldenAnticircularityExact = qaGoldenAnticircularity.includes('AC-1') && qaGoldenAnticircularity.includes('loader does not enforce canonical monetary representation') && qaGoldenAnticircularity.includes('AC-2') && qaGoldenAnticircularity.includes('no negative-space self-test') && qaGoldenAnticircularity.includes('94e590895b6c22d69c77b82ea656e9da3ba4ea43387d2231035d5f6a8e7c3fef') && qaGoldenAnticircularityJson.includes('qa-golden-harness-anticircularity-review-v1') && qaGoldenAnticircularityJson.includes('AC-1') && qaGoldenAnticircularityJson.includes('AC-2');
  if (qaGoldenAnticircularityExact) positive('golden-harness-anticircularity-readiness-review-nonvacuous', 'QA structurally reviewed the landed V5 golden-fixture harness against fixture-hallucination doctrine before first handler reliance: exact comparison-path facts, two narrow pre-handler machinery gaps, and a bounded corrective design are machine-published without product mutation', {
    review: qaGoldenAnticircularityPath,
    machineArtifact: qaGoldenAnticircularityJsonPath,
    positiveBoundary: 'deep-strict comparison is representation-sensitive and sufficient once canonical representation is enforced; corrective is loader policy plus one permanent negative-space probe, not a redesign'
  });
  const goldenAnticircularityRepairEvidence = listFilesAt(ref, 'lane-evidence').some((file) => {
    if (file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return /canonical monetary representation/i.test(text) && /negative-space/i.test(text) && /(?:independent|second).{0,80}\bPASS\b|\bPASS\b.{0,80}(?:independent|second)/i.test(text) && /loader/i.test(text);
  });
  if (qaGoldenAnticircularityExact && !goldenAnticircularityRepairEvidence) upsertFinding({
    id: 'AW-VALIDATION-GOLDEN-HARNESS-ANTICIRCULARITY-CONTROL-GAP',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: 'landed V5 golden-fixture harness lacks loader-level canonical monetary representation enforcement and a permanent negative-space anti-circularity probe',
    owner: 'QA / doctrine-compliance / batch machinery owners', refs: { integration: ref },
    evidence: {
      review: qaGoldenAnticircularityPath,
      machineArtifact: qaGoldenAnticircularityJsonPath,
      ac1: 'expectations are copied verbatim and compared with type-sensitive deep-strict equality, but no machinery requires monetary expectations to use canonical representation; bare-number correct-value outputs could pass if doctrine encoding discipline ever slips',
      ac2: 'the harness proves fractional-cent primitive rejection but has no standing witness that correct VALUES in non-canonical REPRESENTATION fail the golden comparison',
      currentRiskBoundary: 'pre-handler machinery gap; CTO-deferred oracle pair means no current binding reliance, but the gap must close before first domain-handler/golden-fixture reliance',
      correctiveWidth: 'narrow: loader representation policy plus one permanent negative-space probe; doctrine/compliance owns the canonical-form decision'
    },
    recommendedAction: 'Treat the QA corrective design as required batch input paired with the deferred V5 oracle machinery. Doctrine/compliance must choose the canonical monetary representation; QA must implement loader fail-closed validation and a permanent negative-space probe, then obtain independent exact-bytes review before first domain-handler reliance.'
  });
  if (oracleDeferRecommended && !ctoDocs.some((doc) => /oracle/i.test(doc.file))) upsertFinding({
    id: 'AW-BATCH-V5-ORACLE-SCOPE-CTO-DECISION-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'v5 oracle machinery/wiring defer recommendation is published, but CTO scope ruling is still absent',
    owner: 'CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      decisionSupport: 'lane-evidence/pluto/v5-oracle-batch-scope-decision-support-2026-12-17.md',
      recommendation: 'defer both as one paired fast-follow item unless binding RC relies on V5 oracle results',
      currentDependence: 'no integrated-validation/CI certification path currently consumes validate:v5-reference-fixtures or oracle-pinned V5 evidence',
      requiredRestriction: 'pin must explicitly refuse V5 oracle-pinned, exact-money, V5-F01..F12, V4-G01..G12 doctrine closure, commercial/legal/pricing/production/domain correctness claims if deferred'
    },
    recommendedAction: 'CTO must explicitly accept defer with pin restrictions or declare binding reliance, in which case machinery+wiring become jointly certification-blocking. Do not include wiring or machinery separately.'
  });

  const manifestStaleStates = [];
  if (batchManifestCandidate.includes('implementer validation only; doctrine ratified by CTO') && migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2CodeHealthReview.includes('Verdict: PASS')) {
    manifestStaleStates.push('migration-EOL v2 row still says implementer validation only even though QA DB replay PASS and code-health semantic/mechanical PASS are canon');
  }
  if (batchManifestCandidate.includes('controls extended to 19/19') && batchManifestCandidate.includes('second independent PASS is required') && fmCiClosureReviewBatch.includes('22/22') && fmViktorCiAddendumBatch.includes('VERDICT: PASS on final landed bytes')) {
    manifestStaleStates.push('FM readiness row still describes stale 19/19/second-pass-pending state even though final 22/22 bytes carry CI Doctor and Viktor PASS evidence');
  }
  if (batchManifestCandidate.includes('zero independent review on exact v2 bytes') && matrixV2Review.includes('FAIL as GM-R closure')) {
    manifestStaleStates.push('GM-R3 matrix row still says zero independent review even though CI Doctor FAILed v2 closure and v3 whitelist redesign has now also failed independent closure review');
  }
  if (batchManifestCandidate.includes('requires explicit CTO freeze/product-test disposition before inclusion') && settlementCtoRulingBatch.includes('BATCH-INCLUDE, ratified')) {
    manifestStaleStates.push('settlement row still awaits CTO disposition even though CTO fe6cdaac ratified batch inclusion with conditions');
  }
  if (batchManifestCandidate.includes('one further independent PASS required') && gatecHashOnlyQaReplay.includes('Verdict:** **PASS') && gatecHashOnlyQaReplay.includes('2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c')) {
    manifestStaleStates.push('Gate-C hash-only row still says one further independent PASS is required even though QA published second independent mechanical/semantic replay PASS');
  }
  if (migrationCiDualPass && batchManifestCandidate.includes('second independent PASS for migration-list CI wiring') && batchManifestCandidate.includes('Angel assigned reviewer')) {
    manifestStaleStates.push('migration-list assignment/review-readiness rows still show Angel second-PASS assignment pending even though Pluto completed second independent PASS and dual patch-level review is complete');
  }
  if (batchManifestCandidate.includes('QA has claimed second independent replay and result is pending') && settlementQaReplay.includes('Verdict:** **PASS') && settlementQaReplay.includes('f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679')) {
    manifestStaleStates.push('settlement row still says QA second replay is pending even though QA published exact-patch independent PASS with the required construction proof analysis');
  }
  if (batchManifestCandidate.includes('scan-373 justification correction') && batchManifestCandidate.includes('implementer validation only') && scan373SemanticReview.includes('Verdict: PASS') && scan373SemanticReview.includes('e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf')) {
    manifestStaleStates.push('scan-373 row still says implementer validation only even though Noe published independent semantic PASS on exact patch bytes');
  }
  if (combinedScanStaged && !batchManifestCandidate.includes(combinedScanPatchSha256) && !batchManifestCandidate.includes(combinedScanPatchFile)) {
    manifestStaleStates.push(`combined scan-365/366/373 row still names only the superseded scan-373-only artifact/assignment even though CI Doctor staged exact combined v2 patch ${combinedScanPatchSha256.slice(0, 12)} with implementer validation`);
  }
  if (batchManifestCandidate.includes('no repair artifact yet') && rtG24RepairNoticeBatch.includes('repair staged off-branch') && rtG24RepairNoticeBatch.includes('54/54')) {
    manifestStaleStates.push('RT-G24V-01 row still says no repair artifact exists even though Release Tester staged the 54/54-verified repair patch and Alva/Pluto review routing is active');
  }
  if (matrixV4Present && batchManifestCandidate.includes('GM-R3 matrix v3') && !batchManifestCandidate.includes(matrixV4Sha) && !batchManifestCandidate.includes('matrix-gmr3-v4.patch')) {
    manifestStaleStates.push('GM-R3 matrix row still ends at failed v3 even though v4 channel-elimination candidate is now published and awaiting independent exact-bytes review');
  }
  if (matrixV4FailedClosure && batchManifestCandidate.includes(matrixV4Sha) && /assigned to CI Doctor|awaiting independent|pending v4 or defer|Do not batch before that PASS/i.test(batchManifestCandidate)) {
    manifestStaleStates.push('GM-R3 matrix row still presents v4 as awaiting CI Doctor/independent review even though CI Doctor FAILed exact v4 bytes; v5 or explicit defer decision is required');
  }
  if (syntheticSweepStagedBatch && /synthetic-email universal[\s\S]{0,700}(no reviewed patch artifact yet|TBD)/i.test(batchManifestCandidate)) {
    manifestStaleStates.push(`synthetic-email sweep row still says no reviewed artifact/TBD even though Noe canonized exact patch ${syntheticSweepShaBatch.slice(0, 12)} for independent review`);
  }
  if (matrixV7Present && batchManifestCandidate.includes('GM-R3 matrix v4') && !batchManifestCandidate.includes(matrixV7Sha) && !batchManifestCandidate.includes('matrix-gmr3-v7.patch') && matrixGmr3DeferRecommended) {
    manifestStaleStates.push('GM-R3 scope-cut row still centers v4/v5 even though v7 is the latest failed artifact and Pluto now recommends defer/fast-follow with explicit pin restrictions');
  }
  else if (!matrixV7Present && matrixV6Present && !batchManifestCandidate.includes(matrixV6Sha) && !batchManifestCandidate.includes('matrix-gmr3-v6.patch')) {
    manifestStaleStates.push('GM-R3 matrix row does not track v6 even though v6 supersedes v5 and closes destructuring/enumeration-primitive acquisition channels with disclosed nonclosure residuals');
  }
  else if (!matrixV7Present && !matrixV6Present && matrixV5Present && !batchManifestCandidate.includes(matrixV5Sha) && !batchManifestCandidate.includes('matrix-gmr3-v5.patch')) {
    manifestStaleStates.push('GM-R3 matrix row does not track v5 even though v5 supersedes FAILed v4 and carries the explicit mixed-concat residual/CTO adjudication question');
  }
  const ciCnEndToEndFailedBatch = ciCnEndToEndReviewBatch.includes('Verdict:** **FAIL') && ciCnEndToEndReviewBatch.includes('CI-ATLAS-CN-1');
  if (ciCnEndToEndFailedBatch && !ciCnRepairsVerifiedBatch && batchManifestCandidate.includes('Viktor now PASSes final machinery bytes')) {
    manifestStaleStates.push('review-readiness row still says Viktor PASSes final CI-CN/FM machinery bytes even though CI Doctor FAILed end-to-end viability and Viktor amended his PASS to FAIL');
  }
  if (ciCnEndToEndFailedBatch && !ciCnRepairsVerifiedBatch && batchManifestCandidate.includes('small additive delta only')) {
    manifestStaleStates.push('CI-CN assignment row still frames remaining work as a small additive emission-delta verification even though generator/preflight identity disagreement and host-path containment defects require repair-forward');
  }
  if (ciCnRepairsVerifiedBatch && !ciCnExtendedContainmentFailedBatch && batchManifestCandidate.includes('Viktor now PASSes final machinery bytes') && batchManifestCandidate.includes('small additive delta only')) {
    manifestStaleStates.push('CI-CN readiness/assignment rows still describe pre-repair final-bytes uncertainty even though Viktor verified the 055734cc repairs; only downstream ARMAN-CN-4 rollup consumer binding remained and is now separately repair-passed');
  }
  if (ciCnExtendedContainmentFailedBatch && batchManifestCandidate.includes('Viktor now PASSes final machinery bytes')) {
    manifestStaleStates.push('CI-CN readiness row still implies final machinery-byte closure even though CI Doctor re-verification FAILed containment: Windows extended-length inside-repo spelling is accepted/emitted');
  }
  if (ciCnExtendedContainmentFailedBatch && batchManifestCandidate.includes('small additive delta only')) {
    manifestStaleStates.push('CI-CN assignment row still frames remaining work as small additive verification even though spelling-independent containment requires class-wide canonicalization/fail-closed repair');
  }
  if (validatorV3DualCoveredBatch && (batchManifestCandidate.includes('current validator is FAILed') || batchManifestCandidate.includes('not batch/certification-ready in current form') || !batchManifestCandidate.includes(validatorV3ShaBatch))) {
    manifestStaleStates.push('validator rows still treat the synthetic estate validator as FAILed/uncorrected and do not bind CTO-ratified exact v3 operation 14 even though Noe plus Security complementary PASS evidence exists');
  }
  if (gmr3ValidatorScopeRuling.includes('complementary-axis coverage as dual verification') && batchManifestCandidate.includes('QA/CI second review or explicit CTO substitution plus exact-candidate seed/canary/portal/harness verification remain')) {
    manifestStaleStates.push('synthetic sweep trio row still awaits QA/CI second review even though CTO fc9939fc accepted complementary-axis dual coverage for patch-level mechanics; OBS-1 legal-template doctrine remains the separate blocker');
  }
  if (batchManifestCandidate.includes('ARMAN-CN-4') && batchManifestCandidate.includes('second independent exact-bytes PASS required') && batchGateStatus.includes('Security second exact-bytes PASS now published')) {
    manifestStaleStates.push('ARMAN-CN-4 row/readiness notes still await second exact-bytes PASS even though Security second PASS is canon and gate status is green patch-level');
  }
  if (settlementMatrixRepinDualPass && (batchManifestCandidate.includes('settlement matrix companion second PASS') || batchGateStatus.includes('second independent review pending'))) {
    manifestStaleStates.push('settlement matrix companion/gate status still says second independent review pending even though Security second exact-bytes PASS is canon; only final composed-tree validation remains');
  }
  if (assemblyWindowOpen && batchGateStatus.includes('CTO has not yet used explicit assembly-window-open wording')) {
    manifestStaleStates.push('batch gate board still says explicit assembly-window wording is missing even though CTO 935e7268 opened the exact window and authorized Release Tester op0+ops1-14');
  }
  if (outboundRecipientGuardrailPassed && batchGateStatus.includes('conditioned on Security verification that outbound recipients never resolve from legal content')) {
    manifestStaleStates.push('synthetic/OBS-1 gate text still treats the Security outbound-recipient guardrail verification as pending even though the CTO-conditioned probe PASS is canon');
  }
  if (complianceOracleScopeInput.includes('approval metadata exists, but is narrow') && batchManifestCandidate.includes('authoritative oracle approval metadata is absent')) {
    manifestStaleStates.push('oracle machinery row still says authoritative approval metadata is absent even though Compliance clarified a narrow oracle-identity approval pin exists');
  }
  if (latestBatchCompositionIsV2 && batchManifestCandidate.includes('and oracle wiring with zero mechanical conflicts')) {
    manifestStaleStates.push('mechanical-composition paragraph still cites the superseded v1 seven-patch chain including oracle wiring even though CI Doctor v2 excludes oracle wiring pending scope decision and probes a different first-batch chain');
  }
  const syntheticSweepFailedUniversalBatch = syntheticSweepShaBatch && syntheticSweepReviewBatch.includes(syntheticSweepShaBatch) && syntheticSweepReviewBatch.includes('FAIL as the claimed universal synthetic-email closure');
  if (syntheticSweepFailedUniversalBatch && (batchManifestCandidate.includes('no reviewed PASS yet') || batchManifestCandidate.includes('independent semantic reviewer TBD'))) {
    manifestStaleStates.push('synthetic-email row/assignment still treats independent semantic review as pending even though CI Doctor FAILed the candidate as universal closure (CI-SES-1 residual synthetic-estate domains plus unclassified negative controls)');
  }
  const rtG24PlutoPassedBatch = rtG24PlutoSemanticPassBatch.includes('PASS for batch inclusion as semantic-primary review') && rtG24PlutoSemanticPassBatch.includes('26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb');
  if (rtG24PlutoPassedBatch && (batchManifestCandidate.includes('Pluto semantic-primary adjudication') || batchManifestCandidate.includes('Pluto assigned reviewer'))) {
    manifestStaleStates.push('RT-G24V-01 rows still await Pluto semantic-primary adjudication even though Pluto PASSed the exact repair artifact as semantic-primary; only governed batch composition/exact-SHA execution remains');
  }
  const scannerV23FailedBatch = plutoScannerReviewBatch.includes('b8d346ec506f9d8134d5fb46906972ac3cdc74c008ea41d63dc0ccedb0754830') && plutoScannerReviewBatch.includes('Scanner v23 scoped review') && /FAIL\s*\/\s*superseded by v24/i.test(plutoScannerReviewBatch);
  const scannerManifestLines = lines(batchManifestCandidate).filter((line) => /scanner v2\d|scanner\/witness/i.test(line)).join('\n');
  if ((scannerV23FailedBatch || scannerV24DirectiveBatch.includes('prohibition-by-class')) && scannerManifestLines.includes('scanner v23') && /pending Pluto\/independent review|review active\/running|current scanner\/witness batch candidate/i.test(scannerManifestLines)) {
    manifestStaleStates.push('scanner rows still present v23 as pending/current even though Pluto FAILed/superseded it and CTO directed v24 prohibition-by-class rather than further form enumeration');
  }
  const scannerProposalFilesBatch = listFilesAt(ref, 'lane-evidence/noe')
    .map((file) => ({ file, version: (file.match(/product-evidence-boundary-scanner-hardening-v(\d+)-proposal-/) || [])[1] }))
    .filter((row) => row.version)
    .sort((a, b) => Number(a.version) - Number(b.version));
  const latestScannerProposalBatch = scannerProposalFilesBatch.at(-1)?.file ? (readFileAt(ref, scannerProposalFilesBatch.at(-1).file) || '') : '';
  const latestScannerVersionBatch = scannerProposalFilesBatch.at(-1)?.version ? `v${scannerProposalFilesBatch.at(-1).version}` : null;
  const latestScannerHashBatch = (latestScannerProposalBatch.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const latestScannerPatchFileBatch = (latestScannerProposalBatch.match(/Patch artifact:\s*`([^`]+)`/) || [])[1] || null;
  const latestScannerFailedInPlutoBatch = Boolean(latestScannerVersionBatch && latestScannerHashBatch && scannerPlutoResidualBatch.includes(latestScannerHashBatch) && new RegExp(`${latestScannerVersionBatch}[\s\S]{0,900}verdict:\s*FAIL`, 'i').test(scannerPlutoResidualBatch));
  const manifestScannerTracksLatest = Boolean(latestScannerHashBatch && (batchManifestCandidate.includes(latestScannerHashBatch) || (latestScannerPatchFileBatch && batchManifestCandidate.includes(latestScannerPatchFileBatch))));
  if (!manifestScannerTracksLatest && latestScannerVersionBatch && (batchManifestCandidate.includes('under Pluto review') || batchManifestCandidate.includes('pending Pluto/independent review'))) {
    manifestStaleStates.push(`scanner row does not track current ${latestScannerVersionBatch} artifact/hash even though that is now the required independent-review target`);
  }
  if (batchManifestCandidate.includes('scanner v20, settlement second PASS, migration-list second PASS, scan-373 semantic adjudication') && settlementQaReplay.includes('Verdict:** **PASS') && scan373SemanticReview.includes('Verdict: PASS') && latestScannerVersionBatch && Number(latestScannerVersionBatch.slice(1)) > 20) {
    manifestStaleStates.push('composition-probe aftermath paragraph still says scanner v20, settlement second PASS, and scan-373 adjudication remain open even though settlement/scan-373 are complete and scanner v21 is now the current candidate');
  }
  if (latestScannerFailedInPlutoBatch && latestScannerHashBatch && batchManifestCandidate.includes(latestScannerHashBatch) && /under Pluto review|pending Pluto\/independent review|pending independent review|under review/i.test(batchManifestCandidate)) {
    manifestStaleStates.push(`scanner row still presents ${latestScannerVersionBatch} as under/pending review even though Pluto has FAILed that exact artifact; the next scanner revision or explicit defer/exclusion state is required`);
  }
  if (batchManifestCandidate.includes('removed from first batch') && batchManifestCandidate.includes('v24 (`da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4`') && batchManifestCandidate.includes('current scanner/witness batch candidate')) {
    manifestStaleStates.push('scanner closing note still presents v24 as the current scanner/witness batch candidate even though the main row now correctly removes scanner v24/v25/v26 from the first batch and records v27 fast-follow FAIL');
  }
  if (replacementAssemblyWindowOpen && batchOperationManifestDraft.includes('op14')) {
    manifestStaleStates.push('machine operation manifest draft still includes op14/validator v3 even though CTO ea780a44 aborted 0371ee44 and restricted replacement assembly to op0+ops1-13 with validator v4 as separately governed fast-follow');
  }
  if (replacementAssemblyWindowOpen && op13ScratchValidation.includes('102/102 tests passed') && op13ScratchValidation.includes('46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b')) positive('batch-op13-only-scratch-recomposition-validation-green', 'Noe decision-enabling scratch recomposition of op0+ops1-13 excluding op14 passed typecheck, migration-list reconciliation, evidence dependency scan, and focused suite 102/102 on the old locked base', {
    evidence: 'lane-evidence/noe/op13-only-scratch-recomposition-validation-2026-12-18.md',
    scratchTree: '46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b',
    boundary: 'decision-enabling diagnostic only; not staging, not Release Tester official output, not composed-tree approval, and not binding for the post-compaction replacement base/tree'
  });
  if (replacementAssemblyWindowOpen && postcompactionOp13Rehearsal.includes('evidence-artifact size scan passed') && postcompactionOp13Rehearsal.includes('55815f6d167867cdd0f5aff092b4ea6d08f156ca')) positive('batch-postcompaction-op13-evidence-size-rehearsal-green', 'Noe post-compaction scratch rehearsal recomposed op0+ops1-13 on temporary base 0024908d and evidence-artifact size scan passed, confirming gzip compaction plus op0 clears the inherited size blocker in that expected shape', {
    evidence: 'lane-evidence/noe/postcompaction-op13-scan-rehearsal-2026-12-18.md',
    temporaryBase: '0024908d',
    scratchTree: '55815f6d167867cdd0f5aff092b4ea6d08f156ca',
    boundary: 'scratch diagnostic only; integration product surfaces subsequently moved, so this tree/base cannot bind the final replacement staging bytes'
  });
  const gateCExactByteProposal = readFileAt(ref, 'lane-evidence/ci-doctor/gate-c-exact-object-byte-hardening-proposal-2026-12-18.md') || '';
  const gateCExactByteProposalExact = gateCExactByteProposal.includes('gate-c-exact-byte-hardening-v1.patch') && gateCExactByteProposal.includes('fafda4671e214115861e58b77a1ae0cb784633d687f3fe2286633a979cbbd7df') && gateCExactByteProposal.includes('exact_object_bytes_verified') && gateCExactByteProposal.includes('432 on staging v2') && gateCExactByteProposal.includes('negative CRLF direct scan-core');
  const gateCExactByteReview = readFileAt(ref, 'lane-evidence/code-health/gate-c-exact-byte-hardening-prelanding-review-2026-12-18.md') || '';
  const gateCExactByteReviewPassExact = gateCExactByteReview.includes('Verdict: PASS') && gateCExactByteReview.includes('exact_object_byte_file_count: 432') && gateCExactByteReview.includes('Negative control') && gateCExactByteReview.includes('core.autocrlf=false') && gateCExactByteReview.includes('Land through the authorized scanner/certification-machinery batch channel');
  if (gateCExactByteProposalExact) positive('gatec-exact-byte-hardening-candidate-machine-shaped', 'CI Doctor published a bounded Gate-C exact-object-byte hardening candidate with exact patch/base/patched hashes, LF-only evidence, positive LF scan-core verification over 432 scan inputs, negative CRLF fail-closed control, typecheck, and focused scanner tests while explicitly not landing frozen scripts', {
    proposal: 'lane-evidence/ci-doctor/gate-c-exact-object-byte-hardening-proposal-2026-12-18.md',
    patch: 'lane-evidence/ci-doctor/gate-c-exact-byte-hardening-v1.patch',
    patchSha256: 'fafda4671e214115861e58b77a1ae0cb784633d687f3fe2286633a979cbbd7df',
    boundary: 'candidate evidence only; scripts/generate-gate-c-scan-artifact.ts remains unchanged on integration and authorized batch-channel landing plus any required further review remain open'
  });
  if (gateCExactByteReviewPassExact) positive('gatec-exact-byte-hardening-independent-prelanding-pass', 'code-health independently reviewed the exact Gate-C exact-byte hardening patch from canon blob bytes, reproduced positive determinism over 432 exact inputs, reproduced CRLF/uncommitted-input fail-closed negatives, verified semantic scope, and PASSed it for authorized batch-channel landing', {
    review: 'lane-evidence/code-health/gate-c-exact-byte-hardening-prelanding-review-2026-12-18.md',
    patchSha256: 'fafda4671e214115861e58b77a1ae0cb784633d687f3fe2286633a979cbbd7df',
    boundary: 'prelanding review PASS only; it is not landing authorization, not composed-tree approval, and not evidence that integration currently has the repair'
  });
  if (autocrlfExactByteHazard.includes('git archive` is not byte-safe') && autocrlfExactByteHazard.includes('core.autocrlf=true')) upsertFinding({
    id: 'AW-VALIDATION-WINDOWS-AUTOCRLF-EXACT-BYTE-HAZARD',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-operational-control-required',
    title: 'Windows autocrlf can make archive/working-copy bytes differ from canonical object bytes while filtered git hash-object and clean status falsely appear exact',
    owner: 'Release Tester / validation lanes / exact-SHA heavy-validation operators', refs: { integration: ref },
    evidence: {
      report: 'lane-evidence/ci-doctor/staging-0371-windows-autocrlf-exact-byte-hazard-2026-12-18.md',
      exactMeasurements: 'Gate-C canonical object 4,558,301 bytes sha256 dbd82d88…85f5 versus Windows checkout/archive 4,600,320 bytes sha256 f6dcb3cc…; patch artifacts show analogous CRLF working-copy hash drift',
      falseAssuranceChannel: 'default git hash-object equals canonical blob because the clean filter normalizes CRLF, and git status can remain clean even though filesystem bytes differ',
      requiredHygiene: ['record effective core.autocrlf and git ls-files --eol', 'create validation worktrees with conversion disabled before first checkout', 'use git -c core.autocrlf=false archive or direct binary git cat-file/git show object capture', 'verify pinned patch hashes against canonical blob bytes', 'do not use default hash-object/clean status as exact-filesystem proof'],
      repairCandidateState: gateCExactByteReviewPassExact ? 'ci-doctor exact-byte hardening patch fafda467 has code-health independent prelanding PASS but is not landed in integration scripts/; current committed Gate-C generator remains unhardened' : gateCExactByteProposalExact ? 'ci-doctor exact-byte hardening candidate published but independent prelanding PASS not detected' : 'no exact-byte hardening repair candidate detected',
      boundary: 'not a composition FAIL and not authorization to mutate staging or broaden .gitattributes during the freeze'
    },
    recommendedAction: 'Require byte-capture method disclosure in every replacement exact-SHA validation artifact. Treat naive Windows filesystem hashes or unqualified archive output as non-binding; use canonical object capture or conversion-disabled invocation.'
  });
  if (syntheticSweepStagedBatch && latestScannerProposalBatch.includes('Composition interaction disclosed') && latestScannerProposalBatch.includes('scanner-allowlisted e2e files')) upsertFinding({
    id: 'AW-BATCH-SCANNER-SYNTHETIC-ALLOWANCE-COMPOSITION-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'scanner candidate and synthetic-email sweep have a disclosed exact-line/hash allowance interaction that cannot be reviewed from standalone patch bytes',
    owner: 'Noe / Pluto scanner reviewer / batch composed-tree reviewers', refs: { integration: ref },
    evidence: {
      scannerProposalVersion: latestScannerVersionBatch,
      scannerPatchSha256: latestScannerHashBatch,
      syntheticSweepPatchSha256: syntheticSweepShaBatch,
      disclosure: 'scanner v23 proposal states the synthetic-email sweep changes exact bytes in scanner-allowlisted legal-documents/profitability e2e files; allowance inputs must be refreshed or explicitly adjudicated on final assembled bytes',
      risk: 'individual patch PASS evidence does not bind the composed tree; stale exact-line/hash allowances could either false-fire or silently misrepresent the reviewed input if refreshed outside final composition review'
    },
    recommendedAction: 'If both candidates remain in scope, defer scanner allowance refresh/adjudication to the exact assembled batch tree and make it explicit composed-tree review material. Do not pre-refresh against the pre-sweep base and do not treat standalone patch PASSes as composed-tree closure.'
  });
  if (batchManifestCandidate.includes('Recommended first-batch inclusion set') && manifestStaleStates.length) upsertFinding({
    id: 'AW-BATCH-MANIFEST-REVIEW-STATE-STALE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'batch manifest candidate remains internally stale against newer review/disposition and replacement-assembly canon',
    owner: 'Noe / CTO batch coordinators', refs: { integration: ref },
    evidence: {
      manifest: 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
      staleStates: manifestStaleStates,
      risk: 'assembly reviewers may use superseded review states when deciding inclusion gates, second-PASS sufficiency, or deferral scope',
      positiveNote: 'the addenda now correctly update RT-G24V-01 and the current scanner version, but the main table/review-readiness sections remain stale'
    },
    recommendedAction: 'Refresh the authoritative/candidate manifest immediately before assembly freeze. Bind each inclusion row to current exact review artifacts and mark superseded states explicitly; do not rely on markdown addenda to correct stale main-table rows.'
  });

  if (gatecHashOnlyQaReplay.includes('Verdict:** **PASS') && gatecHashOnlyQaReplay.includes('2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c')) positive('batch-gatec-hash-only-second-independent-pass', 'Gate-C hash-only candidate now carries QA second independent mechanical/semantic replay PASS on exact canonical patch bytes', {
    review: 'lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md',
    patchSha256: '2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c',
    caveat: 'DB-backed fixture replay was environmentally incomplete but explicitly assessed not a candidate defect; composed-batch dual PASS still required'
  });
  if (scan373SemanticReview.includes('Verdict: PASS') && scan373SemanticReview.includes('e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf')) positive('batch-scan373-semantic-review-pass', 'scan-373 users/control-plane justification correction now has Noe independent semantic PASS on exact patch bytes', {
    review: 'lane-evidence/noe/scan-373-semantic-review-2026-12-17.md',
    patchSha256: 'e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf',
    scopeBoundary: 'patch-level semantic adjudication only; composed-batch dual PASS and exact final execution still required; scan-365/366 similar boilerplate explicitly remains a separate Security/CTO class'
  });
  const combinedScanCorrectionArtifacts = listFilesAt(ref, 'lane-evidence/ci-doctor')
    .filter((file) => /scan-365|scan-366|scan-365-366-373|combined-scan/i.test(file));
  const combinedScanCorrectionRequired = batchManifestCandidate.includes('combined scan-365/366/373') || batchManifestCandidate.includes('scan-365/366/373 justification correction');
  if (combinedScanCorrectionRequired && !combinedScanCorrectionArtifacts.some((file) => file.endsWith('.patch'))) upsertFinding({
    id: 'AW-BATCH-SCAN365-366-373-COMBINED-CORRECTION-MISSING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-batch-candidate',
    title: 'scan-373-only semantic correction is PASSed but the now-required combined scan-365/366/373 correction artifact does not exist',
    owner: 'CI Doctor implementation / Security-CTO semantic routing / Noe batch manifest', refs: { integration: ref },
    evidence: {
      scan373OnlyPatch: 'lane-evidence/ci-doctor/scan-373-text-correction-ci-doctor-v1.patch',
      scan373OnlySha256: 'e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf',
      scan373PassScope: 'lane-evidence/noe/scan-373-semantic-review-2026-12-17.md expressly excludes the scan-365/366 boilerplate class',
      manifestRequirement: 'batch manifest requires one combined scan-365/366/373 correction sweep and independent PASS before treating correction scope complete',
      matchingCiDoctorArtifacts: combinedScanCorrectionArtifacts,
      defectClass: 'scan-365/366 repeat the same false control-plane-denial boilerplate as corrected scan-373; correcting only scan-373 leaves false evidence-registry justification bytes in the batch candidate'
    },
    recommendedAction: 'CI Doctor must produce the combined scan-365/366/373 v2 artifact off-branch, with exact patch hash and independent semantic PASS. Do not treat the scan-373-only PASS as completing the correction scope.'
  });
  if (combinedScanStaged) {
    positive('batch-scan365-366-373-combined-artifact-staged', 'CI Doctor staged the required combined scan-365/366/373 correction as exact LF patch bytes with implementer apply/typecheck/scan-core validation', {
      patch: combinedScanPatchFile,
      patchSha256: combinedScanPatchSha256,
      implementerValidation: 'forward/reverse apply PASS, diff-check PASS, typecheck PASS, scan-core zero violations and 59/59 positive controls on patched state',
      supersedes: 'scan-373-only artifact e533b5cda229c661b250c10df89a42b78bc4ca41d45808b6595952b558f00ccf for batch composition',
      independentPassFiles: combinedScanIndependentPassFiles,
      independentFailFiles: combinedScanIndependentFailFiles
    });
    if (combinedScanIndependentFailFiles.length) upsertFinding({
      id: 'AW-BATCH-SCAN365-366-373-COMBINED-CORRECTION-REVIEW-FAILED',
      class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
      title: 'combined scan-365/366/373 correction artifact failed independent semantic/exact-bytes review',
      owner: 'CI Doctor implementation / independent semantic reviewer / Noe batch manifest', refs: { integration: ref },
      evidence: { patch: combinedScanPatchFile, patchSha256: combinedScanPatchSha256, independentFailFiles: combinedScanIndependentFailFiles },
      recommendedAction: 'Do not include the combined correction until the reviewer-identified semantic defect is repaired in a new exact artifact and independently PASSed.'
    });
    else if (!combinedScanIndependentPassFiles.length) upsertFinding({
      id: 'AW-BATCH-SCAN365-366-373-COMBINED-CORRECTION-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'high', status: 'tracked-batch-candidate',
      title: 'combined scan-365/366/373 correction artifact is staged with implementer validation but still lacks independent semantic/exact-bytes PASS',
      owner: 'independent semantic reviewer / Noe batch manifest / CTO batch coordination', refs: { integration: ref },
      evidence: {
        patch: combinedScanPatchFile,
        patchSha256: combinedScanPatchSha256,
        implementerEvidence: 'lane-evidence/ci-doctor/scan-365-366-373-text-correction-v2-validation-2026-12-17.md expressly says implementer evidence only, not independent semantic PASS',
        validatedScope: 'exactly three registry justification strings for scan-365 users, scan-366 auth_sessions, and scan-373 users; identity/matching fields unchanged',
        implementerValidation: 'scan-core zero violations, 59/59 positive controls, 0 unclassified exact-target accesses, typecheck PASS, clean forward/reverse apply',
        compositionImpact: 'supersedes scan-373-only v1, so existing composition proof and manifest rows binding v1 are stale'
      },
      recommendedAction: 'Obtain independent semantic/exact-bytes PASS for the exact combined patch before batch inclusion. Verify that scan-365/366 admissibility reasoning is occurrence-specific and does not broaden control-plane access beyond the narrow synthetic arrangement-plane purpose.'
    });
    else positive('batch-scan365-366-373-combined-independent-pass', 'combined scan-365/366/373 correction artifact has independent PASS coverage; composed-batch review and exact final execution remain required', {
      patch: combinedScanPatchFile,
      patchSha256: combinedScanPatchSha256,
      passFiles: combinedScanIndependentPassFiles
    });
  }

  const matrixCurrent = matrixV7Present
    ? { version: 'v7', key: 'gatec-matrix-gmr3-v7-computed-access-closure', artifact: 'lane-evidence/code-health/matrix-gmr3-v7.patch', sha256: matrixV7Sha, failed: matrixV7FailedClosure, passed: false, reviewState: matrixV7FailedClosure ? (matrixGmr3DeferRecommended ? 'v7 failed independent review for computed-destructuring acquisition; Pluto recommends defer/fast-follow with pin restrictions, but CTO scope ruling is required' : 'v7 failed independent review for computed-destructuring zero-finding acquisition; closure/defer decision required') : 'v7 implements computed-access/destructuring closure and scan-cost repair; independent exact-bytes review required', token: 'matrix-gmr3-v7' }
    : matrixV6Present
    ? { version: 'v6', key: 'gatec-matrix-gmr3-v6-acquisition-closures', artifact: 'lane-evidence/code-health/matrix-gmr3-v6.patch', sha256: matrixV6Sha, failed: matrixV6FailedClosure, passed: matrixV6PassedClosure, reviewState: matrixV6FailedClosure ? 'v6 supersedes v5 but failed independent review' : matrixV6PassedClosure ? 'v6 has independent exact-bytes PASS, but disclosed mixed-concat/exotic residuals still require CTO accept/defer adjudication' : 'v6 closes destructuring and enumeration-primitive acquisition channels with implementer 55/55 validation; independent review plus CTO residual adjudication required', token: 'matrix-gmr3-v6' }
    : matrixV5Present
      ? { version: 'v5', key: 'gatec-matrix-gmr3-v5-template-capability', artifact: 'lane-evidence/code-health/matrix-gmr3-v5.patch', sha256: matrixV5Sha, failed: matrixV5FailedClosure, passed: matrixV5PassedClosure, reviewState: matrixV5FailedClosure ? 'v5 supersedes failed v4 but itself failed independent review' : matrixV5PassedClosure ? 'v5 template-capability hardening has independent exact-bytes PASS, but disclosed mixed-concat residual still requires CTO accept/defer adjudication' : 'v5 supersedes failed v4 and closes template capability construction, but implementer discloses mixed-concat nonclosure; independent review plus CTO residual adjudication required', token: 'matrix-gmr3-v5' }
      : matrixV4Present
        ? { version: 'v4', key: 'gatec-matrix-gmr3-v4-channel-elimination', artifact: 'lane-evidence/code-health/matrix-gmr3-v4.patch', sha256: matrixV4Sha, failed: matrixV4FailedClosure, passed: matrixV4PassedClosure, reviewState: matrixV4FailedClosure ? 'v4 supersedes failed v3 but itself failed independent closure review; superseded once v5/v6 canon is present' : matrixV4PassedClosure ? 'v4 channel-elimination redesign has independent exact-bytes PASS; composed-batch dual PASS still required' : 'v4 supersedes failed v3 with constructor-channel elimination and freeze-exemption deletion; implementer validation only pending independent exact-bytes review', token: 'matrix-gmr3-v4' }
        : matrixV3Present
          ? { version: 'v3', key: 'gatec-matrix-gmr3-v3-whitelist-hardening', artifact: 'lane-evidence/code-health/matrix-gmr3-v3.patch', sha256: matrixV3Sha, failed: matrixV3FailedClosure, passed: false, reviewState: matrixV3FailedClosure ? 'v3 supersedes failed v2 but itself failed independent closure review; superseded once v4/v5/v6 canon is present' : 'v3 supersedes failed v2 with whitelist-construction redesign; implementer validation only pending independent exact-bytes review', token: 'matrix-gmr3-v3' }
          : matrixV2Present
            ? { version: 'v2', key: 'gatec-matrix-gmr3-v2-hardening', artifact: 'lane-evidence/code-health/matrix-gmr3-v2.patch', sha256: matrixV2Sha, failed: matrixV2FailedClosure, passed: false, reviewState: 'v2 supersedes/withdraws v1 but CI Doctor FAILed it as closure; superseded once v3/v4/v5/v6 canon is present', token: 'matrix-gmr3-v2' }
            : { version: 'v1', key: 'gatec-matrix-gmr3-hardening', artifact: 'lane-evidence/code-health/matrix-gmr3-v1.patch', sha256: 'dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a', failed: false, passed: false, reviewState: 'v1 candidate is stale/withdrawn once v2/v3/v4/v5/v6 canon is present; no independent review yet', token: 'matrix-gmr3' };
  const queueCandidates = [
    {
      key: 'gatec-hash-only-registry-matching',
      artifact: 'lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch',
      sha256: '2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c',
      present: registration.includes('hash-only-matching-ci-doctor-v1.patch'),
      reviewState: gatecHashOnlyQaReplay.includes('Verdict:** **PASS') ? 'code-health first independent PASS plus QA second independent mechanical/semantic replay PASS published; composed-batch dual PASS still required' : 'code-health independent PASS published; second independent review still required',
      batchSemanticToken: 'hash-only'
    },
    {
      key: matrixCurrent.key,
      artifact: matrixCurrent.artifact,
      sha256: matrixCurrent.sha256,
      present: (!matrixCurrent.failed && matrixCurrent.version !== 'v1') || (matrixCurrent.version === 'v1' && registration.includes('matrix-gmr3-v1.patch')),
      reviewState: matrixCurrent.reviewState,
      batchSemanticToken: matrixCurrent.token
    },
    {
      key: 'migration-list-governance-ci-wiring',
      artifact: 'lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch',
      sha256: '610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56',
      present: migrationCiProposal.includes('queued batch-adjudication input only'),
      reviewState: migrationCiDualPass ? 'dual patch-level independent PASS complete: CI Doctor first PASS plus Pluto second exact-bytes PASS; composed exact tree, exact-candidate CI execution/artifact inspection, and DB replay remain required' : migrationCiDoctorReview.includes('Verdict: PASS') && migrationCiDoctorReview.includes('610e844bd3593583') ? 'CI Doctor first independent PASS for exact patch; second independent PASS still required' : 'review-ready QA proposal; no independent PASS found in scanned canon',
      batchSemanticToken: 'migration-list-governance-ci-wiring'
    },
    {
      key: 'v5-golden-fixture-oracle-money-hardening',
      artifact: 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch',
      sha256: '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
      present: oracleMoneyProposal.includes('queued batch-adjudication input only'),
      reviewState: complianceOracleReview.includes('canon-fit PASS') ? 'Compliance canon-fit PASS for oracle-pin and exact-money machinery; batch-level/second review posture still requires reconciliation' : 'review-ready QA proposal; no independent PASS found in scanned canon',
      batchSemanticToken: 'oracle-money'
    },
    {
      key: 'v5-oracle-manifest-product-wiring',
      artifact: 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch',
      sha256: '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
      present: oracleWiringProposal.includes('freeze-compliant batch input only'),
      reviewState: complianceOracleWiringReview.includes('canon-fit PASS') && complianceOracleWiringReview.includes('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb') ? 'Compliance independent canon-fit PASS for exact wiring bytes, narrow to oracle identity copy/boundary shape; batch landing and operational closure remain open' : 'QA composition validation PASS in required mode; no independent pre-landing PASS found in scanned canon',
      batchSemanticToken: 'oracle-manifest-product-wiring'
    },
    {
      key: 'settlement-matrix-line-repin-companion',
      artifact: 'lane-evidence/noe/settlement-matrix-line-repin-companion-2026-12-17.patch',
      sha256: settlementMatrixRepinShaBatch,
      present: settlementMatrixRepinStagedBatch,
      reviewState: settlementMatrixRepinFirstPass ? 'Pluto first independent PASS reproduced red-before/green-after exact composition with no semantic expansion; second independent review required' : 'required composition companion staged; independent exact-bytes/composition review required',
      batchSemanticToken: 'settlement-matrix-line-repin-companion'
    },
    {
      key: 'synthetic-email-universal-sweep',
      artifact: syntheticSweepVersionBatch === 'v2' ? 'lane-evidence/noe/synthetic-email-universal-sweep-v2-2026-12-17.patch' : 'lane-evidence/noe/synthetic-email-universal-sweep-2026-12-17.patch',
      sha256: syntheticSweepShaBatch,
      present: syntheticSweepStagedBatch,
      reviewState: syntheticSweepVersionBatch === 'v2'
        ? syntheticMatrixRepinStagedBatch
          ? 'CI Doctor semantic estate/negative-control scope PASSed but exact v2 failed batch readiness for missing matrix re-pin; companion repair is now staged, so the sweep+companion pair requires fresh exact-bytes independent re-review, corrected/direct estate validation, batch binding, and DB/runtime canary execution'
          : syntheticSweepIndependentFailFilesBatch.length
            ? `v2 semantic estate scope passed but exact patch failed batch readiness in ${syntheticSweepIndependentFailFilesBatch.join(', ')} because the Gate-C matrix re-pin is missing`
            : syntheticSweepIndependentPassFilesBatch.length
              ? `v2 has independent PASS evidence in ${syntheticSweepIndependentPassFilesBatch.join(', ')}; batch binding, composed review, and DB/runtime canary execution still required`
              : 'v2 supersedes FAILed v1 and claims CI-SES-1 closure through settlement actor rotation plus explicit negative-control classification; independent semantic/exact-bytes PASS, batch binding, and DB/runtime canary execution still required'
        : syntheticSweepReviewBatch.includes('FAIL as the claimed universal synthetic-email closure') ? 'exact owner-literal rotation mechanically correct, but CI Doctor FAILed universal closure for residual non-example.invalid synthetic fixture users and unclassified negative controls; scoped follow-up artifact required' : 'Noe implementer validation published for exact universal literal rotation; no independent semantic/exact-bytes PASS, authoritative batch scope binding, or DB/runtime canary execution yet',
      batchSemanticToken: syntheticSweepVersionBatch === 'v2' ? 'synthetic-email-universal-sweep-v2' : 'synthetic-email universal'
    },
    {
      key: 'synthetic-email-matrix-repin-companion',
      artifact: 'lane-evidence/noe/synthetic-email-matrix-repin-companion-2026-12-17.patch',
      sha256: syntheticMatrixRepinShaBatch,
      present: syntheticMatrixRepinStagedBatch,
      reviewState: 'narrow companion repairs the exact CI-SES2-1 matrix re-pin omission; because Noe authored both sweep and companion, exact pair requires independent re-review and final composed-byte matrix/estate validation',
      batchSemanticToken: 'synthetic-email-matrix-repin-companion'
    },
    {
      key: 'gatec-registry-synthetic-email-repin-companion',
      artifact: 'lane-evidence/noe/gatec-registry-synthetic-email-repin-companion-2026-12-17.patch',
      sha256: gatecRegistryRepinShaBatch,
      present: gatecRegistryRepinStagedBatch,
      reviewState: gatecRegistryRepinPass ? 'Pluto independent exact-bytes PASS: exactly nine stale/unregistered rows before, zero after; hashes and semantic equivalence reproduced. Final staging hash reverification and composed dual PASS remain.' : 'required companion when synthetic sweep and hash-only Gate-C matching compose; independent exact hash/semantic-equivalence review required',
      batchSemanticToken: 'gatec-registry-synthetic-email-repin-companion'
    },
    {
      key: 'synthetic-email-estate-validator-v3',
      artifact: 'lane-evidence/pluto/synthetic-email-estate-validator-v3-2026-12-17.patch',
      sha256: validatorV3ShaBatch,
      present: validatorV3StagedBatch,
      reviewState: validatorV3DualCoveredBatch && gmr3ValidatorScopeRuling.includes('enters batch as operation 14') ? 'CTO-ratified operation 14; Noe exact-bytes PASS plus Security complementary non-static-axis PASS; static-only remains non-certifying and exact final-tree validation remains mandatory' : validatorV3DualCoveredBatch ? 'Noe exact-bytes PASS plus Security complementary non-static-axis PASS; CTO batch-scope disposition and exact final-tree validation remain' : syntheticValidatorFailedBatch ? 'v1 failed for multiline insert context evasion; v3 supersedes it and requires independent exact-bytes/complementary review' : 'v3 validator machinery implementer-validated; independent review required',
      batchSemanticToken: 'synthetic-email-estate-validator-v3'
    },
    {
      key: 'scan365-366-373-combined-justification-correction',
      artifact: combinedScanPatchFile,
      sha256: combinedScanPatchSha256,
      present: combinedScanStaged,
      reviewState: combinedScanIndependentFailFiles.length ? 'combined artifact failed independent review' : combinedScanIndependentPassFiles.length ? 'combined artifact has independent PASS; composed-batch review still required' : 'combined artifact staged with implementer validation only; independent semantic/exact-bytes PASS required',
      batchSemanticToken: 'scan-365-366-373-text-correction-ci-doctor-v2'
    },
    {
      key: 'migration-eol-canonical-hash-hardening-v2',
      artifact: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch',
      sha256: '2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3',
      present: migrationEolV2Validation.includes('batch candidate only') && migrationEolV2Validation.includes('migration-eol-canonical-hash-hardening-ci-doctor-v2.patch'),
      reviewState: migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2CodeHealthReview.includes('Verdict: PASS') ? 'QA DB-backed replay PASS plus code-health semantic/mechanical PASS on exact bytes; composed-batch assembly/dual-PASS execution remains' : 'amended v2 candidate addresses the v1 semantic-control blocker by implementer validation; independent pre-landing PASS and authorized DB replay still required',
      batchSemanticToken: 'migration-eol-canonical-hash-hardening-ci-doctor-v2'
    }
  ].filter((candidate) => candidate.present);

  const batchRunbookV2Text = readFileAt(ref, 'lane-evidence/noe/batch-assembly-runbook-v2-2026-12-18.md') || '';
  const plutoOperationManifestJson = readFileAt(ref, 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json') || '';
  const batchCoordinationText = `${batchTable}
${batchManifestCandidate}
${batchRunbookV2Text}
${plutoOperationManifestJson}`;
  const batchMentionsCandidate = (candidate) => Boolean(
    (candidate.sha256 && batchCoordinationText.includes(candidate.sha256))
    || (candidate.sha256 && batchCoordinationText.includes(`${candidate.sha256.slice(0, 8)}...`))
    || batchCoordinationText.includes(candidate.artifact)
    || batchCoordinationText.includes(candidate.batchSemanticToken)
  );
  const omittedCandidates = queueCandidates.filter((candidate) => !batchMentionsCandidate(candidate));
  if (omittedCandidates.length) upsertFinding({
    id: 'AW-BATCH-CANDIDATE-INVENTORY-INCOMPLETE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'hard-freeze batch queue omits live validation-machinery patch candidates that canon says must enter the single batch path',
    owner: 'Noe/Pat batch coordinators / CTO', refs: { integration: ref },
    evidence: {
      batchTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md',
      registration: 'lane-evidence/code-health/batch-candidate-registration-2026-12-17.md',
      manifestCandidate: batchManifestCandidate ? 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md partially reconciles inventory but remains CTO-unratified coordination markdown' : null,
      omittedCandidates: omittedCandidates.map((candidate) => ({
        key: candidate.key,
        artifact: candidate.artifact,
        sha256: candidate.sha256,
        reviewState: candidate.reviewState
      })),
      consequence: 'under the single-batch ruling, an omitted live patch candidate has no alternate lawful landing channel; omission can silently strand freeze/certification repairs',
      independentCorroboration: readFileAt(ref, 'lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md') ? 'lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md independently re-surfaces the Gate-C omission and proves candidate composition' : null
    },
    recommendedAction: 'Reconcile the batch inventory mechanically: either include each live candidate in the single batch queue with explicit review state, or mark it withdrawn/superseded/deferred by CTO canon. Do not infer omission means withdrawal.'
  });
  else if (queueCandidates.length) positive('batch-candidate-live-inventory-registered', 'all scanned live validation-machinery patch candidates are represented in the hard-freeze batch queue or explicitly registered there', {
    candidateCount: queueCandidates.length
  });

  const authoritativeBatchManifests = [...listFilesAt(ref, 'lane-evidence/noe'), ...listFilesAt(ref, 'lane-evidence/cto')]
    .filter((file) => /batch/i.test(file) && /manifest/i.test(file) && file.endsWith('.json'));
  const plutoOperationManifest = readFileAt(ref, 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.md') || '';
  const noeOperationManifestReview = readFileAt(ref, 'lane-evidence/noe/batch-operation-manifest-draft-v1-review-2026-12-18.md') || '';
  const operationManifestDraftPass = plutoOperationManifest.includes('batch-operation-manifest-draft-v1-2026-12-18.json') && plutoOperationManifest.includes('Every hash matched runbook v2 exactly') && noeOperationManifestReview.includes('Verdict: PASS as a machine-readable draft checklist input');
  if (operationManifestDraftPass) positive('batch-operation-manifest-draft-v1-passed', 'Pluto published a machine-readable 15-operation draft manifest with all runbook-v2/Gate-C hashes mechanically matched, and Noe independently PASSed it as a draft checklist input', {
    manifest: 'lane-evidence/pluto/batch-operation-manifest-draft-v1-2026-12-18.json',
    review: 'lane-evidence/noe/batch-operation-manifest-draft-v1-review-2026-12-18.md',
    boundary: 'explicitly draft only; not assembly/landing/pin authorization and not the required post-staging Release Tester artifact inventory'
  });
  const batchV2CompositionRecord = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '';
  const batchV2CompositionSha = (batchV2CompositionRecord.match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
  const batchV2CompositionBound = Boolean(batchV2CompositionSha && batchV2CompositionRecord.includes('tree hash: `66587461ce1502d2660c1cf67a6d984dbfb78dda`') && batchV2CompositionRecord.includes('parent commit: `78221e653d79dd73f735bde3d1ebd018380ab276`') && batchV2CompositionRecord.includes('artifact inventory hash `9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c`') && batchV2CompositionRecord.includes('13/13 MATCH'));
  if (batchV2CompositionBound) positive('batch-v2-release-tester-composition-record-published', 'Release Tester published exact replacement v2 composition facts: staging ecd594c6, one commit on locked base 78221e65, tree 66587461, 64-file inventory hash, 13/13 patch artifact hashes reverified, op14 absent, and zero unintended files', {
    record: 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md',
    stagingCommit: batchV2CompositionSha,
    boundary: 'preparer machine record only; independent composed-tree reviews and complete section-5 validation outputs remain required'
  });
  const batchV2ValidationEvidence = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md') || '';
  const ctoCrlfSubstitutionRulingText = readFileAt(ref, 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md') || '';
  const ctoIndependentOutputSubstitutionRuled = ctoDocs.some((doc) => /staging-v2|independent-output|evidence-substitution/i.test(`${doc.file}
${doc.text || ''}`) && /explicitly accept|substituted evidentiary basis|substitution ruling|substitution ratified|accepted as the official section-5 machine-output evidence/i.test(doc.text || ''));
  const batchV2ValidationBound = Boolean(batchV2CompositionSha && batchV2ValidationEvidence.includes(batchV2CompositionSha) && batchV2ValidationEvidence.includes('tree `66587461ce1502d2660c1cf67a6d984dbfb78dda`') && batchV2ValidationEvidence.includes('PASS 102/102') && batchV2ValidationEvidence.includes('migration-list dynamic reconciliation') && batchV2ValidationEvidence.includes('findingCount 0') && batchV2ValidationEvidence.includes('serial rerun after seed completion: PASS 26/26'));
  if (batchV2ValidationBound) positive('batch-v2-release-tester-section5-machine-outputs-green', ctoIndependentOutputSubstitutionRuled ? 'Release Tester published the runbook-v2 section-5 machine-output pack on exact staging ecd594c6/tree 66587461; its typecheck, 102/102 focused suite, migration-list reconciliation, evidence-dependency JSON, exact scans, subsystem execution narrative, and composition hygiene remain part of the record, while CTO has classified the CRLF-mutated Gate-C output non-evidence and substituted canonical-LF independent reproductions as the official Gate-C machine evidence' : 'Release Tester published the official runbook-v2 section-5 machine-output pack on exact staging ecd594c6/tree 66587461 with typecheck, 102/102 focused suite, Gate-C generation+validator pass, migration-list reconciliation, non-empty evidence-dependency JSON findingCount 0, exact scans, subsystem suites including serial DB rerun 26/26, and composition hygiene green', {
    evidence: 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md',
    limitations: ['single Windows-local host', 'initial DB-suite failures disclosed as environmental timing with passing rerun on identical bytes', 'exact-SHA heavy validation not claimed'].concat(ctoIndependentOutputSubstitutionRuled ? ['original RT Gate-C raw output is CRLF-mutated non-evidence under CTO substitution; missing extended-suite raw logs are non-evidence unless separately published'] : []),
    ctoSubstitution: ctoIndependentOutputSubstitutionRuled ? 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md' : null,
    boundary: ctoIndependentOutputSubstitutionRuled ? 'does not mean every assertion in the original RT pack remains valid; final reviewers must rely on the CTO-substituted canonical Gate-C evidence and explicitly dispose of extended-suite raw-output scope' : 'satisfies the official pre-review machine-output prerequisite; final composed-tree reviews must explicitly account for it and remain independently required'
  });
  if (batchV2ValidationBound && batchV2CompositionSha) {
    const batchV2Short = short(batchV2CompositionSha);
    const batchV2ReferencePaths = Array.from(new Set(gitGrepAt(ref, batchV2Short, ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));
    const batchV2ReferenceEntries = batchV2ReferencePaths.map((file) => ({ file, lane: file.split('/')[1] || 'unknown', text: readFileAt(ref, file) || '' }))
      .filter((entry) => entry.text.includes(batchV2CompositionSha) || entry.text.includes(batchV2Short));
    const noeV2PassCorrection = readFileAt(ref, 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md') || '';
    const dataV2CanonCorrection = readFileAt(ref, 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md') || '';
    const alvaPotentialOnly = dataV2CanonCorrection.includes('Alva remains at most one potential final PASS');
    const noeViktorDisputed = noeV2PassCorrection.includes('Viktor `76144df2`') && noeV2PassCorrection.includes('not independently countable without delta/CTO adjudication');
    const viktorRawOutputDeltaPublished = batchV2ReferenceEntries.some((entry) => entry.lane === 'viktor'
      && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md'
      && /raw|machine-output|hash-bound/i.test(entry.text)
      && /PASS|countable|adjudicat/i.test(entry.text)
      && /extended[- ]suite[\s\S]{0,180}non-evidence|non-evidence[\s\S]{0,180}extended[- ]suite/i.test(entry.text));
    const ctoLandingCertifiesAlvaPlutoFinalPass = (readFileAt(ref, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Alva `276ed67d` + Pluto `5762fa47`') && (readFileAt(ref, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Dual final composed-tree PASS complete');
    const alvaCanonicalNoDeltaCorroboration = batchV2ReferenceEntries.some((entry) => entry.lane === 'alva'
      && entry.file === 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md'
      && /no delta to that\s+verdict/i.test(entry.text)
      && entry.text.includes('fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329')
      && entry.text.includes('f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2'));
    const alvaDeltaConfirmed = ctoLandingCertifiesAlvaPlutoFinalPass || (ctoIndependentOutputSubstitutionRuled && alvaCanonicalNoDeltaCorroboration) || batchV2ReferenceEntries.some((entry) => entry.lane === 'alva'
      && entry.file !== 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md'
      && /delta|cure|substitut/i.test(entry.text)
      && /confirm|no delta|PASS/i.test(entry.text)
      && /CTO (?:has )?(?:accepted|ruled|authorized)|substitution (?:is )?(?:accepted|authorized)|RT(?:'s)? exact-byte cure (?:is )?(?:published|valid)/i.test(entry.text));
    const ctoViktorCountabilityRuling = ctoDocs.some((doc) => /staging-v2|evidence-substitution|composed-tree|final-pass/i.test(`${doc.file}\n${doc.text || ''}`) && /viktor|76144df2/i.test(doc.text || '') && /independently countable|valid final composed-tree PASS|substituted evidentiary basis|substitution ruling/i.test(doc.text || ''));
    const batchV2FinalPasses = batchV2ReferenceEntries
      .filter((entry) => !(noeViktorDisputed && entry.file === 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md' && !viktorRawOutputDeltaPublished && !ctoViktorCountabilityRuling))
      .filter((entry) => !(alvaPotentialOnly && entry.file === 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md' && !alvaDeltaConfirmed))
      .filter((entry) => {
        if (/heartbeats?|v5-conformance|fleet-health|all-lanes|convergence-tracker|decision-relay|cure-evaluation/i.test(entry.file) && !/staging-v2-final-composed-tree-review|staging-v2-composed-tree-independent-review/i.test(entry.file)) return false;
        if (entry.lane === 'viktor' && /resume-cycle/i.test(entry.file) && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md') return false;
        if (/gatec-exact-byte-validation-corroboration/i.test(entry.file)) return false;
        const explicitlyFinal = /composed-tree(?: pre-landing)?(?: independent)? review[^\n]{0,80}\bPASS\b|one of the required dual independent PASS/i.test(entry.text);
        if (/not one of the two final composed-tree PASSes|not a final composed-tree PASS|not a composed-tree review|not semantic pre-review|decision-enabling evidence|TRIGGER.?1|mechanical[- ]only|mechanical composition verification|not semantic review|not landing approval|composition-exactness only/i.test(entry.text) && !explicitlyFinal) return false;
        if (!/composed-tree|composition (independent )?review|independent composition/i.test(entry.text) || !(explicitlyFinal || /(?:Result|Verdict)[^\n]{0,80}\bPASS\b|\bPASS\b[^\n]{0,80}composition exact/i.test(entry.text))) return false;
        return /batch-v2-validation-evidence-2026-12-18\.md|section-5 machine-output|RT section-5 evidence|machine-output sufficiency|official section-5 machine-output evidence|section-5 outputs|pre-review validation evidence|2a48e135|runbook items green/i.test(entry.text);
      });
    const batchV2FinalPassLanes = Array.from(new Set(batchV2FinalPasses.map((entry) => entry.lane)));
    if (noeViktorDisputed && !viktorRawOutputDeltaPublished && !ctoViktorCountabilityRuling) upsertFinding({
      id: 'AW-BATCH-V2-VIKTOR-FINAL-PASS-NOT-INDEPENDENTLY-COUNTABLE',
      class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
      title: 'Viktor replacement-v2 PASS is self-labeled final but Noe rules it not independently countable until raw-machine-output gaps are adjudicated',
      owner: 'Viktor / Noe / CTO evidence governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        disputedPass: 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md',
        noeCorrection: 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md',
        exactIssue: 'the PASS relies on RT narrative plus structural/independent inference without explicitly adjudicating the missing raw/hash-bound official machine outputs identified by Pluto',
        requiredResolution: 'Viktor delta addendum explicitly adjudicating the raw-machine-output gaps, or CTO ruling that narrative plus independent replication satisfies the runbook requirement'
      },
      recommendedAction: 'Do not count Viktor 76144df2 as a valid final composed-tree PASS unless the delta/CTO adjudication is published. This is procedural evidence-sufficiency drift, not a product-byte FAIL and not authorization to mutate staging.'
    });
    const plutoV2ReviewPath = 'lane-evidence/pluto/staging-v2-composed-tree-independent-review-2026-12-18.md';
    const plutoV2Review = readFileAt(ref, plutoV2ReviewPath) || '';
    const plutoV2HoldApplies = plutoV2Review.includes(batchV2CompositionSha) && /Verdict:\s*HOLD|final composed-tree PASS is withheld/i.test(plutoV2Review);
    const plutoV2HoldBlocksGate = plutoV2HoldApplies && !batchV2FinalPassLanes.includes('pluto');
    const stagingV2LandingAuthorizationText = readFileAt(ref, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '';
    const stagingV2LandingAuthorized = stagingV2LandingAuthorizationText.includes('LANDING AUTHORIZATION')
      && stagingV2LandingAuthorizationText.includes(batchV2CompositionSha)
      && stagingV2LandingAuthorizationText.includes('git merge --no-ff staging/batch-assembly-v2-2026-12-18')
      && stagingV2LandingAuthorizationText.includes('Alva `276ed67d` + Pluto `5762fa47`')
      && stagingV2LandingAuthorizationText.includes('Exact-SHA heavy validation runs on the landed merge commit/tree');
    const batchV2LandedRecordPublishedForGate = Boolean((readFileAt(ref, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '').match(/landed merge commit:\s*`([0-9a-f]{40})`/));
    if (batchV2FinalPassLanes.length < 2 || plutoV2HoldBlocksGate) upsertFinding({
      id: 'AW-BATCH-V2-FINAL-COMPOSED-TREE-DUAL-PASS-PENDING',
      class: 'validation-evidence', severity: 'high', status: 'tracked-review-pending',
      title: plutoV2HoldBlocksGate ? `replacement v2 has ${batchV2FinalPassLanes.length}/2 countable final PASS lanes, but Pluto's HOLD blocks the composed-tree gate` : `replacement v2 section-5 outputs exist, but final independent composed-tree PASS count is ${batchV2FinalPassLanes.length}/2`,
      owner: 'independent non-preparer/non-implementer reviewers / CTO', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        stagingCommit: batchV2CompositionSha,
        section5: 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md',
        countedPasses: batchV2FinalPasses.map((entry) => ({ lane: entry.lane, file: entry.file, countability: entry.lane === 'alva' && noeViktorDisputed ? 'potential final PASS under Noe correction; delta addendum required after RT additive raw evidence appears' : 'countable absent newer contrary canon' })),
        passCountCorrection: noeViktorDisputed ? 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md' : null,
        canonCorrection: alvaPotentialOnly ? 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md' : null,
        potentialButNotCountablePasses: alvaPotentialOnly && !alvaDeltaConfirmed ? [{ lane: 'alva', file: 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md', reason: 'at most potential pending RT cure/CTO substitution plus requested delta confirmation' }] : [],
        excludedSelfLabeledPasses: noeViktorDisputed && !viktorRawOutputDeltaPublished && !ctoViktorCountabilityRuling ? [{ lane: 'viktor', file: 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md', reason: 'Noe: raw/hash-bound official machine-output gap not adjudicated' }] : [],
        plutoSeatStatus: 'HOLD is independently blocking under the current Noe correction even when another final PASS exists',
        gateCorrection: (readFileAt(ref, 'lane-evidence/noe/staging-v2-review-gate-status-correction-2026-12-18.md') || '').includes('final composed-tree PASS count is zero') ? 'lane-evidence/noe/staging-v2-review-gate-status-correction-2026-12-18.md' : null,
        countingRule: 'scanner counts only exact-tip PASS evidence that explicitly accounts for the Release Tester section-5 pack, does not disclaim final composed-tree status, and is not excluded by newer Noe/CTO evidence-sufficiency correction; mechanical TRIGGER-1, decision-enabling prereview, composition-exactness-only, and Gate-C supplementary evidence are excluded'
      },
      recommendedAction: 'Two independent non-preparer/non-implementer reviewers must publish countable final PASS/FAIL reviews after the section-5 pack and explicitly account for exact bytes plus machine outputs. Under current Noe canon Pluto\'s HOLD must be cured/converted or explicitly superseded; CTO cannot consider landing authorization until the gate is clean. Exact-SHA heavy validation remains downstream.'
    });
    else positive('batch-v2-final-composed-tree-dual-pass-detected', 'two independent final composed-tree PASS lanes are detected for exact replacement v2 bytes after section-5 publication', {
      stagingCommit: batchV2CompositionSha,
      passLanes: batchV2FinalPassLanes,
      passFiles: batchV2FinalPasses.map((entry) => ({ lane: entry.lane, file: entry.file })),
      remainingGates: batchV2LandedRecordPublishedForGate ? ['exact-SHA heavy validation on the landed merge commit/tree', 'pin ceremony'] : (stagingV2LandingAuthorized ? ['single authorized --no-ff landing merge execution', 'exact-SHA heavy validation on the landed merge commit/tree', 'pin ceremony'] : ['CTO landing authorization', 'single landing', 'exact-SHA heavy validation', 'pin ceremony'])
    });
    if (stagingV2LandingAuthorized) positive('batch-v2-cto-landing-authorization-issued', 'CTO issued exact landing authorization for staging v2: one --no-ff merge commit preserving reviewed commit ecd594c6 as parent, zero product-surface diff versus staging, immediate SHA/tree capture, and exact-SHA heavy validation on the landed merge commit/tree', {
      authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md',
      authorizedMechanism: 'git merge --no-ff staging/batch-assembly-v2-2026-12-18',
      nonAuthorizations: ['no rebase', 'no cherry-pick', 'no reset', 'no force-push', 'no pin-cut', 'no production authorization', 'no second product-surface commit'],
      boundary: 'authorization is conditional on pre/post-merge exact checks; heavy validation and pin gates remain open'
    });
    const batchV2LandedRecord = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '';
    const batchV2LandedMergeSha = (batchV2LandedRecord.match(/landed merge commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const batchV2LandedTreeClaimed = (batchV2LandedRecord.match(/landed tree hash:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const batchV2LandedParents = batchV2LandedMergeSha ? commitParents(batchV2LandedMergeSha) : [];
    const batchV2LandedActualTreeResult = batchV2LandedMergeSha ? git(['rev-parse', `${batchV2LandedMergeSha}^{tree}`], { allowFailure: true }) : { ok: false, stdout: '' };
    const batchV2LandedActualTree = batchV2LandedActualTreeResult.ok ? batchV2LandedActualTreeResult.stdout.trim() : null;
    const batchV2LandingSurfaces = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'];
    const batchV2LandedProductDiffVsStaging = batchV2LandedMergeSha ? diffFileListBetween(batchV2CompositionSha, batchV2LandedMergeSha, batchV2LandingSurfaces) : [];
    const batchV2LandedRecordExact = Boolean(batchV2LandedMergeSha && isAncestor(batchV2LandedMergeSha, ref) && batchV2LandedParents[1] === batchV2CompositionSha && batchV2LandedTreeClaimed && batchV2LandedTreeClaimed === batchV2LandedActualTree && batchV2LandedProductDiffVsStaging.length === 0);
    if (batchV2LandedRecordExact) {
      positive('batch-v2-release-tester-landed-record-exact', 'Release Tester published the exact landed merge record immediately post-push; scanner independently verifies the merge is reachable, preserves reviewed staging as second parent, has the claimed tree hash, and preserves zero product-surface diff versus reviewed staging bytes', {
        record: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md',
        merge: batchV2LandedMergeSha,
        tree: batchV2LandedActualTree,
        parents: batchV2LandedParents,
        boundary: 'landing record only; exact-SHA heavy validation and pin gates remain open'
      });
      const postLandingProductDrift = diffFileListBetween(batchV2LandedMergeSha, ref, batchV2LandingSurfaces);
      if (postLandingProductDrift.length) upsertFinding({
        id: 'AW-POST-BATCH-LANDING-PRODUCT-SURFACE-DRIFT',
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: 'product/validation surfaces moved after the authorized staging-v2 landing merge without a new governed batch authorization',
        owner: 'CTO / integration operator / committing lane owner', refs: { integration: ref, landedMerge: batchV2LandedMergeSha },
        evidence: { landedRecord: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md', postLandingProductDrift, surfaces: batchV2LandingSurfaces },
        recommendedAction: 'Treat as post-landing freeze drift unless CTO explicitly authorizes a new governed mechanism. Do not certify or pin until exact provenance is adjudicated.'
      });
      else positive('post-batch-landing-product-surfaces-frozen', 'scanner verifies zero product/validation-surface drift from the authorized landed merge tree through the scanned integration tip', {
        landedMerge: batchV2LandedMergeSha,
        surfaces: batchV2LandingSurfaces,
        boundary: 'lane-evidence may continue moving; this check covers the CTO landing-authorization product surfaces'
      });
      const heavyReferencePaths = Array.from(new Set(gitGrepAt(ref, short(batchV2LandedMergeSha), ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));
      const heavyEvidenceEntries = heavyReferencePaths.map((file) => ({ file, lane: file.split('/')[1] || 'unknown', text: readFileAt(ref, file) || '' }))
        .filter((entry) => entry.text.includes(batchV2LandedMergeSha) && /heavy[- ]validation|exact-SHA heavy/i.test(entry.text))
        .filter((entry) => !/heartbeat|all-lanes|landing-verification|landed-record|authorization|execute-authorized|fleet-health|conformance-delta/i.test(entry.file))
        .filter((entry) => /trigger[- ]?4|heavy-validation|pin-selection|landed-heavy|exact-sha-ci/i.test(entry.file));
      const heavyFailResultPattern = /(?:result|verdict|status|validation)[^\n]{0,60}\bFAIL(?:ED)?\b(?!-)|\bFAIL(?:ED)?\b(?!-)[^\n]{0,60}(?:validation result|validation verdict|validation status)|validation red/i;
      const heavyPassResultPattern = /heavy validation green|exact-commit heavy validation green|verdict:\s*TRIGGER[- ]4 PASS|result:\s*ALL MECHANICAL CHECKS PASS/i;
      const heavyFailEntries = heavyEvidenceEntries.filter((entry) => heavyFailResultPattern.test(entry.text));
      const heavyPassEntries = heavyEvidenceEntries.filter((entry) => heavyPassResultPattern.test(entry.text) && /execut|run|output|machine|suite|typecheck|test/i.test(entry.text));
      if (heavyFailEntries.length) upsertFinding({
        id: 'AW-BATCH-V2-LANDED-HEAVY-VALIDATION-FAILED',
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: 'exact-SHA heavy validation on the landed staging-v2 merge has a FAIL/red result',
        owner: 'Release Tester / exact-SHA heavy-validation operators / CTO', refs: { integration: ref, landedMerge: batchV2LandedMergeSha },
        evidence: { heavyFailEntries: heavyFailEntries.map((entry) => ({ lane: entry.lane, file: entry.file })) },
        recommendedAction: 'Do not pin or certify. Treat the landed batch as validation-red pending governed diagnosis/repair; do not mutate history.'
      });
      else if (heavyPassEntries.length) positive('batch-v2-landed-heavy-validation-pass-evidence', 'exact-SHA heavy validation evidence bound to the landed merge reports PASS/green', {
        heavyPassEntries: heavyPassEntries.map((entry) => ({ lane: entry.lane, file: entry.file })),
        boundary: 'scanner still requires machine-output/environment provenance review before pin/certification closure'
      });
      else upsertFinding({
        id: 'AW-BATCH-V2-LANDED-HEAVY-VALIDATION-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
        title: 'authorized staging-v2 batch has landed, but exact-SHA heavy validation on the landed merge commit/tree is not yet evidenced as complete',
        owner: 'Release Tester / exact-SHA heavy-validation operators / CTO', refs: { integration: ref, landedMerge: batchV2LandedMergeSha },
        evidence: {
          authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md',
          landedRecord: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md',
          requiredExecution: 'exact-SHA heavy validation on the landed merge commit/tree on Linux or a verified autocrlf=input/canonical-LF host',
          releaseTesterHostCaveat: 'the landed record states the RT Windows host is autocrlf=true, so unverified Windows output cannot satisfy the CRLF pin restriction',
          searchedEvidence: heavyEvidenceEntries.map((entry) => ({ lane: entry.lane, file: entry.file }))
        },
        recommendedAction: 'Run and publish exact-SHA heavy validation bound to the landed merge commit/tree with environment provenance and raw outputs. No pin-cut, certification claim, or production authorization is lawful while this gate is pending.'
      });
      const rcPinSelection = readFileAt(ref, 'lane-evidence/atlas/pin-selection-announcement-2026-12-18.md') || '';
      const rcPinRestrictionRequirements = [
        ['scannerDeferredCompleteness', 'no certification claim that `product-evidence-dependency-scan` is an adversarially complete'],
        ['scannerNarrowRunScope', 'must not be represented as proof against namespace mutation'],
        ['scannerSurfaceSeparationScope', 'certifies exact-git-tree separation from lane-evidence paths only'],
        ['scannerFastFollow', 'scanner v27/whitelist hardening and validation-witness hardening are fast-follow certification items'],
        ['unchangedNonGoals', 'no legal/canon compliance, legal enforceability, production readiness'],
        ['gmr3Restriction', 'GM-R3:** not certified'],
        ['obs1Sentence', 'legal-template carrier-fact substitution is production-activation-blocking fast-follow; synthetic certification relies on the outbound-recipient guardrail probe'],
        ['validatorV4Sentence', 'Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow'],
        ['crlfProvenanceSentence', 'heavy validation and binding-run machine outputs must be produced on Linux or on Windows hosts with autocrlf=input enforcement verified'],
        ['freezeViolationCitation', 'Freeze-violation + restoration episode citation'],
        ['op14AbortCitation', 'op14 abort citation'],
        ['windowsScannerCliRestriction', 'no Windows-local scanner CLI evidence anywhere in binding artifacts']
      ];
      const rcPinMissingRestrictions = rcPinRestrictionRequirements.filter(([, needle]) => !rcPinSelection.includes(needle)).map(([key]) => key);
      const rcPinSelectedExactLanded = rcPinSelection.includes(`PIN: \`${batchV2LandedMergeSha}\``) && rcPinSelection.includes('Exact-commit identity') && rcPinSelection.includes('fresh exact-commit heavy validation green');
      if (rcPinSelectedExactLanded && !rcPinMissingRestrictions.length) positive('batch-rc-pin-selection-exact-and-restricted', 'Atlas selected the exact landed merge as RC pin only after exact-commit Linux heavy validation green and the pin announcement carries the required restriction inventory', {
        pin: batchV2LandedMergeSha,
        announcement: 'lane-evidence/atlas/pin-selection-announcement-2026-12-18.md',
        boundary: 'scanner verifies announcement content, not yet tag existence/immutability, binding-run execution, emission independence, or final certification correctness'
      });
      if (rcPinSelectedExactLanded && rcPinMissingRestrictions.length) upsertFinding({
        id: 'AW-RC-PIN-RESTRICTION-INVENTORY-INCOMPLETE',
        class: 'validation-evidence', severity: 'high', status: 'active',
        title: 'RC pin announcement selects the exact landed merge but omits required pin-cut restriction language',
        owner: 'Atlas / Angel / CTO certification governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: { announcement: 'lane-evidence/atlas/pin-selection-announcement-2026-12-18.md', missingRestrictions: rcPinMissingRestrictions },
        recommendedAction: 'Do not treat the pin record as certification-honest until every restriction is carried verbatim-or-stricter, including scanner scope, GM-R3, OBS-1, validator-v4, CRLF provenance, freeze-violation/op14 citations, and Windows scanner non-use.'
      });
      if (rcPinSelectedExactLanded) {
        const rcPinTagName = `rc-pin-${batchV2LandedMergeSha}`;
        const rcPinTagLookup = git(['ls-remote', 'origin', `refs/tags/${rcPinTagName}*`], { allowFailure: true, timeout: 15000 });
        const rcPinTagRows = rcPinTagLookup.ok ? lines(rcPinTagLookup.stdout).map((line) => {
          const [sha, refname] = line.split(/\s+/, 2);
          return { sha, refname };
        }) : [];
        const rcPinTagExact = rcPinTagRows.some((row) => row.sha === batchV2LandedMergeSha && (row.refname === `refs/tags/${rcPinTagName}` || row.refname === `refs/tags/${rcPinTagName}^{}`));
        if (rcPinTagExact) positive('batch-rc-pin-tag-exact', 'immutable rc-pin tag name for the selected pin resolves remotely to the exact landed merge commit', {
          tag: rcPinTagName,
          pin: batchV2LandedMergeSha,
          boundary: 'tag exactness only; scanner does not prove immutable hosting policy or binding-run correctness'
        });
        else if (rcPinTagRows.length) upsertFinding({
          id: 'AW-RC-PIN-TAG-TARGET-MISMATCH',
          class: 'validation-evidence', severity: 'critical', status: 'active',
          title: 'an rc-pin tag exists for the selected pin name but does not resolve to the exact landed merge commit',
          owner: 'Atlas / Release Tester / CTO / integration operator', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: { expectedTag: rcPinTagName, remoteRows: rcPinTagRows },
          recommendedAction: 'Do not execute binding reliance from the mismatched tag. CTO must adjudicate before any correction; do not rewrite or move the tag silently.'
        });
      }
      const angelPinCutVerification = readFileAt(ref, 'lane-evidence/angel/pin-cut-verification-PASS-2026-12-18.md') || '';
      const arielTrigger5Verification = readFileAt(ref, 'lane-evidence/ariel/trigger5-pin-verification-4d5fb191/VERDICT.md') || '';
      const pinCutIndependentlyVerified = angelPinCutVerification.includes('PIN-CUT VERIFICATION') && angelPinCutVerification.includes('PASS all dimensions') && angelPinCutVerification.includes(batchV2LandedMergeSha) && angelPinCutVerification.includes('Zero substitution-grade omissions') && arielTrigger5Verification.includes(batchV2LandedMergeSha) && /ALL (?:MECHANICAL )?CHECKS PASS/i.test(arielTrigger5Verification);
      if (pinCutIndependentlyVerified) positive('batch-rc-pin-cut-independent-verification-pass', 'Angel and Ariel independently verified the selected pin: 8/8 restriction inventory present, exact-commit Linux heavy validation job depth green, migration/escrow/merge/ancestry properties exact, and zero product movement since landing', {
        angel: 'lane-evidence/angel/pin-cut-verification-PASS-2026-12-18.md',
        ariel: 'lane-evidence/ariel/trigger5-pin-verification-4d5fb191/VERDICT.md',
        pin: batchV2LandedMergeSha,
        boundary: 'independent verification does not itself resolve the explicit CTO procedural-ratification question or execute the binding run'
      });
      const securityPinVerification = readFileAt(ref, 'lane-evidence/security-reviewer/rc-pin-verification-2026-12-18.md') || '';
      if (securityPinVerification.includes('Result: PASS') && securityPinVerification.includes(batchV2LandedMergeSha) && securityPinVerification.includes('pin record complete, honest, and mechanically correct') && securityPinVerification.includes('restriction inventory is complete')) positive('batch-rc-pin-security-independent-verification-pass', 'Security Reviewer independently PASSed the selected pin record: verbatim mandatory restrictions, migration inventory/head, escrow ancestry, decertified-pin supersession, freeze/op14 citations, and non-inflation boundary all verified', {
        security: 'lane-evidence/security-reviewer/rc-pin-verification-2026-12-18.md',
        pin: batchV2LandedMergeSha,
        relianceBoundary: 'Security explicitly relies on angel+atlas dual GitHub-API verification for CI run/job detail rather than independently re-pulling those fields',
        bindingWatchItems: ['escrow disbursement-site probe', 'single-mint UAT_RUN_ID threading', 'zero rehearsal substitution']
      });
      const rcPinAnnouncementPath = 'lane-evidence/atlas/pin-selection-announcement-2026-12-18.md';
      const rcPinAnnouncementCommitResult = git(['log', '-1', '--format=%cI', ref, '--', rcPinAnnouncementPath], { allowFailure: true });
      const rcPinAnnouncementCommitTime = rcPinAnnouncementCommitResult.ok ? rcPinAnnouncementCommitResult.stdout.trim() : '';
      const rcPinDeclaredTimeMatch = rcPinSelection.match(/\((\d{4}-\d{2}-\d{2}) ~(\d{2}:\d{2}) UTC\)/);
      const rcPinDeclaredTime = rcPinDeclaredTimeMatch ? `${rcPinDeclaredTimeMatch[1]}T${rcPinDeclaredTimeMatch[2]}:00Z` : '';
      const rcPinDeclaredFutureSkewMinutes = rcPinDeclaredTime && rcPinAnnouncementCommitTime ? (Date.parse(rcPinDeclaredTime) - Date.parse(rcPinAnnouncementCommitTime)) / 60000 : 0;
      const rcPinTimingCorrection = listFilesAt(ref, 'lane-evidence/atlas').some((file) => /pin-selection.*(?:erratum|correction)|(?:erratum|correction).*pin-selection/i.test(file) && (readFileAt(ref, file) || '').includes('09:20') && /future|timestamp|commit time/i.test(readFileAt(ref, file) || ''));
      if (rcPinDeclaredFutureSkewMinutes > 5 && !rcPinTimingCorrection) upsertFinding({
        id: 'AW-RC-PIN-SELECTION-FUTURE-DATED-DECLARATION',
        class: 'validation-evidence', severity: 'medium', status: 'active',
        title: 'RC pin-selection record declares a selection time significantly after the commit time of the evidence artifact',
        owner: 'Atlas / certification governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          artifact: rcPinAnnouncementPath,
          declaredApproximateTime: rcPinDeclaredTime,
          firstCommitTime: rcPinAnnouncementCommitTime,
          futureSkewMinutes: Math.round(rcPinDeclaredFutureSkewMinutes * 10) / 10,
          whyItMatters: 'the pin record is certification evidence; timestamp integrity is part of provenance even though the mechanical pin properties are independently verified'
        },
        recommendedAction: 'Publish an additive erratum correcting the declaration time and restate that git commit time plus independent mechanical verification are authoritative. Do not rewrite the original evidence artifact or git history.'
      });
      else if (rcPinDeclaredFutureSkewMinutes > 5 && rcPinTimingCorrection) positive('batch-rc-pin-selection-time-erratum-published', 'an additive correction exists for the future-dated approximate time in the RC pin-selection record', {
        artifact: rcPinAnnouncementPath,
        declaredApproximateTime: rcPinDeclaredTime,
        firstCommitTime: rcPinAnnouncementCommitTime
      });
      const noePinProceduralAssessment = readFileAt(ref, 'lane-evidence/noe/pin-selection-procedural-assessment-and-cto-ratification-request-2026-12-18.md') || '';
      const ctoPinRatification = ctoDocs.find((doc) => doc.text.includes(batchV2LandedMergeSha) && /pin[^\n]{0,120}(ratified|stands|confirmed|correct)/i.test(doc.text));
      const noePinRatificationRequested = noePinProceduralAssessment.includes('Ratify or correct the pin') && noePinProceduralAssessment.includes('visible tension') && noePinProceduralAssessment.includes(batchV2LandedMergeSha);
      if (noePinRatificationRequested && !ctoPinRatification) upsertFinding({
        id: 'AW-RC-PIN-CTO-PROCEDURAL-RATIFICATION-PENDING',
        class: 'process-integrity', severity: 'high', status: 'tracked-adjudication-required',
        title: 'RC pin is independently verified, but explicit CTO ratification is still requested because re-pin mechanics and landing-authorization pin-gate language are in visible tension',
        owner: 'CTO / Noe / Atlas / certification governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          request: 'lane-evidence/noe/pin-selection-procedural-assessment-and-cto-ratification-request-2026-12-18.md',
          tension: 'the 2026-12-17 re-pin ruling is mechanical first-exact-heavy-green selection, while batch landing authorization says no pin-cut until heavy validation completes green and remaining pin gates close',
          currentEvidence: 'heavy validation is exact-SHA/Linux green and Angel/Ariel verify the restriction inventory and pin properties, but Noe correctly refuses to treat silence as ratification',
          bindingRunBoundary: 'binding execution may proceed as evidence production but downgrades to rehearsal if CTO later corrects or decertifies the pin'
        },
        recommendedAction: 'CTO must expressly ratify or correct pin 4d5fb191 and state which remaining pin gates, if any, are open. Do not treat independent verification alone as resolving the procedural tension.'
      });
      if (ctoPinRatification) positive('batch-rc-pin-cto-ratification-published', 'CTO has expressly ratified/confirmed the selected exact landed RC pin after independent pin-cut verification', {
        ruling: ctoPinRatification.file,
        pin: batchV2LandedMergeSha
      });

      const ctoPinAuthorityPath = 'lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md';
      const ctoPinAuthorityDoc = readFileAt(ref, ctoPinAuthorityPath) || '';
      const ctoAuthorityJsonMatch = ctoPinAuthorityDoc.match(/```json\s*([\s\S]*?)\s*```/);
      let ctoAuthorityJson = null;
      if (ctoAuthorityJsonMatch) {
        try { ctoAuthorityJson = JSON.parse(ctoAuthorityJsonMatch[1]); } catch { ctoAuthorityJson = null; }
      }
      const ctoStandaloneAuthorityJsonFiles = listFilesAt(ref, 'lane-evidence/cto').filter((file) => /\.json$/i.test(file) && (readFileAt(ref, file) || '').includes(batchV2LandedMergeSha));
      const ctoAuthorityRequiredFields = ['designatedSha', 'authority', 'designationArtifact', 'landingAuthorization', 'landingAuthorizationSha256', 'designatedTreeHash'];
      const ctoAuthorityMissingFields = ctoAuthorityJson ? ctoAuthorityRequiredFields.filter((field) => !ctoAuthorityJson[field]) : ctoAuthorityRequiredFields;
      const ctoAuthorityExact = Boolean(ctoAuthorityJson && ctoAuthorityJson.designatedSha === batchV2LandedMergeSha && ctoAuthorityJson.authority === 'CTO' && ctoAuthorityJson.designationArtifact === ctoPinAuthorityPath);
      const ctoAuthorityTreeExact = Boolean(ctoAuthorityJson && ctoAuthorityJson.designatedTreeHash === batchV2LandedActualTree);
      if (ctoPinAuthorityDoc) {
        if (ctoAuthorityExact && !ctoAuthorityMissingFields.length && ctoAuthorityTreeExact && ctoStandaloneAuthorityJsonFiles.length) positive('batch-rc-pin-authority-designation-machine-readable-exact', 'CTO authority designation for the selected pin is present as a standalone machine-readable JSON artifact with the exact SHA/tree and landing-authorization hash binding requested by Noe', {
          ruling: ctoPinAuthorityPath,
          jsonArtifacts: ctoStandaloneAuthorityJsonFiles,
          pin: batchV2LandedMergeSha,
          tree: batchV2LandedActualTree
        });
        else upsertFinding({
          id: 'AW-RC-PIN-AUTHORITY-DESIGNATION-MACHINE-FORM-INCOMPLETE',
          class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
          title: 'CTO pin ratification exists, but the authority designation is not yet a complete standalone machine-readable JSON artifact in the form requested for exact-pack collection',
          owner: 'CTO / Noe / exact-pack operator', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: {
            ruling: ctoPinAuthorityPath,
            embeddedJsonPresent: Boolean(ctoAuthorityJson),
            embeddedJsonExactPin: ctoAuthorityExact,
            missingFields: ctoAuthorityMissingFields,
            designatedTreeHashPresentAndExact: ctoAuthorityTreeExact,
            standaloneJsonArtifacts: ctoStandaloneAuthorityJsonFiles,
            whyItMatters: 'Noe requested a machine-readable authority designation as exact-pack input; an embedded markdown JSON block is human-auditable but not itself a JSON artifact path unless CTO explicitly rules that form sufficient'
          },
          recommendedAction: 'Publish a standalone lane-evidence/cto JSON artifact (or explicitly rule the embedded markdown block machine-sufficient) containing designatedSha, authority, designationArtifact, landingAuthorization, landingAuthorizationSha256, and designatedTreeHash exactly. Do not treat self-designated rehearsal authority as certification input.'
        });
        const ctoAuthorityCommitResult = git(['log', '-1', '--format=%cI', ref, '--', ctoPinAuthorityPath], { allowFailure: true });
        const ctoAuthorityCommitTime = ctoAuthorityCommitResult.ok ? ctoAuthorityCommitResult.stdout.trim() : '';
        const ctoAuthorityDesignatedAt = ctoAuthorityJson?.designatedAt || '';
        const ctoAuthorityFutureSkewMinutes = ctoAuthorityDesignatedAt && ctoAuthorityCommitTime ? (Date.parse(ctoAuthorityDesignatedAt) - Date.parse(ctoAuthorityCommitTime)) / 60000 : 0;
        if (ctoAuthorityFutureSkewMinutes > 5) upsertFinding({
          id: 'AW-CTO-AUTHORITY-DESIGNATION-FUTURE-DATED',
          class: 'validation-evidence', severity: 'medium', status: 'active',
          title: 'CTO authority designation carries a designatedAt timestamp after the commit time of the ruling artifact',
          owner: 'CTO / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: { ruling: ctoPinAuthorityPath, designatedAt: ctoAuthorityDesignatedAt, firstCommitTime: ctoAuthorityCommitTime, futureSkewMinutes: Math.round(ctoAuthorityFutureSkewMinutes * 10) / 10 },
          recommendedAction: 'Publish an additive erratum or corrected machine-readable authority artifact with a non-future designatedAt. Treat git commit time as authoritative provenance; do not rewrite history.'
        });
      }
      const noeExactPackSequencingRequested = noePinProceduralAssessment.includes('Exact-pack sequencing disposition') && noePinProceduralAssessment.includes('parallel track') && noePinProceduralAssessment.includes('hard certification gate');
      const ctoExactPackSequencingDisposition = ctoDocs.find((doc) => doc.text.includes(batchV2LandedMergeSha) && /exact(?: integrated-validation)? pack/i.test(doc.text) && (/parallel track/i.test(doc.text) || /hard certification gate/i.test(doc.text)) && /ruling|disposition|ratif|stands/i.test(doc.text));
      if (noeExactPackSequencingRequested && !ctoExactPackSequencingDisposition) upsertFinding({
        id: 'AW-EXACT-PACK-SEQUENCING-DISPOSITION-PENDING',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
        title: 'CTO pin ratification says exact pack is not a pre-pin gate, but does not yet answer whether exact-pack validation is a parallel restriction-bearing track or a hard certification gate',
        owner: 'CTO / Noe / exact-pack governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          request: 'lane-evidence/noe/pin-selection-procedural-assessment-and-cto-ratification-request-2026-12-18.md',
          pinRuling: ctoPinAuthorityDoc ? ctoPinAuthorityPath : null,
          answered: 'exact integrated-validation pack is a convergence-track A4 item, not a pre-pin gate',
          stillOpen: 'parallel restriction-bearing track versus hard certification gate, especially given 29/32 probes lack executors and product-evidence-surface-separation honestly fails on integration trees pre-ceremony'
        },
        recommendedAction: 'CTO must expressly choose the exact-pack sequencing disposition before the fleet treats pack failure/inconclusiveness as either certification-blocking or restriction-bearing evidence.'
      });
      const bindingRunProgressPath = 'lane-evidence/atlas/binding-run-execution-in-progress-2026-12-18.md';
      const bindingRunProgress = readFileAt(ref, bindingRunProgressPath) || '';
      const bindingRunId = ((bindingRunProgress.match(/run identity `([0-9a-f-]{36})`/) || [])[1]) || null;
      const bindingRunProgressExact = bindingRunProgress.includes(short(batchV2LandedMergeSha)) && bindingRunProgress.includes('core.autocrlf=input') && bindingRunProgress.includes('zero CR bytes') && bindingRunProgress.includes('checkoutCleanAtStart = true') && bindingRunProgress.includes('migrations 244/244') && bindingRunProgress.includes('serverAppEnv = "test"') && bindingRunProgress.includes('beginUatRun preflight passed live') && Boolean(bindingRunId);
      if (bindingRunProgressExact) positive('batch-rc-binding-run-in-progress-exact-pin-provenance', 'Atlas binding RC execution is in progress at the selected pin with fresh autocrlf=input checkout, zero CR bytes, clean-checkout witness, fresh database provisioning, 244/244 migrations through 0248, controlled credential provisioning, production build, loopback test server attestation, live beginUatRun preflight, and ordered drivers G12-last', {
        progress: bindingRunProgressPath,
        runIdentity: bindingRunId,
        pinShort: short(batchV2LandedMergeSha),
        boundary: 'in-progress executor evidence only; no verdict prejudged, final artifacts must bind the full pin SHA and independently corroborate emission/journal/package bytes'
      });
      if (bindingRunProgressExact && bindingRunProgress.includes('First run identity voided before any provisioning') && bindingRunProgress.includes('checkoutCleanAtStart` witnessed false') && bindingRunProgress.includes('fresh identity minted')) positive('batch-rc-binding-run-dirty-checkout-fail-closed', 'the first binding-run identity was voided before provisioning because operator scratch artifacts dirtied the fresh clone; the clean-checkout fail-closed control worked before any certification evidence reliance', {
        progress: bindingRunProgressPath,
        activeRunIdentity: bindingRunId,
        boundary: 'not a single-mint violation on current evidence because the first identity was voided pre-provisioning; final evidence must show exactly one active run identity and zero reuse of voided artifacts'
      });
      const armanWitnessV4ReportPath = 'lane-evidence/arman/witness-hardening-v4-verification-2026-12-18.md';
      const armanWitnessV4Report = readFileAt(ref, armanWitnessV4ReportPath) || '';
      const armanWitnessV4PatchPath = 'lane-evidence/arman/witness-hardening-repair-v4-2026-12-18.patch';
      const armanWitnessV4Patch = readFileAt(ref, armanWitnessV4PatchPath) || '';
      const armanExactWorktreeInputPath = 'lane-evidence/arman/witness-exact-worktree-adjudication-input-2026-12-18.md';
      const armanExactWorktreeInput = readFileAt(ref, armanExactWorktreeInputPath) || '';
      const pinnedFreezeJournal = batchV2LandedMergeSha ? (readFileAt(batchV2LandedMergeSha, 'lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs') || '') : '';
      const pinnedHarnessFiles = batchV2LandedMergeSha ? listFilesAt(batchV2LandedMergeSha, 'lane-evidence/atlas/uat-execution/harness') : [];
      const pinUsesOperatorEnvServerAppWitness = pinnedFreezeJournal.includes("const observed = process.env.APP_ENV || 'unset';") && pinnedFreezeJournal.includes('process.env.APP_ENV capture at witness time');
      const pinUsesUnpinnedGitStatusWitness = pinnedFreezeJournal.includes("spawnSync('git', ['-C', REPO, 'status', '--porcelain']") && pinnedFreezeJournal.includes("command: 'git status --porcelain'");
      const pinHasHardenedWitnessHelpers = pinnedFreezeJournal.includes('witness-server-app-env-ui') || pinnedHarnessFiles.some((file) => /(?:git-evidence|witness-server-app-env-ui)\.mjs$/.test(file));
      const witnessV4Validated = armanWitnessV4Report.includes('PASS for the v4 claimed scope') && armanWitnessV4Report.includes('40/40 controls pass') && armanWitnessV4Report.includes('CLOSED=10 OPEN=0 ERROR=0') && armanWitnessV4Report.includes('freshAuthentication: true') && armanWitnessV4Patch.includes('witness-server-app-env-ui.mjs');
      if (witnessV4Validated) positive('validation-witness-hardening-v4-offbranch-probes-nonvacuous', 'Arman witness-hardening v4 is a strong off-branch repair candidate: fresh-authentication UI witness behavior validated live, 40/40 controls pass, adversarial probes CLOSE 10/10 plus git-evidence controls, and the wrong-password storage-state residual is behaviorally closed', {
        report: armanWitnessV4ReportPath,
        patch: armanWitnessV4PatchPath,
        boundary: 'off-branch candidate evidence only; the patch is not in the binding pin, XW-G1/XW-G3 exact-worktree/git-executable residuals remain open, and a separate independent review/CTO doctrine decision is still required'
      });
      const ctoExactWorktreeRulingFiles = listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
        const text = readFileAt(ref, file) || '';
        return /exact[- ]worktree|XW-G1|XW-G3|git executable trust/i.test(text) && /status-only|strict-zero|split witness|trusted computing base|configured binary|hash allowlist/i.test(text);
      });
      if (bindingRunProgressExact && batchV2LandedMergeSha && pinUsesOperatorEnvServerAppWitness && pinUsesUnpinnedGitStatusWitness && !pinHasHardenedWitnessHelpers && !ctoExactWorktreeRulingFiles.length) upsertFinding({
        id: 'AW-RC-BINDING-WITNESS-PROVENANCE-RESTRICTED-OPEN',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
        title: 'binding RC run executed with pin-restricted witness machinery while exact-worktree and git-executable trust residuals remain unadjudicated',
        owner: 'CTO / Atlas / Arman / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          progress: bindingRunProgressPath,
          activeRunIdentity: bindingRunId,
          pinHarnessFacts: {
            serverAppEnvWitness: 'pinned freeze-journal records process.env.APP_ENV from the operator shell rather than a server-rendered authenticated UI witness',
            checkoutWitness: 'pinned freeze-journal invokes ambient PATH git status --porcelain and treats empty status as checkoutCleanAtStart',
            hardenedHelpersAbsentAtPin: !pinHasHardenedWitnessHelpers
          },
          restrictionAlreadyDisclosed: 'the pin record honestly says validation-witness hardening is a deferred fast-follow, so this is not concealed drift; the anomaly is certification-reliance scope now that the binding run has completed with an honest validator FAIL',
          offbranchRepairState: witnessV4Validated ? 'Arman v4 patch has non-vacuous behavioral/probe evidence but remains off-branch and outside the exact pin bytes' : 'witness-hardening repair evidence is absent or incomplete',
          openResiduals: {
            exactWorktreeInput: armanExactWorktreeInputPath,
            xwG1: armanExactWorktreeInput.includes('XW-G1') ? 'pin-bound ignore rules can hide evidence-shaped residue such as *.log while status remains clean' : null,
            xwG3: armanExactWorktreeInput.includes('XW-G3') ? 'PATH-inherited git executable controls the checkout evidence channel' : null,
            ctoDoctrineRulings: ctoExactWorktreeRulingFiles,
            bindingImpactAssessment: readFileAt(ref, 'lane-evidence/arman/binding-run-witness-impact-assessment-2026-12-18.md') ? 'lane-evidence/arman/binding-run-witness-impact-assessment-2026-12-18.md' : null
          },
          whyItMatters: 'binding execution has produced journal facts; if final artifacts inflate checkoutCleanAtStart/serverAppEnv into exact-provenance or server-attested facts, the certification chain can overclaim even though the operational dirty-checkout control did fail closed in the observed instance'
        },
        recommendedAction: readFileAt(ref, 'lane-evidence/arman/binding-run-witness-impact-assessment-2026-12-18.md')
          ? 'CTO must answer Arman’s four acceptance questions before accepting the final package: status-clean versus exact-worktree semantics, whether exact scratch/ exclude bytes are an acceptable controlled whitelist for this run, whether shell APP_ENV plus .env is sufficient under the deferral, and the exact final restriction sentence. Final certification prose must carry that restriction verbatim and must not inflate status-clean or operator-shell APP_ENV witnesses.'
          : 'Before accepting final binding artifacts, CTO/Arman must publish the witness-impact assessment and exact-worktree/git-trust doctrine ruling; final certification prose must carry the pin restriction verbatim and must not inflate status-clean or operator-shell APP_ENV witnesses into exact-worktree or server-rendered machine facts unless hardened evidence is lawfully landed, independently reviewed, and rebound.'
      });
      const atlasCig004Path = 'lane-evidence/atlas/ci-gate-cig004-finding-2026-12-18.md';
      const atlasCig004 = readFileAt(ref, atlasCig004Path) || '';
      const atlasCig004Exact = atlasCig004.includes(short(batchV2LandedMergeSha)) && atlasCig004.includes('CIG-001 PASS') && atlasCig004.includes('CIG-002 PASS') && atlasCig004.includes('CIG-004 FAIL ×4') && atlasCig004.includes('honest negative evidence') && atlasCig004.includes('Adjudication needed') && atlasCig004.includes('never the executor');
      const ctoCig004DispositionFiles = listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
        const text = readFileAt(ref, file) || '';
        return /CIG-004/.test(text) && (/2570521d65bf/.test(text) || /chain-coverage/i.test(text) || /ci-gate-cig004/i.test(text)) && /ruling|disposition|adjudicat/i.test(text);
      });
      if (atlasCig004Exact) positive('batch-rc-cig004-honest-negative-evidence-published', 'Atlas binding execution emitted the phase12 ci-gate CIG-004 chain-coverage FAIL as honest negative evidence without executor improvisation; exact-pin heavy validation CIG-001/002 still PASS and the artifact preserves the machine verdict boundary', {
        findingArtifact: atlasCig004Path,
        pinShort: short(batchV2LandedMergeSha),
        failingLinks: ['2570521d65bf', 'b6c812c6de8c', 'b3293ea1afd1', 'eb6ae2ade651'],
        boundary: 'evidence integrity positive only; the certification control itself is FAIL and requires adjudication'
      });
      if (atlasCig004Exact && !ctoCig004DispositionFiles.length) upsertFinding({
        id: 'AW-RC-CIG004-CHAIN-COVERAGE-FAIL-ADJUDICATION-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
        title: 'binding phase12 ci-gate evidence produced honest CIG-004 chain-coverage FAIL at the pin and no CTO disposition exists yet',
        owner: 'CTO / Atlas / Release Tester / validation governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          findingArtifact: atlasCig004Path,
          passedLegs: ['CIG-001 exact-commit heavy validation PASS', 'CIG-002 heavy-forcing mechanism PASS'],
          failedLeg: 'CIG-004 FAIL x4: chain links skipped heavy validation despite own-push diffs including machine-read docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',
          failingLinks: ['2570521d65bf', 'b6c812c6de8c', 'b3293ea1afd1', 'eb6ae2ade651'],
          executorBoundary: 'gate classifier/history are frozen or immutable; Atlas correctly refuses mid-run repair and includes the artifact verbatim as negative evidence',
          adjudicationFork: ['gate defect: pushed-range diff versus validator first-parent own-push reconstruction mismatch', 'validator overstrictness: retrospective pin-era carve-outs applied to history classified correctly under then-current rules'],
          whyItMatters: 'the binding package contains an explicit red certification leg; treating the run as green or silently scoping it out would be validation-evidence inflation, while retroactively changing classifier semantics without adjudication would mutate the measured boundary'
        },
        recommendedAction: 'CTO must adjudicate gate defect versus validator overstrictness and state the certification consequence before final RC acceptance. Preserve the FAIL artifact verbatim; do not let the executor patch the classifier or rewrite history mid-run.'
      });
      if (atlasCig004Exact) {
        const cig004CommitResult = git(['log', '-1', '--format=%cI', ref, '--', atlasCig004Path], { allowFailure: true });
        const cig004CommitTime = cig004CommitResult.ok ? cig004CommitResult.stdout.trim() : '';
        const cig004DeclaredTimeMatch = atlasCig004.match(/\((\d{4}-\d{2}-\d{2}) ~(\d{2}:\d{2}) UTC\)/);
        const cig004DeclaredTime = cig004DeclaredTimeMatch ? `${cig004DeclaredTimeMatch[1]}T${cig004DeclaredTimeMatch[2]}:00Z` : '';
        const cig004FutureSkewMinutes = cig004DeclaredTime && cig004CommitTime ? (Date.parse(cig004DeclaredTime) - Date.parse(cig004CommitTime)) / 60000 : 0;
        if (cig004FutureSkewMinutes > 5) upsertFinding({
          id: 'AW-RC-CIG004-FINDING-FUTURE-DATED-DECLARATION',
          class: 'validation-evidence', severity: 'medium', status: 'active',
          title: 'CIG-004 certification finding declares a time significantly after the commit time of the artifact',
          owner: 'Atlas / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: { artifact: atlasCig004Path, declaredApproximateTime: cig004DeclaredTime, firstCommitTime: cig004CommitTime, futureSkewMinutes: Math.round(cig004FutureSkewMinutes * 10) / 10, repeatedClass: 'same future-dated declaration pattern as Atlas pin-selection and binding-progress artifacts' },
          recommendedAction: 'Publish an additive timestamp erratum and stop pre-dating certification-adjacent evidence. Negative evidence is strong precisely because it is machine/history bound; approximate wall-clock claims must not precede the artifact into the future.'
        });
      }
      const armanBindingWitnessImpactPath = 'lane-evidence/arman/binding-run-witness-impact-assessment-2026-12-18.md';
      const armanBindingWitnessImpact = readFileAt(ref, armanBindingWitnessImpactPath) || '';
      if (armanBindingWitnessImpact.includes('not** an automatic abort') && armanBindingWitnessImpact.includes('scratch/') && armanBindingWitnessImpact.includes('serverAppEnv') && armanBindingWitnessImpact.includes('exact-worktree') && armanBindingWitnessImpact.includes('Decision required before accepting the binding package')) positive('binding-witness-impact-assessment-noninterfering-exact', 'Arman published a read-only binding-run witness impact assessment without interfering with execution: the run is not automatically invalid because the pin carries the witness-hardening restriction, but checkoutCleanAtStart is only status-clean under a controlled scratch exclude and serverAppEnv is only shell/.env-corroborated, requiring exact CTO acceptance semantics', {
        assessment: armanBindingWitnessImpactPath,
        transcript: 'lane-evidence/arman/arman-binding-witness-impact-transcript-2026-12-18.txt',
        observedCompensatingFacts: ['HEAD exactly the ratified pin', 'core.autocrlf=input', 'git status empty at observation time', '.git/info/exclude exactly scratch/ with sha256 48a5d69ced95acba3b51635040c664e84e79d6ec7f91d7c02927065fc3dc9e2a', 'shell and .env both indicate APP_ENV=test'],
        boundary: 'external compensating evidence only; it cannot retroactively become a journal machine witness or close exact-worktree/server-process provenance'
      });
      const atlasEnvGapPath = 'lane-evidence/atlas/environment-attestation-gap-finding-2026-12-18.md';
      const atlasEnvGap = readFileAt(ref, atlasEnvGapPath) || '';
      const atlasEnvGapExact = atlasEnvGap.includes(short(batchV2LandedMergeSha)) && atlasEnvGap.includes('produced by NOTHING') && atlasEnvGap.includes('Member production fails closed') && atlasEnvGap.includes('No tool in the harness or product emits') && atlasEnvGap.includes('fixture fabricates') && atlasEnvGap.includes('binding run holds at member production');
      if (atlasEnvGapExact) positive('batch-rc-binding-member-production-fail-closed-environment-attestation-gap', 'Atlas binding execution failed closed at member production instead of fabricating environment-attestation.json: drivers 9/9 completed in canonical order with G12 last, emission was 52/52 plus negative matrix, journal chain remained intact, and the missing producer/consumer circularity was escalated honestly', {
        findingArtifact: atlasEnvGapPath,
        runIdentity: bindingRunId,
        completedEvidence: 'drivers 9/9 canonical order, emission 52/52, journal chain intact, ci-gate artifact present as honest FAIL, disposal.quarantinedForReview journaled',
        boundary: 'fail-closed evidence integrity positive only; the binding run is blocked and no member/package certification exists yet'
      });
      if (atlasEnvGapExact && !readFileAt(ref, 'lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs')) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-EMITTER-MISSING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'binding run is blocked because no real producer emits the environment-attestation.json contract required by the pin-frozen R24 assembler',
        owner: 'CTO / Atlas / validation harness owner / independent reviewers', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          findingArtifact: atlasEnvGapPath,
          runIdentity: bindingRunId,
          consumerContract: 'assemble-rc-g24-uat-rollup.mjs reads top-level baseUrl/nodeVersion/platform plus server readiness/build/credential/negative-probe keys; produce-freeze-members enforce-validates that same shape',
          missingProducer: 'no harness or product tool emits that shape; attest:request-server-env has a different nested schema and harness measured-environment data is embedded per-driver rather than emitted standalone',
          fixtureCircularity: 'the end-to-end fixture fabricates exactly the consumer-expected artifact, so fixture/producer circular agreement hid the missing real emitter one layer deeper than ARMAN-CN-4',
          bindingState: 'run preserved immutably at member production; database quarantined, output root intact, no completion claim',
          repairSurface: 'Atlas identifies the missing piece as lane-evidence machinery, not pin-frozen product bytes; any emitter still requires canon-published exact bytes, provenance disclosure, and independent review before binding reliance'
        },
        recommendedAction: 'CTO must assign/authorize a narrow environment-attestation emitter design before implementation. Do not use fixture bytes, operator-entered facts, or request-server attestation as a substitute; implement only in the lawful lane-evidence machinery surface, bind all inputs to machine measurements, obtain dual independent exact-bytes/probe review, then resume/restart binding execution under explicitly adjudicated provenance semantics.'
      });
      const alvaCig004InputPath = 'lane-evidence/alva/cig004-merge-bubble-adjudication-input-2026-12-18.md';
      const alvaCig004Input = readFileAt(ref, alvaCig004InputPath) || '';
      const ctoCig004RulingPath = 'lane-evidence/cto/gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md';
      const ctoCig004RulingText = readFileAt(ref, ctoCig004RulingPath) || '';
      const alvaCig004MergeBubbleExact = alvaCig004Input.includes('hypothesis (b) confirmed') && alvaCig004Input.includes('not a real coverage hole') && alvaCig004Input.includes('The classifier executed correctly') && alvaCig004Input.includes('inverse direction') && alvaCig004Input.includes('2 lane-evidence files');
      const ctoCig004GateDefectPremise = ctoCig004RulingText.includes('Adjudicated as **gate defect**') && ctoCig004RulingText.includes('not validator overstrictness') && ctoCig004RulingText.includes('should have heavy-classified those merge links');
      const ctoCig004Reconciliation = ctoDocs.some((doc) => doc.file !== ctoCig004RulingPath && /CIG-004/.test(doc.text) && /merge-bubble|Alva|first-parent reconstruction/i.test(doc.text) && /supplement|correct|reconcile|amend|adjudicat/i.test(doc.text));
      const ciDoctorCig004Amend2Path = 'lane-evidence/ci-doctor/cig004-merge-push-diff-semantics-specification-amendment-2-2026-12-18.md';
      const ciDoctorCig004Amend2 = readFileAt(ref, ciDoctorCig004Amend2Path) || '';
      const ciDoctorCig004SemanticHoldExact = ciDoctorCig004Amend2.includes('implementation hold — CTO supplemental semantic reconciliation required') && ciDoctorCig004Amend2.includes('nearest-first-parent reconstruction is not the actual pushed range') && ciDoctorCig004Amend2.includes('Actual pushed-range authority') && ciDoctorCig004Amend2.includes('First-parent-lineage authority') && ciDoctorCig004Amend2.includes('Hybrid prohibition') && ciDoctorCig004Amend2.includes('Exact-head integration-branch `ci` push run `50128649582` exists');
      if (ciDoctorCig004SemanticHoldExact) positive('cig004-merge-push-semantic-hold-independent-revalidation-nonvacuous', 'CI Doctor independently revalidated all four CIG-004 merge-bubble links with exact commit geometry, GitHub Actions run identity, true integration-edge diffs, validator first-parent reconstruction boundaries, and byte-identical CSV blobs; the lane correctly holds implementation because actual-push, first-parent-lineage, and hybrid prohibition semantics cannot all be true under the current labels', {
        amendment: ciDoctorCig004Amend2Path,
        links: ['2570521d65bf', 'b6c812c6de8c', 'b3293ea1afd1', 'eb6ae2ade651'],
        factualCorrection: 'Alva zero-CI-run claim for b6c812c6de8c is false under full exact-head lookup; this does not invalidate the core merge-bubble geometry argument',
        pinBoundary: 'pin immateriality remains unaffected; semantic authority and repair target are the unresolved certification questions'
      });
      if (ciDoctorCig004SemanticHoldExact && !ctoCig004Reconciliation) upsertFinding({
        id: 'AW-VALIDATION-CIG004-SEMANTIC-AUTHORITY-UNRESOLVED',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
        title: 'CIG-004 implementation is correctly held because certification own-push diff semantics remain undefined for nonlinear merge-bubble history',
        owner: 'CTO / CI Doctor / validation governance / software-factory', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          amendment: ciDoctorCig004Amend2Path,
          coreContradiction: 'gate contract and validator both claim own-push diff, but nearest-first-parent reconstruction is not the actual pushed range for the four nonlinear merge-bubble links',
          doctrinalChoices: ['actual pushed-range authority with validator repair/fail-closed nonlinear history', 'deliberate first-parent-lineage authority with terminology and cost acceptance', 'hybrid prohibition of merge-bubble/fast-forward pushes plus exact boundary provenance'],
          machineFacts: 'in all four links the traceability CSV is absent from the integration-edge tree diff and byte-identical across parent/merge; validator reconstruction boundaries spuriously include it',
          implementationState: 'base specification and amendment 1 are not implementation-ready until CTO chooses semantic authority',
          materialityBoundary: 'does not reopen exact-pin CIG-001/002 PASS or binding pin immateriality'
        },
        recommendedAction: 'CTO must answer the four adjudication questions before software-factory consumes the CIG-004 specification: actual pushed range versus first-parent lineage, sufficient retrospective evidence, merge-bubble prohibition, and structured exact boundary/diff provenance in future gate output.'
      });
      if (alvaCig004MergeBubbleExact) positive('cig004-merge-bubble-independent-machine-input-nonvacuous', 'Alva independently retrieved historical CI logs and git geometry for CIG-004: the actual pushed-range diff for decisive link 2570521d was only two lane-evidence files, the push-time gate correctly skipped heavy validation, and the validator first-parent reconstruction measured inverse merge-bubble flow', {
        input: alvaCig004InputPath,
        decisiveLog: 'ci run 50137705797 changes job: run_heavy=false evidence-only push diff (2 files)',
        boundary: 'pin materiality remains bounded either way; this input concerns the factual repair target and historical-machine record'
      });
      if (alvaCig004MergeBubbleExact && ctoCig004GateDefectPremise && !ctoCig004Reconciliation) upsertFinding({
        id: 'AW-RC-CIG004-POST-RULING-MERGE-BUBBLE-CONTRADICTION',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
        title: 'post-ruling Alva machine evidence contradicts the factual premise of the CTO CIG-004 gate-defect adjudication',
        owner: 'CTO / Alva / Atlas / validation governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          ctoRuling: ctoCig004RulingPath,
          alvaInput: alvaCig004InputPath,
          ctoPremise: 'ruling selects gate defect rather than validator overstrictness because the push-time gate allegedly should have heavy-classified the merge links',
          alvaMachineFacts: 'historical gate log shows the true pushed-range diff was exactly two lane-evidence files; the first-parent retrospective diff is inverse merge-integration-into-side-branch flow and includes CSV bytes that never entered integration through that push',
          materialityBoundary: 'both analyses agree exact-pin CIG-001/002 PASS and binding certification materiality is unaffected; the contradiction is about historical fact and fast-follow repair target, not a hidden pin-validation hole',
          repairConsequence: 'CTO currently assigns scripts/ci-heavy-gate.py merge-push semantics correction, while Alva evidence points at validator reconstruction/pushed-range semantics as the defective layer; repairing the wrong component would institutionalize a false causal record'
        },
        recommendedAction: 'CTO must issue a supplemental reconciliation after inspecting Alva’s historical-log evidence: either correct the factual label to validator/reconstruction artifact, explain why gate semantics still defectively diverged, or explicitly define both repairs. Preserve pin immateriality separately; do not let the materiality ruling erase the factual contradiction.'
      });
      const bindingClosurePath = 'lane-evidence/atlas/binding-run-closure-record-2026-12-18.md';
      const bindingClosure = readFileAt(ref, bindingClosurePath) || '';
      const bindingPackageRoot = 'lane-evidence/atlas/binding-rc-run-2b470085';
      const rollupValidationPath = `${bindingPackageRoot}/rollup-validation.json`;
      const rollupValidationText = readFileAt(ref, rollupValidationPath) || '';
      let rollupValidation = null;
      try { rollupValidation = rollupValidationText ? JSON.parse(rollupValidationText) : null; } catch { rollupValidation = null; }
      const harnessProvenancePath = `${bindingPackageRoot}/harness-provenance.json`;
      const harnessProvenanceText = readFileAt(ref, harnessProvenancePath) || '';
      let harnessProvenance = null;
      try { harnessProvenance = harnessProvenanceText ? JSON.parse(harnessProvenanceText) : null; } catch { harnessProvenance = null; }
      const environmentAttestationPath = `${bindingPackageRoot}/environment-attestation.json`;
      const environmentAttestationText = readFileAt(ref, environmentAttestationPath) || '';
      let environmentAttestation = null;
      try { environmentAttestation = environmentAttestationText ? JSON.parse(environmentAttestationText) : null; } catch { environmentAttestation = null; }
      const emitterPath = 'lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs';
      const emitterSource = readFileAt(ref, emitterPath) || '';
      const emitterControlsPath = 'lane-evidence/atlas/uat-execution/harness/positive-controls-env-attestation.mjs';
      const emitterControlsSource = readFileAt(ref, emitterControlsPath) || '';
      const canonicalTipEmitterSha256 = emitterSource ? crypto.createHash('sha256').update(Buffer.from(emitterSource, 'utf8')).digest('hex') : null;
      const runUsedEmitterSha256 = harnessProvenance?.files?.[emitterPath] || null;
      const emitterSha256 = runUsedEmitterSha256 || canonicalTipEmitterSha256;
      const rollupFailedFamilies = Object.fromEntries((rollupValidation?.checks || []).filter((check) => check.status === 'fail').map((check) => [check.family, check.findingCount]));
      const rollupValidatorFindingsTotal = (rollupValidation?.checks || []).reduce((sum, check) => sum + (check.findingCount || 0), 0);
      const bindingRunCompleteExact = bindingClosure.includes(batchV2LandedMergeSha) && bindingClosure.includes('validator FAIL (49 findings)') && bindingClosure.includes('9/9 complete') && bindingClosure.includes('52/52') && bindingClosure.includes('6/6 atomic') && rollupValidation?.verdict === 'fail' && rollupValidatorFindingsTotal === 49 && harnessProvenance?.checkout?.sha === batchV2LandedMergeSha;
      if (bindingRunCompleteExact) positive('batch-rc-first-binding-end-to-end-execution-honest-fail', 'the first binding execution completed end-to-end at the exact pin and failed honestly rather than vacuously passing: provisioning/build/server/drivers/emission/members/package/boundary/rollup all executed, boundary scans are zero-finding, quarantine is preserved, and the validator emitted 49 concrete findings', {
        closure: bindingClosurePath,
        packageRoot: bindingPackageRoot,
        runIdentity: bindingRunId,
        pin: batchV2LandedMergeSha,
        failedFamilies: rollupFailedFamilies,
        boundary: 'execution/evidence-integrity positive only; validator verdict is FAIL and this is not certification or production authorization'
      });
      const viktorCycle45Verification = readFileAt(ref, 'lane-evidence/viktor/resume-cycle-45-2026-12-18.md') || '';
      const viktorBindingArtifactVerificationExact = viktorCycle45Verification.includes('FIRST BINDING RUN COMPLETE') && viktorCycle45Verification.includes('2b470085') && viktorCycle45Verification.includes('4d5fb191') && viktorCycle45Verification.includes('artifactsRecomputed: 242') && viktorCycle45Verification.includes('validator FAIL (49 findings)') && viktorCycle45Verification.includes('cat-file blob');
      if (bindingRunCompleteExact && viktorBindingArtifactVerificationExact) positive('batch-rc-binding-run-artifact-verification-independent-nonvacuous', 'Viktor independently verified the published binding-run package against identity, freshness, migration truth, ordered execution, hash binding, validator independence, waiver boundaries, environment-attestation fields, and LF blob bytes using cat-file rather than conversion-prone git show', {
        verification: 'lane-evidence/viktor/resume-cycle-45-2026-12-18.md',
        boundary: 'artifact-level verification only; it is not exact-bytes probe review of the mid-run emitter, not CTO adjudication of validator finding families, and it overmaps some new harness/database/records items as known-open'
      });
      const validatorDetailHits = bindingRunCompleteExact ? gitGrepAt(ref, 'R24-G12', [bindingPackageRoot]).filter((line) => !line.includes('rollup-validation.json')) : [];
      const validatorFindingInstancesEnumerable = validatorDetailHits.some((line) => /finding|message|artifact|subject|runId|R24-G12/.test(line));
      if (bindingRunCompleteExact && !validatorFindingInstancesEnumerable) upsertFinding({
        id: 'AW-RC-BINDING-VALIDATOR-FINDING-DETAILS-MISSING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'binding validator FAIL publishes family counts but not machine-enumerable per-finding instances',
        owner: 'Atlas / validator machinery owner / certification governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          rollupValidation: rollupValidationPath,
          failedFamilies: rollupFailedFamilies,
          rollupShape: 'rollup-validation.json contains only family/status/findingCount; no findings/items/instances arrays or stable finding identifiers',
          packageSearch: 'git grep R24-G12 inside the immutable run package has no detailed finding-enumeration artifact outside rollup-validation.json',
          whyItMatters: '49 findings cannot be independently enumerated, assigned, or dispositioned one-by-one from the published machine package; narrative count mapping is not a substitute for immutable per-finding evidence'
        },
        recommendedAction: 'Publish an additive, hash-bound companion enumeration if the original validator stdout/structured output was preserved; otherwise record this as a permanent machinery/evidence limitation of run 2b470085 and repair the validator to emit stable per-finding JSONL/JSON instances in future runs. Do not mutate the original package in place or use family-count prose as a waiver.'
      });
      if (bindingRunCompleteExact && viktorCycle45Verification.includes('all map to known-open items')) upsertFinding({
        id: 'AW-RC-BINDING-VALIDATOR-FINDINGS-OVERMAPPED-KNOWN-OPEN',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
        title: 'independent artifact verification overmaps all 49 validator findings as known-open even though harness/database/records include new or unadjudicated classes',
        owner: 'Viktor / CTO / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          verification: 'lane-evidence/viktor/resume-cycle-45-2026-12-18.md',
          overclaim: 'the verification states “Findings disposition (49) — all map to known-open items”',
          contraryExecutorInventory: 'the closure record explicitly labels R24-HARNESS x7 as NEW machinery-analysis items and leaves R24-DB quarantine-vs-destruction plus R24-RECORDS timestamp shape requiring adjudication',
          missingEnumeration: 'the published machine package currently lacks per-finding instances, so the independent verification could not have verified a complete one-by-one mapping from package data alone',
          boundary: 'this does not negate Viktor’s artifact-level verification positives; it restricts their evidentiary scope'
        },
        recommendedAction: 'Publish an additive scope correction distinguishing artifact verification from finding adjudication. CTO/lane owners must not cite the overmapping as family-level disposition coverage for R24-HARNESS, R24-DB, or R24-RECORDS.'
      });
      const rtG14BindingAnalysis = readFileAt(ref, 'lane-evidence/release-tester/g14-control-binding-run1-analysis-2026-12-18.md') || '';
      const rtG14BindingAnalysisExact = rtG14BindingAnalysis.includes('zero false positives') && rtG14BindingAnalysis.includes('13 findings of exactly the designed class') && rtG14BindingAnalysis.includes('EG-07/08/10/11/17/18/19/21/23/24/25/26/27') && rtG14BindingAnalysis.includes('waivable: false');
      if (bindingRunCompleteExact && rtG14BindingAnalysisExact) positive('rt-g14-control-first-binding-contact-zero-false-positive', 'Release Tester empirically verified the repaired G14 applicability control on binding reality: canonical input loaded, 13 designed-class findings fired with zero false positives, 7 applicable gates passed correctly, and the nonwaivable boundary held', {
        analysis: 'lane-evidence/release-tester/g14-control-binding-run1-analysis-2026-12-18.md',
        boundary: 'strong partial disposition input for R24-ASSERTIONS only; it is not a CTO family disposition and does not enumerate the other 36 findings'
      });
      const rtG14ByteExactnessVerification = readFileAt(ref, 'lane-evidence/release-tester/g14-derivation-byte-exactness-verification-2026-12-18.md') || '';
      const rtG14ByteExactnessExact = rtG14ByteExactnessVerification.includes('BYTE-EXACTNESS HOLDS') && rtG14ByteExactnessVerification.includes('13f556cddac0bcd65483c8df9b579212903fb246313615b795b31ad03b7204f5') && rtG14ByteExactnessVerification.includes('deterministic fresh derivation') && rtG14ByteExactnessVerification.includes('autocrlf=input');
      if (bindingRunCompleteExact && rtG14ByteExactnessExact) positive('rt-g14-derivation-byte-exactness-chain-independent-verified', 'Release Tester independently executed fresh G14 applicability derivation at the exact pin on an autocrlf=input hardened host and verified byte-exact equality with the committed fixture plus provenance closure back to canonical eg-meta bytes', {
        verification: 'lane-evidence/release-tester/g14-derivation-byte-exactness-verification-2026-12-18.md',
        pin: batchV2LandedMergeSha,
        boundary: 'closes deterministic derivation/input-byte conformity only; validator invocation repairs, independent re-review of direct harness landings, and run-2 execution remain separate gates'
      });
      const qaFixtureHallucinationAudit = readFileAt(ref, 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md') || '';
      const qaFixtureHallucinationAuditExact = qaFixtureHallucinationAudit.includes('HV-1') && qaFixtureHallucinationAudit.includes('HV-POSITIVE-2') && qaFixtureHallucinationAudit.includes('consumer-citation discipline') && qaFixtureHallucinationAudit.includes('fixture-hallucination-vector-audit-2026-12-18.json');
      if (bindingRunCompleteExact && qaFixtureHallucinationAuditExact) positive('fixture-hallucination-vector-audit-nonvacuous', 'QA published a machine-backed fixture hallucination-vector audit with taxonomy, exact hashes, HV-1 origin classification, CRLF derivation reproduction, positive machine-produced artifact verification, and the conjunctive machine-production plus consumer-citation rule', {
        audit: 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md',
        machineArtifact: 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.json',
        boundary: 'audit support only; it does not close the downstream fixture-marker enforcement residual or mutate product/fixture bytes'
      });
      const g14CrlfCorrectiveProposalPath = 'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-proposal-2026-12-18.md';
      const g14CrlfCorrectiveProposal = readFileAt(ref, g14CrlfCorrectiveProposalPath) || '';
      const g14CrlfCorrectiveValidationPath = 'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-validation-2026-12-18.json';
      const g14CrlfCorrectiveValidation = readFileAt(ref, g14CrlfCorrectiveValidationPath) || '';
      const g14CrlfCorrectivePatchSha = 'b3b34791ef56bf1cb31999e3910f4e8529e51c7797484054dd050ed643793d3f';
      const g14CrlfCorrectiveExact = g14CrlfCorrectiveProposal.includes(g14CrlfCorrectivePatchSha) && g14CrlfCorrectiveProposal.includes('RT-G24V-01 positive control surface is host-dependent today') && g14CrlfCorrectiveProposal.includes('misattributed') && g14CrlfCorrectiveProposal.includes('56/56 PASS') && g14CrlfCorrectiveProposal.includes('refuse-on-CR') && g14CrlfCorrectiveValidation.includes('"applyCheck": "pass-against-pristine-head"') && g14CrlfCorrectiveValidation.includes('"hostIndependence"');
      const g14CrlfReferenceLines = g14CrlfCorrectiveExact ? gitGrepAt(ref, g14CrlfCorrectivePatchSha, ['lane-evidence']) : [];
      const g14CrlfReferenceFiles = Array.from(new Set(g14CrlfReferenceLines.map((line) => {
        const match = line.match(/^[^:]+:([^:]+):\d+:/);
        return match ? match[1] : null;
      }).filter(Boolean))).filter((file) => ![
        'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-proposal-2026-12-18.md',
        'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-validation-2026-12-18.json',
        'lane-evidence/qa-engineer/g14-derivation-crlf-refusal-corrective-2026-12-18.patch'
      ].includes(file) && !file.startsWith('lane-evidence/anomaly-watcher/'));
      const g14CrlfIndependentReviewEntries = g14CrlfReferenceFiles.map((file) => ({ file, text: readFileAt(ref, file) || '' })).filter((entry) => !entry.file.startsWith('lane-evidence/qa-engineer/') && (/review|verdict/i.test(entry.file) || /Verdict:/.test(entry.text)));
      const g14CrlfIndependentPassFiles = g14CrlfIndependentReviewEntries.filter((entry) => /Verdict:\s*PASS|independent.{0,100}PASS|exact-(?:hash|bytes).{0,100}PASS/i.test(entry.text) && !/Verdict:\s*FAIL/i.test(entry.text)).map((entry) => entry.file);
      const g14CrlfIndependentFailFiles = g14CrlfIndependentReviewEntries.filter((entry) => /Verdict:\s*FAIL|independent.{0,100}FAIL|exact-(?:hash|bytes).{0,100}FAIL/i.test(entry.text)).map((entry) => entry.file);
      const g14DerivationSource = readFileAt(ref, 'lib/rc-g24-g14-applicability.ts') || '';
      const g14CrlfRepairLanded = g14DerivationSource.includes('CR byte') && /indexOf\(13\)|charCodeAt\([^)]*\)\s*===\s*13|\r/.test(g14DerivationSource);
      if (g14CrlfCorrectiveExact) positive('validation-g14-derivation-crlf-refusal-corrective-batch-input-published', 'QA published a hash-bound LF-only batch corrective for HV-3: refuse-on-CR before hashing/parsing, exact byte-offset attribution, host-independent canonical fixture materialization, lib and CLI negative controls, 56/56 focused tests on the same CRLF Windows host, typecheck/lint PASS, and byte-exact non-regression from canonical LF inputs', {
        proposal: g14CrlfCorrectiveProposalPath,
        validation: g14CrlfCorrectiveValidationPath,
        patchSha256: g14CrlfCorrectivePatchSha,
        boundary: g14CrlfIndependentPassFiles.length ? 'implementer batch input plus independent non-implementer PASS; nothing product-side landed, no freeze bypass, and no batch-owner authorization' : 'implementer batch input only; nothing product-side landed, no freeze bypass, no independent review, and no batch-owner authorization'
      });
      if (g14CrlfCorrectiveExact && g14CrlfIndependentPassFiles.length) positive('validation-g14-derivation-crlf-refusal-independent-pass-published', 'Release Tester independently reviewed the exact HV-3 CRLF-refusal corrective patch and PASSed it: patch integrity/LF/applicability verified, canonical-input byte-exact non-regression reproduced, eg-meta/canon CR refusals exactly attributed, CLI negative control PASS, positive CLI non-regression PASS, and refuse-over-normalize endorsed', {
        reviewFiles: g14CrlfIndependentPassFiles,
        patchSha256: g14CrlfCorrectivePatchSha,
        boundary: 'independent review positive only; the repair remains unlanded batch input and does not itself cure the integration-tip host-dependent control surface'
      });
      if (g14CrlfCorrectiveExact && g14CrlfIndependentFailFiles.length) upsertFinding({
        id: 'AW-VALIDATION-G14-CRLF-CORRECTIVE-INDEPENDENT-REVIEW-FAILED',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'independent review FAILs the G14 CRLF-refusal corrective batch input',
        owner: 'QA / batch owner / validation machinery owner', refs: { integration: ref },
        evidence: { patchSha256: g14CrlfCorrectivePatchSha, failFiles: g14CrlfIndependentFailFiles, passFiles: g14CrlfIndependentPassFiles },
        recommendedAction: 'Do not batch-land the corrective. Repair the independently reproduced defect and obtain fresh exact-bytes review.'
      });
      if (g14CrlfCorrectiveExact && !g14CrlfRepairLanded) upsertFinding({
        id: 'AW-VALIDATION-G14-DERIVATION-CRLF-HOST-DEPENDENT-CONTROL-SURFACE',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
        title: 'RT-G24V-01 positive controls are host-dependent because G14 derivation hashes checkout bytes without CR refusal',
        owner: 'QA / batch owner / Release Tester / validation machinery owner', refs: { integration: ref },
        evidence: {
          audit: 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md',
          correctiveProposal: g14CrlfCorrectiveProposalPath,
          machineValidation: g14CrlfCorrectiveValidationPath,
          empiricalBaseline: 'on Windows autocrlf=true, pristine-HEAD positive CLI controls are red because rederivation hashes CRLF checkout bytes; the emitted error misattributes the failure as stale/drifted/substituted input while Linux CI remains green',
          correctivePatchSha256: g14CrlfCorrectivePatchSha,
          independentPassFiles: g14CrlfIndependentPassFiles,
          independentFailFiles: g14CrlfIndependentFailFiles,
          repairLandedAtIntegration: false,
          boundary: 'fail-closed integrity/availability defect rather than evidence of a false PASS; QA batch input is implementer validation only'
        },
        recommendedAction: 'Obtain independent exact-bytes review of the refuse-on-CR corrective, then route it through the authorized batch/CTO path. Until landed, operators must use canonical blob bytes or autocrlf=input hardened checkouts and must not interpret the misattributed stale/drifted error as fixture corruption.'
      });
      if (g14CrlfCorrectiveExact && g14CrlfRepairLanded) positive('validation-g14-derivation-crlf-refusal-repair-landed', 'G14 derivation now refuses CR-contaminated input bytes before hashing/parsing at the integration ref, converting host-checkout provenance contamination into explicit operator error', {
        source: 'lib/rc-g24-g14-applicability.ts',
        patchSha256: g14CrlfCorrectivePatchSha,
        independentPassFiles: g14CrlfIndependentPassFiles,
        boundary: 'source-shape detection only; scanner separately tracks independent review and lawful batch provenance'
      });
      const ctoRun1AdjudicationPath = 'lane-evidence/cto/binding-run1-findings-adjudication-2026-12-18.md';
      const ctoRun1Adjudication = readFileAt(ref, ctoRun1AdjudicationPath) || '';
      const ctoRun1AdjudicationExact = ctoRun1Adjudication.includes('A1 — R24-G12 x23') && ctoRun1Adjudication.includes('findings STAND') && ctoRun1Adjudication.includes('reproduction-attribution doctrine') && ctoRun1Adjudication.includes('A2 — R24-ASSERTIONS x13') && ctoRun1Adjudication.includes('non-waivable') && ctoRun1Adjudication.includes('A3 — R24-DB x1') && ctoRun1Adjudication.includes('omission-form quarantine records') && ctoRun1Adjudication.includes('A4 — run-2 authorization: CONDITIONALLY AUTHORIZED');
      if (bindingRunCompleteExact && ctoRun1AdjudicationExact) positive('binding-run1-a1-a3-cto-adjudication-run2-conditional-authorization', 'CTO adjudicated binding run-1 A1/A2/A3 without waiving negative evidence: all 23 G12 capture findings stand as unhardened-machinery evidence-procedure deficiencies with reproduction as the attribution test, all 13 G14 assertion findings stand as non-waivable operator-procedure deficiencies, and the DB disposal shape is an emission defect with omission-form quarantine canon required; run-2 is conditionally authorized only after exact-byte launcher re-review PASS, process prerequisites, autocrlf machine witness, and pre-start hash listing', {
        ruling: ctoRun1AdjudicationPath,
        closes: ['readiness register A1', 'readiness register A2', 'readiness register A3', 'readiness register A4 doctrine'],
        boundary: 'conditional authorization is self-executing rather than open-ended; it does not satisfy B1 re-review, direct-landing adjudication, dress rehearsal, or execution-time independent verification'
      });
      const validatorDispositionFiles = listFilesAt(ref, 'lane-evidence').filter((file) => {
        if (!file.startsWith('lane-evidence/cto/') || /heartbeats?\.md$/.test(file)) return false;
        const text = readFileAt(ref, file) || '';
        return (text.includes('2b470085') || text.includes('binding-rc-run-2b470085')) && /R24-(?:G12|ASSERTIONS|CI-GATE|HARNESS|DB|RECORDS)/.test(text) && /disposition|adjudicat|accepted|repair|waive|known-open/i.test(text);
      });
      const validatorDispositionTexts = validatorDispositionFiles.map((file) => readFileAt(ref, file) || '');
      const validatorFamiliesNeedingDisposition = ['R24-G12', 'R24-ASSERTIONS', 'R24-CI-GATE', 'R24-HARNESS', 'R24-DB', 'R24-RECORDS'];
      const ctoRun1CoveredFamilies = ctoRun1AdjudicationExact ? ['R24-G12', 'R24-ASSERTIONS', 'R24-DB'] : [];
      const ctoCig004CoveredFamilies = ctoCig004GateDefectPremise ? ['R24-CI-GATE'] : [];
      const validatorFamiliesCovered = Array.from(new Set([...validatorFamiliesNeedingDisposition.filter((family) => validatorDispositionTexts.some((text) => text.includes(family))), ...ctoRun1CoveredFamilies, ...ctoCig004CoveredFamilies]));
      if (bindingRunCompleteExact && validatorFamiliesCovered.length < validatorFamiliesNeedingDisposition.length) upsertFinding({
        id: 'AW-RC-BINDING-RUN-VALIDATOR-FAIL-DISPOSITIONS-PENDING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
        title: 'first binding RC run completed with validator FAIL (49 findings); family-level dispositions are not yet independently published',
        owner: 'CTO / Release Tester / Atlas / affected validation lane owners', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          closure: bindingClosurePath,
          rollupValidation: rollupValidationPath,
          failedFamilies: rollupFailedFamilies,
          executorMapping: {
            g12: '23 request-id correlation/boundary-wording findings claimed to match known-open G12 capture-decisions adjudication',
            assertions: '13 EG g14_cross_reference absences claimed to match known-open probe-surface applicability adjudication',
            ciGate: '4 CIG-004 chain-coverage findings already escalated and materially adjudicated pin-immaterial, with factual merge-bubble contradiction still open',
            harness: '7 harness pin/hash-listing contract gaps marked by Atlas as new machinery-analysis items',
            db: 'disposal.destroyedAt malformed despite doctrine-correct quarantine',
            records: 'UAT-G14 timestamp shape'
          },
          coveredFamilies: validatorFamiliesCovered,
          ctoRun1Adjudication: ctoRun1AdjudicationExact ? ctoRun1AdjudicationPath : null,
          ctoCig004MaterialityRuling: ctoCig004GateDefectPremise ? ctoCig004RulingPath : null,
          remainingAfterCtoRun1Ruling: validatorFamiliesNeedingDisposition.filter((family) => !validatorFamiliesCovered.includes(family)),
          dispositionFiles: validatorDispositionFiles,
          partialFamilyInputs: rtG14BindingAnalysisExact ? { R24_ASSERTIONS: 'lane-evidence/release-tester/g14-control-binding-run1-analysis-2026-12-18.md empirically classifies all 13 assertion findings as designed missing-probe residue with zero false positives; CTO/family disposition still required' } : {},
          whyItMatters: 'the run proves machinery end-to-end but cannot be certification evidence while any validator family is silently waived, executor-self-mapped, or left unclassified as known-open versus new defect'
        },
        recommendedAction: 'CTO/owning lanes must publish exact family-by-family dispositions bound to run 2b470085 and the immutable package hashes: known-open adjudication, validator-contract defect, machinery defect, or product defect. Do not rerun-and-forget; preserve this failed package as the baseline evidence and prohibit certification claims until the dispositions plus any required independent review are complete.'
      });
      const emitterPresent = Boolean(emitterSource && emitterSource.includes('environment-attestation') && emitterSource.includes('loopback-only') && emitterSource.includes('exact-pin evidence only'));
      const emitterControlLabelGap = emitterControlsSource.includes('EA-C2') && !emitterControlsSource.includes("check('EA-C2");
      const emitterDirtyInBinding = Boolean((harnessProvenance?.checkout?.dirtyFilesAtMemberProduction || []).some((file) => String(file).includes(emitterPath)));
      const emitterReferenceFiles = emitterSha256 ? Array.from(new Set(gitGrepAt(ref, emitterSha256.slice(0, 16), ['lane-evidence']).map((line) => {
        const match = line.match(/^[^:]+:([^:]+):\d+:/);
        return match ? match[1] : null;
      }).filter(Boolean))) : [];
      const emitterReviewFiles = emitterReferenceFiles.filter((file) => !file.startsWith('lane-evidence/atlas/') && !file.startsWith('lane-evidence/anomaly-watcher/') && !/heartbeats?\.md$/.test(file));
      const emitterIndependentPassFiles = emitterReviewFiles.filter((file) => /(?:\*\*Verdict:|##\s*Verdict)[\s\S]{0,120}\bPASS\b/i.test(readFileAt(ref, file) || '') && /environment-attestation|emitter/i.test(readFileAt(ref, file) || ''));
      const emitterIndependentFailFiles = emitterReviewFiles.filter((file) => /(?:\*\*Verdict:|##\s*Verdict)[\s\S]{0,120}\bFAIL\b/i.test(readFileAt(ref, file) || '') && /environment-attestation|emitter/i.test(readFileAt(ref, file) || ''));
      const emitterIndependentPassLanes = Array.from(new Set(emitterIndependentPassFiles.map((file) => file.split('/')[1] || file)));
      const securityEmitterReview = readFileAt(ref, 'lane-evidence/security-reviewer/env-attestation-emitter-review-2026-12-18.md') || '';
      const securityEmitterFirstPassExact = emitterIndependentPassFiles.includes('lane-evidence/security-reviewer/env-attestation-emitter-review-2026-12-18.md') && securityEmitterReview.includes('Verdict: PASS') && securityEmitterReview.includes('exact-one-anchored-process') && securityEmitterReview.includes('One of two required independent reviews; the second seat is open');
      const emitterProcedureDispositionFiles = ctoDocs.filter((doc) => /environment-attestation|emit-environment|mid-run machinery|dirty binding checkout/i.test(doc.text) && /disposition|adjudicat|ratif|classif|authoriz/i.test(doc.text)).map((doc) => doc.file);
      const environmentAttestationMachineShaped = Boolean(environmentAttestation && environmentAttestation.commitSha === batchV2LandedMergeSha && environmentAttestation.baseUrl === 'http://127.0.0.1:3110' && environmentAttestation.readinessStatus === 200 && environmentAttestation.negativeStartupProbesPassed === true && environmentAttestation.fieldProvenance && environmentAttestation.sourceEvidence?.deploymentAttestationSha256);
      if (emitterPresent && environmentAttestationMachineShaped) positive('validation-environment-attestation-emitter-machine-shaped-published', 'Atlas published a machine-oriented environment-attestation emitter and the run artifact carries the required contract keys with exact-pin enforcement, loopback URL, live readiness, process-start provenance, controlled-credential transcription, and source-attestation hash binding', {
        emitter: emitterPath,
        emitterSha256,
        artifact: environmentAttestationPath,
        boundary: 'shape/provenance positive only; mid-run procedure, second independent review, harness hash-listing, and validator findings remain governed separately'
      });
      const arielAttestationContractVerification = readFileAt(ref, 'lane-evidence/ariel/attestation-contract-verification/VERDICT.md') || '';
      const arielAttestationContractExact = arielAttestationContractVerification.includes('Result: 9/9 PASS') && arielAttestationContractVerification.includes('controlledCredentialsPresent') && arielAttestationContractVerification.includes('negativeStartupProbesPassed true') && arielAttestationContractVerification.includes('contract-shape conformance only');
      if (bindingRunCompleteExact && arielAttestationContractExact) positive('environment-attestation-run1-output-contract-independent-verified', 'Ariel independently verified the run-1 environment-attestation output artifact against the exact pin producer/consumer contract shape 9/9, including loopback baseUrl, honest Windows platform, readiness 200, controlled credentials false, negative-probe flag true, exact pin commit, and zero placeholder sentinels', {
        verification: 'lane-evidence/ariel/attestation-contract-verification/VERDICT.md',
        artifact: environmentAttestationPath,
        boundary: 'output contract-shape conformance only; it does not validate emitter implementation truth, process/listener ownership, same-run negative-probe execution, or the unresolved Arman FAIL/review conflict'
      });
      if (securityEmitterFirstPassExact) positive('validation-environment-attestation-emitter-first-independent-pass', 'security-reviewer performed the first exact independent emitter review and PASSed fail-closed pin/loopback/process-anchoring/credential-transcription design with no shell injection surface, while explicitly leaving the second required review seat open and separating the mid-run procedural adjudication', {
        review: 'lane-evidence/security-reviewer/env-attestation-emitter-review-2026-12-18.md',
        emitterSha256,
        boundary: 'one of two required independent reviews only; PASS covers emitter machinery soundness, not the procedure violation created by mid-run introduction and not certification of run 2b470085'
      });
      const armanEmitterSecondReviewPath = 'lane-evidence/arman/environment-attestation-emitter-second-lane-review-2026-12-18.md';
      const armanEmitterSecondReview = readFileAt(ref, armanEmitterSecondReviewPath) || '';
      const armanEmitterSecondFailExact = emitterIndependentFailFiles.includes(armanEmitterSecondReviewPath) && armanEmitterSecondReview.includes('EA-A1') && armanEmitterSecondReview.includes('EA-A3') && armanEmitterSecondReview.includes('forged source artifact accepted') && armanEmitterSecondReview.includes('negativeStartupProbesPassed') && armanEmitterSecondReview.includes('overwrite');
      if (armanEmitterSecondFailExact) positive('validation-environment-attestation-emitter-second-review-adversarial-nonvacuous', 'Arman’s second independent emitter review is non-vacuous adversarial evidence: it reproduced forged-source acceptance and overwrite behavior against the live server, identified missing same-run negative-probe execution evidence and cross-process evidence transplantation, and published exact input/output/log hashes', {
        review: armanEmitterSecondReviewPath,
        emitterSha256,
        boundary: 'detection-quality positive only; the review is a FAIL for binding reliance and leaves the emitter unavailable as certification machinery until repaired and re-reviewed'
      });
      const serverLauncherPath = 'lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs';
      const serverLauncherSource = readFileAt(ref, serverLauncherPath) || '';
      const emitterV2RepairCandidate = emitterSource.includes('v2 — launcher-architecture redesign closing arman EA-A1..A6') && emitterSource.includes('atomic and never overwrites') && emitterSource.includes('--git must be an absolute executable path') && serverLauncherSource.includes('server-launcher-attestation') && emitterControlsSource.includes('EA-C10') && emitterControlsSource.includes('overwrite');
      if (bindingRunCompleteExact && emitterV2RepairCandidate) positive('environment-attestation-emitter-v2-repair-candidate-machine-shaped', 'Atlas published a machine-shaped emitter/server-launcher v2 repair candidate explicitly mapped to Arman EA-A1..A6: same-run probe transcription, construction-direct spawn-env evidence, strict source validation, atomic no-overwrite emission, live pid/port corroboration, explicit git provenance, and EA-C1..C10 controls', {
        emitter: emitterPath,
        launcher: serverLauncherPath,
        runUsedEmitterSha256,
        canonicalTipEmitterSha256,
        boundary: 'implementer repair candidate only; direct landing is unadjudicated, controls are self-reported until independently reproduced, and prior FAIL/review conflict remains controlling pending re-review and CTO disposition'
      });
      const armanParallelEmitterValidationPath = 'lane-evidence/arman/environment-attestation-emitter-repair-verification-2026-12-18.md';
      const armanParallelEmitterValidation = readFileAt(ref, armanParallelEmitterValidationPath) || '';
      const armanParallelValidationExact = armanParallelEmitterValidation.includes('Historical scoped validation PASS for a parallel repair candidate') && armanParallelEmitterValidation.includes('SUPERSEDED') && armanParallelEmitterValidation.includes('28/28 positive controls') && armanParallelEmitterValidation.includes('does not own a loopback listener') && armanParallelEmitterValidation.includes('correct next object of review is Atlas');
      if (bindingRunCompleteExact && armanParallelValidationExact) positive('environment-attestation-parallel-repair-adversarial-validation-nonvacuous', 'Arman published exact-hash parallel repair evidence that independently confirms the original emitter defect classes and demonstrates stronger hardening ideas: same-run negative probes, listener-ownership binding, explicit PowerShell/git provenance, 28 controls, live positive emission, and a live command-shaped decoy negative', {
        verification: armanParallelEmitterValidationPath,
        boundary: 'explicitly superseded parallel evidence and not a landing recommendation; it is not validation of Atlas 7d4d9516 launcher architecture, but its decoy/listener-ownership evidence is adversarial input to fresh review'
      });
      const v2ListenerOwnershipMachineryPresent = /owns? a loopback listener|listener ownership|Get-NetTCPConnection|netstat|OwningProcess/i.test(`${emitterSource}
${emitterControlsSource}
${serverLauncherSource}`);
      const v2ListenerOwnershipIndependentEvidence = listFilesAt(ref, 'lane-evidence').some((file) => {
        if (!file.endsWith('.md') || file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/') || file === armanParallelEmitterValidationPath) return false;
        const text = readFileAt(ref, file) || '';
        return /7d4d9516|server-launcher architecture/i.test(text) && /owns? a loopback listener|listener ownership/i.test(text) && /\bPASS\b/i.test(text) && !/SUPERSEDED|parallel repair candidate|not a landing recommendation/i.test(text);
      });
      const armanLauncherSecondReviewPath = 'lane-evidence/arman/freeze-server-launcher-second-lane-review-2026-12-18.md';
      const armanLauncherSecondReview = readFileAt(ref, armanLauncherSecondReviewPath) || '';
      const armanLauncherIdentityLaunderingReproduced = armanLauncherSecondReview.includes('FAIL for binding reliance') && armanLauncherSecondReview.includes('identityLaunderingReproduced: true') && armanLauncherSecondReview.includes('decoy pid `1064`') && armanLauncherSecondReview.includes('real loopback listener') && armanLauncherSecondReview.includes('forged-decoy-build');
      if (bindingRunCompleteExact && emitterV2RepairCandidate && armanLauncherIdentityLaunderingReproduced) positive('environment-attestation-v2-decoy-listener-negative-adversarially-reproduced', 'Arman second-lane review reproduced the exact listener-ownership laundering negative against Atlas emitter v2: a non-owner decoy carrying next/port tokens was accepted while readiness 200 came from a distinct real listener, producing a green contract-shaped artifact from forged launcher evidence', {
        review: armanLauncherSecondReviewPath,
        probe: 'lane-evidence/arman/arman-launcher-decoy-identity-probe-2026-12-18.mjs',
        result: 'lane-evidence/arman/arman-launcher-decoy-identity-probe-result-2026-12-18.json',
        boundary: 'this is strong adversarial negative evidence, not a machinery PASS; it confirms the repair requirement and independently validates the risk class'
      });
      if (bindingRunCompleteExact && emitterV2RepairCandidate && (armanLauncherIdentityLaunderingReproduced || !v2ListenerOwnershipIndependentEvidence)) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-V2-LISTENER-OWNERSHIP-UNPROVEN',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: armanLauncherIdentityLaunderingReproduced ? 'Atlas emitter/server-launcher v2 listener-ownership identity laundering is independently reproduced' : 'Atlas emitter/server-launcher v2 has no independently validated listener-ownership negative against command-line-shaped decoy processes',
        owner: 'Atlas / Arman / independent emitter reviewers / CTO certification-machinery governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          v2Commit: '7d4d9516e2adf26a76cea1c12195c183928268d4',
          armanSecondLaneReview: armanLauncherIdentityLaunderingReproduced ? armanLauncherSecondReviewPath : null,
          reproducedChain: armanLauncherIdentityLaunderingReproduced ? 'real 127.0.0.1:3110 listener pid 20764; decoy pid 1064 carried only next/--port token shape; emitter accepted the decoy, emitted rc=0 readiness 200, controlled=false, negativeProbes=true, and buildId forged-decoy-build from a forged launcher artifact' : null,
          parallelEvidence: armanParallelValidationExact ? armanParallelEmitterValidationPath : null,
          adversarialPrecedent: 'Arman’s superseded parallel candidate live-negative proves the laundering class: a decoy can carry a pinned next-start command-line shape while not owning the loopback listener, so command-line plus readiness evidence can describe two different realities',
          currentV2Shape: v2ListenerOwnershipMachineryPresent ? 'some listener-ownership machinery text is present, but no independent exact-canon validation is published' : 'scan finds no listener-ownership/Get-NetTCPConnection/netstat/OwningProcess machinery or decoy control in Atlas v2 emitter, launcher, or EA-C1..C10 controls; v2 checks live pid existence plus exact --port command-line token and probes readiness at the launcher-bound URL',
          exploitationBoundary: 'the launcher records the child pid mechanically, so this is narrower than the original operator-pid transplant; the residual requires post-spawn process substitution/PID reuse/compromised launcher or race conditions, but that is precisely the process-identity adversarial class the emitter is meant to bind',
          independentValidationFiles: armanLauncherIdentityLaunderingReproduced ? 'negative reproduction published; no listener-ownership PASS exists' : 'none found binding Atlas 7d4d9516/server-launcher architecture to a listener-ownership PASS; Arman’s prior artifact is explicitly superseded parallel evidence and not validation of the canon implementation'
        },
        recommendedAction: 'Before any run-2 reliance, repair and independently verify listener-ownership binding in the canon launcher/emitter path: the recorded serving pid must own the exact loopback host/port listener at emission time, the live command line must bind the pinned-repo Next production server and loopback hostname, and a command-shaped non-owner decoy must refuse with zero output. Also repair shallow probe-matrix validation, build-id transcription, controlled-absence consistency, ambient process-inspection executables, and non-atomic overwrite semantics identified in the same review.'
      });
      const rtEmitterReviewPath = 'lane-evidence/release-tester/environment-attestation-emitter-independent-review-2026-12-18.md';
      const rtEmitterReview = readFileAt(ref, rtEmitterReviewPath) || '';
      const rtEmitterReviewExact = rtEmitterReview.includes('Verdict: PASS with observations') && rtEmitterReview.includes('emitter may be relied on for binding re-run') && rtEmitterReview.includes('I did not re-execute positive controls') && rtEmitterReview.includes('I published the design input');
      const rtEmitterReviewExactBytesBound = Boolean(emitterSha256 && rtEmitterReview.includes(emitterSha256));
      const rtEmitterReviewAddressesArman = /arman|EA-A1|EA-A2|EA-A3|EA-A4|forged source/i.test(rtEmitterReview);
      const emitterReviewConflictCtoFiles = ctoDocs.filter((doc) => /environment-attestation|emitter/i.test(doc.text) && /release-tester|review conflict|PASS with observations|Arman/i.test(doc.text) && /disposition|adjudicat|ratif|resolve|override/i.test(doc.text)).map((doc) => doc.file);
      if (rtEmitterReviewExact) positive('environment-attestation-emitter-enforcement-chain-review-nonvacuous', 'Release Tester independently verified the downstream validator enforcement chain in pin-frozen product bytes: readinessStatus 200 and negativeStartupProbesPassed true are hard-required, so weak emitted artifacts are caught downstream', {
        review: rtEmitterReviewPath,
        boundary: 'useful static/enforcement-chain evidence only; the review is not exact-bytes bound to the emitter hash, does not re-execute controls, is authored by the design-input publisher, and does not address Arman’s adversarial FAIL'
      });
      if (bindingRunCompleteExact && emitterPresent && armanEmitterSecondFailExact && rtEmitterReviewExact && !rtEmitterReviewAddressesArman && !emitterReviewConflictCtoFiles.length) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-EMITTER-REVIEW-CONFLICT-UNRESOLVED',
        class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
        title: 'Release Tester PASS-with-observations conflicts with Arman’s adversarial emitter FAIL without addressing or binding the dissent',
        owner: 'CTO / Release Tester / Arman / Atlas certification-machinery governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          passReview: rtEmitterReviewPath,
          failReview: armanEmitterSecondReviewPath,
          emitterSha256,
          runUsedEmitterSha256,
          canonicalTipEmitterSha256,
          postFailV2RepairCandidate: typeof emitterV2RepairCandidate === 'boolean' ? emitterV2RepairCandidate : null,
          exactBytesBinding: rtEmitterReviewExactBytesBound ? 'PASS review includes the canonical emitter sha256' : 'PASS review identifies only path/line count and does not bind the exact canonical emitter sha256',
          reviewerIndependenceBoundary: 'Release Tester discloses authorship of the design input the implementation was measured against; this is weaker independence than a non-designer second-lane review even though implementation remains non-implementer reviewed',
          executionBoundary: 'PASS review explicitly did not re-execute positive controls; runtime evidence remains executor claim',
          unresolvedFailEvidence: 'Arman reproduced forged-source acceptance, non-atomic overwrite, evidence transplantation, missing same-run negative-probe execution, and incomplete process binding; the PASS review contains no Arman/EA-Ax reference or rebuttal',
          directConflict: 'PASS verdict says the emitter may be relied on for binding re-run subject to observations, while the adversarial FAIL says it is unavailable as certification machinery until repaired and re-reviewed',
          downstreamBoundary: 'the PASS review correctly verifies downstream validator enforcement of readinessStatus/negativeStartupProbesPassed, but downstream enforcement does not repair forged-source acceptance, overwrite semantics, evidence transplantation, or process-binding defects upstream'
        },
        recommendedAction: 'CTO must reconcile the review conflict explicitly before any emitter reliance. Treat Arman’s reproduced FAIL as controlling unless rebutted by exact-byte, live adversarial re-review; require emitter repair plus fresh dual independent PASS reviews that are exact-hash-bound, include runtime positive/negative controls, and disclose design-input authorship/independence boundaries.'
      });
      if (bindingRunCompleteExact && emitterPresent && armanEmitterSecondFailExact) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-EMITTER-FAILED-SECOND-REVIEW',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'second independent review FAILs the environment-attestation emitter for binding reliance: unsupported negative-probe truth, source/process identity transplant, forged-source acceptance, overwrite emission, and incomplete process binding',
        owner: 'Atlas / Arman / CTO certification-machinery governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          review: armanEmitterSecondReviewPath,
          emitter: emitterPath,
          emitterSha256,
          runUsedEmitterSha256,
          canonicalTipEmitterSha256,
          postFailV2RepairCandidate: typeof emitterV2RepairCandidate === 'boolean' ? emitterV2RepairCandidate : null,
          dissentPosture: 'security-reviewer first PASSed outer guards; Arman second review dissents with live/adversarial reproductions, so dual-PASS machinery acceptance is absent',
          reproducedDefects: {
            eaA1: 'negativeStartupProbesPassed true is derived from positive-attestation absence evidence; no same-run execution artifact for scripts/check-request-server-env.ts negative probes exists in the binding package',
            eaA2: 'controlled-credential evidence is transcribed from an ephemeral positive-attestation server at 127.0.0.1:62177/pid29848 into fields consumed as if they described the binding server at 127.0.0.1:3110; null/unknown presence is converted to false',
            eaA3: 'minimal forged deployment artifact with no artifactType/schema/commit/build/readiness/source-hashes emitted rc=0 contract-shaped output; exact forged input/output/log hashes published',
            eaA4: 'plain writeFileSync overwrites a preexisting sentinel output rc=0; emission is neither atomic nor no-overwrite',
            eaA5: 'process identity query does not bind the measured next start process to the probed host/port',
            witnessSeparation: 'binding server start time postdates the shell APP_ENV witness, concretely demonstrating that shell witness and server-process environment are separate evidence channels'
          },
          actualRunBoundary: 'no claim that controlled credentials were actually present or APP_ENV was wrong; run 2b470085 already FAILed and nothing is presently certified by this emitter',
          validatorInteraction: 'this is a machinery defect overlapping the open R24-HARNESS family, not a reason to erase the honest validator FAIL'
        },
        recommendedAction: 'Do not rely on the emitter in any rerun or certification package. Repair before binding reliance: execute/require same-run negative-probe artifacts, validate deployment-attestation type/schema/commit/build/readiness/source hashes, bind evidence to the actual server process and exact port or fail closed, emit atomically with no-overwrite, use explicit git executable provenance or carry XW-G3 restriction, and add happy-path plus forged/missing/mismatched/null/overwrite positive controls. Require fresh dual independent PASS after repair.'
      });
      if (bindingRunCompleteExact && emitterPresent && emitterIndependentPassLanes.length === 1 && !emitterIndependentFailFiles.length) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-EMITTER-SECOND-REVIEW-PENDING',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
        title: 'environment-attestation emitter has first independent PASS but the required second independent review seat remains open',
        owner: 'independent validation reviewer / Atlas / CTO certification-machinery governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          emitter: emitterPath,
          emitterSha256,
          firstPassFiles: emitterIndependentPassFiles,
          firstPassLanes: emitterIndependentPassLanes,
          firstReviewBoundary: 'security-reviewer explicitly records one of two required reviews and leaves the second seat open',
          positiveControlGap: emitterControlLabelGap ? 'positive-controls prose claims EA-C2 missing-deployment-artifact refusal, but no EA-C2 check exists; the four executed checks are wrong-pin/malformed-pin/missing-args/non-loopback' : null,
          currentRelianceBoundary: 'run 2b470085 validator FAIL means no certification reliance currently attaches; this gate applies before future binding reliance'
        },
        recommendedAction: 'Obtain a second non-implementer exact-bytes/probe review before treating the emitter as settled certification machinery. The second review should specifically cover the EA-C2 positive-control labeling gap, missing-deployment-artifact refusal, process-start anchoring on Windows, and interaction with harness hash-listing doctrine.'
      });
      if (bindingRunCompleteExact && emitterPresent && emitterDirtyInBinding && !emitterProcedureDispositionFiles.length) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-EMITTER-MIDRUN-PROCEDURE-UNADJUDICATED',
        class: 'validation-evidence', severity: 'high', status: emitterIndependentFailFiles.length ? 'tracked-active-repair' : 'tracked-adjudication-required',
        title: 'mid-run introduction of environment-attestation emitter created a dirty binding checkout and still lacks CTO procedural disposition',
        owner: 'CTO / Atlas / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          emitter: emitterPath,
          emitterSha256,
          runUsedEmitterSha256,
          canonicalTipEmitterSha256,
          positiveControls: emitterControlsPath,
          artifact: environmentAttestationPath,
          provenance: harnessProvenancePath,
          midRunDirtyState: harnessProvenance?.checkout?.dirtyFilesAtMemberProduction || [],
          proceduralTimeline: 'Atlas escalated the missing producer at 09:49 UTC asking for CTO authorization/assignment, then committed the emitter directly at 09:54 UTC and used it in the same run; closure honestly requests independent review only after use',
          ctoProcedureDispositionFiles: emitterProcedureDispositionFiles,
          independentPassFiles: emitterIndependentPassFiles,
          independentFailFiles: emitterIndependentFailFiles,
          artifactLevelVerificationFiles: viktorBindingArtifactVerificationExact ? ['lane-evidence/viktor/resume-cycle-45-2026-12-18.md'] : [],
          securityReviewerObservation: securityEmitterFirstPassExact ? 'independent PASS explicitly separates emitter soundness from the procedural contamination and recommends that mid-run introduction become a validator-visible flagged condition' : null,
          validatorCorroboration: 'rollup validator itself emits 7 R24-HARNESS findings including no emitter hash-listed and harness pin/hash-listing contract gaps',
          whyItMatters: 'the emitter was not merely a measurement tool reading preexisting facts: it constructed a required certification artifact inside the binding checkout after checkoutCleanAtStart, changing evidence-production machinery mid-run. Honest disclosure and a FAIL verdict prevent present certification harm, but they do not create a general precedent for executor self-repair during binding execution'
        },
        recommendedAction: 'CTO must classify run 2b470085 as rehearsal/evidence-producing-attempt versus binding-usable under an explicit restriction and publish rerun doctrine: required machinery must be hash-listed before identity minting, mid-run machinery changes must void/restart or become validator-visible findings, and the exact scope of permissible lane-evidence machinery repair must be bounded. Emitter PASS reviews do not waive this procedural ruling.'
      });
      const alvaBindingIntegrity = readFileAt(ref, 'lane-evidence/alva/binding-run-artifact-integrity-verification-2026-12-18.md') || '';
      const angelBindingCorroboration = readFileAt(ref, 'lane-evidence/angel/binding-run1-corroboration-and-provenance-flag-2026-12-18.md') || '';
      const alvaBindingIntegrityExact = alvaBindingIntegrity.includes('16/16 entries') && alvaBindingIntegrity.includes('2/48 MISMATCH') && alvaBindingIntegrity.includes('no entry or provenance field machine-witnesses') && alvaBindingIntegrity.includes('artifact machine-integrity independent verification');
      const angelProvenanceFlagExact = angelBindingCorroboration.includes('zero autocrlf mentions') && angelBindingCorroboration.includes('restriction’s verification requirement is unmet') && angelBindingCorroboration.includes('counterfactual PASS scenario');
      const viktorCycle46Verification = readFileAt(ref, 'lane-evidence/viktor/resume-cycle-46-2026-12-18.md') || '';
      const viktorCycle46VerificationExact = viktorCycle46Verification.includes('atlas correction CONFIRMED') && viktorCycle46Verification.includes('zero real drift') && viktorCycle46Verification.includes('Windows provenance gap') && viktorCycle46Verification.includes('too generous on the machine-witness axis');
      if (alvaBindingIntegrityExact && angelProvenanceFlagExact) positive('binding-run-compromised-axes-independent-corroboration-nonvacuous', 'Alva and Angel independently corroborated both sound artifact internals and the compromised evidence-environment axes: journal chain 16/16 PASS, pin/freshness binding exact, an initial 2/48 harness-byte mismatch signal, dirty mid-run emitter, and no machine autocrlf witness on a Windows-produced package', {
        alva: 'lane-evidence/alva/binding-run-artifact-integrity-verification-2026-12-18.md',
        angel: 'lane-evidence/angel/binding-run1-corroboration-and-provenance-flag-2026-12-18.md',
        boundary: 'process positive: the corroboration strengthens anomaly detection; it does not make the underlying provenance/harness defects acceptable; the initial 2/48 mismatch portion has been narrowed by multi-lane exact-byte correction as a CRLF measurement artifact; only the disclosed mid-run emitter remains as genuine harness drift'
      });
      const freezeJournalPath = `${bindingPackageRoot}/freeze-journal.json`;
      const freezeJournalText = readFileAt(ref, freezeJournalPath) || '';
      const windowsProducedPackage = /C:\/Users\/|\.exe/i.test(harnessProvenanceText);
      const autocrlfMachineWitnessPresent = /autocrlf/i.test(freezeJournalText) || /autocrlf/i.test(harnessProvenanceText);
      if (bindingRunCompleteExact && windowsProducedPackage && !autocrlfMachineWitnessPresent) upsertFinding({
        id: 'AW-RC-BINDING-AUTOCRLF-MACHINE-WITNESS-MISSING',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'Windows-produced binding package lacks the pin-mandatory machine witness of core.autocrlf=input enforcement',
        owner: 'Atlas / Arman / CTO certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          freezeJournal: freezeJournalPath,
          harnessProvenance: harnessProvenancePath,
          windowsEvidence: 'toolProvenance.psql.path is a C:/Users/...psql.exe path, so the outputs were Windows-produced',
          machineWitnessAbsence: 'independent grep-level measurements find zero autocrlf mentions in freeze-journal.json and harness-provenance.json; narrative closure assertions are not the execution-record machine witness required by the pin restriction',
          independentCorroboration: {
            alva: alvaBindingIntegrityExact ? 'lane-evidence/alva/binding-run-artifact-integrity-verification-2026-12-18.md' : null,
            angel: angelProvenanceFlagExact ? 'lane-evidence/angel/binding-run1-corroboration-and-provenance-flag-2026-12-18.md' : null,
            viktor: viktorCycle46VerificationExact ? 'lane-evidence/viktor/resume-cycle-46-2026-12-18.md independently confirms the CRLF measurement-artifact correction and the machine-witness gap' : null
          },
          boundedCurrentImpact: 'the run already FAILed validation, so this gap is presently non-certifying; in a counterfactual PASS it would have been certification-affecting'
        },
        recommendedAction: 'Before any rerun, emit a machine-produced autocrlf/core.eol/exact-byte witness into the journal or provenance from the harness itself, with positive/negative controls. Do not accept operator narrative as the execution-record verification required by the pin restriction.'
      });
      const atlasHarnessDriftCorrection = readFileAt(ref, 'lane-evidence/atlas/harness-drift-measurement-correction-2026-12-18.md') || '';
      const atlasHarnessDriftCorrectionExact = atlasHarnessDriftCorrection.includes('zero harness drift in these files') && atlasHarnessDriftCorrection.includes('191733a1e520') && atlasHarnessDriftCorrection.includes('1875d1d4f635') && atlasHarnessDriftCorrection.includes('CRLF measurement artifact');
      if (atlasHarnessDriftCorrectionExact) positive('binding-harness-drift-measurement-correction-exact-bytes', 'Atlas published an exact-byte correction narrowing the apparent 2/48 harness drift: gen-freeze-env.sh and positive-controls-env-gen.sh run-used hashes are identical to canonical pin blobs, while the mismatch signal is explained by CRLF-mutated shared-lane working trees', {
        correction: 'lane-evidence/atlas/harness-drift-measurement-correction-2026-12-18.md',
        boundary: 'executor correction with exact hashes; independent confirmation is tracked separately. The genuine mid-run emitter introduction, autocrlf machine-witness gap, and R24-HARNESS hash-listing findings remain open'
      });
      if (viktorCycle46VerificationExact) positive('binding-harness-correction-independent-verification-and-crlf-self-correction', 'Viktor independently confirmed Atlas’s exact-byte harness-drift correction and corrected his own prior CRLF-provenance PASS: canonical pin blobs match, genuine drift is only the disclosed mid-run emitter, while the autocrlf machine-witness gap remains real', {
        verification: 'lane-evidence/viktor/resume-cycle-46-2026-12-18.md',
        boundary: 'independent measurement confirmation; it does not close harness hash-listing, emitter repair, or the machine-witness prerequisite'
      });
      const alvaHarnessErratum = readFileAt(ref, 'lane-evidence/alva/erratum-binding-artifact-verification-drift-axis-2026-12-18.md') || '';
      const angelHarnessAmendment = readFileAt(ref, 'lane-evidence/angel/binding-run1-corroboration-amendment-2026-12-18.md') || '';
      const alvaHarnessErratumExact = alvaHarnessErratum.includes('48/48 harness files hash-identical') && alvaHarnessErratum.includes('git cat-file blob') && alvaHarnessErratum.includes('Windows provenance FLAG stands') && alvaHarnessErratum.includes('measurement artifact was mine');
      const angelHarnessAmendmentExact = angelHarnessAmendment.includes('drift axis is narrowed to exactly one genuine event') && angelHarnessAmendment.includes('three independent signals') && angelHarnessAmendment.includes('provenance-restriction FLAG stands in full') && angelHarnessAmendment.includes('measurement-layer contamination');
      if (atlasHarnessDriftCorrectionExact && viktorCycle46VerificationExact && alvaHarnessErratumExact && angelHarnessAmendmentExact) positive('binding-crlf-measurement-correction-multi-lane-nonvacuous', 'Atlas, Viktor, Alva, and Angel converged by additive correction: the apparent 2/48 harness drift was a CRLF working-tree measurement artifact, canonical pin blob bytes match 48/48, and the only genuine harness drift is the disclosed mid-run emitter while the provenance/autocrlf restriction remains open', {
        atlas: 'lane-evidence/atlas/harness-drift-measurement-correction-2026-12-18.md',
        viktor: 'lane-evidence/viktor/resume-cycle-46-2026-12-18.md',
        alva: 'lane-evidence/alva/erratum-binding-artifact-verification-drift-axis-2026-12-18.md',
        angel: 'lane-evidence/angel/binding-run1-corroboration-amendment-2026-12-18.md',
        boundary: 'process-positive correction only; it narrows but does not close harness-contract pinning, emitter repair, autocrlf machine-witness, or rerun requirements'
      });
      if (bindingRunCompleteExact && rollupFailedFamilies['R24-HARNESS'] && alvaBindingIntegrityExact) upsertFinding({
        id: 'AW-RC-BINDING-HARNESS-CONTRACT-PINNING-REPAIR-REQUIRED',
        class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
        title: 'binding harness contract was not immutably pinned/hash-listed before execution; mid-run emitter introduction and validator fail-closed findings confirm the repair requirement',
        owner: 'Atlas / Release Tester / CTO certification-machinery governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          validatorHarnessFindingCount: rollupFailedFamilies['R24-HARNESS'],
          initialAlvaMeasurement: '46/48 provenance-inventoried harness files initially appeared to match current canon; gen-freeze-env.sh and positive-controls-env-gen.sh mismatched, while emit-environment-attestation.mjs is recorded dirty/untracked at member production',
          measurementCorrection: atlasHarnessDriftCorrectionExact ? `lane-evidence/atlas/harness-drift-measurement-correction-2026-12-18.md narrows the 2/48 file mismatch to a CRLF measurement artifact: both run-used file hashes equal canonical pin blobs; the one genuine drift event is the disclosed mid-run emitter${viktorCycle46VerificationExact ? '; Viktor cycle-46 independently confirms the correction' : ''}` : 'measurement-correction artifact absent',
          validatorFindingClasses: 'no contributing driver hash-listed, no emitter hash-listed, core harness file pin missing, UAT contract file pin missing',
          closureDisclosure: 'Atlas honestly marks R24-HARNESS as new machinery-analysis items and asks whether the mid-run emitter is implicated',
          rerunRequirement: 'harness contract pinned/hash-listed before execution with fail-closed drift detection'
        },
        recommendedAction: 'Treat harness-contract pinning as a prerequisite repair for any rerun, not as a narrative disposition of the 49 findings. Publish the exact hash-bound harness manifest before identity minting, verify all contributing drivers/emitters/contracts against it, and make any drift a validator-visible fail-closed condition.'
      });
      const assemblerHarnessPath = 'lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs';
      const assemblerHarnessSource = readFileAt(ref, assemblerHarnessPath) || '';
      const rollupAssemblerSource = readFileAt(ref, 'scripts/assemble-rc-g24-uat-rollup.mjs') || '';
      const environmentFixtureFabricatorPresent = assemblerHarnessSource.includes("case 'environment-attestation.json':") && assemblerHarnessSource.includes('fixtureNonBinding') && assemblerHarnessSource.includes('negativeStartupProbesPassed: false');
      const downstreamFixtureMarkerEnforced = rollupAssemblerSource.includes('fixtureNonBinding') || rollupAssemblerSource.includes('FIXTURE-nonbinding');
      const hallucinationSweepPublished = listFilesAt(ref, 'lane-evidence').some((file) => !file.startsWith('lane-evidence/anomaly-watcher/') && /hallucinat|fixture/i.test(file) && /sweep|inventory|complete/i.test(readFileAt(ref, file) || '') && /environment-attestation/i.test(readFileAt(ref, file) || ''));
      if (bindingRunCompleteExact && environmentFixtureFabricatorPresent && (!downstreamFixtureMarkerEnforced || !hallucinationSweepPublished)) upsertFinding({
        id: 'AW-RC-ENVIRONMENT-ATTESTATION-FIXTURE-FABRICATOR-UNGUARDED',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
        title: 'environment-attestation fixture fabricator remains structurally consumable: downstream assembler does not enforce fixtureNonBinding markers and the hallucination-class sweep is unpublished',
        owner: 'Atlas / Release Tester / CTO certification-machinery governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          fabricator: assemblerHarnessPath,
          consumer: 'scripts/assemble-rc-g24-uat-rollup.mjs',
          fabricatorShape: 'fixture mode emits environment-attestation.json in the exact consumer-expected key shape with readinessStatus 0/negativeStartupProbesPassed false plus fixtureNonBinding labels',
          downstreamEnforcement: downstreamFixtureMarkerEnforced ? 'fixture marker is referenced downstream' : 'no fixtureNonBinding/FIXTURE-nonbinding enforcement exists in the product rollup assembler; the labels are not propagated into servingEnvironment',
          actualRunBoundary: 'run 2b470085 failed closed because no real environment-attestation producer existed; this finding is about the remaining rehearsal/binding substitution channel, not about the actual emitted artifact',
          sweepPublished: hallucinationSweepPublished,
          qaAudit: qaFixtureHallucinationAuditExact ? 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md' : null,
          independentSignificance: angelProvenanceFlagExact ? 'Angel identifies the hallucinated fixture as empirical proof that rehearsal evidence contained fabricated artifact shapes and calls for a fast-follow sweep of the class' : null
        },
        recommendedAction: 'Before any further binding reliance, mechanically sweep historical rehearsal evidence for environment-attestation hallucinations and other fabricated fixture shapes, and close the substitution channel: either the assembler/validator must hard-fail on fixtureNonBinding/FIXTURE-nonbinding markers or the harness must refuse fixture mode on binding paths with positive controls. Product-script changes remain governed by freeze/batch doctrine.'
      });
      const avatarPortalVerificationPath = 'lane-evidence/avatar/trigger6-portal-binding-verification.md';
      const avatarPortalVerification = readFileAt(ref, avatarPortalVerificationPath) || '';
      const avatarPortalVerificationExact = avatarPortalVerification.includes('Correct fail-closed access boundary') && /(?:C|c)ontractor-session portal journeys/.test(avatarPortalVerification) && avatarPortalVerification.includes('no binding-environment captures') && avatarPortalVerification.includes('eg-probe_portal.png');
      if (bindingRunCompleteExact && avatarPortalVerificationExact) positive('trigger6-portal-management-boundary-binding-verification-nonvacuous', 'Avatar independently recomputed the portal capture hash and visually verified the binding-environment management-session access boundary: correct fail-closed copy, no synthetic-estate leakage, and no rehearsal-substitution claim', {
        verification: avatarPortalVerificationPath,
        artifactSha256: '232c86fc0dcb88958b8823aaee94e3553e3b1205d5fa9885588853f418e4e288',
        boundary: 'portal management-boundary scope only; contractor-session portal journeys remain uncovered'
      });
      if (bindingRunCompleteExact && avatarPortalVerificationExact) upsertFinding({
        id: 'AW-RC-PORTAL-CONTRACTOR-JOURNEY-BINDING-COVERAGE-GAP',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
        title: 'binding run portal evidence covers only the management-session boundary probe; contractor-session portal journeys have no binding-environment captures',
        owner: 'Avatar / Atlas / CTO certification scope governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          verification: avatarPortalVerificationPath,
          covered: 'management session portal access-boundary fail-closed rendering',
          missingJourneys: ['/portal/agreements completion-progress including the 230%-fix surface', 'election signing', 'settlement viewing', 'dispute submission'],
          rerunOptions: 'either add contractor-session portal probes to the binding UAT probe set or explicitly accept lane-executed post-pin portal e2e as the portal-journey evidence layer with provenance labeled under rehearsal-substitution doctrine',
          currentBoundary: 'Avatar does not claim this is a product defect; it is a certification-scope/provenance adjudication input'
        },
        recommendedAction: 'CTO/Atlas must decide the portal evidence-layer scope before rerun acceptance. Do not let the correct management-boundary capture be inflated into contractor-journey portal coverage.'
      });
      const avatarPortalCommitResult = git(['log', '-1', '--format=%cI', ref, '--', avatarPortalVerificationPath], { allowFailure: true });
      const avatarPortalCommitTime = avatarPortalCommitResult.ok ? avatarPortalCommitResult.stdout.trim() : '';
      const avatarDeclaredTimeMatch = avatarPortalVerification.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})Z/m);
      const avatarDeclaredTime = avatarDeclaredTimeMatch ? `${avatarDeclaredTimeMatch[1]}T${avatarDeclaredTimeMatch[2]}:00Z` : '';
      const avatarFutureSkewMinutes = avatarDeclaredTime && avatarPortalCommitTime ? (Date.parse(avatarDeclaredTime) - Date.parse(avatarPortalCommitTime)) / 60000 : 0;
      if (avatarFutureSkewMinutes > 5) upsertFinding({
        id: 'AW-RC-TRIGGER6-PORTAL-FUTURE-DATED-DECLARATION',
        class: 'validation-evidence', severity: 'medium', status: 'active',
        title: 'trigger-6 portal verification declares a time significantly after the commit time of the artifact',
        owner: 'Avatar / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: { artifact: avatarPortalVerificationPath, declaredTime: avatarDeclaredTime, firstCommitTime: avatarPortalCommitTime, futureSkewMinutes: Math.round(avatarFutureSkewMinutes * 10) / 10, repeatedClass: 'same future-dated declaration pattern as pin-selection, binding-progress, CIG-004, and closure artifacts' },
        recommendedAction: 'Publish an additive timestamp erratum and use machine generatedAt/commit time as authoritative in certification evidence.'
      });
      if (qaFixtureHallucinationAuditExact) {
        const qaAuditPath = 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md';
        const qaCommitResult = git(['log', '-1', '--format=%cI', ref, '--', qaAuditPath], { allowFailure: true });
        const qaCommitTime = qaCommitResult.ok ? qaCommitResult.stdout.trim() : '';
        const qaDeclaredTimeMatch = qaFixtureHallucinationAudit.match(/\*\*Date:\*\*\s*(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}):\d{2}Z/);
        const qaDeclaredTime = qaDeclaredTimeMatch ? `${qaDeclaredTimeMatch[1]}T${qaDeclaredTimeMatch[2]}:00Z` : '';
        const qaFutureSkewMinutes = qaDeclaredTime && qaCommitTime ? (Date.parse(qaDeclaredTime) - Date.parse(qaCommitTime)) / 60000 : 0;
        if (qaFutureSkewMinutes > 5) upsertFinding({
          id: 'AW-RC-FIXTURE-AUDIT-FUTURE-DATED-DECLARATION',
          class: 'validation-evidence', severity: 'medium', status: 'active',
          title: 'fixture hallucination-vector audit declares a time significantly after the commit time of the artifact',
          owner: 'QA / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: { artifact: qaAuditPath, declaredTime: qaDeclaredTime, firstCommitTime: qaCommitTime, futureSkewMinutes: Math.round(qaFutureSkewMinutes * 10) / 10, repeatedClass: 'same future-dated declaration class independently summarized by data-analyst across Atlas/QA/Avatar artifacts' },
          recommendedAction: 'Publish an additive timestamp erratum and use machine generatedAt/commit time as authoritative in certification evidence.'
        });
      }
      const dataAnalystBindingSupplementPath = 'lane-evidence/data-analyst/binding-run1-closure-throughput-co-additive-supplement-2026-12-18.md';
      const dataAnalystBindingSupplement = readFileAt(ref, dataAnalystBindingSupplementPath) || '';
      const dataAnalystBindingSynthesisExact = dataAnalystBindingSupplement.includes('binding-run1-independent-verification-synthesis-2026-12-18T1032Z.json') && dataAnalystBindingSupplement.includes('Metric/coordination machinery has a freshness defect') && dataAnalystBindingSupplement.includes('binding runs 1+2 complete') && dataAnalystBindingSupplement.includes('nonexistent CTO artifact paths');
      if (bindingRunCompleteExact && dataAnalystBindingSynthesisExact) positive('binding-postclosure-independent-synthesis-nonvacuous', 'data-analyst published a hash-bound post-closure synthesis that correctly separates machinery-positive execution from certification-negative FAIL, corroborates the Arman emitter FAIL state, detects current evidence-size scanner red, and exposes metric/pr-shepherd semantic freshness defects', {
        supplement: dataAnalystBindingSupplementPath,
        synthesis: 'lane-evidence/data-analyst/binding-run1-independent-verification-synthesis-2026-12-18T1032Z.json',
        boundary: 'analytical evidence only; not certification, rerun authorization, or CTO disposition'
      });
      const convergenceTrackerPath = 'lane-evidence/pr-shepherd/convergence-tracker.json';
      const convergenceTracker = readFileAt(ref, convergenceTrackerPath) || '';
      const convergenceMissingCtoRefs = [
        'lane-evidence/cto/gmr3-unsatisfiable-cig004-adjudication-2026-12-18.md',
        'lane-evidence/cto/pin-ratification-authority-designation-2026-12-18.md',
        'lane-evidence/cto/landing-authorization-staging-v2-2026-12-18.md'
      ].filter((file) => convergenceTracker.includes(file) && !readFileAt(ref, file));
      const convergenceSemanticStale = convergenceTracker.includes('PIN_NOT_YET_VALID_BATCH_MODEL') && convergenceTracker.includes('A2-repin-binding-rc') && convergenceTracker.includes('OPEN - certification path') && convergenceTracker.includes('FIRST BINDING RUN COMPLETE') && convergenceTracker.includes('PIN 4d5fb191 formally ratified');
      const metricHeartbeats = readFileAt(ref, 'lane-evidence/metric/heartbeats.md') || '';
      const metricFalseTwoCompleteRuns = metricHeartbeats.includes('binding runs 1+2 complete — honest FAIL 49 both');
      const prShepherdHeartbeats = readFileAt(ref, 'lane-evidence/pr-shepherd/heartbeats.md') || '';
      const prShepherdProvenanceOverclaim = prShepherdHeartbeats.includes('provenance FLAG CURED: re-run machinery verified 32/32, run-2 pending');
      if (bindingRunCompleteExact && (convergenceMissingCtoRefs.length || convergenceSemanticStale || metricFalseTwoCompleteRuns || prShepherdProvenanceOverclaim)) upsertFinding({
        id: 'AW-PROCESS-BINDING-STATE-COORDINATION-SEMANTIC-DRIFT',
        class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
        title: 'metric/pr-shepherd coordination state is freshly timestamped but semantically stale or false about binding-run state and CTO artifact paths',
        owner: 'metric / pr-shepherd / fleet coordination', refs: { integration: ref, pin: batchV2LandedMergeSha },
        evidence: {
          dataAnalystDetection: dataAnalystBindingSynthesisExact ? dataAnalystBindingSupplementPath : null,
          convergenceTracker: convergenceTrackerPath,
          nonexistentCtoRefs: convergenceMissingCtoRefs,
          correctCtoRefs: ['lane-evidence/cto/gmr3-unsatisfiability-cig004-adjudication-2026-12-18.md', 'lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md', 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md'],
          semanticContradiction: convergenceSemanticStale ? 'the same tracker says FIRST BINDING RUN COMPLETE and PIN formally ratified while pinSelection remains PIN_NOT_YET_VALID_BATCH_MODEL and A2-repin-binding-rc remains OPEN' : null,
          metricFalseClaim: metricFalseTwoCompleteRuns ? 'metric heartbeat says binding runs 1+2 complete with honest FAIL 49 both; canon supports one completed run plus one pre-provisioning voided attempt, not two complete runs' : null,
          prShepherdProvenanceOverclaim: prShepherdProvenanceOverclaim ? 'pr-shepherd headline says provenance FLAG CURED even though the actual cure is construction/review only and cannot execute until run-2; Angel/PAT bodies correctly say the flag remains open until machine witness executes in a run' : null,
          whyItMatters: 'fleet coordination machinery is used to route adjudication and rerun work; fresh timestamps do not make semantically stale state or nonexistent canon references safe management evidence'
        },
        recommendedAction: 'Publish an additive correction/supplement that machine-validates artifact existence and state transitions before emitting management rows. Correct the run identity semantics exactly: voided pre-provisioning attempt versus completed run 2b470085. Reconcile pin/A2 states and replace nonexistent CTO paths with exact canon paths.'
      });
      if (bindingClosure) {
        const closureCommitResult = git(['log', '-1', '--format=%cI', ref, '--', bindingClosurePath], { allowFailure: true });
        const closureCommitTime = closureCommitResult.ok ? closureCommitResult.stdout.trim() : '';
        const closureDeclaredTimeMatch = bindingClosure.match(/\((\d{4}-\d{2}-\d{2}) ~(\d{2}:\d{2}) UTC\)/);
        const closureDeclaredTime = closureDeclaredTimeMatch ? `${closureDeclaredTimeMatch[1]}T${closureDeclaredTimeMatch[2]}:00Z` : '';
        const closureFutureSkewMinutes = closureDeclaredTime && closureCommitTime ? (Date.parse(closureDeclaredTime) - Date.parse(closureCommitTime)) / 60000 : 0;
        if (closureFutureSkewMinutes > 5) upsertFinding({
          id: 'AW-RC-BINDING-CLOSURE-FUTURE-DATED-DECLARATION',
          class: 'validation-evidence', severity: 'medium', status: 'active',
          title: 'binding-run closure record declares a time significantly after the commit time of the artifact',
          owner: 'Atlas / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: { artifact: bindingClosurePath, declaredApproximateTime: closureDeclaredTime, firstCommitTime: closureCommitTime, futureSkewMinutes: Math.round(closureFutureSkewMinutes * 10) / 10, repeatedClass: 'same future-dated declaration pattern as pin-selection, binding-progress, and CIG-004 artifacts' },
          recommendedAction: 'Publish an additive timestamp erratum. The machine artifacts already carry authoritative generatedAt/validatedAt timestamps; prose wall-clock declarations must not be future-dated in certification evidence.'
        });
      }
      if (bindingRunProgress) {
        const bindingProgressCommitResult = git(['log', '-1', '--format=%cI', ref, '--', bindingRunProgressPath], { allowFailure: true });
        const bindingProgressCommitTime = bindingProgressCommitResult.ok ? bindingProgressCommitResult.stdout.trim() : '';
        const bindingDeclaredTimeMatch = bindingRunProgress.match(/\((\d{4}-\d{2}-\d{2}) ~(\d{2}:\d{2}) UTC\)/);
        const bindingDeclaredTime = bindingDeclaredTimeMatch ? `${bindingDeclaredTimeMatch[1]}T${bindingDeclaredTimeMatch[2]}:00Z` : '';
        const bindingDeclaredFutureSkewMinutes = bindingDeclaredTime && bindingProgressCommitTime ? (Date.parse(bindingDeclaredTime) - Date.parse(bindingProgressCommitTime)) / 60000 : 0;
        if (bindingDeclaredFutureSkewMinutes > 5) upsertFinding({
          id: 'AW-RC-BINDING-PROGRESS-FUTURE-DATED-DECLARATION',
          class: 'validation-evidence', severity: 'medium', status: 'active',
          title: 'binding-run progress evidence declares a time significantly after the commit time of the artifact',
          owner: 'Atlas / certification evidence governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: { artifact: bindingRunProgressPath, declaredApproximateTime: bindingDeclaredTime, firstCommitTime: bindingProgressCommitTime, futureSkewMinutes: Math.round(bindingDeclaredFutureSkewMinutes * 10) / 10, repeatedClass: 'Atlas pin-selection announcement has the same future-dated declaration pattern' },
          recommendedAction: 'Publish an additive timestamp erratum and stop pre-dating certification-adjacent evidence. Use actual UTC write/commit time or omit approximate wall-clock claims; machine execution timestamps must come from journals/artifacts.'
        });
        const bindingOrderHarmonized = listFilesAt(ref, 'lane-evidence').some((file) => /runbook.*order|order.*harmon/i.test(file) && /resolved|harmonized|corrected/i.test(readFileAt(ref, file) || '') && /G12-last/i.test(readFileAt(ref, file) || ''));
        if (bindingRunProgress.includes('documentation discrepancy') && bindingRunProgress.includes('G12-last invariant shared by both') && !bindingOrderHarmonized) upsertFinding({
          id: 'AW-RC-BINDING-RUNBOOK-ORDER-DOCUMENTATION-DIVERGENCE',
          class: 'validation-evidence', severity: 'medium', status: 'active',
          title: 'binding execution exposed a driver-order documentation divergence between the detailed canonical README runbook and the hardened checklist',
          owner: 'Atlas / Release Tester / CTO validation documentation governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: {
            progress: bindingRunProgressPath,
            operatorNote: 'detailed canonical README order is chain x3 → g00-g03 → g11 → g14 → eg-all → probes → g12 last; the checklist terse comment order differs in the middle',
            invariantPreserved: 'both sources agree G12 is last; current execution claims canonical README order',
            whyItMatters: 'driver order is certification-relevant evidence shape; divergent canonical instructions create executor discretion and make independent replay ambiguous even when G12-last is preserved'
          },
          recommendedAction: 'Harmonize the runbook/checklist into one exact ordered driver sequence or have CTO explicitly rule which source is authoritative before final binding artifact acceptance. Preserve the discrepancy disclosure in the certification record.'
        });
      }
      const rtPackRehearsal = readFileAt(ref, 'lane-evidence/release-tester/pack-collection-rehearsal-landed-4d5fb191-2026-12-18.md') || '';
      const rtPackRehearsalExact = rtPackRehearsal.includes(batchV2LandedMergeSha) && rtPackRehearsal.includes('collector exit 0') && rtPackRehearsal.includes('zero registry-matrix drift findings') && rtPackRehearsal.includes('pass: 2') && rtPackRehearsal.includes('inconclusive: 29') && rtPackRehearsal.includes('fail: 1');
      if (rtPackRehearsalExact) positive('batch-rc-exact-pack-rehearsal-fail-closed', 'Release Tester executed the exact-pack collect/emit/validate pipeline against the exact landed pin bytes with byte-exact canonical matrix input; machinery honestly failed closed on missing certification canon rather than waiving it', {
        rehearsal: 'lane-evidence/release-tester/pack-collection-rehearsal-landed-4d5fb191-2026-12-18.md',
        pin: batchV2LandedMergeSha,
        outcomes: { pass: 2, inconclusive: 29, fail: 1 },
        boundary: 'rehearsal-grade only: Windows/provenance-hazard host, rehearsal authority input, pre-ceremony timing; not binding certification evidence'
      });
      if (rtPackRehearsalExact) {
        const laneEvidenceFiles = listFilesAt(ref, 'lane-evidence');
        const machineReadableG24Disposition = laneEvidenceFiles.some((file) => /(?:rt[- ]?g24v[- ]?01|known[- ]?defect|disposition)/i.test(file) && /\.(?:json|ya?ml|ndjson)$/i.test(file) && (readFileAt(ref, file) || '').includes('RT-G24V-01') && /disposition/i.test(readFileAt(ref, file) || ''));
        const separationAcceptanceCanon = laneEvidenceFiles.some((file) => /(?:extraction[- ]manifest|archive[- ]reference)/i.test(file) && /\.(?:json|ya?ml|ndjson)$/i.test(file) && /accept|manifest|archive/i.test(readFileAt(ref, file) || ''));
        const ivcArtifactRootDiagnosis = readFileAt(ref, 'lane-evidence/ci-doctor/ivc-windows-artifact-root-reproduction-2026-12-18.md') || '';
        const artifactRootOperatorAmbiguityDiagnosed = ivcArtifactRootDiagnosis.includes('correct bundle root') && ivcArtifactRootDiagnosis.includes('wrong inner directory') && ivcArtifactRootDiagnosis.includes('all artifact bytes readable and hash-exact on Windows') && ivcArtifactRootDiagnosis.includes('not evidence of CRLF mutation');
        const artifactReadabilityRepair = artifactRootOperatorAmbiguityDiagnosed || laneEvidenceFiles.some((file) => /artifact[- ]readability|pack[- ]validator/i.test(file) && /repair|resolved|PASS/i.test(readFileAt(ref, file) || '') && /unreadable for independent recomputation/i.test(readFileAt(ref, file) || ''));
        if (artifactRootOperatorAmbiguityDiagnosed) positive('batch-rc-pack-artifact-root-cause-diagnosed', 'CI Doctor reproduced the exact-pack validator unreadable class as wrong-inner-artifacts-root operator ambiguity and proved all artifact bytes readable/hash-exact with the correct bundle root on Windows; CRLF mutation is eliminated as the cause of that symptom class', {
          diagnosis: 'lane-evidence/ci-doctor/ivc-windows-artifact-root-reproduction-2026-12-18.md',
          boundary: 'machinery diagnosis only; validator CLI hardening is still a fast-follow and the rehearsal remains non-certifying'
        });
        const artifactRootHardeningProposal = readFileAt(ref, 'lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.md') || '';
        const artifactRootHardeningSha = ((artifactRootHardeningProposal.match(/patch sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
        const artifactRootHardeningPublished = artifactRootHardeningProposal.includes('candidate patch proposed, not landed') && artifactRootHardeningProposal.includes('wrong-inner-directory fail-fast') && artifactRootHardeningProposal.includes('Independent prelanding review requested');
        if (artifactRootHardeningPublished) {
          positive('validation-ivc-artifact-root-hardening-candidate-published', 'CI Doctor published a narrow LF-only artifact-root hardening candidate with exact base/patched blob hashes, focused tests, typecheck/lint, correct-root control, and wrong-root negative control; no product/validation tree mutation occurred', {
            proposal: 'lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.md',
            patchSha256: artifactRootHardeningSha,
            boundary: 'candidate only; not landed, not independently reviewed, not usable as certification machinery yet'
          });
          const artifactRootScannerDiagnosisPath = 'lane-evidence/ci-doctor/ivc-artifact-root-failed-review-anomaly-diagnosis-2026-12-18.json';
          const artifactRootScannerDiagnosis = readFileAt(ref, artifactRootScannerDiagnosisPath) || '';
          const artifactRootSelfReferenceDiagnosed = artifactRootScannerDiagnosis.includes('scanner-self-reference-false-positive-no-independent-fail-review-located') && artifactRootScannerDiagnosis.includes('selfOutputNotExcluded') && artifactRootScannerDiagnosis.includes('duplicateReviewRefsAccepted') && artifactRootScannerDiagnosis.includes('fileWideTokenCooccurrenceUsedAsVerdictEvidence');
          if (artifactRootSelfReferenceDiagnosed) positive('validation-ivc-artifact-root-review-selfreference-diagnosis-nonvacuous', 'CI Doctor machine-diagnosed the prior artifact-root failed-review anomaly as a scanner self-reference feedback loop: exact-hash citations existed only in scanner output and CI Doctor proposal material, duplicate review refs were accepted, and file-wide FAIL/PASS token co-occurrence fabricated an independent verdict', {
            diagnosis: artifactRootScannerDiagnosisPath,
            correctCandidateState: 'not landed, not independently reviewed, not usable in certification machinery; correct state is review-pending absent a real independent artifact',
            scannerRepairBoundary: 'fail-closed absence-of-review blocking must remain intact while self-output is excluded'
          });
          const artifactRootReviewHits = artifactRootHardeningSha ? gitGrepAt(ref, artifactRootHardeningSha.slice(0, 16), ['lane-evidence']) : [];
          const artifactRootReviewRefs = [];
          const artifactRootReviewStates = [];
          const artifactRootSeenRefs = new Set();
          for (const hit of artifactRootReviewHits) {
            const parsed = hit.match(/^[^:]+:([^:]+):(\d+):(.*)$/);
            if (!parsed) continue;
            const file = parsed[1];
            if (!file || artifactRootSeenRefs.has(file)) continue;
            if (file.startsWith('lane-evidence/ci-doctor/') || file.startsWith('lane-evidence/anomaly-watcher/') || /heartbeats\.md$/.test(file)) continue;
            artifactRootSeenRefs.add(file);
            const text = readFileAt(ref, file) || '';
            if (!/artifact-root|bundle root|ivc/i.test(text)) continue;
            artifactRootReviewRefs.push(file);
            const textLines = text.split(/\r?\n/);
            const citationIndexes = [];
            textLines.forEach((lineText, index) => {
              if (lineText.includes(artifactRootHardeningSha) || lineText.includes(artifactRootHardeningSha.slice(0, 16))) citationIndexes.push(index);
            });
            const windows = citationIndexes.map((index) => textLines.slice(Math.max(0, index - 24), Math.min(textLines.length, index + 25)).join('\n'));
            const proximate = windows.join('\n');
            const explicitVerdict = proximate.match(/(?:^|\n)\s*(?:#{1,6}\s*)?verdict\s*:\s*\**\s*([A-Za-z][A-Za-z-]*)/i);
            const explicitToken = explicitVerdict ? explicitVerdict[1].toUpperCase() : null;
            const fail = explicitToken ? explicitToken.startsWith('FAIL') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bFAIL(?:ED)?\b|\bFAIL(?:ED)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
            const pass = explicitToken ? explicitToken.startsWith('PASS') : /(?:verdict|result|status|outcome|review)[^\n]{0,120}\bPASS(?:-WITH-WARNINGS)?\b|\bPASS(?:-WITH-WARNINGS)?\b[^\n]{0,120}(?:verdict|result|status|outcome|review)/i.test(proximate);
            artifactRootReviewStates.push({ file, verdict: fail ? 'FAIL' : pass ? 'PASS' : 'citation-without-proximate-verdict' });
          }
          const artifactRootIndependentPass = artifactRootReviewStates.some((state) => state.verdict === 'PASS');
          const artifactRootIndependentFail = artifactRootReviewStates.some((state) => state.verdict === 'FAIL');
          if (artifactRootIndependentPass) positive('validation-ivc-artifact-root-hardening-independent-pass-published', 'independent exact-patch review PASSes the IVC artifact-root hardening candidate with byte-exact scratch reproduction, wrong-inner-directory refusal, correct-root noninterference, nested-artifacts edge probing, and semantic confirmation that evaluator logic is unchanged', {
            reviewStates: artifactRootReviewStates,
            patchSha256: artifactRootHardeningSha,
            boundary: 'PASS recommends governed batch inclusion only; it does not land the patch or make it usable certification machinery yet'
          });
          if (artifactRootIndependentFail) upsertFinding({
            id: 'AW-VALIDATION-IVC-ARTIFACT-ROOT-HARDENING-FAILED-REVIEW',
            class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
            title: 'integrated-validation artifact-root hardening candidate has an independent FAIL review',
            owner: 'CI Doctor / independent validation reviewer / CTO', refs: { integration: ref },
            evidence: { proposal: 'lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.md', patchSha256: artifactRootHardeningSha, reviewRefs: artifactRootReviewRefs, reviewStates: artifactRootReviewStates },
            recommendedAction: 'Do not land or use the candidate in certification machinery. Repair only through the governed validation-infrastructure channel after understanding the FAIL.'
          });
          else if (!artifactRootIndependentPass) upsertFinding({
            id: 'AW-VALIDATION-IVC-ARTIFACT-ROOT-HARDENING-REVIEW-PENDING',
            class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
            title: 'integrated-validation artifact-root hardening candidate is published but lacks independent prelanding review',
            owner: 'independent validation reviewer / CI Doctor / CTO batch governance', refs: { integration: ref },
            evidence: { proposal: 'lane-evidence/ci-doctor/ivc-artifact-root-hardening-proposal-2026-12-18.md', patchSha256: artifactRootHardeningSha, implementerValidation: '75 focused tests, typecheck, eslint, correct-root and wrong-root controls green; candidate explicitly not landed', reviewRefs: artifactRootReviewRefs, reviewStates: artifactRootReviewStates, selfReferenceControl: artifactRootSelfReferenceDiagnosed ? 'scanner output/ci-doctor producer artifacts excluded; duplicate citations deduplicated; verdict required in proximity to exact patch citation' : 'self-reference diagnosis unavailable; conservative exclusions still applied' },
            recommendedAction: 'Perform exact-patch independent prelanding review before any governed batch inclusion or certification reliance. Verify wrong-inner-artifacts fail-fast, correct bundle-root acceptance, LF bytes, and absence of evaluator semantic weakening.'
          });
        }
        const missingCertificationInputs = [];
        if (!machineReadableG24Disposition && rtPackRehearsal.includes('demands the RT-G24V-01 disposition record')) missingCertificationInputs.push('machine-readable RT-G24V-01 disposition record');
        if (!separationAcceptanceCanon && rtPackRehearsal.includes('freeze-ceremony extraction manifest + archive reference canon that does not yet exist')) missingCertificationInputs.push('freeze-ceremony extraction manifest plus archive-reference acceptance canon');
        if (!artifactReadabilityRepair && rtPackRehearsal.includes('unreadable for independent recomputation') && /honestly unresolved/i.test(rtPackRehearsal)) missingCertificationInputs.push('pack-validator artifact-root/readability repair or exact-root operator correction');
        if (missingCertificationInputs.length) upsertFinding({
          id: 'AW-RC-EXACT-PACK-CERTIFICATION-INPUTS-MISSING',
          class: 'validation-evidence', severity: 'high', status: 'tracked-validation-pending',
          title: 'exact-pack rehearsal is machinery-green/fail-closed, but certification-blocking machine inputs are still missing',
          owner: 'Release Tester / CTO / validation governance', refs: { integration: ref, pin: batchV2LandedMergeSha },
          evidence: {
            rehearsal: 'lane-evidence/release-tester/pack-collection-rehearsal-landed-4d5fb191-2026-12-18.md',
            missingCertificationInputs,
            positiveMachineryFacts: ['exact commit/tree binding verified by collector', 'zero registry-matrix drift findings', 'R9-R11 collision/cleanup/witness repair behavior exercised cleanly', 'validator refuses vacuous completion and honestly counts host-inconclusive probes as non-evidence'],
            boundary: 'the single product-evidence-surface-separation FAIL is expected pre-ceremony canon-input absence, not evidence of a product-byte regression'
          },
          recommendedAction: 'Publish and adjudicate the missing machine-readable RT-G24V-01 disposition, freeze-ceremony extraction/archive acceptance canon, and artifact-readability repair before treating exact-pack validation as a certification gate. Binding execution must remain non-certifying until these inputs exist and are independently reviewed.'
        });
        else positive('batch-rc-exact-pack-certification-inputs-present', 'machine-readable inputs previously missing from exact-pack rehearsal are now present in lane-evidence canon', {
          rehearsal: 'lane-evidence/release-tester/pack-collection-rehearsal-landed-4d5fb191-2026-12-18.md',
          boundary: 'presence only; scanner does not assert correctness, independence, or final certification sufficiency'
        });
      }
    }
    else if (stagingV2LandingAuthorized && batchV2LandedRecord) upsertFinding({
      id: 'AW-BATCH-V2-LANDED-RECORD-SHAPE-MISMATCH',
      class: 'merge-shape', severity: 'critical', status: 'active',
      title: 'Release Tester landed-record claims do not independently match the actual merge parent/tree/product-byte shape',
      owner: 'Release Tester / CTO / integration operator', refs: { integration: ref },
      evidence: { record: 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md', claimedMerge: batchV2LandedMergeSha, claimedTree: batchV2LandedTreeClaimed, actualTree: batchV2LandedActualTree, parents: batchV2LandedParents, productDiffVsStaging: batchV2LandedProductDiffVsStaging },
      recommendedAction: 'Do not use the landed bytes for certification until the mismatch is explained and CTO adjudicates. Do not rewrite history.'
    });
    const rtGatecCrlfMismatch = readFileAt(ref, 'lane-evidence/ci-doctor/staging-v2-gatec-rt-crlf-input-mismatch-2026-12-18.md') || '';
    const noeCrlfCriticalUpdate = readFileAt(ref, 'lane-evidence/noe/staging-v2-evidence-cure-crlf-critical-update-2026-12-18.md') || '';
    const rtCureIndex = readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md') || '';
    const rtGatecCrlfMismatchProven = rtGatecCrlfMismatch.includes('CRLF-mutated Windows working-tree/scanner-copy bytes') && rtGatecCrlfMismatch.includes('469 / 474') && rtGatecCrlfMismatch.includes('exact mathematical proof');
    const rtExactByteRerunPublished = gitGrepAt(ref, 'f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2', ['lane-evidence/release-tester']).some((line) => /rerun|exact-byte|cure/i.test(line));
    const rtCurePackInvalid = rtGatecCrlfMismatchProven && rtCureIndex.includes('74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc') && !rtExactByteRerunPublished && !ctoIndependentOutputSubstitutionRuled;
    const ciDoctorCanonicalWindowsRerun = readFileAt(ref, 'lane-evidence/ci-doctor/staging-v2-gatec-canonical-windows-rerun-2026-12-18.md') || '';
    const alvaCanonicalGatecCorroboration = readFileAt(ref, 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md') || '';
    if (ciDoctorCanonicalWindowsRerun.includes('byte-identical') && ciDoctorCanonicalWindowsRerun.includes('Pluto') && ciDoctorCanonicalWindowsRerun.includes('fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329') && alvaCanonicalGatecCorroboration.includes('cross-environment bitwise identity') && alvaCanonicalGatecCorroboration.includes('validator verdict')) positive('batch-v2-canonical-gatec-exact-byte-crossenv-corroboration', 'Pluto canonical LF Gate-C output is independently byte-reproduced in exact-byte Windows execution by CI Doctor and bitwise corroborated by Alva with validator pass; this is the triple-convergent substitution corpus for the CRLF evidence dispute', {
      ciDoctor: 'lane-evidence/ci-doctor/staging-v2-gatec-canonical-windows-rerun-2026-12-18.md',
      alva: 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md',
      rawSha256: 'fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329',
      payloadSha256: 'f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2',
      boundary: 'even after CTO substitution, this does not itself convert Pluto HOLD, count as a final composed-tree PASS, complete dual PASS, or authorize landing'
    });
    if (ctoIndependentOutputSubstitutionRuled) positive('batch-v2-cto-crlf-evidence-substitution-ratified', 'CTO has ratified canonical-LF independent reproductions as official substitution evidence and classified RT CRLF-mutated output artifacts non-evidence; Pluto\'s designated final-review seat is formally unblocked, subject to a new explicit final verdict', {
      ruling: 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md',
      boundary: 'substitution resolves Gate-C evidence provenance only; it does not mutate staging bytes, weaken exact-SHA validation, automatically convert Pluto\'s prior HOLD, or authorize landing'
    });
    if (rtCurePackInvalid) upsertFinding({
      id: 'AW-BATCH-V2-RT-GATEC-CRLF-CURE-INVALID',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: 'Release Tester cure pack republishes a CRLF-mutated Gate-C artifact and falsely frames the mismatch as host-path-only; it cannot cure Pluto HOLD',
      owner: 'Release Tester / CTO validation governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        crlfProof: 'lane-evidence/ci-doctor/staging-v2-gatec-rt-crlf-input-mismatch-2026-12-18.md',
        noeCriticalUpdate: noeCrlfCriticalUpdate.includes('cannot cure Pluto') ? 'lane-evidence/noe/staging-v2-evidence-cure-crlf-critical-update-2026-12-18.md' : null,
        cureIndex: 'lane-evidence/release-tester/staging-v2-evidence-pack/CURE-INDEX-2026-12-18.md',
        exactMismatch: 'RT scanner hashes exactly equal canonical scanner object bytes after mechanical LF→CRLF transformation; 469/474 rows differ from Pluto canonical-LF report and 129 rows differ in sqlExpression/wrapperDetail beyond positions',
        falseCureFraming: 'CURE-INDEX attributes raw/payload hash differences to host-specific absolute scan-root paths, but CI Doctor mathematically proves CRLF-mutated input/scanner-copy bytes; canonical exact-byte validation was not rerun',
        invalidArtifactHashes: { rawSha256: '74b1b38298cd17530ad957a889cd7e205b89163054e25dc7598826fab9a7fefc', payloadSha256: '63d31044bda944de17bb607f44a8040a53e35f64971e2d7fcbbfca4122bdba0b' },
        canonicalOracle: { rawSha256: 'fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329', payloadSha256: 'f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2' },
        missingClaimedCureFiles: ['lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-initial-run-raw.log', 'lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-serial-rerun-raw.log'].filter((file) => !readFileAt(ref, file)),
        productByteBoundary: 'validation-environment/evidence failure only; Pluto independently reproduced canonical exact bytes green and no product-byte failure or staging mutation is implied'
      },
      recommendedAction: 'Do not count the existing RT cure pack as curing Pluto HOLD. Either RT performs and publishes a fresh canonical-LF exact-byte generator/validator rerun matching/investigating the Pluto oracle plus all remaining raw evidence, or CTO explicitly accepts independent exact-byte outputs as substitutes. No staging mutation or rebuild is authorized.'
    });
    const rtInventoryCured = Boolean(readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/preparer-inventory.tsv') && rtCureIndex.includes('9c189f19eafcdf079c01831a3b22c0985b5dce49df124c53dc38b02f2339fa3c'));
    const rtEvidenceDependencyCured = Boolean(readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/run-evscan-v2.mts.disclosed') && readFileAt(ref, 'lane-evidence/release-tester/staging-v2-evidence-pack/evidence-dependency-scan-v2-raw-output.json'));
    const missingExtendedSuiteLogs = ['lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-initial-run-raw.log', 'lane-evidence/release-tester/staging-v2-evidence-pack/extended-suite-serial-rerun-raw.log'].filter((file) => !readFileAt(ref, file));
    const plutoOpenEvidenceGaps = [
      rtExactByteRerunPublished || ctoIndependentOutputSubstitutionRuled ? null : 'official canonical exact-byte Gate-C report/summary requirement unresolved; the currently published RT artifact is CRLF-mutated and non-evidence for canonical-byte validation',
      rtInventoryCured ? null : '64-path post-operation blob inventory/serialization for inventory hash unpublished or unverified',
      rtEvidenceDependencyCured ? null : 'Windows evidence-dependency runner content/raw output unpublished or unverified',
      missingExtendedSuiteLogs.length ? 'extended subsystem initial-failure and serial-rerun raw outputs are named in the cure index but absent from the committed tree; alternatively no explicit non-evidence classification exists' : null
    ].filter(Boolean);
    const ctoSubstitutionAddressesExtendedSuite = /extended[- ]suite[\s\S]{0,220}(non-evidence|not certification evidence|out of scope)|(non-evidence|not certification evidence|out of scope)[\s\S]{0,220}extended[- ]suite/i.test(ctoCrlfSubstitutionRulingText);
    const plutoFinalPassSupplement = readFileAt(ref, 'lane-evidence/pluto/staging-v2-final-composed-tree-review-PASS-2026-12-18.md') || '';
    const plutoFinalPassDisposesExtendedSuite = plutoFinalPassSupplement.includes('extended DB-backed subsystem outputs') && plutoFinalPassSupplement.includes('not relied upon') && plutoFinalPassSupplement.includes('non-evidence') && plutoFinalPassSupplement.includes(batchV2CompositionSha);
    if (ctoIndependentOutputSubstitutionRuled && missingExtendedSuiteLogs.length && !ctoSubstitutionAddressesExtendedSuite && !plutoFinalPassDisposesExtendedSuite) upsertFinding({
      id: 'AW-BATCH-V2-EXTENDED-SUITE-EVIDENCE-DISPOSITION-AMBIGUOUS',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
      title: 'CTO CRLF substitution ruling does not expressly dispose of the still-missing extended-suite raw logs named by RT cure item 4',
      owner: 'CTO / Pluto / Release Tester evidence governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        ctoRuling: 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md',
        plutoRequirement: 'lane-evidence/pluto/staging-v2-cure-evaluation-and-decision-relay-2026-12-18.md requires the extended DB-backed suites to be explicitly classified non-evidence or their logs separately published under non-ignored exact-byte names',
        ciDoctorRequirement: 'lane-evidence/ci-doctor/staging-v2-rt-cure-pack-machine-review-2026-12-18.md states the extended-suite rerun cannot count as raw-output-bound evidence until logs are added or the suites are explicitly classified non-evidence with reliance scoped accordingly',
        missingFiles: missingExtendedSuiteLogs,
        omission: 'the CTO ruling substitutes canonical-LF Gate-C machine outputs and unblocks Pluto\'s seat, but its text does not mention the extended-suite logs or classify those suites non-evidence',
        boundary: 'this is an evidence-scope ambiguity, not a product-byte defect and not authorization to mutate staging'
      },
      recommendedAction: 'Before treating the raw-evidence record as fully regularized, CTO or Pluto should expressly state whether the extended DB-backed suites are non-evidence for certification reliance, or Release Tester should publish their raw logs under non-ignored exact-byte names. Do not use the CRLF substitution ruling as implicit closure unless CTO says that omission was intentional.'
    });
    if (plutoV2HoldApplies && !batchV2FinalPassLanes.includes('pluto')) upsertFinding({
      id: 'AW-BATCH-V2-PLUTO-EVIDENCE-PACK-HOLD-UNCURED',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: 'Pluto replacement-v2 composed review remains an unconverted procedural HOLD even though CTO has now unblocked the seat by substitution ruling',
      owner: 'Release Tester / Pluto / CTO evidence governance', refs: { integration: ref, staging: batchV2CompositionSha },
      evidence: {
        holdReview: plutoV2ReviewPath,
        cureInstruction: (readFileAt(ref, 'lane-evidence/noe/release-tester-pluto-hold-additive-cure-2026-12-18.md') || '').includes('additive lane-evidence publication only') ? 'lane-evidence/noe/release-tester-pluto-hold-additive-cure-2026-12-18.md' : null,
        cureEvaluation: (readFileAt(ref, 'lane-evidence/pluto/staging-v2-cure-evaluation-and-decision-relay-2026-12-18.md') || '').includes('HOLD remains') ? 'lane-evidence/pluto/staging-v2-cure-evaluation-and-decision-relay-2026-12-18.md' : null,
        ctoSubstitutionRuling: ctoIndependentOutputSubstitutionRuled ? 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md' : null,
        substantiveProductByteResult: 'Pluto independently recomposed exact tree 66587461ce1502d2660c1cf67a6d984dbfb78dda, reproduced critical machine gates green, and did not report a product-byte FAIL',
        proceduralGaps: plutoOpenEvidenceGaps,
        curedSubitems: {
          inventory: rtInventoryCured ? 'preparer inventory TSV and serialization algorithm are published; Pluto verifies composition hash 9c189f19…' : null,
          evidenceDependencyRunner: rtEvidenceDependencyCured ? 'runner disclosure and raw findingCount-0 output are published' : null
        },
        passLaneBoundary: `scanner currently counts final PASS lanes ${batchV2FinalPassLanes.join(', ') || 'none'}, but Pluto's HOLD remains an unresolved evidence-sufficiency objection until explicitly converted/superseded`
      },
      recommendedAction: 'Do not treat the CTO substitution ruling as an automatic final verdict. Pluto must publish an explicit converted final PASS/FAIL/HOLD decision that accounts for the substitution ruling and the unresolved extended-suite evidence-scope question; do not mutate staging bytes or rebuild. Until then the prior HOLD is unconverted even if the numerical PASS count appears satisfied.'
    });
    else if (plutoV2HoldApplies) positive('batch-v2-pluto-hold-converted-or-passed', 'Pluto previously held replacement v2 for evidence-pack gaps, but the exact-tip final PASS detector now counts Pluto as a final PASS lane', {
      holdReview: plutoV2ReviewPath,
      passLanes: batchV2FinalPassLanes
    });
  }
  const windowsEvidenceVacuity = readFileAt(ref, 'lane-evidence/ci-doctor/staging-v2-windows-evidence-dependency-entrypoint-vacuity-2026-12-18.md') || '';
  if (windowsEvidenceVacuity.includes('silent vacuity, not scan evidence') && windowsEvidenceVacuity.includes('pathToFileURL')) {
    positive('validation-evidence-dependency-windows-vacuity-mitigated-on-v2', 'CI Doctor proved the direct Windows evidence-dependency entrypoint is silently vacuous on exact v2 bytes, and Release Tester/Noe avoided false assurance by using an explicit import harness or conforming non-Windows execution that emitted non-empty schema/findingCount JSON', {
      diagnostic: 'lane-evidence/ci-doctor/staging-v2-windows-evidence-dependency-entrypoint-vacuity-2026-12-18.md',
      rtEvidence: batchV2ValidationBound ? 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md' : null,
      harnessOutputSha256: '6776dfc72fa16788ab8991eb03f5191dac05f8b9b9bde86090005f2d684541af'
    });
    upsertFinding({
      id: 'AW-VALIDATION-EVIDENCE-DEPENDENCY-WINDOWS-ENTRYPOINT-VACUITY',
      class: 'validation-evidence', severity: 'high', status: 'tracked-fast-follow',
      title: 'evidence-dependency scanner direct entrypoint silently no-ops on Windows, creating a false-assurance channel for section-5 validation',
      owner: 'CI Doctor / validation tooling owner / post-batch repair lane', refs: { integration: ref },
      evidence: {
        diagnostic: 'lane-evidence/ci-doctor/staging-v2-windows-evidence-dependency-entrypoint-vacuity-2026-12-18.md',
        exactBehavior: 'npx tsx scripts/evidence-dependency-scan.ts exits 0 with zero stdout/stderr on Windows because process.argv[1] native path never equals new URL(import.meta.url).pathname with leading /C:',
        requiredFastFollow: 'align entrypoint with pathToFileURL(path.resolve(argv1)).href pattern used by artifact-size scanner and add a Windows regression control',
        currentMitigation: 'exact v2 evidence used explicit import harness or conforming non-Windows execution and emitted schema product-evidence-dependency-scan/v2 with findingCount 0; direct Windows exit-0 outputlessness is non-evidence',
        frozenBatchBoundary: 'no scanner repair may be inserted into the frozen replacement batch'
      },
      recommendedAction: 'Keep section-5 evidence valid only where non-empty JSON/harness provenance is pinned. After batch landing, repair the entrypoint class-wide and add a positive Windows no-output regression control; do not mutate v2 staging bytes.'
    });
  }
  const gatecStagingCoverageInventory = readFileAt(ref, 'lane-evidence/code-reaper/gate-c-hash-only-scanner-staging-v2-coverage-inventory-2026-12-18.md') || '';
  const gatecOutsideRootTriage = readFileAt(ref, 'lane-evidence/code-reaper/gate-c-outside-root-coverage-risk-triage-2026-12-18.md') || '';
  if (gatecStagingCoverageInventory.includes('staging-v2 covered files | 428') && gatecStagingCoverageInventory.includes('outside-root changed | 0')) positive('validation-gatec-staging-v2-coverage-inventory-exact', 'Code Reaper published exact staging-v2 Gate-C scanner corpus inventory: 428 covered files, scanner implementations excluded, two added covered files, 51 changed covered files, and zero outside-root additions/removals/changes versus the pinned ca62 inventory', {
    inventory: 'lane-evidence/code-reaper/gate-c-hash-only-scanner-staging-v2-coverage-inventory-2026-12-18.md',
    machineArtifact: 'lane-evidence/code-reaper/gate-c-hash-only-scanner-file-coverage-inventory-staging-v2-2026-12-18.json',
    coverageSetSha256: '5d7961fd3c5cf29e552e396c7ae28136b373caff74bda6281fecff2aad3c658a',
    boundary: 'exact Git-object enumeration only; not scanner execution or composed-tree PASS'
  });
  if (gatecOutsideRootTriage.includes('36 TypeScript/TSX files') && gatecOutsideRootTriage.includes('repository-wide TypeScript coverage is incomplete') && !ctoDocs.some((doc) => /outside-root|scanner-corpus|coverage-boundary/i.test(doc.file))) upsertFinding({
    id: 'AW-VALIDATION-GATEC-OUTSIDE-ROOT-COVERAGE-BOUNDARY-UNADJUDICATED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-adjudication-required',
    title: 'Gate-C scanner corpus excludes 36 TypeScript/TSX files including security-relevant runtime/config/component surfaces; no CTO/Security boundary adjudication exists',
    owner: 'CTO / security-reviewer / validation tooling owner', refs: { integration: ref },
    evidence: {
      triage: 'lane-evidence/code-reaper/gate-c-outside-root-coverage-risk-triage-2026-12-18.md',
      stagingInventory: gatecStagingCoverageInventory ? 'lane-evidence/code-reaper/gate-c-hash-only-scanner-staging-v2-coverage-inventory-2026-12-18.md' : null,
      exactBoundary: "scanner scanRoots remain ['app','lib','scripts','tests']; components/, deploy/scripts/, instrumentation.ts, proxy.ts, next.config.ts, playwright.config.ts, and related root config are outside corpus",
      securityRelevantExamples: ['deploy/scripts/check-runtime-role-topology.ts uses pg.Client/process.env and validates runtime role topology', 'instrumentation.ts imports production-authentication isolation assertions', 'proxy.ts enforces response security headers', 'components/finance/profitability-dashboard.tsx imports financial engine/exporters/action surface'],
      failOpenShape: 'if server-capable or evidence-relevant code is later placed in an excluded file, Gate-C cannot parse it at all, so target-table scanning/provenance logic cannot invalidate it',
      requiredDecisionShapes: ['expand corpus', 'formal exclusion boundary plus independent guards', 'explicit risk acceptance with certification-scope statement']
    },
    recommendedAction: 'CTO/Security must explicitly adjudicate scanner corpus scope before relying on hash-only Gate-C as repository-wide certification evidence. Do not mutate frozen staging v2; any corpus expansion or exclusion guard is post-batch/validator-v4-channel work unless CTO rules otherwise.'
  });
  if (!authoritativeBatchManifests.length && !batchV2ValidationBound) upsertFinding({
    id: 'AW-BATCH-AUTHORITATIVE-MACHINE-MANIFEST-MISSING',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? 'replacement v2 staging is formed and composition-recorded, but complete authoritative post-staging artifact inventory/section-5 machine outputs are still missing' : 'replacement op0+ops1-13 staging is not yet formed, and no authoritative post-staging artifact inventory/machine outputs exist for the replacement byte set') : 'staging exists, but Release Tester has not yet published the authoritative post-staging artifact inventory/machine outputs required before composed-tree review',
    owner: 'Release Tester / CTO / Noe', refs: { integration: ref },
    evidence: {
      operationManifestDraft: operationManifestDraftPass ? replacementAssemblyWindowOpen ? 'Pluto draft v1 exists and is Noe-PASSed as a machine-readable checklist input, but it is superseded in scope because it includes op14/validator v3; neither author nor reviewer ever marked it authorizing' : 'Pluto draft v1 exists and is Noe-PASSed as a machine-readable checklist input, but both author and reviewer explicitly mark it draft/non-authorizing' : 'no reviewed operation-manifest draft detected',
      noeTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md is explicitly a working draft/coordination evidence and does not authorize landing',
      compositionInput: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json is machine-readable but explicitly non-authoritative',
      missingControls: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? ['complete Release Tester runbook-v2 section-5 machine-output pack on exact staging ecd594c6', 'authoritative included/deferred scope classes at assembly time', 'dual non-preparer/non-implementer composed-tree PASS accounting for those outputs', 'final execution/pin provenance including the validator-v4 defer restriction'] : ['fresh post-compaction base capture and replacement pre-write lock', 'Release Tester artifact inventory rebound to op0+ops1-13 excluding op14', 'exact replacement staging commit/tree machine outputs', 'authoritative included/deferred scope classes at assembly time', 'review bindings for dual composed-tree PASS on replacement bytes', 'final execution/pin provenance including the validator-v4 defer restriction']) : ['Release Tester artifact inventory bound to staging commit 0371ee44/tree ef57c87c', 'exact pre-review machine outputs', 'authoritative included/deferred scope classes at assembly time', 'review bindings for dual composed-tree PASS', 'final execution/pin provenance'],
      positiveBoundary: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? 'Release Tester composition record and independent TRIGGER-1/mechanical recomposition evidence bind exact v2 tree 66587461, but they are preparer/mechanical evidence only and cannot substitute for section-5 outputs or final composed-tree PASS' : 'Noe/Angel/Ariel mechanical composition evidence for 0371 remains valid forensic TRIGGER-1 evidence but cannot authorize or bind replacement bytes; op13 scratch validation is diagnostic only') : 'Noe mechanical recomposition confirms exact tree/op ordering but expressly is not composed-tree review, landing approval, or validation evidence',
      risk: 'reviewers may begin from a mechanically correct but procedurally under-specified byte set; missing inventory can desynchronize exact-SHA heavy validation and pin restrictions'
    },
    recommendedAction: replacementAssemblyWindowOpen ? (batchV2CompositionBound ? 'Release Tester must publish the complete runbook-v2 section-5 machine-output pack bound to staging ecd594c6; final reviewers must account for that pack. Do not treat the composition record, TRIGGER-1 mechanical PASSes, or Noe decision-enabling prereview as substitutes.' : 'Release Tester must first publish the fresh post-compaction lock and replacement branch, then artifact inventory and exact pre-review machine outputs bound to the replacement staging commit before independent composed-tree review begins. Treat old 0371 mechanical evidence and op13 scratch trees as diagnostics only.') : 'Release Tester must publish the artifact inventory and exact pre-review machine outputs bound to staging 0371ee44 before independent composed-tree review begins. Treat Pluto/Noe draft/mechanical artifacts as inputs only, not substitutes.'
  });

  const compositionIncludesOracleWiring = latestBatchCompositionInput.includes('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb');
  const compositionIncludesOracleMachinery = latestBatchCompositionInput.includes('1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef');
  if (latestBatchCompositionIsV2 && !compositionIncludesOracleWiring) positive('batch-oracle-wiring-not-in-current-composition', 'latest CI Doctor v2 composition probe excludes oracle-manifest wiring pending explicit scope decision, so the earlier wiring-without-machinery dependency hazard is not present in the current proposed chain', {
    input: 'lane-evidence/ci-doctor/ci-validation-batch-composition-v2-2026-12-17.md',
    residualDecision: 'oracle wiring/machinery sequencing still requires explicit CTO/Noe scope disposition before any future inclusion'
  });
  if (compositionIncludesOracleWiring && !compositionIncludesOracleMachinery) upsertFinding({
    id: 'AW-BATCH-ORACLE-WIRING-MACHINERY-DEPENDENCY-BROKEN',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'batch composition probe includes oracle-manifest wiring but omits the oracle/money machinery patch that makes the wiring operative',
    owner: 'CI Doctor / CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      compositionInput: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json',
      wiringSha256: '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
      requiredMachinerySha256: '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
      complianceRequirement: 'lane-evidence/compliance/v5-oracle-manifest-wiring-canon-review-2026-12-17.md requires machinery plus exact manifest wiring in the same batch, or an explicit CTO-approved machinery-first sequence',
      consequence: 'the chained seven-patch probe proves mechanical applyability but does not exercise required-mode oracle validation; the manifest file is inert under the currently landed unhardened validator'
    },
    recommendedAction: 'Either add the exact oracle/money machinery patch to the same authoritative batch composition and replay required-mode positive/negative controls, or explicitly defer the wiring patch. Do not treat the current seven-patch chain as oracle-pin composition evidence.'
  });

  const migrationEolSha = ((migrationEolProposal.match(/[0-9a-f]{64}/) || [])[0]) || '40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8';
  const migrationEolPresent = migrationEolProposal.includes(migrationEolSha);
  const migrationEolPlutoConditionalPass = migrationEolPlutoReview.includes('PASS-with-amendments as a conditional batch candidate') && migrationEolPlutoReview.includes(migrationEolSha);
  const migrationEolCodeHealthPass = migrationEolCodeHealthReview.includes('Verdict: PASS') && migrationEolCodeHealthReview.includes(migrationEolSha);
  const migrationEolDoctrineRatified = ctoDocs.some(({ text }) => text.includes('Normalize-once doctrine') && text.includes('RATIFIED') && text.includes('migration SQL'));
  const migrationEolCiDoctorFail = migrationEolCiDoctorReview.includes('Verdict: FAIL / do-not-batch-as-is') && migrationEolCiDoctorReview.includes(migrationEolSha);
  const migrationEolCodeHealthAmended = migrationEolCodeHealthAmendment.includes('PASS-with-required-amendment') && migrationEolCodeHealthAmendment.includes('CI-EOL-1');
  const migrationEolBlockedAsIs = migrationEolCiDoctorFail || migrationEolCodeHealthAmended;
  const migrationEolTableRegistered = batchTable.includes(migrationEolSha);
  const migrationEolV2Sha = ((migrationEolV2Validation.match(/[0-9a-f]{64}/) || [])[0]) || null;
  const migrationEolV2Present = Boolean(migrationEolV2Sha && migrationEolV2Validation.includes('batch candidate only'));
  const migrationEolV2TableRegistered = Boolean(migrationEolV2Sha && (batchTable.includes(migrationEolV2Sha) || batchTable.includes('migration-eol-canonical-hash-hardening-ci-doctor-v2.patch')));
  const migrationEolV2ReviewClaimed = Boolean(migrationEolV2Sha && qaHeartbeats.includes(migrationEolV2Sha) && qaHeartbeats.includes('status=claim'));
  const migrationEolV2QaPass = Boolean(migrationEolV2Sha && migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2QaReplay.includes(migrationEolV2Sha) && migrationEolV2QaReplay.includes('16/16'));
  const migrationEolV2CodeHealthPass = Boolean(migrationEolV2Sha && migrationEolV2CodeHealthReview.includes('Verdict: PASS') && migrationEolV2CodeHealthReview.includes(migrationEolV2Sha) && /independent semantic probes/i.test(migrationEolV2CodeHealthReview));
  const migrationEolV2PatchReviewComplete = migrationEolV2QaPass && migrationEolV2CodeHealthPass;
  if (migrationEolV2Present) {
    positive('batch-migration-eol-v1-blocker-addressed-by-v2', 'migration EOL v1 semantic-control blocker has an amended v2 candidate claiming multiline execution-byte, lone-CR/mixed-ending, and cross-surface parity controls', {
      supersededPatchSha256: migrationEolSha,
      v2PatchSha256: migrationEolV2Sha,
      validation: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md',
      caveat: 'implementer validation only; not independent review evidence'
    });
    if (migrationEolV2QaPass) positive('batch-migration-eol-v2-independent-db-replay-pass', 'QA independently replayed exact migration-EOL v2 bytes with 16/16 DB-backed migration-runner tests, 36/36 focused sync/traceability tests, canonical 244-migration manifest validation, and scratch side-effect refusal probes', {
      review: 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md',
      patchSha256: migrationEolV2Sha,
      scopeBoundary: 'patch-level mechanical/DB replay only; does not replace Pluto doctrine/semantic review or composed-batch dual-PASS review'
    });
    if (migrationEolV2PatchReviewComplete) positive('batch-migration-eol-v2-patch-review-complete', 'migration-EOL v2 now has independent QA DB-backed replay PASS plus code-health semantic/mechanical PASS on exact bytes; remaining gate is composed-batch assembly/dual-PASS execution rather than patch deficiency', {
      qaReplay: 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md',
      codeHealthReview: 'lane-evidence/code-health/migration-eol-v2-review-2026-12-17.md',
      patchSha256: migrationEolV2Sha
    });
    if (!migrationEolV2PatchReviewComplete) upsertFinding({
      id: 'AW-BATCH-MIGRATION-EOL-V2-REVIEW-PENDING',
      class: 'migration-chain', severity: migrationEolV2QaPass ? 'medium' : 'high', status: 'tracked-batch-candidate',
      title: migrationEolV2QaPass
        ? 'migration EOL canonical-hash v2 has independent mechanical/DB replay PASS but still awaits doctrine/semantic review and composed-batch dual-PASS execution'
        : migrationEolV2TableRegistered
          ? 'migration EOL canonical-hash v2 candidate is registered batch material but still lacks independent PASS and authorized DB replay'
          : 'migration EOL canonical-hash v2 candidate is batch-only but still lacks independent PASS, authorized DB replay, and batch-table registration',
      owner: 'CI Doctor implementation; Pluto/QA/code-health independent review; CTO batch coordination', refs: { integration: ref },
      evidence: {
        v2Patch: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch',
        v2PatchSha256: migrationEolV2Sha,
        validation: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md',
        supersedesV1PatchSha256: migrationEolSha,
        priorV1Blocker: 'v1 artifact 40ccf610 was blocked as-is because the multiline-SQL execution-byte positive control was partly vacuous and doctrine amendments remained',
        implementerValidationClaims: ['multiline SQL fixture asserts LF-only execution bytes', 'lone-CR/mixed-ending content refused', 'runner/manifest/sync parity controls present', '36/36 focused tests and 244-migration manifest/sync validation pass'],
        requiredUnexecutedDbReplay: ['npx vitest run tests/unit/migration-runner.test.ts -t "CRLF migration worktree bytes"', 'npx vitest run tests/unit/migration-runner.test.ts -t "lone-CR and mixed-ending"'],
        batchTableRegistered: migrationEolV2TableRegistered,
        reviewClaimedUnderClaimCanon: migrationEolV2ReviewClaimed,
        qaIndependentMechanicalDbReplayPass: migrationEolV2QaPass,
        qaReplayReview: migrationEolV2QaPass ? 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md' : null,
        batchTableStillReferencesSupersededV1: migrationEolTableRegistered && !migrationEolV2TableRegistered,
        ctoDoctrineRuling: migrationEolDoctrineRatified ? 'lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md ratifies normalize-once canonical LF construction' : null
      },
      recommendedAction: migrationEolV2QaPass ? 'Do not batch the superseded v1 artifact. Route exact v2 bytes for Pluto doctrine/semantic review, then rely only on the composed-tree dual-PASS and exact final batch execution for closure.' : migrationEolV2TableRegistered ? 'Do not batch the superseded v1 artifact. Complete the claimed independent exact-v2 replay/review, including scratch-PostgreSQL migration-runner controls, before batch execution.' : 'Do not batch the superseded v1 artifact. Independent reviewers must review exact v2 bytes, at least one reviewer with scratch PostgreSQL must replay the required migration-runner controls, and the batch inventory must substitute/register the v2 hash explicitly before batch execution.'
    });
  }
  else if (migrationEolPresent && migrationEolTableRegistered && migrationEolPlutoConditionalPass) {
    if (migrationEolBlockedAsIs) positive('batch-migration-eol-review-triangulation', 'migration EOL reviews now triangulate on a required non-vacuous execution-byte control rather than treating the current patch as batch-final', {
      patchSha256: migrationEolSha,
      ciDoctorFail: migrationEolCiDoctorFail,
      codeHealthAmended: migrationEolCodeHealthAmended,
      plutoPassWithAmendments: migrationEolPlutoConditionalPass
    });
    else positive('batch-migration-eol-candidate-double-review-present', 'migration EOL canonical-hash candidate is in the batch table and carries Pluto PASS-with-amendments plus code-health independent PASS', {
      patchSha256: migrationEolSha,
      plutoConditionalPass: migrationEolPlutoConditionalPass,
      codeHealthPass: migrationEolCodeHealthPass
    });
    if (migrationEolBlockedAsIs || !migrationEolDoctrineRatified) upsertFinding({
      id: 'AW-BATCH-MIGRATION-EOL-DOCTRINE-OPEN',
      class: 'migration-chain', severity: 'high', status: migrationEolBlockedAsIs ? 'active' : 'tracked-batch-candidate',
      title: migrationEolBlockedAsIs ? 'migration EOL canonical-hash candidate is blocked as-is: execution-byte positive control is partly vacuous and ratified-doctrine amendments remain' : 'migration EOL canonical-hash candidate remains non-binding because CTO/migration-steward doctrine and residual CR/mixed-ending controls are not ratified',
      owner: 'CTO / migration steward / QA', refs: { integration: ref },
      evidence: {
        patchSha256: migrationEolSha,
        proposal: 'lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md',
        plutoReview: 'lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md',
        codeHealthReview: 'lane-evidence/code-health/qa-migration-eol-hardening-review-2026-12-17.md',
        plutoConditionalPass: migrationEolPlutoConditionalPass,
        codeHealthPass: migrationEolCodeHealthPass,
        reviewerDivergence: migrationEolBlockedAsIs ? 'resolved in favor of Pluto/CI Doctor: code-health amended its original PASS and now concurs the multiline SQL execution-byte control is blocking' : 'Pluto requires explicit doctrine plus lone-CR/mixed-ending, multiline SQL positive control, and cross-surface parity controls before final batch PASS; code-health records related observations as non-blocking',
        ciDoctorReview: migrationEolCiDoctorFail ? 'lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md verdict FAIL/do-not-batch-as-is for artifact 40ccf610' : null,
        codeHealthAmendment: migrationEolCodeHealthAmended ? 'lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md amends PASS to PASS-with-required-amendment' : null,
        batchTableRegistered: migrationEolTableRegistered,
        ctoDoctrineRuling: migrationEolDoctrineRatified ? 'lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md ratifies normalize-once canonical LF construction; remaining blockers are evidence/control amendments, not byte-form doctrine' : null
      },
      recommendedAction: migrationEolBlockedAsIs ? 'Do not batch artifact 40ccf610 as-is. QA must amend the migration fixture with a multiline string/data literal and assert stored LF-only bytes, cover lone-CR/mixed-ending refusal and cross-surface parity under the now-ratified normalize-once doctrine, then republish the amended patch/hash for independent review.' : 'Obtain explicit CTO/migration-steward byte-form doctrine and reconcile reviewer divergence before treating the candidate as batch-final. If normalization is ratified, ensure residual CR/mixed-ending behavior, multiline SQL positive control, and parity control are mechanically pinned in the final batch artifact.'
    });
  }

  const settlementPatchSha = 'f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679';
  const settlementTechnicallyPassed = settlementReview.includes('Technical verdict: PASS') && settlementReview.includes(settlementPatchSha);
  const settlementCtoDisposition = ctoDocs.some(({ text }) => text.includes('settlement-overlap') && text.includes('ratif'));
  const settlementCtoBatchIncludeRatified = ctoDocs.some(({ text }) => text.includes('settlement-overlap') && text.includes('BATCH-INCLUDE, ratified'));
  const settlementReferencePaths = Array.from(new Set(gitGrepAt(ref, settlementPatchSha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean)));
  const settlementNonReviewPaths = new Set([
    'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
    'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md',
    'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
    'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md',
    'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json'
  ]);
  const settlementSecondPassCandidates = settlementReferencePaths.filter((file) => {
    if (settlementNonReviewPaths.has(file) || file.startsWith('lane-evidence/anomaly-watcher/') || file.startsWith('lane-evidence/ci-doctor/ci-validation-batch-composition')) return false;
    const text = readFileAt(ref, file) || '';
    return text.includes(settlementPatchSha) && /verdict[^\n]{0,160}\bPASS\b/i.test(text);
  });
  const settlementSecondPassFile = settlementSecondPassCandidates.find((file) => file.startsWith('lane-evidence/qa-engineer/')) || settlementSecondPassCandidates[0] || null;
  const settlementConstructionProofInManifest = /fresh (contractor )?UUID/i.test(batchManifestCandidate) && /fixture invocation/i.test(batchManifestCandidate) && /zero by construction|cannot share/i.test(batchManifestCandidate);
  const settlementInTable = batchTable.includes('Settlement-overlap') || batchTable.includes('settlement-overlap');
  if (settlementTechnicallyPassed && settlementInTable) positive('batch-settlement-overlap-technical-pass-registered', 'settlement-overlap isolation repair is registered in batch canon and has Pluto technical PASS for the exact patch', {
    patchSha256: settlementPatchSha
  });
  if (settlementTechnicallyPassed && settlementCtoBatchIncludeRatified && (!settlementSecondPassFile || !settlementConstructionProofInManifest)) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-SECOND-PASS-AND-PROOF-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement-overlap batch-include is CTO-ratified but still lacks the required second independent PASS and/or manifest construction proof',
    owner: 'non-implementer reviewer / Noe batch manifest owner', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch',
      patchSha256: settlementPatchSha,
      firstTechnicalPass: 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
      ctoRuling: 'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md',
      secondIndependentPassFile: settlementSecondPassFile,
      constructionProofInManifest: settlementConstructionProofInManifest,
      ctoRequirement: 'second independent PASS plus a manifest paragraph showing fresh UUID per fixture invocation is the positive-control/collision-matrix proof; DB-backed execution is satisfied by exact-SHA heavy validation post-landing'
    },
    recommendedAction: 'Obtain a non-implementer second PASS on the exact patch and update the manifest with the fresh-UUID construction proof before composition freeze. Do not treat CTO batch-include ratification alone as review completion.'
  });
  else if (settlementTechnicallyPassed && settlementCtoBatchIncludeRatified) positive('batch-settlement-overlap-second-pass-and-proof-present', 'settlement-overlap batch-include carries second independent PASS evidence and manifest construction proof', {
    patchSha256: settlementPatchSha,
    secondIndependentPassFile: settlementSecondPassFile
  });

  if (settlementTechnicallyPassed && !settlementCtoDisposition) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-OVERLAP-DISPOSITION-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement-overlap fixture isolation repair has technical PASS but still lacks explicit CTO disposition and final batch execution',
    owner: 'CTO / Noe / batch coordinators', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch',
      patchSha256: settlementPatchSha,
      review: 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
      batchTableRegistered: settlementInTable,
      validationImpact: 'exact heavy validation remains probabilistically red while the isolation repair is unlanded'
    },
    recommendedAction: 'CTO must explicitly classify the product-test repair and keep it in the governed batch. Final closure requires batch landing plus deterministic exact heavy validation, not merely the technical pre-landing PASS.'
  });
}
