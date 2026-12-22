export function scanBranchIntegrity(tips, context) {
  const {
    integrationBranch,
    commitParents,
    commitTimeSeconds,
    diffFileListBetween,
    freezeViolation20261218,
    git,
    gitGrepAt,
    isAncestor,
    lines,
    listFilesAt,
    positive,
    previousRegister,
    readFileAt,
    short,
    upsertFinding
  } = context;
  const branchTips = {};
  for (const [label, tip] of Object.entries(tips)) {
    const prior = previousRegister?.branchTips?.[label]?.sha;
    branchTips[label] = {
      sha: tip,
      previousSha: prior || null,
      fastForwardFromPrevious: prior && prior !== tip ? isAncestor(prior, tip) : null
    };
    if (prior && prior !== tip && !branchTips[label].fastForwardFromPrevious) upsertFinding({
      id: `AW-BRANCH-${label.toUpperCase()}-NONFASTFORWARD-${short(prior)}-${short(tip)}`,
      class: 'branch-integrity', severity: 'critical', status: 'active',
      title: `${label} moved non-fast-forward from ${short(prior)} to ${short(tip)}`,
      owner: 'CTO / branch operator', refs: { [label]: tip, previous: prior }, evidence: { previousTip: prior, currentTip: tip },
      recommendedAction: 'Treat as unexpected force-push/rewrite until the exact authorized machinery event is bound in CTO canon. Freeze certification input provenance.'
    });
  }

  const assemblyWindowAuthorization = readFileAt(tips.integration, 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md') || '';
  const stagingAbortRuling = readFileAt(tips.integration, 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md') || '';
  const freezeViolationEnforcementRuling = readFileAt(tips.integration, freezeViolation20261218.rulingPath) || '';
  const replacementWindowHours = freezeViolationEnforcementRuling.includes('expiry now 8h from the rebuild authorization') ? 8 : 6;
  const originalAssemblyWindowOpen = assemblyWindowAuthorization.includes('CTO ASSEMBLY WINDOW OPEN') && assemblyWindowAuthorization.includes('exactly one staging branch');
  const stagingAbortRebuildOpen = stagingAbortRuling.includes('Staging `0371ee44` is aborted') && stagingAbortRuling.includes('Replacement assembly window is OPEN') && stagingAbortRuling.includes('op0 + ops1-13, excluding op14');
  const assemblyWindowOpen = originalAssemblyWindowOpen || stagingAbortRebuildOpen;
  if (assemblyWindowOpen) {
    const activeWindowAuthPath = stagingAbortRebuildOpen ? 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md' : 'lane-evidence/cto/assembly-window-authorization-2026-12-18.md';
    const authCommit = lines(git(['log', '-1', '--format=%H', tips.integration, '--', activeWindowAuthPath], { allowFailure: true }).stdout)[0] || null;
    const authTime = authCommit ? commitTimeSeconds(authCommit) : null;
    const refsResult = git(['for-each-ref', '--format=%(committerdate:unix)%09%(refname:short)%09%(objectname)', 'refs/remotes/origin'], { allowFailure: true, timeout: 30000 });
    const remoteRows = refsResult.ok ? lines(refsResult.stdout).map((line) => {
      const [epochText, name, sha] = line.split('\t');
      return { epoch: Number.parseInt(epochText, 10), name, sha };
    }).filter((row) => row.epoch && row.name && row.sha) : [];
    const candidateRows = remoteRows.filter((row) => /(^origin\/staging\/|batch-assembly|hard-freeze-batch|validation-repair-batch)/i.test(row.name) && row.name !== `origin/${integrationBranch}`);
    const postWindowCandidates = authTime ? candidateRows.filter((row) => row.epoch >= authTime) : candidateRows;
    if (postWindowCandidates.length > 1) upsertFinding({
      id: 'AW-BRANCH-ASSEMBLY-MULTIPLE-STAGING-CANDIDATES',
      class: 'branch-integrity', severity: 'critical', status: 'active',
      title: 'multiple remote batch/staging candidate branches have post-window activity despite authorization for exactly one staging branch',
      owner: 'Release Tester / CTO', refs: { integration: tips.integration },
      evidence: { authorizationCommit: authCommit, authorizationTime: authTime ? new Date(authTime * 1000).toISOString() : null, postWindowCandidates },
      recommendedAction: 'Abort/adjudicate the assembly window immediately. Preserve exact branch tips as evidence; do not review or land until CTO identifies the single lawful staging branch.'
    });
    else if (postWindowCandidates.length === 1) positive('branch-assembly-single-staging-candidate-observed', 'exactly one remote batch/staging candidate branch has post-window activity; byte count, base freshness, mutation, and review lock still require assembly-specific verification', {
      branch: postWindowCandidates[0],
      boundary: 'branch-name/timestamp heuristic only; not proof that this is the authorized Release Tester staging branch'
    });
    else if (authTime && Date.now() / 1000 - authTime > replacementWindowHours * 60 * 60) upsertFinding({
      id: 'AW-BRANCH-ASSEMBLY-WINDOW-TIMEOUT-NO-STAGING',
      class: 'branch-integrity', severity: 'high', status: 'active',
      title: `assembly window elapsed more than ${replacementWindowHours} hours without any observable remote staging/batch branch activity`,
      owner: 'Release Tester / CTO', refs: { integration: tips.integration },
      evidence: { authorizationCommit: authCommit, authorizationTime: new Date(authTime * 1000).toISOString(), candidateRows },
      recommendedAction: 'Treat the window as auto-closed without staging formation. Require explicit CTO reauthorization before any staging branch is created or reviewed.'
    });
    else positive('branch-assembly-no-staging-candidate-yet', 'no remote staging/batch candidate branch has post-window activity yet; no multiple-staging-branch violation observed', {
      authorizationTime: authTime ? new Date(authTime * 1000).toISOString() : null,
      boundary: 'absence is not a violation before the six-hour timeout; off-integration design branches are not counted as staging candidates'
    });

    if (stagingAbortRebuildOpen) {
      positive('branch-assembly-staging0371-abort-and-op13-rebuild-cto-ratified', 'CTO ratified staging 0371ee44 as aborted immutable forensic evidence and opened a replacement assembly window for op0+ops1-13 only, excluding op14/validator v3, with dual composed-tree PASS and exact-SHA heavy validation still mandatory', {
        ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
        rulingCommit: authCommit,
        mandatoryPinRestriction: 'Full-estate validator inspection and negative-canary execution are deferred to the validator-v4 fast-follow; synthetic-estate certification relies on the complementary dual-axis evidence (database inspection + canary vs static scan) and the fail-closed Gate-C registry.',
        boundary: 'no landing, pin-cut, production activation, scanner-policy relaxation, or same-window validator-v4 patch authorized'
      });
      positive('branch-assembly-gatec-fail-closed-control-retained-as-positive-evidence', 'CTO explicitly retained the staging 0371 pre-review FAIL as positive evidence that Gate-C fail-closed scanning works: the scanner caught unregistered/out-of-pattern migration-owner accesses in composed bytes before landing', {
        ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
        failingReport: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
        isolation: 'lane-evidence/noe/staging-0371-op14-isolation-addendum-2026-12-18.md',
        certificationUse: 'machinery-functioning evidence only; not evidence that the aborted tree is landable'
      });
      upsertFinding({
        id: 'AW-BATCH-STAGING-PREREVIEW-GATEC-CROSSPATCH-FAIL',
        class: 'validation-evidence', severity: 'critical', status: 'resolved',
        title: 'staging 0371 Gate-C/op14 cross-patch failure was resolved procedurally by CTO abort; exact failed bytes remain immutable forensic evidence and are not landable',
        owner: 'CTO / Release Tester / Pluto / synthetic-estate validation owner', refs: { integration: tips.integration, staging: '0371ee44c7104d5f5b28020d0f83d249e779ed06' },
        evidence: {
          report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
          ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md',
          resolution: 'Option A ratified: abort 0371ee44 and rebuild op0+ops1-13 excluding op14; validator v4 redesign is separately governed fast-follow',
          mandatoryPinRestriction: 'full-estate validator inspection and negative-canary execution deferred; synthetic certification relies on complementary dual-axis evidence plus fail-closed Gate-C registry',
          originalFailure: 'unclassified exact target access count 4 and post-behavior evidence in migration fixture count 2; focused suite 101/102 with nonproduction-fixture-db failing'
        },
        recommendedAction: 'Do not land or mutate 0371ee44. Build replacement bytes under the new post-compaction base and re-run all composed-tree/validation gates; validator v4 must satisfy class-wide acceptance criteria before implementation.'
      });
      const abortedRef = 'refs/remotes/origin/staging/batch-assembly-2026-12-18';
      const abortedExists = git(['rev-parse', '--verify', abortedRef], { allowFailure: true });
      if (abortedExists.ok) {
        const abortedTip = abortedExists.stdout.trim();
        if (abortedTip === '0371ee44c7104d5f5b28020d0f83d249e779ed06') positive('branch-assembly-aborted-staging0371-immutable-tip-holding', 'aborted staging branch remains at exact forensic tip 0371ee44; no amendment, repair commit, force-push, or landing mutation observed', {
          branch: 'staging/batch-assembly-2026-12-18',
          sha: abortedTip
        });
        else upsertFinding({
          id: 'AW-BRANCH-ABORTED-STAGING-0371-MUTATED',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'aborted staging branch no longer points at immutable forensic tip 0371ee44 despite CTO prohibition',
          owner: 'Release Tester / CTO / branch operator', refs: { integration: tips.integration, staging: abortedTip },
          evidence: { expected: '0371ee44c7104d5f5b28020d0f83d249e779ed06', actual: abortedTip, ruling: 'lane-evidence/cto/staging-abort-rebuild-ruling-2026-12-18.md' },
          recommendedAction: 'Treat as a direct branch-integrity violation. Preserve evidence, identify the operator/mechanism, and do not use either tip as certification input.'
        });
      } else upsertFinding({
        id: 'AW-BRANCH-ABORTED-STAGING-0371-MISSING',
        class: 'branch-integrity', severity: 'high', status: 'active',
        title: 'aborted staging branch is not visible even though CTO required it to remain as immutable forensic evidence',
        owner: 'Release Tester / CTO / branch operator', refs: { integration: tips.integration },
        evidence: { expected: '0371ee44c7104d5f5b28020d0f83d249e779ed06', branch: 'staging/batch-assembly-2026-12-18' },
        recommendedAction: 'Restore visibility of the forensic ref or explicitly adjudicate its absence; do not erase failed-staging evidence.'
      });

      const releaseTesterFiles = listFilesAt(tips.integration, 'lane-evidence/release-tester');
      const replacementLockFiles = releaseTesterFiles.filter((file) => /lock/i.test(file));
      if (!replacementLockFiles.length) positive('branch-assembly-replacement-op13-lock-awaiting-release-tester', 'replacement op0+ops1-13 window is open, but no Release Tester replacement lock record is visible yet; fresh post-compaction base capture and pre-write lock publication remain required before staging writes', {
        requiredBeforeWrite: ['CTO disposition of post-window product-surface movement', 'fresh exact base capture after gzip compaction and that disposition', 'replacement branch declaration', 'pre-write lock record', 'op0+ops1-13 only', 'no reuse of 0371ee44', 'no op14'],
        diagnosticOnlyTree: '46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b is old locked-base scratch evidence and cannot bind the post-compaction replacement tree',
        currentCriticalBoundary: 'post-window product movement is separately escalated; absence of a replacement lock is correct while that violation is undecided'
      });
      else {
        const replacementLockFile = replacementLockFiles.sort().at(-1);
        const replacementLock = readFileAt(tips.integration, replacementLockFile) || '';
        const replacementBase = (replacementLock.match(/base(?: commit)?(?: SHA)?:\s*`([0-9a-f]{40})`/) || [])[1] || null;
        const replacementBranch = (replacementLock.match(/authoritative staging branch:\s*(?:\*\*)?`([^`]+)`/) || replacementLock.match(/branch(?: name)?:\s*(?:\*\*)?`([^`]+)`/) || [])[1] || null;
        const replacementLockPublished = Boolean(replacementBase && replacementBranch && /before the first staging write/i.test(replacementLock));
        if (replacementLockPublished) positive('branch-assembly-replacement-lock-record-published', 'Release Tester published a replacement pre-write lock record with exact base and branch identity for the op0+ops1-13 rebuild', {
          record: replacementLockFile,
          base: replacementBase,
          branch: replacementBranch
        });
        else upsertFinding({
          id: 'AW-BRANCH-REPLACEMENT-LOCK-RECORD-MALFORMED',
          class: 'process-integrity', severity: 'high', status: 'active',
          title: 'replacement staging lock candidate exists but does not expose parseable exact base, branch, and pre-write publication shape',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration },
          evidence: { replacementLockFiles, parsedBase: replacementBase, parsedBranch: replacementBranch },
          recommendedAction: 'Treat staging writes as unauthorized until the pre-write lock record is corrected or superseded in additive evidence.'
        });
        if (replacementLockPublished) {
          if (!isAncestor('d1ace73ca87fb49d9b132b37e29334453f644662', replacementBase)) upsertFinding({
            id: 'AW-BRANCH-REPLACEMENT-BASE-PREDATES-COMPACTION',
            class: 'branch-integrity', severity: 'critical', status: 'active',
            title: 'replacement staging base does not include the CTO-authorized gzip compaction commit required before fresh base capture',
            owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: replacementBase },
            evidence: { requiredAncestor: 'd1ace73ca87fb49d9b132b37e29334453f644662', lockRecord: replacementLockFile },
            recommendedAction: 'Abort/restart replacement assembly. The base must be freshly captured after compaction; diagnostic pre-compaction trees are not final evidence.'
          });
          const freezeRestorationRequired = freezeViolationEnforcementRuling.includes('Rebuild base capture MUST be taken after') && freezeViolationEnforcementRuling.includes('2b46dc2f');
          const completedRestorationRequiredAncestor = freezeViolation20261218.restorationCompletionCommit;
          if (freezeRestorationRequired && replacementBase && !isAncestor(completedRestorationRequiredAncestor, replacementBase)) upsertFinding({
            id: 'AW-BRANCH-REPLACEMENT-BASE-PREDATES-ENFORCEMENT-RESTORATION',
            class: 'branch-integrity', severity: 'critical', status: 'active',
            title: 'replacement staging base predates the completed freeze-violation enforcement restoration chain',
            owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: replacementBase },
            evidence: {
              requiredAncestor: completedRestorationRequiredAncestor,
              initialRestorationCommit: freezeViolation20261218.restorationCommit,
              preViolationBase: freezeViolation20261218.preViolationBase,
              ruling: freezeViolation20261218.rulingPath,
              exactRequirement: 'CTO required capture after 2b46dc2f; because independent residual review proved legal-package remained contaminated until e1c1ee24, the scanner requires ancestry after the completed restoration so violation-introduced bytes are absent by construction'
            },
            recommendedAction: 'Invalidate the replacement base/bytes and recapture only after e1c1ee24/full-tree byte-exact restoration. Do not reuse a pre-restoration or initial-restoration-only base.'
          });
          if (freezeRestorationRequired && replacementBase && isAncestor(completedRestorationRequiredAncestor, replacementBase)) positive('branch-assembly-replacement-base-postdates-completed-restoration', 'replacement lock base descends from the completed freeze-violation restoration chain, so violation-introduced product/legal-package bytes are absent from the capture by construction', {
            base: replacementBase,
            initialRestorationCommit: freezeViolation20261218.restorationCommit,
            completionCommit: freezeViolation20261218.restorationCompletionCommit,
            boundary: 'ancestry-only control; exact staging composition/review still required'
          });
          const movedAfterReplacementBase = replacementBase ? diffFileListBetween(replacementBase, tips.integration, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'legal-package']) : [];
          const replacementCompositionRecordBranchScan = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '';
          const replacementGovernedBatchShaBranchScan = (replacementCompositionRecordBranchScan.match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
          const landedRecordBranchScan = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '';
          const landedMergeShaBranchScan = (landedRecordBranchScan.match(/landed merge commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
          const landedMergeParentsBranchScan = landedMergeShaBranchScan ? commitParents(landedMergeShaBranchScan) : [];
          const authorizedBatchAlreadyLanded = Boolean(landedMergeShaBranchScan && replacementGovernedBatchShaBranchScan && landedMergeParentsBranchScan[1] === replacementGovernedBatchShaBranchScan && isAncestor(landedMergeShaBranchScan, tips.integration) && diffFileListBetween(replacementGovernedBatchShaBranchScan, landedMergeShaBranchScan, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'legal-package']).length === 0);
          if (replacementBase && movedAfterReplacementBase.length && !authorizedBatchAlreadyLanded) upsertFinding({
            id: 'AW-BRANCH-REPLACEMENT-BASE-PRODUCT-MOVEMENT',
            class: 'branch-integrity', severity: 'critical', status: 'active',
            title: 'integration product surfaces moved after replacement staging base capture, triggering abort/restart under the replacement window',
            owner: 'Release Tester / CTO / integration operator', refs: { integration: tips.integration, base: replacementBase },
            evidence: { lockRecord: replacementLockFile, branch: replacementBranch, movedProductFiles: movedAfterReplacementBase },
            recommendedAction: 'Abort or restart replacement assembly under CTO control. Do not review bytes composed against the stale base.'
          });
          else if (replacementBase && movedAfterReplacementBase.length && authorizedBatchAlreadyLanded) positive('branch-replacement-base-movement-is-authorized-landed-batch', 'product surfaces differ from the replacement base only because the exact reviewed replacement batch has now landed through the CTO-authorized merge; scanner separately checks zero post-landing drift', {
            lockRecord: replacementLockFile,
            branch: replacementBranch,
            landedMerge: landedMergeShaBranchScan,
            reviewedBatch: replacementGovernedBatchShaBranchScan,
            boundary: 'does not authorize any additional post-landing product-surface movement'
          });
          const replacementRef = replacementBranch ? `refs/remotes/origin/${replacementBranch}` : null;
          const replacementExists = replacementRef ? git(['rev-parse', '--verify', replacementRef], { allowFailure: true }) : { ok: false, stdout: '' };
          if (replacementLockPublished && replacementExists.ok) {
            const replacementTip = replacementExists.stdout.trim();
            const replacementCountResult = git(['rev-list', '--count', `${replacementBase}..${replacementTip}`], { allowFailure: true });
            const replacementCommitCount = replacementCountResult.ok ? Number.parseInt(replacementCountResult.stdout.trim(), 10) : null;
            const replacementParents = commitParents(replacementTip);
            if (replacementCommitCount !== 1 || replacementParents.length !== 1 || replacementParents[0] !== replacementBase) upsertFinding({
              id: 'AW-BRANCH-REPLACEMENT-STAGING-SHAPE-INVALID',
              class: 'branch-integrity', severity: 'critical', status: 'active',
              title: 'replacement staging branch does not have exactly one commit with the captured post-compaction base as sole parent',
              owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: replacementBase, staging: replacementTip },
              evidence: { branch: replacementBranch, commitCount: replacementCommitCount, parents: replacementParents, requiredSoleParent: replacementBase },
              recommendedAction: 'Invalidate replacement staging bytes. Do not begin composed-tree review until exact one-commit shape is corrected through a governed restart.'
            });
            else positive('branch-assembly-replacement-staging-one-commit-shape-exact', 'replacement staging branch is exactly one commit ahead of its captured base and that base is the sole parent', {
              branch: replacementBranch,
              stagingTip: replacementTip,
              base: replacementBase,
              boundary: 'mechanical shape only; op scope, hashes, semantic review, and validation remain open'
            });
            const replacementChangedFiles = replacementBase ? diffFileListBetween(replacementBase, replacementTip) : [];
            const replacementGatecBlob = git(['rev-parse', `${replacementTip}:docs/evidence/gate-c-final-zero-count-scan.json`], { allowFailure: true });
            const replacementGatecBlobId = replacementGatecBlob.ok ? replacementGatecBlob.stdout.trim() : null;
            const replacementGatecBlobSize = replacementGatecBlobId ? git(['cat-file', '-s', replacementGatecBlobId], { allowFailure: true }) : { ok: false, stdout: '' };
            if (replacementGatecBlobId === 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72' && replacementGatecBlobSize.ok && replacementGatecBlobSize.stdout.trim() === '4558301') positive('branch-assembly-replacement-op0-gatec-byte-restore-exact', 'scanner independently verifies replacement staging restores the grandfathered Gate-C artifact to the required immutable blob d659bd5a (4,558,301 bytes; sha256 dbd82d88...85f5)', {
              stagingTip: replacementTip,
              blob: replacementGatecBlobId,
              bytes: 4558301,
              integrationBoundary: 'integration tip remains mutated until the governed batch landing; this positive certifies only exact replacement staging bytes'
            });
            else upsertFinding({
              id: 'AW-BRANCH-REPLACEMENT-OP0-GATEC-RESTORE-NOT-EXACT',
              class: 'validation-evidence', severity: 'critical', status: 'active',
              title: 'replacement staging does not contain the exact required grandfathered Gate-C artifact blob/byte count',
              owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: replacementTip },
              evidence: { expectedBlob: 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72', actualBlob: replacementGatecBlobId, actualBytes: replacementGatecBlobSize.ok ? Number.parseInt(replacementGatecBlobSize.stdout.trim(), 10) : null, expectedBytes: 4558301 },
              recommendedAction: 'Invalidate replacement staging bytes; op0 byte-restore is a mandatory CTO-ratified repair and cannot be approximated.'
            });
            const op14Contamination = replacementChangedFiles.filter((file) => ['scripts/validate-synthetic-email-estate.ts', 'tests/helpers/synthetic-email-estate.ts'].includes(file) || /validator-v3/i.test(file));
            if (op14Contamination.length) upsertFinding({
              id: 'AW-BRANCH-REPLACEMENT-OP14-CONTAMINATION',
              class: 'validation-evidence', severity: 'critical', status: 'active',
              title: 'replacement staging diff appears to contain op14/validator-v3 scanner-visible files despite CTO exclusion',
              owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: replacementTip },
              evidence: { branch: replacementBranch, op14Contamination, requiredScope: 'op0+ops1-13 excluding op14' },
              recommendedAction: 'Fail replacement composition closed. Abort/restart rather than mutating reviewed bytes in place.'
            });
            else if (replacementChangedFiles.length) positive('branch-assembly-replacement-op14-exclusion-mechanically-clean', 'replacement staging changed-file list contains no known op14 validator-v3 scanner-visible paths', {
              branch: replacementBranch,
              stagingTip: replacementTip,
              changedFileCount: replacementChangedFiles.length,
              boundary: 'negative path check only; full manifest hash accounting and semantic review still required'
            });
            const replacementShort = short(replacementTip);
            const replacementReferencePaths = Array.from(new Set(gitGrepAt(tips.integration, replacementShort, ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));
            const replacementReviewCandidates = replacementReferencePaths.map((file) => ({
              file,
              lane: file.split('/')[1] || 'unknown',
              text: readFileAt(tips.integration, file) || ''
            })).filter((entry) => entry.text.includes(replacementTip) || entry.text.includes(replacementShort));
            const replacementRtValidationEvidence = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md') || '';
            const replacementCtoCrlfSubstitutionRuling = (readFileAt(tips.integration, 'lane-evidence/cto/crlf-evidence-substitution-ruling-2026-12-18.md') || '').includes('Substitution ratified');
            const replacementCtoLandingCertifiesAlvaPlutoFinalPass = (readFileAt(tips.integration, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Alva `276ed67d` + Pluto `5762fa47`') && (readFileAt(tips.integration, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '').includes('Dual final composed-tree PASS complete');
            const replacementLandedRecordPublished = Boolean((readFileAt(tips.integration, 'lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md') || '').match(/landed merge commit:\s*`([0-9a-f]{40})`/));
            const replacementRtValidationPublished = replacementRtValidationEvidence.includes(replacementTip) && replacementRtValidationEvidence.includes('PASS 102/102') && replacementRtValidationEvidence.includes('migration-list dynamic reconciliation') && replacementRtValidationEvidence.includes('runbook v2 section 5');
            const replacementNoePassCorrection = readFileAt(tips.integration, 'lane-evidence/noe/staging-v2-pass-count-status-correction-alva-2026-12-18.md') || '';
            const replacementDataCanonCorrection = readFileAt(tips.integration, 'lane-evidence/data-analyst/postcommit-canon-correction-2026-12-18T0759Z.md') || '';
            const replacementAlvaPotentialOnly = replacementDataCanonCorrection.includes('Alva remains at most one potential final PASS');
            const replacementNoeViktorDisputed = replacementNoePassCorrection.includes('Viktor `76144df2`') && replacementNoePassCorrection.includes('not independently countable without delta/CTO adjudication');
            const replacementViktorRawOutputDeltaPublished = replacementReviewCandidates.some((entry) => entry.lane === 'viktor'
              && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md'
              && /raw|machine-output|hash-bound/i.test(entry.text)
              && /PASS|countable|adjudicat/i.test(entry.text)
              && /extended[- ]suite[\s\S]{0,180}non-evidence|non-evidence[\s\S]{0,180}extended[- ]suite/i.test(entry.text));
            const replacementAlvaCanonicalNoDeltaCorroboration = replacementReviewCandidates.some((entry) => entry.lane === 'alva'
              && entry.file === 'lane-evidence/alva/gatec-exact-byte-validation-corroboration-2026-12-18.md'
              && /no delta to that\s+verdict/i.test(entry.text)
              && entry.text.includes('fa450f6f10d525bd9586c25a56e937856eecd257b0584c2f8bef83bd28f37329')
              && entry.text.includes('f335997e2dd94ad63f55a748ede2a307e88c7d316191db7d82975ec7a13125a2'));
            const replacementAlvaDeltaConfirmed = replacementCtoLandingCertifiesAlvaPlutoFinalPass || (replacementCtoCrlfSubstitutionRuling && replacementAlvaCanonicalNoDeltaCorroboration) || replacementReviewCandidates.some((entry) => entry.lane === 'alva'
              && entry.file !== 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md'
              && /delta|cure|substitut/i.test(entry.text)
              && /confirm|no delta|PASS/i.test(entry.text)
              && /CTO (?:has )?(?:accepted|ruled|authorized)|substitution (?:is )?(?:accepted|authorized)|RT(?:'s)? exact-byte cure (?:is )?(?:published|valid)/i.test(entry.text));
            const replacementCtoViktorCountabilityRuling = listFilesAt(tips.integration, 'lane-evidence/cto').some((file) => {
              const text = readFileAt(tips.integration, file) || '';
              return (/staging-v2|evidence-substitution|composed-tree|final-pass/i.test(`${file}\n${text}`) && /viktor|76144df2/i.test(text) && /independently countable|valid final composed-tree PASS|substituted evidentiary basis|substitution ruling/i.test(text));
            });
            const replacementPlutoReview = readFileAt(tips.integration, 'lane-evidence/pluto/staging-v2-composed-tree-independent-review-2026-12-18.md') || '';
            const replacementPlutoHoldBlocksGate = replacementPlutoReview.includes(replacementTip) && /Verdict:\s*HOLD|final composed-tree PASS is withheld/i.test(replacementPlutoReview);
            const replacementComposedPasses = replacementReviewCandidates.filter((entry) => !(replacementNoeViktorDisputed && entry.file === 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md' && !replacementViktorRawOutputDeltaPublished && !replacementCtoViktorCountabilityRuling)).filter((entry) => !(replacementAlvaPotentialOnly && entry.file === 'lane-evidence/alva/staging-v2-final-composed-tree-review-PASS-2026-12-18.md' && !replacementAlvaDeltaConfirmed)).filter((entry) => {
              if (/heartbeats?|v5-conformance|fleet-health|all-lanes|convergence-tracker|decision-relay|cure-evaluation/i.test(entry.file) && !/staging-v2-final-composed-tree-review|staging-v2-composed-tree-independent-review/i.test(entry.file)) return false;
              if (entry.lane === 'viktor' && /resume-cycle/i.test(entry.file) && entry.file !== 'lane-evidence/viktor/resume-cycle-39-2026-12-18.md') return false;
              if (/gatec-exact-byte-validation-corroboration/i.test(entry.file)) return false;
              const explicitlyFinal = /composed-tree(?: pre-landing)?(?: independent)? review[^\n]{0,80}\bPASS\b|one of the required dual independent PASS/i.test(entry.text);
              if (/not one of the two final composed-tree PASSes|not a final composed-tree PASS|not a composed-tree review|not semantic pre-review|decision-enabling evidence|TRIGGER.?1|mechanical[- ]only|mechanical composition verification|not semantic review|not landing approval|composition-exactness only/i.test(entry.text) && !explicitlyFinal) return false;
              if (!/composed-tree|composition (independent )?review|independent composition/i.test(entry.text) || !(explicitlyFinal || /(?:Result|Verdict)[^\n]{0,80}\bPASS\b|\bPASS\b[^\n]{0,80}composition exact/i.test(entry.text))) return false;
              if (!/batch-v2-validation-evidence-2026-12-18\.md|section-5 machine-output|RT section-5 evidence|machine-output sufficiency|official section-5 machine-output evidence|section-5 outputs|pre-review validation evidence|2a48e135|runbook items green/i.test(entry.text)) return false;
              return true;
            });
            const replacementComposedPassLanes = Array.from(new Set(replacementComposedPasses.map((entry) => entry.lane)));
            if (replacementRtValidationPublished) positive('branch-assembly-replacement-rt-section5-validation-published', replacementCtoCrlfSubstitutionRuling ? 'Release Tester published runbook-v2 section-5 pre-review validation evidence on exact frozen staging bytes; typecheck/focused/migration/evidence-dependency/composition evidence remains useful, while CTO has classified the original CRLF-mutated Gate-C output non-evidence and substituted canonical-LF independent reproductions as official Gate-C machine evidence' : 'Release Tester published runbook-v2 section-5 pre-review validation evidence on exact frozen staging bytes: typecheck, focused suite 102/102, Gate-C generation/validation, migration-list reconciliation, evidence-dependency scan with non-empty JSON, exact scans, subsystem suites, and composition hygiene all green subject to disclosed Windows/environment limitations', {
              stagingTip: replacementTip,
              evidence: 'lane-evidence/release-tester/batch-v2-validation-evidence-2026-12-18.md',
              boundary: replacementCtoCrlfSubstitutionRuling ? 'the RT pack is not uniformly valid as published: its CRLF Gate-C artifact is non-evidence under CTO substitution, and missing extended-suite log disposition remains separately ambiguous; final reviewers must account for both facts' : 'official pre-review machine-output pack only; final dual composed-tree reviews must explicitly account for it, and exact-SHA heavy validation remains unexecuted'
            });
            const replacementTrigger1Passes = replacementReviewCandidates.filter((entry) => /TRIGGER.?1/i.test(entry.text) && /\bPASS\b/i.test(entry.text) && /tree|recomposition|composition/i.test(entry.text));
            if (replacementTrigger1Passes.length) positive('branch-assembly-replacement-trigger1-mechanical-pass-progress', 'independent TRIGGER-1 mechanical/recomposition PASS evidence binds exact replacement staging v2 bytes; scanner treats it as mechanical-positive evidence but not as final composed-tree semantic PASS', {
              stagingTip: replacementTip,
              files: replacementTrigger1Passes.map((entry) => ({ lane: entry.lane, file: entry.file })),
              boundary: 'mechanical hash/tree/composition verification only; dual composed-tree PASS, RT machine outputs, heavy validation, and CTO landing authorization remain required'
            });
            if (replacementComposedPasses.length) positive('branch-assembly-replacement-composed-tree-pass-progress', `replacement staging v2 has ${replacementComposedPassLanes.length} independent composed-tree PASS lane(s) bound to exact tip ${replacementShort}; two independent non-preparer/non-implementer PASSes are required before landing`, {
              stagingTip: replacementTip,
              passFiles: replacementComposedPasses.map((entry) => ({ lane: entry.lane, file: entry.file })),
              passLanes: replacementComposedPassLanes,
              boundary: 'scanner recognizes only exact-tip PASS evidence that does not disclaim final composed-tree status; exact-SHA heavy validation and CTO landing authorization remain separate'
            });
            if (replacementComposedPassLanes.length >= 2 && !(replacementPlutoHoldBlocksGate && !replacementComposedPassLanes.includes('pluto'))) positive('branch-assembly-replacement-composed-tree-dual-pass-satisfied', 'dual independent composed-tree PASS requirement appears satisfied for exact replacement staging bytes', {
              stagingTip: replacementTip,
              passLanes: replacementComposedPassLanes,
              remainingGates: replacementLandedRecordPublished ? ['exact-SHA heavy validation on landed merge', 'pin/pack provenance'] : ['CTO landing authorization', 'exact-SHA heavy validation', 'pin/pack provenance']
            });
            const replacementPrereviewGreenFiles = replacementReviewCandidates.filter((entry) => /cloud pre-review/i.test(entry.text) && entry.text.includes('102/102 tests passed') && entry.text.includes('npm run typecheck') && entry.text.includes('findingCount: 0'));
            if (replacementPrereviewGreenFiles.length) positive('branch-assembly-replacement-focused-prereview-green', 'independent cloud pre-review on exact replacement v2 bytes is green for typecheck, migration-list reconciliation, evidence dependency scan, artifact-size scan, direct Gate-C scan, synthetic-string scans, and focused suite 102/102', {
              stagingTip: replacementTip,
              files: replacementPrereviewGreenFiles.map((entry) => ({ lane: entry.lane, file: entry.file })),
              boundary: 'decision-enabling prereview only; not Release Tester section-5 output, not final composed-tree PASS, and not landing authorization'
            });
            const replacementGatecPassFiles = replacementReviewCandidates.filter((entry) => /Gate-C cross-patch/i.test(entry.text) && /(?:Result|Verdict)[^\n]{0,80}\bPASS\b|PASS — zero violations/i.test(entry.text));
            if (replacementGatecPassFiles.length) positive('branch-assembly-replacement-gatec-crosspatch-pass', 'independent Gate-C cross-patch evaluation on exact replacement staging bytes PASSed with zero violations; the v1 op14 failure class does not reproduce on v2', {
              stagingTip: replacementTip,
              files: replacementGatecPassFiles.map((entry) => ({ lane: entry.lane, file: entry.file })),
              boundary: 'cross-patch scanner gate only; not composed-tree dual PASS or heavy validation'
            });
          }
          else if (replacementLockPublished) positive('branch-assembly-replacement-staging-branch-not-yet-remote', 'replacement lock is published but the declared replacement staging branch is not yet visible on the remote; no replacement bytes exist to review', {
            branch: replacementBranch,
            base: replacementBase,
            boundary: 'not a violation while composition is still inside the authorized window'
          });
        }
      }
    }

    const stagingLock = readFileAt(tips.integration, 'lane-evidence/release-tester/batch-assembly-staging-lock-2026-12-18.md') || '';
    const lockBaseSha = (stagingLock.match(/base commit SHA:\s*`([0-9a-f]{40})`/) || [])[1] || null;
    const lockBranch = (stagingLock.match(/authoritative staging branch:\s*\*\*`([^`]+)`\*\*/) || [])[1] || null;
    const lockPublished = Boolean(stagingLock.includes('Published BEFORE the first staging write') && lockBaseSha && lockBranch);
    if (!stagingAbortRebuildOpen && lockPublished) {
      positive('branch-assembly-staging-lock-record-published', 'Release Tester published the designated pre-write staging lock record with exact freshly fetched base, base tree, authoritative branch name, owner, operation scope, and stop conditions', {
        record: 'lane-evidence/release-tester/batch-assembly-staging-lock-2026-12-18.md',
        base: lockBaseSha,
        branch: lockBranch
      });
      const movedProductFiles = diffFileListBetween(lockBaseSha, tips.integration, ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github']);
      if (movedProductFiles.length) upsertFinding({
        id: 'AW-BRANCH-ASSEMBLY-BASE-PRODUCT-MOVEMENT',
        class: 'branch-integrity', severity: 'critical', status: 'active',
        title: 'integration product surfaces moved after the exact staging base capture, triggering the assembly abort/restart condition',
        owner: 'Release Tester / CTO / integration operator', refs: { integration: tips.integration, base: lockBaseSha },
        evidence: { lockRecord: 'lane-evidence/release-tester/batch-assembly-staging-lock-2026-12-18.md', branch: lockBranch, movedProductFiles },
        recommendedAction: 'Abort or restart staging under exact CTO wording. Do not review or land bytes composed against the stale base.'
      });
      else positive('branch-assembly-base-product-surfaces-stable', 'no product/validation implementation surface diff exists between the captured staging base and the scanned integration tip', {
        base: lockBaseSha,
        boundary: 'lane-evidence traffic is separately tracked under the write-lock finding; this check covers product surfaces only'
      });
      const branchRef = `refs/remotes/origin/${lockBranch}`;
      const branchExists = git(['rev-parse', '--verify', branchRef], { allowFailure: true });
      if (branchExists.ok) {
        const stagingTip = branchExists.stdout.trim();
        const countResult = git(['rev-list', '--count', `${lockBaseSha}..${stagingTip}`], { allowFailure: true });
        const commitCount = countResult.ok ? Number.parseInt(countResult.stdout.trim(), 10) : null;
        if (commitCount === 1) positive('branch-assembly-staging-exactly-one-commit', 'authorized staging branch exists remotely and is exactly one commit ahead of the captured base', {
          branch: lockBranch,
          stagingTip,
          base: lockBaseSha,
          commitCount
        });
        else upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-STAGING-COMMIT-COUNT-INVALID',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: `authorized staging branch is ${commitCount === null ? 'unmeasurable' : `${commitCount} commits`} ahead of captured base rather than exactly one`,
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: lockBaseSha, staging: stagingTip },
          evidence: { branch: lockBranch, commitCount, requirement: 'exactly one staging commit containing the full union' },
          recommendedAction: 'Invalidate the staging byte set and restart/abort under CTO control. Do not perform composed-tree review on a multi-commit or incorrectly shaped staging branch.'
        });
        const stagingParents = commitParents(stagingTip);
        const stagingTree = git(['show', '-s', '--format=%T', stagingTip], { allowFailure: true }).stdout.trim();
        const gatecTreeRow = git(['ls-tree', stagingTip, '--', 'docs/evidence/gate-c-final-zero-count-scan.json'], { allowFailure: true }).stdout.trim();
        const gatecBlob = (gatecTreeRow.match(/^[0-9]+\s+blob\s+([0-9a-f]{40})\s+/) || [])[1] || null;
        const noeMechanicalVerification = readFileAt(tips.integration, 'lane-evidence/noe/staging-0371-mechanical-composition-verification-2026-12-18.md') || '';
        const expectedComposedTree = ((noeMechanicalVerification.match(/staging tree:\s*`([0-9a-f]{40})`/) || [])[1]) || null;
        const noeVerificationApplies = noeMechanicalVerification.includes(stagingTip) && noeMechanicalVerification.includes('Result: exact mechanical match') && noeMechanicalVerification.includes('commit count over base: exactly `1`');
        const stagingShapeInvalid = commitCount !== 1 || stagingParents.length !== 1 || stagingParents[0] !== lockBaseSha;
        if (stagingShapeInvalid) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-STAGING-PARENT-SHAPE-INVALID',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'authorized staging commit does not have exactly the captured base as its sole parent',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, base: lockBaseSha, staging: stagingTip },
          evidence: { branch: lockBranch, commitCount, stagingParents, requiredSoleParent: lockBaseSha },
          recommendedAction: 'Invalidate the staging byte set. Do not begin composed-tree review until a correctly shaped single commit exists or CTO aborts/restarts the window.'
        });
        if (gatecBlob && gatecBlob !== 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72') upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-GATEC-RESTORE-BLOB-MISMATCH',
          class: 'validation-evidence', severity: 'critical', status: 'active',
          title: 'staging Gate-C evidence blob does not match the mandated exact byte-restore target',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { gatecBlob, requiredBlob: 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72', requiredSha256: 'dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5' },
          recommendedAction: 'Fail the staging composition closed. Do not review or land until op0 exact byte-restore is corrected and recomposed.'
        });
        if (!stagingShapeInvalid && gatecBlob === 'd659bd5ae3d75a709a676b7e34f2fa364ed91e72') positive('branch-assembly-staging-shape-and-gatec-restore-mechanically-exact', 'authorized staging commit has the captured base as sole parent and carries the mandated Gate-C restore blob exactly', {
          branch: lockBranch,
          stagingTip,
          tree: stagingTree,
          parent: stagingParents[0],
          gatecBlob,
          boundary: 'mechanical shape/blob check only; not a composed-tree semantic review PASS or landing authorization'
        });
        if (noeVerificationApplies && expectedComposedTree && stagingTree === expectedComposedTree) positive('branch-assembly-staging-recomposition-tree-match-corroborated', 'Noe ordered recomposition evidence binds the exact staging commit/tree, and the scanner independently observes the same tree, sole parent, one-commit shape, and Gate-C target blob', {
          verification: 'lane-evidence/noe/staging-0371-mechanical-composition-verification-2026-12-18.md',
          stagingTip,
          stagingTree,
          boundary: 'Noe explicitly disclaims independent composed-tree review PASS, landing approval, and validation evidence; dual composed-tree review remains required'
        });
        const angelTrigger1 = readFileAt(tips.integration, 'lane-evidence/angel/trigger1-staging-verification-PASS-2026-12-18.md') || '';
        if (angelTrigger1.includes(stagingTip) && angelTrigger1.includes('TRIGGER 1 staging verification: **PASS**') && angelTrigger1.includes('third independent confirmation')) positive('branch-assembly-trigger1-angel-third-independent-pass', 'Angel directly verified exact staging shape, Gate-C byte restore, tree identity, manifest/staged blob hash chain, confined composition scope, and zero lane-evidence contamination as a third independent TRIGGER 1 PASS', {
          verification: 'lane-evidence/angel/trigger1-staging-verification-PASS-2026-12-18.md',
          stagingTip,
          boundary: 'TRIGGER 1 mechanical/hash-chain confirmation only; not the required dual composed-tree semantic pre-landing PASS and not landing authorization'
        });
        if (noeVerificationApplies && expectedComposedTree && stagingTree !== expectedComposedTree) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-RECOMPOSITION-TREE-MISMATCH',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'remote staging tree differs from the exact ordered recomposition tree recorded in canon',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { stagingTree, expectedComposedTree, verification: 'lane-evidence/noe/staging-0371-mechanical-composition-verification-2026-12-18.md' },
          recommendedAction: 'Treat staging bytes as mutated or evidence as false; freeze review and require CTO adjudication before any further assembly reliance.'
        });
        const composedReviewReferenceFiles = lines(git(['grep', '-l', 'composed-tree', tips.integration, '--', 'lane-evidence'], { allowFailure: true, timeout: 30000 }).stdout)
          .map((line) => line.slice(line.indexOf(':') + 1))
          .filter((file) => file.startsWith('lane-evidence/'));
        const independentComposedReviews = [...new Set(composedReviewReferenceFiles)].map((file) => ({ file, text: readFileAt(tips.integration, file) || '' }))
          .filter((review) => review.text.includes('0371ee44c7104d5f5b28020d0f83d249e779ed06') || review.text.includes(stagingTip))
          .filter((review) => !/not\s+(?:an?\s+)?(?:independent|semantic)[\s\S]{0,120}composed-tree/i.test(review.text) && !/does not satisfy or displace either required independent composed-tree reviewer/i.test(review.text))
          .filter((review) => /independent/i.test(review.text) && /composed-tree/i.test(review.text));
        const independentComposedPassReviews = independentComposedReviews.filter((review) => /(?:result|verdict)\s*:\s*PASS/i.test(review.text));
        const independentComposedFailReviews = independentComposedReviews.filter((review) => /(?:result|verdict)\s*:\s*FAIL/i.test(review.text));
        const reviewsBoundToCurrentTip = independentComposedPassReviews.filter((review) => review.text.includes(stagingTip));
        if (independentComposedPassReviews.length && !reviewsBoundToCurrentTip.length) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-STAGING-MUTATED-AFTER-REVIEW',
          class: 'branch-integrity', severity: 'critical', status: 'active',
          title: 'independent composed-tree PASS evidence exists but does not bind the current remote staging tip; staging bytes may have mutated after review',
          owner: 'Release Tester / CTO', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { currentStagingTip: stagingTip, independentComposedPassFiles: independentComposedPassReviews.map((review) => review.file) },
          recommendedAction: 'Abort/restart the staging window per CTO authorization. Do not land bytes whose reviewed SHA differs from the remote staging tip.'
        });
        if (independentComposedFailReviews.length) upsertFinding({
          id: 'AW-BRANCH-ASSEMBLY-COMPOSED-TREE-REVIEW-FAILED',
          class: 'validation-evidence', severity: 'critical', status: 'active',
          title: 'an independent composed-tree pre-landing review FAILed the staging composition',
          owner: 'Release Tester / CTO / reviewing lane', refs: { integration: tips.integration, staging: stagingTip },
          evidence: { failFiles: independentComposedFailReviews.map((review) => review.file) },
          recommendedAction: 'Stop landing progression. Repair only through abort/restart or a new governed staging composition; do not mutate the reviewed branch in place.'
        });
        if (reviewsBoundToCurrentTip.length) positive('branch-assembly-composed-tree-independent-pass-progress', `staging composed-tree independent review progress: ${reviewsBoundToCurrentTip.length} independent PASS review(s) bind the current exact staging tip; two are required before landing`, {
          passFiles: reviewsBoundToCurrentTip.map((review) => review.file),
          stagingTip,
          remainingRequirement: reviewsBoundToCurrentTip.length >= 2 ? 'dual composed-tree PASS count satisfied; exact-SHA heavy validation and pin/landing gates remain' : 'second independent composed-tree PASS still required'
        });
        if (reviewsBoundToCurrentTip.length >= 2) positive('branch-assembly-composed-tree-dual-pass-satisfied', 'dual independent composed-tree pre-landing PASS requirement is satisfied for the exact current staging bytes', {
          passFiles: reviewsBoundToCurrentTip.map((review) => review.file),
          boundary: 'this does not discharge exact-SHA heavy validation, artifact inventory, landing authorization, pin restrictions, or binding execution'
        });
        const stagingPrereviewGatecFail = readFileAt(tips.integration, 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md') || '';
        const stagingOp14Isolation = readFileAt(tips.integration, 'lane-evidence/noe/staging-0371-op14-isolation-addendum-2026-12-18.md') || '';
        const prereviewFailApplies = stagingPrereviewGatecFail.includes(stagingTip) && stagingPrereviewGatecFail.includes('Gate-C cross-patch FAIL') && stagingPrereviewGatecFail.includes('101/102');
        if (prereviewFailApplies) {
          positive('branch-assembly-staging-prereview-static-green-checks', 'independent cloud pre-review on exact staging bytes passed typecheck, migration-list dynamic reconciliation, and product/evidence dependency scanner before reaching the focused Gate-C failure', {
            evidence: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
            boundary: 'these green checks do not offset the required focused-suite failure'
          });
          upsertFinding({
            id: 'AW-BATCH-STAGING-PREREVIEW-GATEC-CROSSPATCH-FAIL',
            class: 'validation-evidence', severity: 'critical', status: 'active',
            title: 'exact staging tree fails pre-review Gate-C/machine-ratchet validation due to an op14 cross-patch registry interaction',
            owner: 'CTO / Release Tester / Pluto / synthetic-estate validation owner', refs: { integration: tips.integration, staging: stagingTip },
            evidence: {
              report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
              exactInput: { stagingTip, stagingTree, method: 'git archive exact staging bytes, npm ci, direct scanner reproduction' },
              failingCounts: { unclassifiedExactTargetAccessCount: 4, postBehaviorEvidenceInMigrationFixtureCount: 2, focusedSuite: '101 passed / 1 failed / 102 total' },
              exactViolationSurfaces: ['scripts/validate-synthetic-email-estate.ts:33', 'scripts/validate-synthetic-email-estate.ts:52', 'tests/helpers/synthetic-email-estate.ts:193', 'tests/helpers/synthetic-email-estate.ts:195'],
              diagnosis: 'validator v3 op14 adds scanner-visible source files whose exact migration-owner target accesses are absent from staged scripts/gate-c-evidence-registry.ts; 13-patch scratch evidence did not discharge the 14th operation interaction',
              proceduralConsequence: 'no landing or conversion of composition-only PASS into landing approval while this exact tree fails a required pre-review gate'
            },
            recommendedAction: 'CTO must explicitly choose abort/rebuild without op14, abort/rebuild with a reviewed registry adaptation, or another governed repair path. Do not mutate staging bytes in place; any repair requires restart/re-review under freeze doctrine.'
          });
          if (stagingOp14Isolation.includes('17 passed / 17 total') && stagingOp14Isolation.includes('removed only the two op14 scanner-visible source files')) positive('branch-assembly-staging-gatec-fail-isolated-to-op14', 'Noe scratch isolation removed only the two op14 scanner-visible source files from an exact staging copy and nonproduction-fixture-db passed 17/17, isolating the Gate-C failure to op14 interaction rather than the prior 13-patch composition', {
            evidence: 'lane-evidence/noe/staging-0371-op14-isolation-addendum-2026-12-18.md',
            boundary: 'diagnostic scratch evidence only; not a proposed staging mutation or authorization to amend frozen bytes'
          });
          if (stagingPrereviewGatecFail.includes('evidence-quality-distribution-2026-12-17.json') && stagingPrereviewGatecFail.includes('514,148')) upsertFinding({
            id: 'AW-VALIDATION-EVIDENCE-ARTIFACT-OVERSIZE-CI-BLOCKER',
            class: 'validation-evidence', severity: 'high', status: 'active',
            title: 'inherited oversized lane-evidence artifact blocks stock staging CI before validation even though it is not batch-caused',
            owner: 'CTO / data-analyst / evidence stewardship', refs: { integration: tips.integration, staging: stagingTip },
            evidence: {
              report: 'lane-evidence/noe/staging-0371-cloud-prereview-gatec-fail-2026-12-18.md',
              artifact: 'lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json',
              bytes: 514148,
              policyLimit: 500000,
              baseInherited: true,
              consequence: 'stock CI validate/scan jobs fail before reaching validation on the exact staging branch'
            },
            recommendedAction: 'CTO must disposition the inherited artifact explicitly: exact grandfathering, authorized compaction/removal through the evidence channel, or documented known-failure handling. Do not confuse this CI blocker with the separate op14 Gate-C semantic failure.'
          });
        }
      }
      else positive('branch-assembly-staging-branch-not-yet-remote', 'staging lock is published but the authoritative staging branch is not yet visible on the remote; no remote staging bytes exist to review', {
        branch: lockBranch,
        boundary: 'local composition may still be in progress; this is not proof of violation or completion'
      });
    }
  }
  return branchTips;
}
