export function scanBindingRcState(ref, context) {
  const {
    readFileAt,
    listFilesAt,
    upsertFinding,
    positive,
    gitGrepAt
  } = context;
  const ctoAdjudication = readFileAt(ref, 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md') || '';
  const viktorVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const seedSource = readFileAt(ref, 'scripts/seed.ts') || '';
  const atlasFiles = listFilesAt(ref, 'lane-evidence/atlas');
  const reprovisionTranscripts = atlasFiles.filter((file) => /reprovision[-_]transcript|migration[-_]transcript|provisioning[-_]transcript/i.test(file));
  const provisioningRulePresent = ctoAdjudication.includes('reprovision') && ctoAdjudication.includes('complete migration transcript');
  const provisioningDefectCorroborated = viktorVerification.includes('Provisioning freshness FAIL') && viktorVerification.includes('0246+0247');
  const bindingRunProgress = readFileAt(ref, 'lane-evidence/atlas/binding-run-execution-in-progress-2026-12-18.md') || '';
  const freshPinProvisioningWitnessed = bindingRunProgress.includes('dbAbsentAtInit = true') && bindingRunProgress.includes('dbPresentAfterProvisioning = true') && bindingRunProgress.includes('migrations 244/244') && bindingRunProgress.includes('head 0248') && bindingRunProgress.includes('full transcript captured verbatim');
  if (provisioningRulePresent && provisioningDefectCorroborated && reprovisionTranscripts.length === 0) upsertFinding({
    id: 'AW-RC-BINDING-PROVISIONING-STALE',
    class: 'validation-evidence', severity: freshPinProvisioningWitnessed ? 'medium' : 'high', status: freshPinProvisioningWitnessed ? 'tracked-validation-pending' : 'active',
    title: freshPinProvisioningWitnessed
      ? 'binding run witnesses fresh exact-pin provisioning through 0248, but the complete migration transcript artifact is not yet published in lane evidence'
      : 'binding certification database is corroborated stale against pin migrations 0246/0247 and no reprovision transcript artifact is present',
    owner: 'Atlas; CTO certification gate', refs: { integration: ref },
    evidence: {
      ctoAdjudication: 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md',
      viktorVerification: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md',
      permanentRule: 'binding certification DB must be provisioned or migrated-forward at the pin with complete migration transcript preserved as certification evidence',
      missingPinMigrations: ['0246', '0247'],
      currentPinProvisioningWitness: freshPinProvisioningWitnessed ? 'lane-evidence/atlas/binding-run-execution-in-progress-2026-12-18.md reports dbAbsentAtInit/dbPresentAfterProvisioning, 244/244 migrations through 0248, and verbatim transcript capture on the fresh database' : null,
      reprovisionTranscripts
    },
    recommendedAction: freshPinProvisioningWitnessed
      ? 'Before binding acceptance, publish the complete migration/provisioning transcript artifact referenced by the in-progress note and bind it to the active run identity/pin. Do not treat the prose witness as a substitute for the transcript.'
      : 'Do not treat any binding-RC run as certification evidence until the database is reprovisioned/migrated forward at the exact pin and the complete transcript is preserved in lane evidence.'
  });
  else if (provisioningRulePresent && reprovisionTranscripts.length) positive('rc-binding-reprovision-transcript-present', 'binding reprovision/migration transcript artifact is present', { reprovisionTranscripts });

  const realDomainSeeds = ['info@truckprovider.com'].filter((needle) => seedSource.includes(needle));
  const purityRulePresent = ctoAdjudication.includes('every email at every tier is @example.invalid') && ctoAdjudication.includes('no exceptions');
  const syntheticSweepV1Proposal = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md') || '';
  const syntheticSweepV1Sha = ((syntheticSweepV1Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticSweepV2Proposal = readFileAt(ref, 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md') || '';
  const syntheticSweepV2Sha = ((syntheticSweepV2Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticSweepProposal = syntheticSweepV2Proposal || syntheticSweepV1Proposal;
  const syntheticSweepSha = syntheticSweepV2Sha || syntheticSweepV1Sha;
  const syntheticSweepVersion = syntheticSweepV2Sha ? 'v2' : syntheticSweepV1Sha ? 'v1' : null;
  const syntheticSweepV1FailedUniversal = Boolean(syntheticSweepV1Sha && (readFileAt(ref, 'lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md') || '').includes(syntheticSweepV1Sha) && (readFileAt(ref, 'lane-evidence/ci-doctor/synthetic-email-sweep-review-2026-12-17.md') || '').includes('FAIL as the claimed universal synthetic-email closure'));
  const syntheticSweepAlvaReview = readFileAt(ref, 'lane-evidence/alva/synthetic-email-sweep-semantic-review-2026-12-17.md') || '';
  const syntheticSweepV1ExactRotationPass = Boolean(syntheticSweepV1Sha && syntheticSweepAlvaReview.includes(syntheticSweepV1Sha) && syntheticSweepAlvaReview.includes('PASS on the assigned exact-bytes semantic axis') && syntheticSweepAlvaReview.includes('explicit non-closure caveat'));
  const syntheticSweepPortalVerification = readFileAt(ref, 'lane-evidence/avatar/email-sweep-portal-completeness-verification.md') || '';
  const syntheticSweepV2PortalCorroborated = syntheticSweepPortalVerification.includes('v2 patch re-verification') && syntheticSweepPortalVerification.includes('portal-critical scope **unchanged and still complete**');
  const syntheticMatrixRepinProposal = readFileAt(ref, 'lane-evidence/noe/synthetic-email-matrix-repin-companion-proposal-2026-12-17.md') || '';
  const syntheticMatrixRepinSha = ((syntheticMatrixRepinProposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const syntheticMatrixRepinStaged = Boolean(syntheticMatrixRepinSha && (syntheticMatrixRepinProposal.includes('batch material only') || syntheticMatrixRepinProposal.includes('Evidence-only batch companion')));
  const syntheticValidatorReview = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md') || '';
  const syntheticValidatorFailed = syntheticValidatorReview.includes('Verdict: FAIL for batch inclusion as a certification control') && syntheticValidatorReview.includes('multiline `insert into users`');
  const syntheticValidatorV3NoeReview = readFileAt(ref, 'lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md') || '';
  const syntheticValidatorV3SecurityReview = readFileAt(ref, 'lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md') || '';
  const validatorV3Sha = '05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e';
  const syntheticValidatorV3DualCovered = syntheticValidatorV3NoeReview.includes(validatorV3Sha) && syntheticValidatorV3NoeReview.includes('Verdict: PASS') && syntheticValidatorV3SecurityReview.includes(validatorV3Sha) && syntheticValidatorV3SecurityReview.includes('PASS for validator-v3 complementary non-static axes');
  const syntheticSweepStaged = Boolean(syntheticSweepSha && (syntheticSweepProposal.includes('batch material only') || syntheticSweepProposal.includes('Evidence-only batch candidate')) && (syntheticSweepVersion === 'v2' || syntheticSweepProposal.includes('41 exact `info@truckprovider.com` literals')));
  const syntheticReferencePaths = syntheticSweepSha ? Array.from(new Set(gitGrepAt(ref, syntheticSweepSha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const syntheticIndependentReviewFiles = syntheticReferencePaths.filter((file) => !/^lane-evidence\/(noe|anomaly-watcher|cto)\//.test(file) && !/heartbeats\.md$/.test(file));
  const syntheticIndependentPassFiles = syntheticIndependentReviewFiles.filter((file) => /verdict[^\n]{0,140}\bPASS\b/i.test(readFileAt(ref, file) || ''));
  const syntheticIndependentFailFiles = syntheticIndependentReviewFiles.filter((file) => /verdict[^\n]{0,140}\bFAIL\b/i.test(readFileAt(ref, file) || ''));
  if (syntheticMatrixRepinStaged) positive('rc-synthetic-email-matrix-repin-companion-staged', 'Noe published the narrow Gate-C matrix re-pin companion for synthetic-email sweep v2; exact combined implementer validation reports matrix control green, 2 annotated negative controls, typecheck/eslint/apply checks green', {
    proposal: 'lane-evidence/noe/synthetic-email-matrix-repin-companion-proposal-2026-12-17.md',
    patchSha256: syntheticMatrixRepinSha,
    companionToSweepSha256: syntheticSweepSha,
    boundary: 'Noe authored both sweep and companion, so CI Doctor/QA independent re-review of the exact pair remains mandatory; final composed-byte matrix/estate validation still required'
  });
  if (syntheticValidatorV3DualCovered) positive('synthetic-email-estate-validator-v3-dual-complementary-pass', 'validator v3 supersedes the failed v1 context-window design: Noe exact-bytes PASS plus Security complementary non-static axes PASS reproduce static scan, focused tests, scratch DB estate, negative canary sensitivity, and reverse cleanliness', {
    patchSha256: validatorV3Sha,
    noePass: 'lane-evidence/noe/synthetic-email-estate-validator-v3-independent-review-2026-12-17.md',
    securityComplementaryPass: 'lane-evidence/security-reviewer/validator-v3-complementary-review-2026-12-18.md',
    restrictions: ['static-only scanning remains non-certifying', 'database estate plus committed canary required on exact candidate', 'OBS-1 legal-template identity remains separately adjudicated']
  });
  if (syntheticValidatorFailed && !syntheticValidatorV3DualCovered) upsertFinding({
    id: 'AW-VALIDATION-SYNTHETIC-EMAIL-VALIDATOR-CONTEXT-EVASION',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'synthetic-email estate validator failed independent review: multiline insert context evades detection with zero violations',
    owner: 'QA validator implementer / Noe or delegated independent reviewer', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/noe/synthetic-email-estate-validator-independent-review-2026-12-17.md',
      reviewedSha256: '7a9a3be5cbefd4749824d771c0a2b9b705d90b0ddfc53ab88587d3558722080d',
      zeroFindingProbe: 'ordinary.actor@example.com in a realistically formatted multiline insert into users was neither counted nor flagged; validator still reported pass/0 violations',
      rootCause: 'fixed line-distance/context-window heuristic rather than fail-closed SQL/identity classification',
      batchImpact: 'the validator cannot currently certify the synthetic estate even though the narrow matrix re-pin companion itself is not invalidated; direct scans/database evidence or corrected validator are required'
    },
    recommendedAction: 'Do not use the current validator as certification evidence. Correct it structurally to treat every non-example.invalid identity email in active user/contractor/test arrangement surfaces as a violation unless explicitly machine-classified as a negative control or non-identity fixture; add the multiline insert probe as a positive control and obtain fresh independent PASS.'
  });
  if (syntheticSweepStaged) positive('rc-synthetic-email-universal-sweep-staged', syntheticSweepVersion === 'v2' ? 'Noe published synthetic-email sweep v2 superseding the FAILed v1 closure claim: ordinary settlement synthetic actors rotate to @example.invalid and the two remaining auth-control-plane @example.com probes are explicitly classified; independent exact-bytes semantic review is still required' : 'Noe published a freeze-compliant synthetic-email sweep candidate covering all 41 exact real-domain owner literals across 31 files; independent review distinguishes the mechanically correct exact-literal rotation from the still-unproven universal-closure claim', {
    proposal: syntheticSweepVersion === 'v2' ? 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md' : 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md',
    patchSha256: syntheticSweepSha,
    version: syntheticSweepVersion,
    supersedesV1Sha256: syntheticSweepVersion === 'v2' ? syntheticSweepV1Sha : null,
    independentReview: syntheticIndependentFailFiles.length ? { failedFiles: syntheticIndependentFailFiles } : syntheticIndependentPassFiles.length ? { passFiles: syntheticIndependentPassFiles } : 'pending exact-bytes semantic review',
    v1ExactRotationIndependentPass: syntheticSweepV1ExactRotationPass ? 'lane-evidence/alva/synthetic-email-sweep-semantic-review-2026-12-17.md PASSes v1 only on the exact-bytes literal-rotation axis while explicitly confirming non-closure of universality' : null,
    v2PortalScopeCorroboration: syntheticSweepV2PortalCorroborated ? 'Avatar static portal re-verification: v2 portal-critical scope unchanged/complete; contractor-portal 1/1, contractor-ui 1/1, legal-signing 4/4 rotations, zero substitution leakage in portal specs' : null,
    unexecutedControls: 'fresh database seed, R24-DB canary, owner sign-in/MFA path, portal-critical e2e battery, lifecycle/runtime/performance harness consumers, and scratch negative-canary probe remain exact-candidate/authorized-host controls'
  });
  if (purityRulePresent && realDomainSeeds.length) upsertFinding({
    id: 'AW-RC-SYNTHETIC-EMAIL-PURITY-OPEN',
    class: 'forbidden-pattern', severity: 'high', status: syntheticSweepStaged ? 'tracked-active-repair' : 'active',
    title: syntheticSweepStaged
      ? syntheticMatrixRepinStaged
        ? 'synthetic estate still seeds a real-domain owner email; sweep v2 plus matrix re-pin companion are staged as the repair pair but exact-pair independent re-review, corrected estate validation, batch landing, and runtime canaries remain open'
        : syntheticIndependentFailFiles.length
          ? 'synthetic estate still seeds a real-domain owner email; sweep v2 semantic estate closure passed but exact patch failed batch readiness because it omitted the required Gate-C matrix re-pin'
          : syntheticIndependentPassFiles.length
            ? 'synthetic estate still seeds a real-domain owner email; universal sweep candidate has independent PASS but still requires batch landing and end-to-end canary proof'
            : 'synthetic estate still seeds a real-domain owner email; universal sweep candidate is staged but lacks independent exact-bytes review, batch landing, and end-to-end canary proof'
      : 'synthetic estate still seeds a real-domain owner email despite the permanent no-exemption purity rule',
    owner: 'product-engineer sweep owner; QA verifies canary', refs: { integration: ref },
    evidence: {
      ctoAdjudication: 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md',
      seedSource: 'scripts/seed.ts',
      realDomainSeeds,
      permanentRule: 'in synthetic estates every email at every tier is @example.invalid; violations are defects, not configuration choices',
      canary: 'produce-freeze-members.mjs syntheticEmailDomainOnly structural check',
      stagedRepair: syntheticSweepStaged ? {
        proposal: syntheticSweepVersion === 'v2' ? 'lane-evidence/noe/synthetic-email-universal-sweep-v2-proposal-2026-12-17.md' : 'lane-evidence/noe/synthetic-email-universal-sweep-proposal-2026-12-17.md',
        patchSha256: syntheticSweepSha,
        version: syntheticSweepVersion,
        implementerValidation: syntheticSweepVersion === 'v2' ? 'zero production-shaped literals, zero @synthetic.test identities, 41 exact synthetic.owner rotations, only annotated auth negative controls plus non-identity scanner fixture remain; typecheck/apply-check pass; QA validator in disposable archive reports 2 negative controls and 0 violations' : 'zero remaining exact literals in app/lib/db/scripts/tests on patched tree, 24/24 focused non-DB tests, typecheck and apply-check pass',
        v1FailureSuperseded: syntheticSweepVersion === 'v2' && syntheticSweepV1FailedUniversal ? 'v1 exact owner-literal rotation was mechanically correct but FAILed as universal closure for residual @synthetic.test actors and unclassified negative controls; v2 claims to close exactly those defects' : null,
        v1ExactRotationIndependentPass: syntheticSweepV1ExactRotationPass ? 'Alva independently PASSed v1 only as a pure exact-bytes literal rotation: 41/41 replacements, zero non-email byte changes, cross-surface consistency; this is necessary-component evidence, not universal-closure evidence' : null,
        v2PortalStaticCorroboration: syntheticSweepV2PortalCorroborated ? 'Avatar verified v2 portal scope unchanged/complete; runtime portal execution remains gated' : null,
        matrixRepinCompanion: syntheticMatrixRepinStaged ? {
          patchSha256: syntheticMatrixRepinSha,
          exactRepair: 'updates helper body pin to bceda6369658da40b148cdbe5474800ce79c44d3aeced75f0596a8d0e0c36309 and approved domain set to example.invalid',
          implementerCombinedValidation: 'matrix control green; estate validator static-only green in implementer archive; typecheck/eslint/apply checks green',
          independenceBoundary: 'Noe authored both sweep and companion, so exact pair still requires independent CI Doctor/QA re-review and final composed-byte validation'
        } : null,
        estateValidatorState: syntheticValidatorFailed ? 'QA estate validator is independently FAILed for multiline-context evasion; its green output cannot certify the pair' : 'estate validator review pending or absent',
        reviewBoundary: syntheticSweepVersion === 'v2' ? (syntheticMatrixRepinStaged ? 'CI Doctor semantic/negative-control review PASSed the estate scope but FAILed exact v2 batch readiness for the missing matrix re-pin; companion now claims exactly that narrow repair and the pair needs fresh exact-bytes independent review' : 'CI Doctor semantic/negative-control review PASSed the estate scope but FAILed exact v2 batch readiness because the matrix re-pin is absent') : 'independent semantic review adjudicated the exact owner-literal rotation mechanically correct, but found the candidate incomplete as universal synthetic-estate closure; DB/runtime canaries remain unexecuted',
        independentFailure: syntheticIndependentFailFiles.length ? 'independent review FAILed the current exact sweep artifact; inspect referenced review canon before batch use' : null,
        independentPassFiles: syntheticIndependentPassFiles,
        independentFailFiles: syntheticIndependentFailFiles
      } : null
    },
    recommendedAction: syntheticSweepStaged ? (syntheticMatrixRepinStaged ? 'Do not land directly. Treat sweep v2 plus the matrix re-pin companion as one exact repair pair: obtain independent exact-bytes re-review, correct or bypass the failed estate validator with structural/direct evidence, adjudicate scanner/matrix interactions on final assembled bytes, then execute fresh seed, owner sign-in/MFA, portal/runtime consumers, and R24-DB/negative-canary proof at exact SHA.' : syntheticIndependentFailFiles.length ? 'Do not batch v2 alone: the semantic estate scope is closed, but exact batch readiness FAILed for the missing Gate-C matrix re-pin. Use the narrow companion repair or equivalent exact artifact, then obtain fresh independent exact-bytes PASS and runtime canary proof.' : 'Do not land directly. Obtain independent exact-bytes semantic review of the staged sweep, include it in the authoritative batch with scanner allowance-hash interaction adjudicated on final assembled bytes, then execute fresh seed, owner sign-in/MFA, portal/runtime consumers, and R24-DB/negative-canary proof at exact SHA.') : 'Sweep all synthetic-estate real-domain references to example.invalid and re-prove the canary end to end; do not exempt the owner identity.'
  });
  else if (purityRulePresent) positive('rc-synthetic-email-purity-source-clean', 'canon seed source no longer contains the adjudicated real-domain owner email');
}


