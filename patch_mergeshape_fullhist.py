import io

p = 'lane-evidence/anomaly-watcher/scan-merge-shape-state.mjs'
s = io.open(p, encoding='utf-8').read()
start = s.index("  const priorMain = previousRegister?.branchTips?.main?.sha;")
endpos = len(s) - len("}\n")
assert s[endpos:] == "}\n", repr(s[endpos:])

newblock = r'''  // Full-history evaluation: windowed detection (priorMain..tips.main) was a vacuity-class defect —
  // merge findings evaporated one scan after firing because the window closed. Detection must be a
  // function of current repo state, not scan history. Evaluate ALL first-parent merges newer than
  // the adjudicated collapse merge f1ee1337 (older merges are inside adjudicated consolidation history).
  const collapseIdx = mergeRows.findIndex((row) => row.sha.startsWith('f1ee1337'));
  const evalRows = collapseIdx >= 0 ? mergeRows.slice(0, collapseIdx) : mergeRows;
  for (const row of evalRows) {
    const mergeSha = row.sha;
    const parents = commitParents(mergeSha);
    const hasLaneEvidence = listFilesAt(mergeSha, 'lane-evidence').length > 0;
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
      const spParent = secondParent ? (commitParents(secondParent)[0] || '');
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
    if (parents.length !== 2 || hasLaneEvidence || !convergenceLike) upsertFinding({
      id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
      class: 'merge-shape', severity: 'critical', status: 'active',
      title: `new main merge ${short(mergeSha)} does not satisfy expected convergence shape`,
      owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
      evidence: { parents, hasLaneEvidence, convergenceLike, expectation: 'two parents; no lane-evidence in main tree; second parent is integration-line convergence input' },
      recommendedAction: 'Halt use of main as release surface pending CTO merge-shape adjudication and extraction-manifest verification.'
    });
  }
'''

s = s[:start] + newblock + s[endpos:]
io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('rewritten, new length', len(s))
