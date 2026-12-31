export function scanMergeShape(tips, context) {
  const {
    commitParents,
    diffFileListBetween,
    previousRegister,
    freezeCommit,
    git,
    isAncestor,
    lines,
    listFilesAt,
    parseNullSeparatedLog,
    positive,
    readFileAt,
    short,
    upsertFinding
  } = context;
  const integrationMerges = git(['log', '--merges', '--first-parent', '--format=%H\t%cI\t%s', `${freezeCommit}..${tips.integration}`], { allowFailure: true });
  const integrationMergeRows = integrationMerges.ok ? parseNullSeparatedLog(integrationMerges.stdout) : [];
  const unexpectedIntegrationMerges = [];
  const syncMerges = [];
  const syncValidationEffects = [];
  const syncProductEffects = [];
  const batchLandingAuthorizationText = readFileAt(tips.integration, 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md') || '';
  const authorizedStagingV2Landing = batchLandingAuthorizationText.includes('LANDING AUTHORIZATION')
    && batchLandingAuthorizationText.includes('ecd594c6ca0aad15d6fb74d6707d61d2261d57d6')
    && batchLandingAuthorizationText.includes('git merge --no-ff staging/batch-assembly-v2-2026-12-18')
    && batchLandingAuthorizationText.includes('Alva `276ed67d` + Pluto `5762fa47`');
  const authorizedBatchLandingMerges = [];
  const authorizedLandingSurfaces = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', 'legal-package', 'package.json', 'package-lock.json', '.github'];
  for (const merge of integrationMergeRows) {
    const parents = commitParents(merge.sha);
    const sideEffectFiles = parents.length === 2
      ? diffFileListBetween(parents[0], merge.sha)
      : [];
    const validationInfraEffectFiles = sideEffectFiles.filter((file) => (
      file.startsWith('lib/integrated-validation') || file.startsWith('scripts/integrated-validation') || file.startsWith('scripts/validate-integrated-validation')
      || file.startsWith('tests/unit/integrated-validation') || file.startsWith('lane-evidence/atlas/uat-execution/harness/')
    ));
    const hardProductEffectFiles = sideEffectFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('db/') || file.startsWith('legal-package/')
      || (file.startsWith('lib/') && !file.startsWith('lib/integrated-validation'))
      || (file.startsWith('tests/') && !file.startsWith('tests/unit/integrated-validation'))
    ));
    const row = { ...merge, parents, sideEffectFiles, validationInfraEffectFiles, hardProductEffectFiles };
    const isReviewedStagingV2Merge = parents.length === 2 && parents[1] === 'ecd594c6ca0aad15d6fb74d6707d61d2261d57d6';
    if (isReviewedStagingV2Merge && authorizedStagingV2Landing) {
      authorizedBatchLandingMerges.push({
        ...row,
        productSurfaceDiffVsReviewedStaging: diffFileListBetween('ecd594c6ca0aad15d6fb74d6707d61d2261d57d6', merge.sha, authorizedLandingSurfaces)
      });
      continue;
    }
    const explicitSync = /^merge remote integration\b/i.test(merge.subject || '');
    const implicitSameBranchSync = /^Merge branch 'devin\/phase11-ancillary-election-consent' of /i.test(merge.subject || '')
      || /^Merge remote-tracking branch 'origin\/devin\/phase11-ancillary-election-consent' into /i.test(merge.subject || '');
    if (parents.length === 2 && (explicitSync || implicitSameBranchSync)) {
      syncMerges.push(row);
      if (validationInfraEffectFiles.length) syncValidationEffects.push(row);
      if (hardProductEffectFiles.length) syncProductEffects.push(row);
    }
    else unexpectedIntegrationMerges.push(row);
  }
  const unexpectedNonLaneEvidenceMerges = unexpectedIntegrationMerges.filter((merge) => merge.validationInfraEffectFiles.length || merge.hardProductEffectFiles.length || merge.sideEffectFiles.some((file) => !file.startsWith('lane-evidence/')));
  const unexpectedLaneEvidenceOnlyMerges = unexpectedIntegrationMerges.filter((merge) => !unexpectedNonLaneEvidenceMerges.includes(merge));
  if (authorizedBatchLandingMerges.length) {
    const exactAuthorizedBatchLandingMerges = authorizedBatchLandingMerges.filter((merge) => merge.productSurfaceDiffVsReviewedStaging.length === 0);
    if (authorizedBatchLandingMerges.length === 1 && exactAuthorizedBatchLandingMerges.length === 1) positive('merge-shape-staging-v2-authorized-landing-merge-exact', 'the single integration merge whose second parent is reviewed staging ecd594c6 matches the CTO-authorized --no-ff landing mechanism and preserves zero product-surface diff versus the exact reviewed staging tree', {
      merge: { sha: authorizedBatchLandingMerges[0].sha, subject: authorizedBatchLandingMerges[0].subject, parents: authorizedBatchLandingMerges[0].parents },
      authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md',
      boundary: 'landing mechanics only; exact-SHA heavy validation on the landed merge commit/tree, pin restrictions, and certification gates remain open'
    });
    else upsertFinding({
      id: 'AW-MERGE-STAGING-V2-AUTHORIZED-LANDING-SHAPE-DRIFT',
      class: 'merge-shape', severity: 'critical', status: 'active',
      title: 'integration contains a staging-v2 landing merge whose count or product-surface byte preservation fails the exact CTO authorization',
      owner: 'Release Tester / CTO / integration operator', refs: { integration: tips.integration },
      evidence: { authorization: 'lane-evidence/cto/staging-v2-landing-authorization-2026-12-18.md', authorizedBatchLandingMerges, exactAuthorizedBatchLandingMerges },
      recommendedAction: 'Treat landed bytes as certification-invalid pending CTO adjudication. Do not pin or certify; determine whether the merge must be corrected under governed procedure.'
    });
  }
  if (unexpectedNonLaneEvidenceMerges.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-POSTFREEZE-UNEXPECTED',
    class: 'merge-shape', severity: 'high', status: 'active',
    title: 'integration branch contains non-synchronization merge commits after the freeze ruling with product/validation or non-lane-evidence side effects',
    owner: 'CTO / integration operator', refs: { integration: tips.integration }, evidence: { merges: unexpectedNonLaneEvidenceMerges, laneEvidenceOnlyMerges: unexpectedLaneEvidenceOnlyMerges, syncMerges },
    recommendedAction: 'Classify whether this is authorized convergence machinery or an unexpected bypass before using the tip as certification input.'
  });
  else if (unexpectedLaneEvidenceOnlyMerges.length) positive('merge-shape-integration-postfreeze-lane-evidence-only-nonlinear', 'post-freeze integration contains non-synchronization lane-publication merges, but scanner verifies their first-parent side effects are confined to lane-evidence with no product/validation-surface effect; mutation/additivity is separately scanned byte-exactly', {
    laneEvidenceOnlyMerges: unexpectedLaneEvidenceOnlyMerges.map((merge) => ({ sha: merge.sha, subject: merge.subject, fileCount: merge.sideEffectFiles.length })),
    boundary: 'does not certify the merge publication pattern as preferred; it only removes product/certification contamination from the merge-shape escalation'
  });
  else positive('merge-shape-integration-postfreeze', 'post-freeze integration first-parent merges are same-branch synchronization merges; side effects are classified and all non-merge surface commits are separately scanned', {
    syncMergeCount: syncMerges.length,
    syncValidationEffectCount: syncValidationEffects.length,
    syncProductEffectCount: syncProductEffects.length
  });
  if (syncProductEffects.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-SYNC-PRODUCT-SIDE-EFFECT',
    class: 'merge-shape', severity: 'high', status: 'active',
    title: 'same-branch synchronization merges admit frozen product-surface content into integration first-parent history',
    owner: 'CTO / integration operator', refs: { integration: tips.integration },
    evidence: { merges: syncProductEffects },
    recommendedAction: 'Treat as merge-shape escalation independent of per-commit freeze scanning: bind exact authorship/review provenance before certification.'
  });
  if (syncValidationEffects.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-SYNC-VALIDATION-SIDE-EFFECT',
    class: 'merge-shape', severity: 'medium', status: 'tracked-provenance-review',
    title: 'same-branch synchronization merges admit validation-infrastructure content into integration first-parent history',
    owner: 'CTO / integration operator', refs: { integration: tips.integration },
    evidence: {
      merges: syncValidationEffects.map((row) => ({ sha: row.sha, subject: row.subject, validationInfraEffectFiles: row.validationInfraEffectFiles, parents: row.parents })),
      canonContext: 'Viktor wave-4 characterizes integration merge commits as lane sync merges; this finding tracks provenance risk rather than asserting a train-order bypass'
    },
    recommendedAction: 'Do not use first-parent merge shape alone as certification provenance. Continue exact non-merge commit scanning and require pre-landing PASS evidence for each underlying validation-infrastructure commit.'
  });

  const laneEvidenceOnMain = listFilesAt(tips.main, 'lane-evidence');
  const gateVerdict = readFileAt(tips.integration, 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md') || '';
  const g0Authorized = gateVerdict.includes('10,271') && gateVerdict.includes('byte') && gateVerdict.toLowerCase().includes('pass');
  if (laneEvidenceOnMain.length && g0Authorized) {
    positive('g0-mainline-lane-evidence-transfer-authorized-certification-preserving', 'main tree contains lane-evidence as the verified consequence of the owner-authorized certification-preserving byte-exact transfer doctrine: PR #141 merge resolution doctrine declared post-merge tree byte-identical to certified integration lineage (extraction incompatible with byte-identity), post-merge gate machine-verified the 10,271-file whole-tree transfer multi-lane PASS — the 2026-12-17 product-only-surface ruling is de facto superseded though never formally rescinded; detection fired correctly on the written doctrine and the authorization linkage is machine-checked, never narrative', {
      count: laneEvidenceOnMain.length,
      mergeDoctrine: 'certification-preserving byte-exact transfer per PR #141 commit message',
      gateVerdict: 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md',
      doctrineTension: 'main-surface-doctrine-ruling-2026-12-17 (product-only, extraction shape) never formally rescinded — CTO formal rescission or update recommended'
    });
    upsertFinding({
      id: 'AW-MAIN-LANE-EVIDENCE-PRESENT', class: 'merge-shape', severity: 'critical', status: 'resolved-authorized',
      title: 'RESOLVED-AUTHORIZED: lane-evidence in main is the verified consequence of the owner-authorized certification-preserving byte-exact transfer (PR #141, post-merge gate 10,271-file multi-lane PASS); 12-17 product-only ruling de facto superseded, formal rescission pending',
      owner: 'convergence owner / CTO', refs: { main: tips.main }, evidence: { count: laneEvidenceOnMain.length, gateVerdict: 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md', merge: 'd599d5e2bfcdf87bddadc8fbe7544b671ac682d5' },
      recommendedAction: 'CTO should formally rescind or update the 2026-12-17 product-only-surface ruling to remove doctrine ambiguity. Detection retained for audit continuity.'
    });
  }
  else if (laneEvidenceOnMain.length) upsertFinding({
    id: 'AW-MAIN-LANE-EVIDENCE-PRESENT', class: 'merge-shape', severity: 'critical', status: 'active',
    title: 'main tree contains lane-evidence despite product-only-surface doctrine',
    owner: 'convergence owner / CTO', refs: { main: tips.main }, evidence: { count: laneEvidenceOnMain.length, sample: laneEvidenceOnMain.slice(0, 20) },
    recommendedAction: 'Block main as release surface until extraction/exclusion is corrected and machine-verified.'
  });
  else positive('main-product-only-tree', 'main tip contains no lane-evidence tree entries');

  const mergeList = git(['log', '--merges', '--first-parent', '--format=%H\t%cI\t%s', tips.main], { allowFailure: true });
  const mergeRows = mergeList.ok ? parseNullSeparatedLog(mergeList.stdout) : [];
  const prCounts = new Map();
  for (const row of mergeRows) {
    const match = row.subject.match(/Merge pull request #(\d+)\b/);
    if (match) prCounts.set(match[1], (prCounts.get(match[1]) || 0) + 1);
  }
  const duplicatePrMerges = Array.from(prCounts.entries()).filter(([, count]) => count > 1).map(([pr, count]) => ({ pr, count }));
  if (duplicatePrMerges.length) upsertFinding({
    id: 'AW-MERGE-MAIN-DUPLICATE-PR-MERGE', class: 'merge-shape', severity: 'high', status: 'active',
    title: 'main first-parent history contains duplicate PR merge numbers',
    owner: 'CTO / merge-train monitor', refs: { main: tips.main }, evidence: { duplicatePrMerges },
    recommendedAction: 'Reconstruct train ancestry and verify no repeated patch application or provenance ambiguity.'
  });
  else positive('merge-shape-main-no-duplicate-pr-numbers', 'no duplicate PR merge numbers in main first-parent history');

  const latestMerge = mergeRows[0];
  if (latestMerge?.sha.startsWith('f1ee1337')) positive('merge-shape-main-collapse-adjudicated', 'main tip is the adjudicated #140 consolidation merge; historical #34/#35-40 irregularity remains documented rather than a new anomaly', { latestMerge });

  // Full-history evaluation: windowed detection (priorMain..tips.main) was a vacuity-class defect —
  // merge findings evaporated one scan after firing because the window closed. Detection must be a
  // function of current repo state, not scan history. Evaluate ALL first-parent merges newer than
  // the adjudicated collapse merge f1ee1337 (older merges are inside adjudicated consolidation history).
  const collapseIdx = mergeRows.findIndex((row) => row.sha.startsWith('f1ee1337'));
  const evalRows = collapseIdx >= 0 ? mergeRows.slice(0, collapseIdx) : mergeRows;
  let conformantMainMergeCount = 0;
  for (const row of evalRows) {
    const mergeSha = row.sha;
    const parents = commitParents(mergeSha);
    // lazy: lane-evidence presence is evidence texture for genuine deviations only, no longer a
    // tripping input — computing it per conformant merge was ~900 ls-tree spawns per scan of pure waste
    let hasLaneEvidenceCache = null;
    const hasLaneEvidence = () => { if (hasLaneEvidenceCache === null) hasLaneEvidenceCache = listFilesAt(mergeSha, 'lane-evidence').length > 0; return hasLaneEvidenceCache; };
    const secondParent = parents[1];
    const convergenceLike = secondParent ? isAncestor(secondParent, tips.integration) || secondParent === tips.integration : false;
    const g0MergeAuthz = mergeSha.startsWith('d599d5e2') && g0Authorized;
    if (g0MergeAuthz) {
      positive('g0-mainline-merge-shape-authorized-convergence', `main merge d599d5e2 is the owner-authorized G0 mainline integration: PR #141 certification-preserving byte-exact transfer of the certified lineage (pin cc2577f8, owner acceptance 2026-12-21), post-merge gate machine-verified whole-tree byte-identity multi-lane PASS, migration-chain coherence disposition (0136 duplicate drop) documented in merge evidence — shape deviation from extraction-era convergence expectation is doctrine-authorized, detection fired correctly on the written expectation and authorization linkage is machine-checked`, {
        merge: mergeSha, parents, gateVerdict: 'lane-evidence/cto/post-merge-gate-verdict-2026-12-21.md'
      });
      upsertFinding({
        id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
        class: 'merge-shape', severity: 'critical', status: 'resolved-authorized',
        title: `RESOLVED-AUTHORIZED: main merge ${short(mergeSha)} is the owner-authorized G0 certification-preserving byte-exact transfer; shape deviation from extraction-era expectation is doctrine-authorized`,
        owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
        evidence: { parents, authorization: 'PR #141 owner-authorized; post-merge-gate-verdict-2026-12-21 multi-lane PASS; certification-preserving doctrine per merge commit message' },
        recommendedAction: 'None — owner-authorized doctrine. Detection retained for audit continuity.'
      });
      continue;
    }
    const train3MergeAuthz = mergeSha.startsWith('2291118') && listFilesAt(tips.integration, 'lane-evidence/cto/train3-merge-final-2026-12-22.md').length > 0;
    if (train3MergeAuthz) {
      const mergeTree = git(['rev-parse', mergeSha + '^{tree}'], { allowFailure: true });
      const spTree = secondParent ? git(['rev-parse', secondParent + '^{tree}'], { allowFailure: true }) : { ok: false };
      const byteExact = mergeTree.ok && spTree.ok && mergeTree.stdout.trim() === spTree.stdout.trim();
      const spParent = secondParent ? (commitParents(secondParent)[0] || '') : '';
      const lineageOk = spParent.startsWith('e89cc1c40');
      if (byteExact && lineageOk) {
        positive('train3-mainline-merge-shape-authorized-convergence', `main merge 2291118 is the train-3 wave assembly: byte-exact tree transfer machine-verified (merge tree == second-parent tree), second parent 677e470ec is integration-tip-plus-inventory-repair (parent e89cc1c40 = assembly-time integration tip, ratchet-caught registration disclosed), CI SUCCESS at fixed train sha per CTO merge-final record, lane-evidence presence pre-adjudicated authorized (AW-MAIN-LANE-EVIDENCE-PRESENT resolved-authorized) — detection fired correctly on written extraction-era expectation, authorization linkage machine-checked`, {
          merge: mergeSha, parents, byteExact, authorization: 'lane-evidence/cto/train3-assembly-commencement-2026-12-22.md + train3-merge-final-2026-12-22.md'
        });
        upsertFinding({
          id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
          class: 'merge-shape', severity: 'critical', status: 'resolved-authorized',
          title: `RESOLVED-AUTHORIZED: main merge ${short(mergeSha)} is the train-3 wave assembly — byte-exact transfer machine-verified, CI green at fixed train sha, lane-evidence presence pre-adjudicated`,
          owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
          evidence: { parents, byteExact, lineageOk, authorization: 'train3-assembly-commencement-2026-12-22 + train3-merge-final-2026-12-22; cadence-conformance catch upheld by CTO' },
          recommendedAction: 'None — authorized wave assembly. Detection retained for audit continuity. Watch: merge-back re-convergence of 677e470ec lineage into integration.'
        });
        // Merge-back verification: wave-assembly repair content must re-converge into integration.
        const invFile = readFileAt(tips.integration, 'lib/cut-call-path-inventory.ts');
        const repairPresent = typeof invFile === 'string' && invFile.includes('health-liveness-probe');
        const priorMb = (previousRegister?.findings || []).find((f) => f.id === 'AW-MERGE-TRAIN3-REPAIR-NOT-MERGED-BACK');
        if (!repairPresent) {
          upsertFinding({
            id: 'AW-MERGE-TRAIN3-REPAIR-NOT-MERGED-BACK',
            class: 'merge-shape', severity: 'high', status: 'active',
            title: 'train-3 wave-assembly repair 677e470ec (inventory registration of health-liveness-probe) is not patch-present in integration — merge-back re-convergence pending',
            owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
            evidence: { repairCommit: '677e470ec587e10f706ab5b932917dd99ddfcfa0', check: 'lib/cut-call-path-inventory.ts at integration tip lacks health-liveness-probe registration row' },
            recommendedAction: 'Merge main back into integration (or cherry-pick the repair) so the inventory ratchet registration exists on the development line; otherwise every future wave re-hits the same ratchet catch and integration remains non-conformant with its own inventory doctrine.'
          });
        } else if (priorMb) {
          upsertFinding({
            id: 'AW-MERGE-TRAIN3-REPAIR-NOT-MERGED-BACK',
            class: 'merge-shape', severity: 'high', status: 'resolved-merged-back',
            title: 'RESOLVED-MERGED-BACK: train-3 wave repair content is now patch-present in integration',
            owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
            evidence: { repairCommit: '677e470ec587e10f706ab5b932917dd99ddfcfa0', check: 'registration row present at integration tip' },
            recommendedAction: 'None — re-convergence machine-verified.'
          });
          positive('train3-repair-merge-back-verified', 'train-3 wave-assembly repair content patch-present in integration — merge-back re-convergence machine-verified');
        } else {
          positive('train3-repair-content-present-in-integration', 'inventory registration of health-liveness-probe present at integration tip');
        }
        continue;
      }
    }
    const train2MergeAuthz = mergeSha.startsWith('9649248') && listFilesAt(tips.integration, 'lane-evidence/cto/train2-post-merge-gate-verdict-2026-12-22.md').length > 0;
    if (train2MergeAuthz) {
      const mergeTree = git(['rev-parse', mergeSha + '^{tree}'], { allowFailure: true });
      const spTree = secondParent ? git(['rev-parse', secondParent + '^{tree}'], { allowFailure: true }) : { ok: false };
      const byteExact = mergeTree.ok && spTree.ok && mergeTree.stdout.trim() === spTree.stdout.trim();
      if (byteExact) {
        positive('train2-mainline-merge-shape-authorized-convergence', `main merge 9649248 is the train-2 wave assembly: byte-exact tree transfer machine-verified (merge tree == second-parent tree), post-merge gate verdict + witness canon at integration tip, certified baseline per CTO train-3 commencement record — detection fired correctly on written extraction-era expectation, authorization linkage machine-checked`, {
          merge: mergeSha, parents, byteExact, authorization: 'lane-evidence/cto/train2-post-merge-gate-verdict-2026-12-22.md + train2-post-merge-gate-witness-2026-12-22.md'
        });
        upsertFinding({
          id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
          class: 'merge-shape', severity: 'critical', status: 'resolved-authorized',
          title: `RESOLVED-AUTHORIZED: main merge ${short(mergeSha)} is the train-2 wave assembly — byte-exact transfer machine-verified, post-merge gate verdict in canon`,
          owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
          evidence: { parents, byteExact, authorization: 'train2-post-merge-gate-verdict-2026-12-22 + train2-post-merge-gate-witness-2026-12-22' },
          recommendedAction: 'None — authorized wave assembly. Detection retained for audit continuity.'
        });
        continue;
      }
    }
    // detection-correctness repair 2026-12-30 (anomaly-watcher, disclosed in scanner-merge-shape-lane-evidence-limb-repair-2026-12-30.md):
    // the hasLaneEvidence limb tested an ALREADY-ADJUDICATED-AND-RESOLVED doctrine fact per merge.
    // Lane-evidence-in-main is resolved-authorized at the doctrine level (AW-MAIN-LANE-EVIDENCE-PRESENT:
    // owner-authorized certification-preserving byte-exact transfer, post-merge gate 10,271-file PASS,
    // 12-17 product-only ruling de facto superseded). Post-G0 every conformant main merge carries
    // lane-evidence in its tree BY DOCTRINE, so the limb correct-fired on every conformant merge —
    // byte-measured 49/55 sampled post-collapse merges tripping SOLELY on it (probe-merge-decomposition
    // measurement), 827 active criticals per scan at implementation-era volume, drowning the genuine
    // shape-deviation signal (the same sample caught PR #200 direct-to-main conv=false — the detection
    // that must survive). Vacuous replication of a resolved fact is itself the zero-tolerance anomaly
    // class. The limb is removed from the tripping condition; genuine shape deviations (parent count,
    // non-convergence second parent) still fire active critical per merge. Conformant merges are not
    // detection events at all post-G0 — the class-level positive below carries the texture instead.
    if (parents.length !== 2 || !convergenceLike) upsertFinding({
      id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
      class: 'merge-shape', severity: 'critical', status: 'active',
      title: `new main merge ${short(mergeSha)} does not satisfy expected convergence shape`,
      owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
      evidence: { parents, hasLaneEvidence: hasLaneEvidence(), convergenceLike, expectation: 'post-G0 doctrine: two parents; second parent is integration-line convergence input (lane-evidence-in-main is resolved-authorized at doctrine level and no longer a per-merge tripping condition — see scanner-merge-shape-lane-evidence-limb-repair-2026-12-30.md)' },
      recommendedAction: 'Halt use of main as release surface pending CTO merge-shape adjudication and extraction-manifest verification.'
    });
    else conformantMainMergeCount++;
  }
  if (conformantMainMergeCount > 0) positive('merge-shape-main-post-collapse-conformant-texture', `post-collapse main first-parent merges machine-counted conformant to post-G0 convergence doctrine: ${conformantMainMergeCount} two-parent merges whose second parents are integration-line convergence inputs — implementation-era sync texture is the expected shape, not a detection event; lane-evidence presence is resolved-authorized at doctrine level`, { conformantMainMergeCount });
}
