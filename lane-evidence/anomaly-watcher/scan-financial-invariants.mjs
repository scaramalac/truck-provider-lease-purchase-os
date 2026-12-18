export function scanFinancialInvariants(ref, context) {
  const {
    readFileAt,
    extractExportedFunction,
    scanErrors,
    upsertFinding,
    lineOf,
    positive,
    listFilesAt,
    firstLineEvidence
  } = context;
  const escrow = readFileAt(ref, 'lib/actions/escrow.ts') || '';
  const payInterest = extractExportedFunction(escrow, 'payEscrowInterestAction');
  if (!payInterest) scanErrors.push({ scan: 'financial-escrow-interest', error: 'payEscrowInterestAction not found' });
  else {
    const seqIndex = payInterest.body.indexOf('max(sequence_number)');
    const lockMatch = payInterest.body.match(/escrow_accounts[\s\S]{0,300}for update/i);
    const lockIndex = lockMatch ? payInterest.body.indexOf(lockMatch[0]) : -1;
    const idempotencyEvidence = payInterest.body.includes('idempotencyKey') && payInterest.body.includes('sourceReference');
    const pass = seqIndex >= 0 && lockIndex >= 0 && lockIndex < seqIndex && idempotencyEvidence;
    if (!pass) upsertFinding({
      id: 'AW-FIN-ESCROW-I1-REGRESSION',
      class: 'financial-integrity', severity: 'critical', status: 'active',
      title: 'payEscrowInterestAction no longer shows account-lock-before-sequence plus idempotency evidence',
      owner: 'product-engineer / Security', refs: { integration: ref },
      evidence: { file: 'lib/actions/escrow.ts', functionLine: lineOf(escrow, payInterest.start), sequenceLine: seqIndex >= 0 ? lineOf(escrow, payInterest.start + seqIndex) : null, lockIndex, idempotencyEvidence },
      recommendedAction: 'Treat as a regression of the adjudicated I-1 remediation; block certification until lock ordering and idempotency are restored and independently reprobed.'
    });
    else positive('financial-escrow-interest-i1', 'payEscrowInterestAction retains escrow account lock before sequence allocation and idempotency-key source lineage', { file: 'lib/actions/escrow.ts', functionLine: lineOf(escrow, payInterest.start), sequenceLine: lineOf(escrow, payInterest.start + seqIndex) });
  }

  const settlements = readFileAt(ref, 'lib/actions/settlements.ts') || '';
  const seqMatches = Array.from(settlements.matchAll(/max\(sequence_number\),0\)\+1/g));
  const escrowLockInSettlements = /escrow_accounts[\s\S]{0,300}for update/i.test(settlements);
  const foundation = readFileAt(ref, 'db/migrations/0001_foundation.sql') || '';
  const uniqueBackstop = foundation.includes('unique (escrow_account_id, sequence_number)');
  if (seqMatches.length > 0 && !escrowLockInSettlements) upsertFinding({
    id: 'AW-FIN-G2-SETTLEMENT-ESCROW-SEQUENCE-RACE',
    class: 'financial-integrity', severity: 'high', status: 'active',
    title: 'settlement-module escrow sequence allocation still lacks escrow_accounts FOR UPDATE locking',
    owner: 'CTO adjudication / product-engineer post-freeze implementation', refs: { integration: ref },
    evidence: {
      file: 'lib/actions/settlements.ts',
      sequenceAllocationLines: seqMatches.map((match) => lineOf(settlements, match.index)),
      uniqueBackstop,
      priorCanon: ['lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md', 'lane-evidence/alva/g2-materiality-refinement-2026-12-17.md'],
      materiality: 'unique constraint prevents corruption but loser can surface raw 23505/rollback in ordinary concurrent operation'
    },
    recommendedAction: 'Track as open financial-integrity adjudication. Post-freeze repair should use a consciously ordered settlement->escrow-account lock before sequence evaluation, with concurrency regression tests.'
  });
  else positive('financial-settlement-escrow-sequence', 'settlement-module sequence allocation is absent or mechanically lock-protected', { sequenceAllocationCount: seqMatches.length, escrowLockInSettlements, uniqueBackstop });

  const migrationFiles = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql')).sort().reverse();
  let finalFloorDefinition = null;
  let finalFloorMigration = null;
  for (const file of migrationFiles) {
    const sql = readFileAt(ref, file) || '';
    if (sql.includes('create or replace function assert_settlement_floor_posting_integrity')) {
      finalFloorDefinition = sql;
      finalFloorMigration = file;
      break;
    }
  }
  const floorRequiredFragments = [
    'protected-floor recoupment lines lack an active matching recoupment event',
    'protected-floor recoupment events lack a matching settlement line',
    'protected-floor recoupment lines do not have exactly one active recoupment event'
  ];
  const floorDefinitionPass = Boolean(finalFloorDefinition) && floorRequiredFragments.every((fragment) => finalFloorDefinition.includes(fragment));
  const floorCallLine = firstLineEvidence(settlements, 'assert_settlement_floor_posting_integrity');
  if (!floorDefinitionPass || !floorCallLine) upsertFinding({
    id: 'AW-FIN-PF-EXACTONE-REGRESSION',
    class: 'financial-integrity', severity: 'critical', status: 'active',
    title: 'protected-floor exact-one line/event correspondence control is missing or no longer active',
    owner: 'product-engineer / migration steward', refs: { integration: ref },
    evidence: { finalFloorMigration, floorDefinitionPass, floorCallLine, missingFragments: floorRequiredFragments.filter((fragment) => !finalFloorDefinition?.includes(fragment)) },
    recommendedAction: 'Block certification: restore final symmetric orphan/exactly-one validation and its posting-time call, then rerun negative orphan probes.'
  });
  else positive('financial-protected-floor-exact-one', 'final protected-floor posting integrity function enforces symmetric orphan and exactly-one active-event correspondence', { finalFloorMigration, floorCallLine });

  const approveSettlement = extractExportedFunction(settlements, 'approveSettlementAction');
  const approveException = extractExportedFunction(settlements, 'approveReconciliationExceptionAction');
  const reconciliationApprovalGatePass = Boolean(approveSettlement?.body.includes('reconciliation_records')
    && approveSettlement.body.includes("status in ('open','exception')")
    && approveSettlement.body.includes('reconciliation-unresolved')
    && approveException?.body.includes('dispositionReason')
    && approveException.body.includes("status='exception'")
    && approveException.body.includes("status='approved_exception'"));
  if (!reconciliationApprovalGatePass) upsertFinding({
    id: 'AW-FIN-RECONCILIATION-GATE-REGRESSION',
    class: 'financial-integrity', severity: 'critical', status: 'active',
    title: 'settlement approval no longer mechanically shows the adjudicated hard-block on open/exception reconciliation rows',
    owner: 'product-engineer / CTO', refs: { integration: ref },
    evidence: {
      approveSettlementLine: approveSettlement ? lineOf(settlements, approveSettlement.start) : null,
      approveExceptionLine: approveException ? lineOf(settlements, approveException.start) : null,
      doctrine: 'lane-evidence/cto/settlement-approval-enforcement-adjudication-2026-12-16.md'
    },
    recommendedAction: 'Block certification: restore hard-block, approved_exception disposition path, reason requirement, and non-vacuous regression coverage.'
  });
  else positive('financial-reconciliation-approval-gate', 'settlement approval retains hard-block on open/exception reconciliation rows plus reasoned approved_exception disposition path', {
    approveSettlementLine: lineOf(settlements, approveSettlement.start),
    approveExceptionLine: lineOf(settlements, approveException.start)
  });

  const viktorVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const alvaDisbursementRepro = readFileAt(ref, 'lane-evidence/alva/disbursement-catch-independent-reproduction-2026-12-17.md') || '';
  const viktorDisbursementPass = viktorVerification.includes('disbursement-site catch-binding probe live-fired') && viktorVerification.includes('5/5 PASS');
  const alvaDisbursementPass = alvaDisbursementRepro.includes('INDEPENDENT REPRODUCTION') && alvaDisbursementRepro.includes('PASS (5/5)') && alvaDisbursementRepro.includes('fresh scratch');
  if (viktorDisbursementPass && alvaDisbursementPass) positive('financial-disbursement-catch-binding-independent-pass', 'disbursement-site posting_batches source-unique catch-binding has implementer evidence plus two non-implementer 5/5 reproductions (Viktor and Alva); exact-commit CI binding remains separately gated', {
    viktorReview: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-11',
    alvaReview: 'lane-evidence/alva/disbursement-catch-independent-reproduction-2026-12-17.md',
    exactCommitCiPending: true
  });
  else if (viktorDisbursementPass) positive('financial-disbursement-catch-binding-independent-pass', 'Viktor independently live-fired the disbursement-site posting_batches source-unique catch-binding probe 5/5 PASS, closing the implementer-only separation gap', {
    review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-11'
  });

  const coDataTruth = readFileAt(ref, 'lane-evidence/dana/co-data-truth-verification-2026-12-18.md') || '';
  const coRevisionLineageFailed = coDataTruth.includes('CO01 revision/correction lineage') && coDataTruth.includes('FAIL — canon acceptance evidence absent / implementation incomplete');
  const coLatentVoidPathFailed = coDataTruth.includes('CO01 latent revision-void path consistency') && coDataTruth.includes('FAIL — static contradiction in unreachable path');
  const coBroadReplayGapFailed = coDataTruth.includes('CO04 universal replay scale / broad financial leakage bridge') && coDataTruth.includes('FAIL — evidence gap');
  const coNarrowPositivePass = coDataTruth.includes('Executed positive controls — PASS within narrow pure/mock scope') && coDataTruth.includes('55/55 tests passed');
  if (coNarrowPositivePass) positive('financial-co-data-truth-narrow-positive-controls', 'Dana CO01/CO04 tranche executed narrow pure/mock positive controls: CSV parser integrity, revision/entity-sensitive identity keys, exact integer-cent control totals, fail-closed validation primitives, plus 10/10 datatruck and 55/55 integration contract/reconciliation unit tests', {
    evidence: 'lane-evidence/dana/co-data-truth-verification-2026-12-18.md',
    boundary: 'no local DB-backed import, unique-constraint, RLS, approval-state, or settlement-linkage execution; these are not certification evidence'
  });
  if (coRevisionLineageFailed || coLatentVoidPathFailed || coBroadReplayGapFailed) upsertFinding({
    id: 'AW-FIN-CO01-CO04-DATA-TRUTH-REVISION-REPLAY-GAPS',
    class: 'financial-integrity', severity: 'high', status: 'active',
    title: 'Dana CO01/CO04 data-truth tranche independently documents revision/correction lineage failure, a latent void-path key inconsistency, and broad replay/financial-leakage evidence gaps',
    owner: 'product-engineer / financial-integrity owner / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co-data-truth-verification-2026-12-18.md',
      executionHead: '07f3983ab814d113f7dd269689500e95a7997567 with zero product-surface diff through b4149fc1 per Dana continuity statement',
      failedOrOpenItems: {
        revisionCorrectionLineage: coRevisionLineageFailed ? 'correction fields exist but runtime correction use is absent; divergent revision mappings are explicitly rejected as requiring unavailable schema support; mapping uniqueness omits revision; no revision-chain ordering/correction execution evidence found' : null,
        latentVoidPath: coLatentVoidPathFailed ? 'freight voided_by_id is constrained as a freight_transactions foreign key, while the unreachable approval-path update supplies actorUserId; classified latent because divergent revisions fail closed upstream' : null,
        broadReplayAndLeakageBridge: coBroadReplayGapFailed ? 'no evidence for broad canon-scale replay, bank/restricted-cash ingestion, or exact earned/invoiced/collected bridge' : null
      },
      corroboratedPositiveScope: coNarrowPositivePass ? 'narrow pure/mock primitives pass; DB runtime behavior remains inconclusive locally' : null,
      nonClaimBoundary: 'this is not an active production incident claim; it is a financial/data-truth implementation and evidence-gap anomaly against CO01/CO04 canon'
    },
    recommendedAction: 'Treat revision/correction lineage and broad replay/bridge closure as financial-integrity fast-follow work outside the frozen primary batch unless CTO rules otherwise. Require DB-backed scratch-estate probes for exact replay, divergent revision rejection, cross-batch duplicates, control-total rollback, unmapped identity failure, and lineage assertions before any CO01/CO04 closure claim.'
  });

  const coCapital = readFileAt(ref, 'lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md') || '';
  const coCapitalDeep = readFileAt(ref, 'lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md') || '';
  const coCapitalPositivePass = coCapital.includes('Executed positive controls — PASS within narrow pure scope') && coCapital.includes('36/36 tests');
  const coCapitalDeepPositivePass = coCapitalDeep.includes('deep positive probe passed all five control groups') && coCapitalDeep.includes('CO03 exact ownership principal model') && coCapitalDeep.includes('CO07 exact acquisition/reconditioning cost vector');
  const coCapitalEvidenceGaps = coCapital.includes('Generic deterministic annual-flow NPV/IRR/payback acceptance surface') && coCapital.includes('Duplicate acquisition invoice control') && coCapital.includes('FAIL — evidence gap');
  if (coCapitalPositivePass) positive('financial-co03-co07-capital-narrow-positive-controls', 'Dana CO03/CO07 tranche executed narrow pure positive controls for ownership arithmetic, missing-data boundaries, capital formation, a 15-truck equipment-portfolio regression, and related-party financing validation, corroborated by 36/36 Vitest tests', {
    evidence: 'lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md',
    boundary: 'no local DB-backed reversal restoration, unique/exclusion constraint, RLS, settlement-journal, overlap, or production activation execution; static surfaces are implementation-presence only'
  });
  if (coCapitalDeepPositivePass) positive('financial-co03-co07-deep-pure-vector-controls', 'Dana deep CO03/CO07 tranche upgraded ownership-principal and acquisition-cost vectors from adjacent/static evidence to executed pure controls, including exact $32k/40-week ownership movement and exact $64k landed-cost vector; dispute/appeal machinery is stronger than text-only but DB runtime remains unexecuted', {
    evidence: 'lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md',
    positiveProbeSha256: '3a55038f7150b1308546198e5ae7d1fbecc485b5790ff44f526c47b5f493ad4f',
    staticProbeSha256: 'dfcb942a67bb7309e5b56a2c98498b73ef24ee42f60af34c9849a119ce4a6116',
    boundary: 'narrow pure/static evidence only; no DB-backed reversal, dispute, RLS, overlap, migration, UI, or production behavior executed locally'
  });
  if (coCapitalEvidenceGaps) upsertFinding({
    id: 'AW-FIN-CO03-CO07-CAPITAL-ACQUISITION-REPLAY-GAPS',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'Dana deep CO03/CO07 verification leaves canonical capital-scenario, acquisition-invoice, asset-export, lifecycle-enforcement, and DB-runtime proof gaps open',
    owner: 'product-engineer / financial-integrity owner / CTO', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co-financial-health-capital-verification-2026-12-18.md',
      deepReview: coCapitalDeepPositivePass ? 'lane-evidence/dana/co-capital-lifecycle-deep-verification-2026-12-18.md' : null,
      positiveProgress: coCapitalDeepPositivePass ? 'exact ownership principal vector and exact acquisition-cost vector now executed through pure product functions; performance dispute machinery has real schema/actions but remains locally DB-inconclusive' : null,
      explicitGaps: {
        genericNpvIrrPayback: coCapitalDeep.includes('generic annual-flow NPV/IRR/payback scenario contract') && coCapitalDeep.includes('FAIL — evidence gap remains') ? 'scenario registry rejects unsupported generic project cash-flow input; specialized monthly equipment-group machinery is not the generic canon contract' : 'specialized monthly equipment-group portfolio machinery is not evidence of the generic deterministic annual-flow acceptance surface',
        duplicateAcquisitionInvoice: coCapitalDeep.includes('duplicate acquisition invoice control') && coCapitalDeep.includes('FAIL — evidence gap remains') ? 'no acquisition-invoice field/control found in equipment acquisition schema; ancillary invoice uniqueness remains adjacent only' : 'zero invoice occurrences in the equipment-acquisition migration; ancillary invoice uniqueness is adjacent rather than exact proof',
        reversalRestoration: 'strong reversal constraints/actions/tests exist, but Dana still could not execute DB-backed payment reversal restoration, journals, RLS, or migration behavior locally',
        vinAndOverlap: 'unique-VIN/title and trigger/exclusion-constraint surfaces exist, but conflicting-VIN/title and concurrent overlap behavior remain DB-inconclusive',
        assetLineageExport: coCapitalDeep.includes('asset lineage/cost-basis export') ? 'append-only equipment history/acquisition component schema exist, but canonical export, depreciation, carrying amount, lienholder, and placed-in-service surfaces remain absent/incomplete' : null,
        lifecycleFairnessAndStress: coCapitalDeep.includes('financial-stress prohibition as operational enforcement') ? 'exact business-health weights and technical financial-stress enforcement remain evidence gaps; dispute/appeal machinery is adjacent-surface/runtime-inconclusive' : null,
        estimatedResaleSpread: coCapitalDeep.includes('estimated resale spread characterization') ? '$16k spread can be derived from outputs, but no first-class canonical spread/not-realized-income field was found' : null
      },
      boundary: 'Dana explicitly classifies these as evidence gaps or inconclusive runtime behavior, not proven product defects; no product mutation is authorized by the evidence'
    },
    recommendedAction: 'Keep CO03/CO07 open. Fast-follow should execute the Dana deep matrix in order: DB-backed reversal restoration/journals/RLS, duplicate acquisition invoice plus conflicting VIN/title/overlap/related-party blocking, contractor dispute independent review, unsupported-rent negative path, scenario audit, and only then generic annual-flow NPV/IRR/payback/downside/residual/missing-cost fixtures if implementation is authorized.'
  });

  const coConsolidated = readFileAt(ref, 'lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md') || '';
  if (coConsolidated.includes('No CO currently has a complete canon-compliance PASS')) positive('financial-co01-co20-consolidated-gap-index-published', 'Dana published a consolidated CO01–CO20 evidence index with explicit verdict boundaries, strongest positive evidence, unresolved canon gaps, cross-cutting blockers, and recommended verification order', {
    evidence: 'lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md',
    boundary: 'evidence index only; not certification, release, or pinned binding validation'
  });
  if (coConsolidated.includes('No CO currently has a complete canon-compliance PASS') && coConsolidated.includes('Outcome/value infrastructure is absent')) upsertFinding({
    id: 'AW-FIN-CO01-CO20-NO-COMPLETE-CANON-PASS',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'consolidated CO01–CO20 verification still has zero complete canon-compliance PASSes; outcome/value, hybrid, automation, commercial, and DB-runtime evidence remain broadly absent or inconclusive',
    owner: 'CTO / product-engineer / financial-integrity owner / verification lanes', refs: { integration: ref },
    evidence: {
      summary: 'lane-evidence/dana/co01-co20-consolidated-gap-summary-2026-12-18.md',
      crossCuttingBlockers: ['runtime evidence boundary for DB/RLS/migration/reversal/import/KPI/production behavior', 'canonical hybrid domain design-only for CO11–CO15', 'financial truth narrower than canon', 'outcome/value infrastructure absent for CO09/CO19', 'automation/commercial layers planning-marker-only for CO16–CO18', 'security assurance incomplete without exact-SHA live-fire and production activation evidence'],
      positiveBoundary: 'several narrow arithmetic/pure/static controls are executed, but Dana explicitly does not claim any CO is fully canon compliant',
      anomalyBoundary: 'this is an acceptance/evidence-gap anomaly, not automatic proof of product defect in later-gated scopes'
    },
    recommendedAction: 'Use Dana’s recommended verification order after the frozen batch path stabilizes: DB-backed CO01/04 and CO03/07 matrices first, then CO06, approved hybrid implementation verification, automation/commercial implementation verification, outcome-ledger verification, and exact-SHA live-fire assurance. Do not allow narrow positive controls to be overread as CO closure.'
  });

  const co10PartnerIp = readFileAt(ref, 'lane-evidence/dana/co10-partner-ip-deep-verification-2026-12-18.md') || '';
  const co10PositiveControlsPass = co10PartnerIp.includes('PASS**, 5/5 positive control groups') && co10PartnerIp.includes('14/14 tests passed') && co10PartnerIp.includes('Legal artifact integrity');
  const co10OverallFail = co10PartnerIp.includes('CO10 overall verdict: FAIL') && co10PartnerIp.includes('canon acceptance evidence absent / implementation incomplete');
  const co10ExactAcceptanceAbsent = co10PartnerIp.includes('Implementation/legal assets: **0**') && co10PartnerIp.includes('Commercial entitlement/capability matrix') && co10PartnerIp.includes('Cross-company IP register / MoveStrata reuse prohibition');
  if (co10PositiveControlsPass) positive('financial-co10-partner-ip-narrow-positive-controls', 'Dana CO10 partner/IP governance probe executed narrow positive controls: 49-document legal package remains execution-blocked/counsel-review-required, deterministic applicability and artifact-substitution controls pass, 14/14 legal unit tests plus 2/2 targeted parity controls pass, and planning documents honestly prohibit unauthorized commercialization', {
    evidence: 'lane-evidence/dana/co10-partner-ip-deep-verification-2026-12-18.md',
    positiveProbe: 'lane-evidence/dana/probe-output/co10-partner-ip-positive.json',
    boundary: 'narrow pure/static/local evidence only; DB-backed organization/RLS behavior remains inconclusive and no commercial tenant-boundary implementation is claimed'
  });
  if (co10OverallFail && co10ExactAcceptanceAbsent) upsertFinding({
    id: 'AW-FIN-CO10-PARTNER-IP-COMMERCIAL-BOUNDARY-EVIDENCE-ABSENT',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'Dana CO10 verification finds commercial partner/tenant-boundary, entitlement, cross-company-IP, and exact-release security acceptance evidence absent',
    owner: 'CTO / product-engineer / commercial-governance owner / security-reviewer', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co10-partner-ip-deep-verification-2026-12-18.md',
      executionHead: 'a1182e1e9f55e8d1d645cea13d7f1e0d05b6cb90',
      scanCorpus: '691 implementation/legal-asset files plus 93 docs files; expected adjacent needles present, so zero exact acceptance hits is not explained by scan vacuity',
      absentExactSurfaces: ['commercial capability/entitlement matrix', 'feature-flag-off server-side transaction denial proof', 'tenant deletion/provider revoke future-access control', 'two-tenant same-load-number/separate-ledger acceptance evidence', 'cross-tenant API/jobs/cache/export/AI retrieval proof', 'commercial-intelligence-only transaction restriction', 'partner referral/regulated-activity disablement', 'partner conflict/affiliated-partner tabletop execution', 'cross-company IP register / MoveStrata reuse prohibition', 'exact-release security/quality addendum execution'],
      adjacentPositiveBoundary: 'organization selection, auth control-plane forced RLS, and signature webhook organization binding exist in source, but DB/runtime behavior is locally inconclusive and does not satisfy the commercial entitlement/packaging portions of CO10',
      anomalyBoundary: 'acceptance/evidence-gap anomaly, not proof of an active tenant-isolation incident or authorization to mutate frozen product surfaces'
    },
    recommendedAction: 'Keep CO10 open and prevent narrow legal/static positives from being overread as commercial readiness. After freeze/batch governance permits implementation, require exact acceptance objects for entitlement/tenant lifecycle/cross-company IP boundaries plus DB-backed multi-tenant and security-addendum execution before any partner/commercialization claim.'
  });

  const co08AiResilience = readFileAt(ref, 'lane-evidence/dana/co08-ai-resilience-deep-verification-2026-12-18.md') || '';
  const co08PositiveControlsPass = co08AiResilience.includes('PASS**, 5/5 positive control groups') && co08AiResilience.includes('72/72 tests passed') && co08AiResilience.includes('Repeat-safe reprocessing primitives');
  const co08OverallFail = co08AiResilience.includes('CO08 overall verdict: FAIL') && co08AiResilience.includes('canon acceptance evidence absent / implementation incomplete');
  const co08ExactAcceptanceAbsent = co08AiResilience.includes('tenant-scoped AI quotas') && co08AiResilience.includes('AI cost budgets') && co08AiResilience.includes('queue-lag telemetry') && co08AiResilience.includes('ingestion-freshness observability') && co08AiResilience.includes('zero docs hits');
  if (co08PositiveControlsPass) positive('financial-co08-ai-resilience-narrow-positive-controls', 'Dana CO08 probe executed narrow adjacent operational-resilience controls: repeat-safe integration reprocessing, deterministic calculation hashing/provenance, missing-data analytics boundaries, bounded export quota-like controls, resilience-planning controls, and 72/72 targeted tests pass', {
    evidence: 'lane-evidence/dana/co08-ai-resilience-deep-verification-2026-12-18.md',
    positiveProbe: 'lane-evidence/dana/probe-output/co08-ai-resilience-positive.json',
    boundary: 'adjacent pure/static/local evidence only; DB restore, audit-chain, and DB Vitest execution are environmentally inconclusive and no analytics/AI production capability is certified'
  });
  if (co08OverallFail && co08ExactAcceptanceAbsent) upsertFinding({
    id: 'AW-FIN-CO08-AI-RESILIENCE-ACCEPTANCE-EVIDENCE-ABSENT',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'Dana CO08 verification finds analytics/AI operational-resilience and tenant-boundary acceptance evidence absent',
    owner: 'CTO / product-engineer / analytics-AI owner / financial-integrity owner', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co08-ai-resilience-deep-verification-2026-12-18.md',
      executionHead: '9f33988644d0bc6a0a15d9705686eb0a2b15ab66',
      scanCorpus: '687 implementation files plus 93 docs files; adjacent needles are present, so zero exact acceptance hits is not explained by scan vacuity',
      absentExactSurfaces: ['observable analytics/AI ingestion freshness and failed reconciliation jobs', 'queue-lag telemetry', 'tenant-scoped AI quotas', 'AI cost budget enforcement and bounded quota-exceeded errors', 'AI/vector retrieval tenant isolation', 'calculation-snapshot recovery as executed acceptance capability', 'commercial tenant entitlement/transaction authority boundary overlap with CO10', 'exact-release security and quality addendum execution'],
      adjacentPositiveBoundary: 'repeat-safe integration, deterministic performance calculation, missing-data analytics, bounded export, and honest restore-planning primitives exist but are not the CO08 AI/analytics operational-resilience control set',
      inconclusiveNotFailure: ['backup/restore attempt missing local env', 'DB Vitest attempt missing local env', 'audit-chain verification missing local env'],
      anomalyBoundary: 'acceptance/evidence-gap anomaly, not proof of an active AI tenant-isolation incident or authorization to mutate frozen product surfaces'
    },
    recommendedAction: 'Keep CO08 open and prevent adjacent positive controls from being overread as AI/analytics readiness. After freeze/batch governance permits implementation, require exact acceptance objects and DB-backed/runtime execution for ingestion freshness, failed reconciliation observability, queue lag, tenant-scoped quotas/cost budgets, retrieval isolation, snapshot recovery, and CO10-overlapping tenant-boundary controls.'
  });

  const co20Assurance = readFileAt(ref, 'lane-evidence/dana/co20-assurance-deep-verification-2026-12-18.md') || '';
  const co20PositiveControlsPass = co20Assurance.includes('PASS**, 5/5 positive control groups') && co20Assurance.includes('4/4 files, 67/67 tests passed') && co20Assurance.includes('Synthetic external-write boundary');
  const co20OverallFail = co20Assurance.includes('CO20 overall verdict: FAIL') && co20Assurance.includes('canon acceptance evidence absent / implementation incomplete');
  const co20ExactAcceptanceAbsent = co20Assurance.includes('canonical versioned recipe registry') && co20Assurance.includes('durable detected-through-outcome-measured execution state machine') && co20Assurance.includes('transactional outbox') && co20Assurance.includes('recipe-scoped approval digest/policy binding') && co20Assurance.includes('outcome/value ledger') && co20Assurance.includes('missingExpectedSurfaceNeedleCount` is zero');
  if (co20PositiveControlsPass) positive('financial-co20-assurance-narrow-positive-controls', 'Dana CO20 assurance probe executed narrow adjacent controls: evidence-bound external approval gates remain blocked without evidence, all seven external provider adapters are mock-only/no-production-writeback, canonical digest/idempotency primitives behave correctly, local document malware heuristics classify control cases, design-only/production-gate documentation boundaries are explicit, and 67/67 pure targeted tests pass', {
    evidence: 'lane-evidence/dana/co20-assurance-deep-verification-2026-12-18.md',
    positiveProbe: 'lane-evidence/dana/probe-output/co20-assurance-positive.json',
    boundary: 'adjacent pure/static/local evidence only; DB-backed approval/control execution is environmentally inconclusive and no CO20 autonomy/execution runtime is certified'
  });
  if (co20OverallFail && co20ExactAcceptanceAbsent) upsertFinding({
    id: 'AW-FIN-CO20-AUTONOMY-ASSURANCE-RUNTIME-EVIDENCE-ABSENT',
    class: 'financial-integrity', severity: 'medium', status: 'tracked-evidence-gap',
    title: 'Dana CO20 verification finds the canonical autonomy/recipe execution-assurance runtime and outcome/value acceptance evidence absent',
    owner: 'CTO / product-engineer / automation-assurance owner / financial-integrity owner', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/dana/co20-assurance-deep-verification-2026-12-18.md',
      executionHead: 'f0d9624c07a67a4b332642817a89212a30ed8f67',
      scanCorpus: '687 implementation files plus 93 docs files; expected adjacent needles are present and missingExpectedSurfaceNeedleCount is zero, so zero exact acceptance hits is not scan vacuity',
      absentExactSurfaces: ['canonical versioned recipe registry', 'L0-L4 autonomy contract/matrix', 'durable detected-through-outcome-measured execution state machine', 'transactional outbox', 'worker leases', 'organization/recipe kill switch', 'autonomous credential revocation', 'unknown-external-result recovery machinery', 'recipe-scoped approval digest/policy binding', 'entitlement-granted recipe availability', 'outcome/value ledger separating opportunity estimates from earned revenue'],
      adjacentPositiveBoundary: 'approval/evidence primitives, mock-only providers, digest/idempotency primitives, document-security heuristics, and design-only hybrid boundaries are real adjacent controls but are not the CO20 autonomy execution architecture',
      inconclusiveNotFailure: ['DB-backed approval/control tests failed before assertions because local migration/runtime DB/auth environment was absent'],
      anomalyBoundary: 'acceptance/evidence-gap anomaly, not proof of active unsafe autonomy or authorization to mutate frozen product surfaces'
    },
    recommendedAction: 'Keep CO20 open and prevent adjacent approval/idempotency positives from being overread as autonomy readiness. After freeze/batch governance permits implementation, require exact acceptance objects and DB-backed/runtime execution for the recipe registry, autonomy matrix, durable state machine, outbox/leases, kill switch, recovery queue, digest/policy-bound approvals, entitlement gating, and outcome/value ledger.'
  });

  return {
    escrowInterestControl: Boolean(payInterest),
    settlementSequenceAllocationCount: seqMatches.length,
    settlementEscrowAccountLockPresent: escrowLockInSettlements,
    uniqueBackstop,
    floorDefinitionPass,
    floorCallLine,
    reconciliationApprovalGatePass
  };
}

