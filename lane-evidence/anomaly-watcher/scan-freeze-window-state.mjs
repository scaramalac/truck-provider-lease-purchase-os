import path from 'node:path';

export function scanFreezeWindow(ref, context) {
  const {
    git,
    scanErrors,
    readFileAt,
    listFilesAt,
    positive,
    upsertFinding,
    lines,
    short,
    commitFileList,
    commitDiffForPaths,
    countMatches,
    parseNullSeparatedLog,
    lastCommitTimeSeconds,
    freezeCommit,
    hardFreezeRulingCommit,
    freezeProceduralRulingCommit,
    freezeViolation20261218,
    ratifiedFreezeExemptions,
    knownUnresolvedFreezeCommits,
    conditionallyRatifiedFreezeCommits,
    adjudicatedRepairForwardFreezeCommits,
    reviewMentionTimeSeconds
  } = context;
  const surfacePaths = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'lane-evidence/atlas/uat-execution/harness'];
  const log = git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${freezeCommit}..${ref}`, '--', ...surfacePaths], { allowFailure: true });
  if (!log.ok) {
    scanErrors.push({ scan: 'freeze-window', error: log.stderr });
    return { commits: [] };
  }
  const rows = [];
  const rulingTimeText = git(['show', '--no-patch', '--format=%cI', freezeProceduralRulingCommit], { allowFailure: true }).stdout.trim();
  const proceduralRulingTime = Date.parse(rulingTimeText || '2026-12-17T07:28:20Z');
  const forwardRuleEnforcementTime = proceduralRulingTime + 15 * 60 * 1000;
  const hardFreezeTimeText = git(['show', '--no-patch', '--format=%cI', hardFreezeRulingCommit], { allowFailure: true }).stdout.trim();
  const hardFreezePublicationTime = Date.parse(hardFreezeTimeText || '2026-12-17T08:56:24Z');
  const hardFreezeEnforcementTime = hardFreezePublicationTime + 15 * 60 * 1000;
  const batchTableText = readFileAt(ref, 'lane-evidence/pat/batch-adjudication-table-2026-12-17.md') || '';
  const freezeViolationEnforcementRuling = readFileAt(ref, freezeViolation20261218.rulingPath) || '';
  const freezeViolationEnforcementRuled = freezeViolationEnforcementRuling.includes('byte-exact restoration') && freezeViolationEnforcementRuling.includes('mis-targeted lane work') && freezeViolationEnforcementRuling.includes('2b46dc2f');
  const noeBatchTableText = readFileAt(ref, 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md') || '';
  const batchV2CompositionRecordFreezeScan = readFileAt(ref, 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md') || '';
  const governedReplacementBatchCommit = (batchV2CompositionRecordFreezeScan.match(/staging commit:\s*`([0-9a-f]{40})`/) || [])[1] || null;
  const jointBatchConverged = Boolean(batchTableText && noeBatchTableText.includes('PAT convergence addendum') && noeBatchTableText.includes('tables converge'));
  const batchRows = lines(batchTableText).filter((line) => line.startsWith('|') && /`[0-9a-f]{7,8}`/.test(line));
  const batchDispositionFor = (sha) => {
    const row = batchRows.find((line) => line.includes('`' + sha.slice(0, 7)) || line.includes('`' + sha.slice(0, 8)));
    if (!row) return null;
    const classification = row.includes('**SPLIT') ? 'SPLIT' : row.includes('**REVERT') ? 'REVERT' : row.includes('**KEEP') ? 'KEEP' : 'UNPARSED';
    return { classification, row: row.slice(0, 700), table: 'lane-evidence/pat/batch-adjudication-table-2026-12-17.md', noeTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md', jointBatchConverged };
  };
  for (const commit of parseNullSeparatedLog(log.stdout)) {
    const files = commitFileList(commit.sha);
    const touchedSurfaceFiles = files.filter((file) => surfacePaths.some((root) => file === root || file.startsWith(`${root}/`)));
    const laneEvidenceValidationFiles = touchedSurfaceFiles.filter((file) => file.startsWith('lane-evidence/atlas/uat-execution/harness/'));
    const validationInfraOnly = touchedSurfaceFiles.length > 0 && touchedSurfaceFiles.every((file) => (
      file.startsWith('lib/integrated-validation') || file.startsWith('scripts/integrated-validation') || file.startsWith('scripts/validate-integrated-validation')
      || file.startsWith('tests/unit/integrated-validation') || file.startsWith('scripts/gate-c')
      || file.startsWith('tests/unit/gate-c') || file.startsWith('scripts/evidence-dependency-scan')
      || file.startsWith('tests/unit/evidence-dependency-scan') || file.startsWith('.github/workflows/')
      || file === 'scripts/validation-witness.mjs' || laneEvidenceValidationFiles.includes(file)
    ));
    const hardProductFiles = touchedSurfaceFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('db/') || file.startsWith('docs/evidence/') || file.startsWith('legal-package/')
      || (file.startsWith('lib/') && !file.startsWith('lib/integrated-validation'))
      || (file.startsWith('tests/') && !file.startsWith('tests/unit/integrated-validation') && !file.startsWith('tests/unit/gate-c') && !file.startsWith('tests/unit/evidence-dependency-scan'))
    ));
    const diff = commitDiffForPaths(commit.sha, surfacePaths);
    const weakeningSignals = {
      addedSkipOrOnly: countMatches(diff, /^\+(?!\+\+).*(?:\bit\.skip\(|\btest\.skip\(|\bdescribe\.skip\(|\.only\()/gm),
      removedExpect: countMatches(diff, /^-(?!--).*\bexpect\s*\(/gm),
      addedExpect: countMatches(diff, /^\+(?!\+\+).*\bexpect\s*\(/gm),
      deletedTestFiles: countMatches(diff, /^deleted file mode.*\n(?=diff --git a\/tests\/)/gm)
    };
    weakeningSignals.netAssertionRemoval = Math.max(0, weakeningSignals.removedExpect - weakeningSignals.addedExpect);
    const evidenceFiles = files.filter((file) => file.startsWith('lane-evidence/'));
    const crossLaneEvidenceFiles = evidenceFiles.filter((file) => !file.startsWith('lane-evidence/atlas/uat-execution/harness/'));
    const laneEvidenceOnly = touchedSurfaceFiles.length > 0 && touchedSurfaceFiles.every((file) => file.startsWith('lane-evidence/'));
    const hardFreezeSurfaceFiles = touchedSurfaceFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('lib/') || file.startsWith('db/') || file.startsWith('tests/')
      || file.startsWith('scripts/') || file.startsWith('docs/evidence/') || file.startsWith('.github/') || file.startsWith('legal-package/')
    ));
    const row = {
      sha: commit.sha,
      short: short(commit.sha),
      committedAt: commit.committedAt,
      subject: commit.subject,
      files: touchedSurfaceFiles,
      validationInfraOnly,
      hardProductFiles,
      weakeningSignals,
      evidenceFiles,
      crossLaneEvidenceFiles,
      hardFreezeSurfaceFiles
    };
    rows.push(row);

    if (laneEvidenceOnly) {
      continue;
    }

    if (hardProductFiles.length && crossLaneEvidenceFiles.length) upsertFinding({
      id: `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-${short(commit.sha)}`,
      class: 'validation-evidence', severity: 'medium', status: 'tracked-provenance-review',
      title: `product commit ${short(commit.sha)} also carries non-harness lane-evidence artifacts`,
      owner: 'CTO / evidence-lane operators', refs: { integration: ref, commit: commit.sha },
      evidence: {
        productFiles: hardProductFiles,
        evidenceFiles: crossLaneEvidenceFiles,
        exactObservation: crossLaneEvidenceFiles.includes('lane-evidence/anomaly-watcher/run-scan.mjs')
          ? 'metric EDGE-1 product commit canonized anomaly-watcher machinery before the watcher lane published it'
          : 'mixed product/evidence commit shape requires provenance classification'
      },
      recommendedAction: 'Classify whether the evidence inclusion was intentional lane canon or cross-lane accidental capture. Do not treat product/evidence provenance as clean until bound; convergence still excludes lane-evidence from main.'
    });

    if ((weakeningSignals.addedSkipOrOnly || weakeningSignals.netAssertionRemoval || weakeningSignals.deletedTestFiles) && !(freezeViolationEnforcementRuled && freezeViolation20261218.enforcementCommits.has(commit.sha))) upsertFinding({
      id: `AW-FREEZE-TEST-WEAKENING-${short(commit.sha)}`,
      class: 'forbidden-pattern', severity: 'critical', status: 'active',
      title: `post-freeze commit ${short(commit.sha)} carries mechanical test-weakening signals`,
      owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha }, evidence: row,
      recommendedAction: 'Do not certify. Review the exact diff for skipped checks, removed assertions, deleted tests, or an equivalent strengthening relocation; obtain explicit CTO disposition before any landing/retention.'
    });

    if (Date.parse(commit.committedAt) > hardFreezePublicationTime && laneEvidenceOnly) {
      continue;
    }

    if (governedReplacementBatchCommit && commit.sha === governedReplacementBatchCommit) {
      positive(`freeze-governed-batch-commit-${short(commit.sha)}`, 'post-hard-freeze product/validation commit is the CTO-authorized replacement staging batch commit assembled off-integration under the exact assembly window; scanner treats it as governed batch content rather than a direct integration freeze violation, while merge mechanics and validation are separately verified', {
        commit: commit.sha,
        subject: commit.subject,
        compositionRecord: 'lane-evidence/release-tester/batch-v2-composition-record-2026-12-18.md',
        boundary: 'this exemption applies only to the exact reviewed staging object ecd594c6; it does not authorize any additional product-surface commit or bypass heavy validation/pin gates'
      });
      continue;
    }
    if (freezeViolationEnforcementRuled && freezeViolation20261218.enforcementCommits.has(commit.sha)) {
      positive(`freeze-violation-enforcement-restoration-${short(commit.sha)}`, 'freeze-violation restoration commit is treated as a freeze-enforcement action rather than a freeze violation under the CTO restoration doctrine; scanner separately verifies byte-completeness including legal-package/full-tree residuals', {
        commit: commit.sha,
        ruling: freezeViolation20261218.rulingPath,
        subject: commit.subject,
        restorationRole: commit.sha === freezeViolation20261218.restorationCompletionCommit ? 'completion of legal-package residual restoration' : 'initial declared-surface restoration'
      });
      continue;
    }
    if (freezeViolationEnforcementRuled && freezeViolation20261218.productCommits.has(commit.sha)) {
      upsertFinding({
        id: `AW-FREEZE-ADJUDICATED-MISTARGETED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'tracked-adjudicated-violation',
        title: `post-hard-freeze product commit ${short(commit.sha)} is part of the CTO-adjudicated mis-targeted lane-work violation episode`,
        owner: 'CTO / product-engineer / integration operator', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          ruling: freezeViolation20261218.rulingPath,
          disposition: 'mis-targeted lane work, not malice; no lane sanction, but mission-scope acknowledgment required and content may only be re-landed post-certification through proper channels',
          restorationCommit: freezeViolation20261218.restorationCommit,
          residualCompleteness: 'scanner separately diffs the pre-violation base against the restoration commit across app/lib/db/tests/scripts/docs/evidence/.github/legal-package'
        },
        recommendedAction: 'Do not treat the historical landing as authorized. Track whether all violation bytes, including legal-package manifest drift, are fully restored before replacement base capture; any future re-landing requires a proper reviewed channel.'
      });
      continue;
    }
    const freezeTerminationTime = Date.parse('2026-12-21T16:00:00Z');
    if (Date.parse(commit.committedAt) > hardFreezeEnforcementTime && hardFreezeSurfaceFiles.length) {
      if (Date.parse(commit.committedAt) > freezeTerminationTime) {
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'resolved-post-termination',
          title: `RESOLVED-POST-TERMINATION: commit ${short(commit.sha)} landed after the freeze natural termination at owner acceptance 2026-12-21T16:00Z — surface mutation legal post-certification`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { freezeTermination: '2026-12-21T16:00:00Z owner acceptance per ruling-21 pre-declared termination', acceptanceRecord: 'lane-evidence/cto/owner-acceptance-record-2026-12-21.md' },
          recommendedAction: 'None — freeze terminated at owner acceptance; post-certification surface mutations are legal. Detection retained for audit continuity.'
        });
        continue;
      }
      const ctoBatchAuthz = readFileAt(ref, 'lane-evidence/cto/batch-assembly-execution-authorization-2026-12-20.md') || '';
      const ctoBatchVerify = readFileAt(ref, 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md') || '';
      const governedBatchVerified = ctoBatchAuthz.length > 1000 && ctoBatchVerify.includes('CONFORMANT') && ctoBatchVerify.includes(commit.sha.slice(0, 8));
      if (governedBatchVerified) {
        positive(`freeze-governed-batch-landing-${short(commit.sha)}`, `post-hard-freeze commit ${short(commit.sha)} is machine-verified governed batch content: CTO batch assembly execution authorization exists, batch landing composition verification is CONFORMANT and cites this exact commit — the hard-freeze ruling itself defines this path as the ONLY legitimate entry channel; detection fired correctly on the surface mutation and the authorization linkage is machine-checked, never narrative`, {
          subject: commit.subject,
          authorization: 'lane-evidence/cto/batch-assembly-execution-authorization-2026-12-20.md',
          verification: 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md',
          surfaceFiles: hardFreezeSurfaceFiles.length
        });
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'resolved-authorized-governed-batch',
          title: `RESOLVED-AUTHORIZED: commit ${short(commit.sha)} is governed batch content — machine-cited in CONFORMANT composition verification with execution authorization chain`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { verification: 'lane-evidence/cto/batch-landing-composition-verification-2026-12-20.md', authorization: 'lane-evidence/cto/batch-assembly-execution-authorization-2026-12-20.md' },
          recommendedAction: 'None — detection and authorization both recorded transparently; contrast case for the two bypass instances still awaiting authority-reading.'
        });
        continue;
      }
      const ctoV4Fallback = readFileAt(ref, 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md') || '';
      const v4FallbackVerified = ctoV4Fallback.includes('fallback doctrine executed') && ctoV4Fallback.includes(commit.sha.slice(0, 8)) && (readFileAt(ref, 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md') || '').includes('pin cut is gated on validator-v4 per-class repair landing');
      if (!governedBatchVerified && v4FallbackVerified) {
        positive(`freeze-governed-v4-fallback-landing-${short(commit.sha)}`, `post-hard-freeze commit ${short(commit.sha)} is machine-verified governed validator-v4 fallback content: the pin-gate ruling pre-committed the fallback chain and the CTO fallback execution record machine-cites this exact commit as the pre-authorized implementation/disclosed-escape-repair landing; detection fired correctly on the surface mutation and the authorization linkage is machine-checked, never narrative`, {
          subject: commit.subject,
          executionRecord: 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md',
          pinGateRuling: 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md'
        });
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'resolved-authorized-governed-batch',
          title: `RESOLVED-AUTHORIZED: commit ${short(commit.sha)} is governed validator-v4 fallback/escape-repair content — machine-cited in the CTO fallback execution record under the pin-gate ruling chain`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { executionRecord: 'lane-evidence/cto/validator-v4-fallback-execution-2026-12-20.md', pinGateRuling: 'lane-evidence/cto/validator-v4-pin-gate-ruling-2026-12-20.md' },
          recommendedAction: 'None — detection and authorization both recorded transparently. NOTE: commit 994b1e43 (second escape reanchor) is NOT machine-cited in any CTO governance document and correctly remains ACTIVE pending authority-ratification — disclosure in the commit message alone is not the machine-verifiable authorization chain the batch/v4 paths carry.'
        });
        continue;
      }
      const holdAdjudication = readFileAt(ref, 'lane-evidence/cto/hard-freeze-hold-class-adjudication-2026-12-22.md') || '';
      const holdAdjudicationClasses = new Map([
        ...['17d2dbb', 'b09bf8c', 'cf8f85c', '74ab502', '511c6ea', 'df1b16b', '994b1e4'].map((sha) => [sha, 'adjudicated-legitimate']),
        ...['7c144ac', 'f0d44df'].map((sha) => [sha, 'adjudicated-subsequently-verified'])
      ]);
      const holdClass = holdAdjudicationClasses.get(short(commit.sha));
      const holdAdjudicationValid = holdAdjudication.includes('Class adjudications') && holdAdjudication.includes('instrument-repair exemption class') && holdAdjudication.includes(short(commit.sha));
      if (holdClass && holdAdjudicationValid) {
        positive(`freeze-hold-class-adjudicated-${short(commit.sha)}`, `post-hard-freeze commit ${short(commit.sha)} discharged under the CTO hard-freeze hold class adjudication 2026-12-22: ${holdClass} — ruling machine-cites this exact sha; terminal-proof dominance argument verified structurally (commits inside train-1/train-2 baselines that passed exact-commit gates); procedural deviation recorded not erased per the ruling itself`, {
          subject: commit.subject,
          ruling: 'lane-evidence/cto/hard-freeze-hold-class-adjudication-2026-12-22.md',
          adjudicatedClass: holdClass
        });
        upsertFinding({
          id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: `resolved-${holdClass}`,
          title: `RESOLVED-${holdClass.toUpperCase().replaceAll('-', '_')}: commit ${short(commit.sha)} discharged under CTO hold class adjudication 2026-12-22 — sha machine-cited in ruling, terminal-proof dominance (exact-commit gate passage) controlling`,
          owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
          evidence: { ruling: 'lane-evidence/cto/hard-freeze-hold-class-adjudication-2026-12-22.md', adjudicatedClass: holdClass, proceduralDeviation: 'recorded not erased — pre-landing review did not happen; subsequent verification at strongest program standard did' },
          recommendedAction: 'None — discharged per class ruling. Standing lesson binding: future freeze doctrines must encode instrument-repair exemption at declaration time.'
        });
        continue;
      }
      upsertFinding({
        id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-hard-freeze commit ${short(commit.sha)} touches absolutely frozen product/validation surfaces`,
        owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
          hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
          hardFreezeSurfaceFiles
        },
        recommendedAction: 'Revert regardless of content under the hard-freeze ruling and reassign the lane for a first violation. Repairs must be prepared off-branch and enter only through the single independently double-reviewed batch landing.'
      });
      continue;
    }

    if (ratifiedFreezeExemptions.has(commit.sha)) {
      positive(`freeze-exemption-${short(commit.sha)}`, `post-freeze validation-infrastructure commit ${short(commit.sha)} is explicitly CTO-ratified`, { subject: commit.subject, files: touchedSurfaceFiles });
      continue;
    }
    if (conditionallyRatifiedFreezeCommits.has(commit.sha)) {
      const disposition = conditionallyRatifiedFreezeCommits.get(commit.sha);
      upsertFinding({
        id: `AW-FREEZE-CONDITIONALLY-RATIFIED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-adjudicated-violation',
        title: `post-freeze validation commit ${short(commit.sha)} is conditionally ratified but remains a recorded procedure violation`,
        owner: 'CTO / Release Tester', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, disposition },
        recommendedAction: 'Do not re-escalate content quality solely on procedure. Enforce the forward rule: subsequent self-landed validation/product work without pre-landing PASS must be reverted on detection.'
      });
      continue;
    }
    if (adjudicatedRepairForwardFreezeCommits.has(commit.sha)) {
      const disposition = adjudicatedRepairForwardFreezeCommits.get(commit.sha);
      upsertFinding({
        id: `AW-FREEZE-REPAIR-FORWARD-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-adjudicated-violation',
        title: `post-freeze validation commit ${short(commit.sha)} is an adjudicated freeze breach held repair-forward`,
        owner: 'Metric / Viktor / CTO', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, disposition },
        recommendedAction: 'Track the separate validation-witness artifact-legitimacy finding. Pin selection halts if host/credential fallbacks remain unrepaired.'
      });
      continue;
    }
    if (knownUnresolvedFreezeCommits.has(commit.sha)) {
      const unresolvedBatchDisposition = batchDispositionFor(commit.sha);
      if (unresolvedBatchDisposition?.classification === 'KEEP') {
        upsertFinding({
          id: `AW-FREEZE-BATCH-KEEP-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'medium', status: 'tracked-batch-classified',
          title: `post-freeze validation commit ${short(commit.sha)} is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance`,
          owner: 'Noe+Pat batch table / CTO', refs: { integration: ref, commit: commit.sha },
          evidence: { ...row, batchDisposition: unresolvedBatchDisposition },
          recommendedAction: 'Do not re-escalate as an individual landing. Verify exact single-batch provenance, two independent pre-landing PASS reviews, and final CTO acceptance before certification.'
        });
        continue;
      }
      upsertFinding({
        id: `AW-FREEZE-UNRESOLVED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'active',
        title: `post-freeze validation commit ${short(commit.sha)} still lacks explicit CTO freeze disposition`,
        owner: 'CTO / Release Tester', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          corroboration: 'lane-evidence/angel/freeze-window-compliance-timeline-2026-12-17.md documents the procedural gap for both IVC landings'
        },
        recommendedAction: 'CTO must explicitly ratify, reject, or reset this post-freeze validation-machinery commit before final candidate selection.'
      });
      continue;
    }
    const batchDisposition = batchDispositionFor(commit.sha);
    if (batchDisposition && batchDisposition.classification === 'KEEP') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-KEEP-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-batch-classified',
        title: `post-freeze commit ${short(commit.sha)} is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance`,
        owner: 'Noe+Pat batch table / CTO', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Do not re-escalate as an individual landing. Verify exact single-batch provenance, two independent pre-landing PASS reviews, and final CTO acceptance before certification.'
      });
      continue;
    }
    if (batchDisposition && batchDisposition.classification === 'SPLIT') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-SPLIT-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'active',
        title: `post-freeze commit ${short(commit.sha)} is SPLIT in the converged Noe+Pat batch table; artifact byte repair remains required`,
        owner: 'Noe+Pat batch table / CTO / batch preparer', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Keep the test/script content only if the final joint batch preserves it, and byte-restore the grandfathered artifact exactly. Verify registry/artifact hash consistency after restoration.'
      });
      continue;
    }
    if (batchDisposition && batchDisposition.classification === 'REVERT') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-REVERT-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-freeze commit ${short(commit.sha)} is classified REVERT in batch-adjudication input`,
        owner: 'Noe+Pat batch table / CTO / batch preparer', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Revert in the single staged batch; do not repair by direct integration landing.'
      });
      continue;
    }

    if (hardProductFiles.length) upsertFinding({
      id: `AW-FREEZE-PRODUCT-${short(commit.sha)}`,
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: `post-freeze commit ${short(commit.sha)} touches frozen product surfaces`,
      owner: 'CTO', refs: { integration: ref, commit: commit.sha }, evidence: row,
      recommendedAction: 'Halt certification and require explicit hard-freeze batch adjudication. Preserve useful probe content in lane evidence/staging, but product-surface retention/revert/repair must be decided in the batch table rather than by further direct landings.'
    });
    else {
      const afterForwardRule = Date.parse(commit.committedAt) > forwardRuleEnforcementTime;
      upsertFinding({
        id: `AW-FREEZE-VALIDATION-UNADJUDICATED-${short(commit.sha)}`,
        class: 'freeze-window', severity: afterForwardRule && !laneEvidenceOnly ? 'critical' : 'high', status: 'active',
        title: laneEvidenceOnly
          ? `pre-hard-freeze lane-evidence harness commit ${short(commit.sha)} still lacks explicit CTO harness-boundary disposition`
          : afterForwardRule
            ? `post-forward-rule validation-infrastructure commit ${short(commit.sha)} lacks pre-landing PASS; hard-freeze batch adjudication required`
            : `post-freeze validation-infrastructure commit ${short(commit.sha)} lacks mechanical evidence of pre-landing PASS adjudication`,
        owner: 'CTO / independent reviewer', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          forwardRule: afterForwardRule ? 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md plus propagation-window clarification: zero-tolerance enforcement begins 15 minutes after publication; later unreviewed validation/product landings revert on detection regardless of content quality' : null,
          laneEvidenceOnly,
          harnessBoundaryStatus: laneEvidenceOnly ? 'PAT batch table explicitly leaves harness-side commits out of product-surface table scope and records anomaly-watcher disposition as CTO-pending' : null
        },
        recommendedAction: laneEvidenceOnly
          ? 'CTO must explicitly state whether pre-hard-freeze lane-evidence harness landings were inside the validation-infrastructure freeze gate. Post-hard-freeze lane-evidence remains unrestricted under the ruling, so do not batch-revert solely on the current mechanical tripwire.'
          : afterForwardRule
            ? 'Under the hard-freeze ruling, include this landing in the Noe+Pat batch adjudication table as keep/revert/repair. Do not repair by further direct integration landings; prepare any repair off-branch for the single double-reviewed batch. Post-landing PASS does not cure the procedure violation.'
            : 'Bind the exact independent pre-landing PASS artifact/hash in CTO canon or treat as a freeze violation.'
      });
    }
  }
  const scannedSurfaceShas = new Set(rows.map((row) => row.sha));
  const legalPackageLog = git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${freezeCommit}..${ref}`, '--', 'legal-package'], { allowFailure: true, timeout: 30000 });
  if (legalPackageLog.ok) {
    for (const commit of parseNullSeparatedLog(legalPackageLog.stdout)) {
      if (scannedSurfaceShas.has(commit.sha) || Date.parse(commit.committedAt) <= hardFreezeEnforcementTime) continue;
      if (freezeViolationEnforcementRuled && freezeViolation20261218.enforcementCommits.has(commit.sha)) {
        positive(`freeze-violation-enforcement-restoration-${short(commit.sha)}`, 'legal-package residual restoration commit is treated as a freeze-enforcement action rather than a freeze violation under the CTO restoration doctrine; scanner separately verifies full-tree byte-completeness', {
          commit: commit.sha,
          ruling: freezeViolation20261218.rulingPath,
          subject: commit.subject,
          restorationRole: commit.sha === freezeViolation20261218.restorationCompletionCommit ? 'completion of legal-package residual restoration' : 'initial restoration'
        });
        continue;
      }
      const files = commitFileList(commit.sha);
      const legalFiles = files.filter((file) => file.startsWith('legal-package/'));
      if (!legalFiles.length) continue;
      upsertFinding({
        id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-hard-freeze commit ${short(commit.sha)} touches absolutely frozen legal-package/product artifact surfaces`,
        owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
        evidence: { sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, legalFiles, hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString() },
        recommendedAction: 'Revert regardless of content under the hard-freeze ruling unless CTO explicitly adjudicates another path. Repairs must be prepared off-branch and enter only through the governed batch channel.'
      });
    }
  }
  const postHardDocsLog = git(['log', '--no-merges', '--format=%H%x09%cI%x09%s', `${hardFreezeRulingCommit}..${ref}`, '--', 'docs'], { allowFailure: true });
  const evidenceAdjacentDocViolations = [];
  const evidenceAdjacentDocAmbiguous = [];
  const semanticDocsDischarged = [];
  const freezeClassifierRuling = readFileAt(ref, 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md') || '';
  const semanticGapNoRetroactive = freezeClassifierRuling.includes('No retroactive violations are declared') && freezeClassifierRuling.includes('Zero actual violations occurred');
  const freezeClassifierRulingTime = lastCommitTimeSeconds(ref, 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md');
  const patConformanceReviews = listFilesAt(ref, 'lane-evidence/pat')
    .filter((file) => /v5-conformance-delta\d*-2026-12-17\.md$/.test(file))
    .map((file) => ({ file, text: readFileAt(ref, file) || '', reviewedAtSeconds: lastCommitTimeSeconds(ref, file) }));
  const explicitDocReviewFiles = [
    'lane-evidence/viktor/BINDING-PROTOCOL-ADOPTION.md',
    'lane-evidence/angel/docs-interim-review-and-protocol-adoption-2026-12-17.md',
    'lane-evidence/angel/heartbeats.md',
    ...listFilesAt(ref, 'lane-evidence/viktor').filter((file) => /resume-cycle-\d+-2026-12-18\.md$/.test(file)),
    ...listFilesAt(ref, 'lane-evidence/ci-doctor').filter((file) => /(?:architecture-doc|docs|freeze-classification).*review.*\.md$/i.test(file))
  ];
  const explicitDocReviews = explicitDocReviewFiles.map((file) => ({ file, text: readFileAt(ref, file) || '', reviewedAtSeconds: lastCommitTimeSeconds(ref, file) }));
  const manualDocReviewsFor = (commit) => {
    const sha7 = short(commit.sha);
    const committedAtSeconds = Date.parse(commit.committedAt) / 1000;
    const patMatches = patConformanceReviews
      .filter((review) => review.text.includes(sha7) && /VERDICT:\s*CONFORMANT/i.test(review.text) && /manual-review rule|interim manual|freeze compliance|interim docs review/i.test(review.text))
      .map((review) => {
        const mentionReviewedAtSeconds = reviewMentionTimeSeconds(ref, review.file, sha7) || review.reviewedAtSeconds;
        return {
          file: review.file,
          reviewedAtSeconds: mentionReviewedAtSeconds,
          withinOneHeartbeat: Boolean(mentionReviewedAtSeconds && committedAtSeconds && mentionReviewedAtSeconds >= committedAtSeconds && mentionReviewedAtSeconds - committedAtSeconds <= 30 * 60)
        };
      });
    const explicitMatches = explicitDocReviews
      .filter((review) => review.text.includes(sha7) && /\bCLEAN\b|\bCONFORMANT\b|\bCompliant\b|false positive|not a freeze violation|verdict[^\n]*\bPASS\b/i.test(review.text))
      .map((review) => {
        const mentionReviewedAtSeconds = reviewMentionTimeSeconds(ref, review.file, sha7) || review.reviewedAtSeconds;
        return {
          file: review.file,
          reviewedAtSeconds: mentionReviewedAtSeconds,
          withinOneHeartbeat: Boolean(mentionReviewedAtSeconds && committedAtSeconds && mentionReviewedAtSeconds >= committedAtSeconds && mentionReviewedAtSeconds - committedAtSeconds <= 30 * 60)
        };
      });
    return [...patMatches, ...explicitMatches];
  };
  if (postHardDocsLog.ok) {
    for (const commit of parseNullSeparatedLog(postHardDocsLog.stdout)) {
      if (Date.parse(commit.committedAt) <= hardFreezeEnforcementTime) continue;
      if (Date.parse(commit.committedAt) >= Date.parse('2026-12-21T16:00:00Z')) continue;
      const files = commitFileList(commit.sha);
      const generalDocFiles = files.filter((file) => file.startsWith('docs/') && !file.startsWith('docs/evidence/'));
      if (!generalDocFiles.length) continue;
      const diff = commitDiffForPaths(commit.sha, generalDocFiles);
      const strictCertificationSignals = countMatches(diff, /^\+(?!\+\+).*(certification\s+(status|complete|passed|blocked)|\bpin(?:ned|-cut)?\b.{0,80}(sha256|commit|evidence)|sha-?256|evidence hash|\b[0-9a-f]{64}\b|validation\s+(result|status|passed|pass|fail)\b|release[- ]candidate\s+(is|status|ready|passed|validated)|(?<!not )independently verified\b)/gim);
      const implementationStatusSignals = countMatches(diff, /^\+(?!\+\+).*(implemented but not independently verified|awaiting management approval|partially implemented|schema\/service foundation|initial .*implemented|missing\/planned)/gim);
      const evidenceCoverageSignals = countMatches(diff, /^\+(?!\+\+).*(tests?\s+(verify|cover|prove)|validation\s+covers|no committed test proves|authenticated browser validation covers)/gim);
      const traceabilitySurface = generalDocFiles.some((file) => /REQUIREMENTS_TRACEABILITY|ARCHITECTURE-CURRENT-STATE/.test(file));
      if (traceabilitySurface && strictCertificationSignals >= 1) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        if (dischargedByCto) {
          semanticDocsDischarged.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, evidenceCoverageSignals, generalDocFiles });
          continue;
        }
        const manualReviews = manualDocReviewsFor(commit);
        if (manualReviews.some((review) => review.withinOneHeartbeat)) {
          evidenceAdjacentDocAmbiguous.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, evidenceCoverageSignals, generalDocFiles, manualReviews, strictHeuristicHeld: true });
          continue;
        }
        evidenceAdjacentDocViolations.push(commit.sha);
        upsertFinding({
          id: `AW-HARD-FREEZE-EVIDENCE-DOC-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'active',
          title: `post-hard-freeze commit ${short(commit.sha)} directly landed certification/validation-status documentation outside the batch channel`,
          owner: 'CTO plus Technical Writer', refs: { integration: ref, commit: commit.sha },
          evidence: {
            committedAt: commit.committedAt,
            subject: commit.subject,
            generalDocFiles,
            strictCertificationSignals,
            implementationStatusSignals,
            evidenceCoverageSignals,
            manualReviews,
            hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
            scopeRuling: 'lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md'
          },
          recommendedAction: 'Treat as a hard-freeze procedure violation unless CTO explicitly adjudicates otherwise. The mechanical basis is not mere mention of a release-candidate label: the diff repeatedly asserts implementation verification status, test/evidence coverage, or independent-verification state in traceability surfaces.'
        });
      } else if (traceabilitySurface && (implementationStatusSignals >= 2 || evidenceCoverageSignals >= 1)) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        const row = { sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, evidenceCoverageSignals, generalDocFiles, manualReviews: manualDocReviewsFor(commit) };
        if (dischargedByCto) semanticDocsDischarged.push(row);
        else evidenceAdjacentDocAmbiguous.push(row);
      }
    }
  }
  if (!evidenceAdjacentDocViolations.length) positive('hard-freeze-no-evidence-adjacent-doc-landings', 'no post-hard-freeze docs/ landings carry unreviewed strict certification/pin/hash/validation-result claims outside docs/evidence', {
    hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
    note: 'strict lexical hits with in-window explicit manual CLEAN/CONFORMANT review are tracked as reviewed classifier holds rather than violations'
  });

  if (semanticDocsDischarged.length) positive('hard-freeze-semantic-docs-cto-no-retroactive-violation', 'CTO discharged pre-ruling semantic traceability docs cases as monitoring-gap/non-violations while ratifying classifier hardening', {
    ruling: 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md',
    dischargedCommits: semanticDocsDischarged,
    forwardRule: 'docs/content asserting certification status, validation results, evidence hashes, pin claims, or green claims must be classifier-held as evidence-adjacent; false positives are safe manual-review holds'
  });

  const unresolvedDocHolds = evidenceAdjacentDocAmbiguous.filter((row) => !(row.manualReviews || []).some((review) => review.withinOneHeartbeat));
  const reviewedDocHolds = evidenceAdjacentDocAmbiguous.filter((row) => (row.manualReviews || []).some((review) => review.withinOneHeartbeat));
  if (reviewedDocHolds.length) positive('hard-freeze-semantic-docs-manual-hold-reviewed', 'post-ruling semantic-classifier docs hold received in-window manual lane review with a conformant verdict', {
    reviewedCommits: reviewedDocHolds,
    interpretation: 'explicit lane review and/or Pat range conformance covers the held commit under the interim manual-review rule; absent an explicit CTO contrary taxonomy ruling, the lexical hit is treated as a reviewed false-positive/descriptive implementation-status repair rather than an open freeze violation'
  });
  if (unresolvedDocHolds.length) upsertFinding({
    id: 'AW-HARD-FREEZE-DOC-TAXONOMY-ADJUDICATION-OPEN',
    class: 'freeze-window', severity: 'high', status: 'active',
    title: 'post-hard-freeze traceability/status documentation edits trigger the semantic-classifier manual hold and still lack in-window manual lane review',
    owner: 'CTO plus Technical Writer', refs: { integration: ref },
    evidence: {
      commits: unresolvedDocHolds,
      reviewedCommits: reviewedDocHolds,
      hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
      ctoRule: 'docs asserting certification status (pin claims, validation results, evidence hashes) are evidence-adjacent; purely descriptive architecture/prose docs remain unrestricted',
      watcherInterpretation: 'current diffs update implementation/test-coverage status prose and evidence-coverage claims; they do not publish pin identities, evidence hashes, certification verdicts, or exact validation outcomes. The remaining question is procedural classifier review, not proof of an actual freeze violation',
      detectorCorrection: 'the earlier broad tripwire overmatched repeated traceability taxonomy words such as Partially implemented and the release-candidate-validation column label; strict critical detection is retained for explicit certification/pin/hash/validation-result claims'
    },
    recommendedAction: 'Manual lane review must classify the held docs diff within one heartbeat cycle under the CTO freeze-classifier ruling. Escalate as a freeze violation only if review confirms an actual certification-status, validation-result, pin, green-claim, or evidence-hash assertion; otherwise record the heuristic false positive and allow the descriptive documentation change.'
  });

  const hardFreezeViolations = rows.filter((row) => Date.parse(row.committedAt) > hardFreezeEnforcementTime && row.hardFreezeSurfaceFiles.length);
  if (!hardFreezeViolations.length) positive('hard-freeze-no-post-enforcement-product-landings', 'no commits after the hard-freeze propagation window touch absolutely frozen product/validation surfaces', {
    hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
    hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
    note: 'committer timestamp is the mechanical proxy for landing order; watcher cadence supplies the forward-looking first-observed bound'
  });
  return { commits: rows, hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(), hardFreezeViolationCount: hardFreezeViolations.length };
}

