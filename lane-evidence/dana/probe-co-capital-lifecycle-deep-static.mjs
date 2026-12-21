import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const scanRoots = ['app', 'lib', 'db', 'tests', 'scripts'];
const files = execSync(`git ls-files ${scanRoots.map((root) => JSON.stringify(root)).join(' ')}`, { encoding: 'utf8' })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => /\.(ts|tsx|sql|mjs|js)$/.test(file));

const exactFixtureNeedles = [
  '19932.82',
  '19,932.82',
  '$19,932.82',
  '3.33 years',
  '71.95',
  '$80k original',
  '$48k repaid',
  '$32k outstanding',
  '$800/week principal',
  '40 weeks assuming',
  '$56,000 acquisition',
  '$64,000 acquisition/reconditioning',
  '$80,000 estimated resale',
  '$16,000 potential spread',
  '[-100000,30000,30000,30000,30000,40000]',
  '[-100000, 30000, 30000, 30000, 30000, 40000]'
];

const semanticNeedles = [
  'asset lineage export',
  'cost basis reconciliation',
  'placed-in-service',
  'placed_in_service',
  'lienholder',
  'lien holder',
  'carrying amount',
  'carrying_amount',
  'estimated proceeds',
  'estimated_proceeds',
  'depreciation policy',
  'depreciation_policy',
  'duplicate acquisition invoice',
  'acquisition invoice',
  'conflicting vin',
  'conflicting title',
  'related-party transfer',
  'asset transfer review',
  'generic npv',
  'annual cash flow',
  'annual_cash_flow',
  'project cash flow',
  'project_cash_flow',
  'payback years',
  'payback_years',
  'unlevered economics',
  'levered cash flow',
  'repair vs replace',
  'auction vs market',
  'owned vs contractor',
  'shop expansion',
  'downside sensitivity',
  'multiple irr',
  'residual included once',
  'idle capacity',
  'missing costs',
  'financial stress flag',
  'cannot suspend',
  'cannot terminate',
  'unsupported rent',
  'displayed as amortization',
  'restore balance exactly',
  'reverse posted payment',
  'contractor-facing balance detail',
  'signed prerequisites',
  'duplicated assignments',
  'personal finances',
  'restricted documents',
  'appeal a discrepancy',
  'contested source',
  'critical safety exception',
  '25 financial',
  '15 fleet',
  '20 safety',
  '10 contractor',
  '10 freight',
  '5 data',
  '5 growth',
  'historical contract remains reproducible',
  'draft policy changes',
  'unapproved signature template',
  'absent data consent',
  'unreviewed financing term',
  'partner referral'
];

const exactHitCounts = Object.fromEntries(exactFixtureNeedles.map((needle) => [needle, 0]));
const semanticHitCounts = Object.fromEntries(semanticNeedles.map((needle) => [needle, 0]));
const scannedFiles = [];
const cooccurrence = {
  assetEconomics: [],
  capitalScenario: [],
  lifecycleFairness: []
};

for (const file of files) {
  const buffer = fs.readFileSync(file);
  const text = buffer.toString('utf8');
  const lower = text.toLowerCase();
  scannedFiles.push({ file, bytes: buffer.length, sha256: sha256(buffer) });
  for (const needle of exactFixtureNeedles) if (text.includes(needle)) exactHitCounts[needle] += 1;
  for (const needle of semanticNeedles) if (lower.includes(needle.toLowerCase())) semanticHitCounts[needle] += 1;
  const hasAll = (needles) => needles.every((needle) => lower.includes(needle.toLowerCase()));
  if (hasAll(['acquisition', 'valuation', 'depreciation', 'lien', 'disposition', 'equipment_history_events'])) cooccurrence.assetEconomics.push(file);
  if (hasAll(['capital', 'residual', 'working capital', 'incremental revenue', 'avoidable cost', 'debt', 'tax', 'npv'])) cooccurrence.capitalScenario.push(file);
  if (hasAll(['financial', 'appeal', 'termination', 'missing data', 'contractor'])) cooccurrence.lifecycleFairness.push(file);
}

const expectedAdjacentSurfaces = {
  paymentReversalIntegrity: [
    {
      file: 'db/migrations/0139_purchase_payment_idempotency.sql',
      needles: ['Purchase payments are append-only financial evidence', 'purchase_payment_events_idempotency_or_source', 'purchase_payment_events_idempotency_key_idx']
    },
    {
      file: 'db/migrations/0234_purchase_settlement_payment_linkage.sql',
      needles: ['payment_event_type in (\'payment\',\'reversal\')', 'purchase_payment_events_one_reversal_per_original', 'purchase payment reversal cannot reverse another reversal', 'purchase payment reversal must exactly mirror the original payment evidence and lineage']
    },
    {
      file: 'lib/lifecycle/purchase-payment-allocation.ts',
      needles: ['reversePurchasePaymentApplications', 'direction: -1', 'restoredStatus', 'accrual_reversal']
    },
    {
      file: 'tests/unit/purchase-payment-allocation.test.ts',
      needles: ['reverses applications with signed netting, exact accrual reversals, and prior scheduled/deferred status restoration', 'rejects a reversal when the original payment has no installment applications']
    },
    {
      file: 'tests/unit/settlement-tractor-payment-linkage.test.ts',
      needles: ['reverses settlement-funded payment evidence and in-house financing journals exactly without mutating the original payment', 'enforces actor-scoped RLS, append-only runtime posture, and machine linkage validation']
    }
  ],
  lifecycleFairnessAndAppeal: [
    {
      file: 'lib/performance/scoring.ts',
      needles: ['missing data is never treated as zero violations or perfect performance', 'must not be the sole basis for termination, repossession, compensation withholding, financing repricing or other adverse action', 'disputed_score', 'safety_review_required']
    },
    {
      file: 'db/migrations/0098_performance_intelligence_foundation.sql',
      needles: ['performance_score_disputes', 'appeal_status', 'contractor_response', 'independent_review_required']
    },
    {
      file: 'lib/actions/performance.ts',
      needles: ['appeal_review', 'independent-dispute-review-required', 'performance_score_disputes']
    },
    {
      file: 'app/portal/performance/page.tsx',
      needles: ['Data coverage', 'missing/outage data lowers confidence', 'dispute']
    },
    {
      file: 'tests/unit/performance-schema.test.ts',
      needles: ['blocks contractor manipulation of scores and source evidence while preserving protected dispute submission', 'performance.dispute.review']
    }
  ],
  legalCharacterizationAndRentBoundary: [
    {
      file: 'db/migrations/0038_purchase_title_launch_gates.sql',
      needles: ['purchase schedule activation blocked: transaction characterization requires counsel approval', 'title-transfer workflow blocked']
    },
    {
      file: 'db/migrations/0067_synthetic_purchase_activation_controls.sql',
      needles: ['transaction characterization requires counsel approval', 'true_lease_approved', 'purchase_option_lease_approved', 'secured_financing_approved']
    },
    {
      file: 'lib/lifecycle.ts',
      needles: ['Payment progress is contractual progress only', 'not vested ownership equity']
    }
  ],
  assetAcquisitionIntegrity: [
    {
      file: 'db/migrations/0092_equipment_group_financing_portfolio.sql',
      needles: ['equipment_market_valuations', 'equipment_acquisition_records', 'total_landed_cost_cents = auction_purchase_price_cents + auction_buyer_fees_cents + transportation_cents + inspection_certification_cents + reconditioning_repairs_cents + taxes_title_cents + inventory_holding_cents + depreciation_before_placement_cents', 'equipment_financing_portfolio_snapshots']
    },
    {
      file: 'db/migrations/0033_contractor_equipment_ownership_lifecycle.sql',
      needles: ['equipment_history_events', 'disposition', 'valuation', 'title_status', 'lien_released_at', 'tenant_contractor_isolation']
    },
    {
      file: 'db/migrations/0001_foundation.sql',
      needles: ['unique (organization_id, vin)', 'prevent_equipment_assignment_overlap', 'conflicting active equipment assignment']
    },
    {
      file: 'db/migrations/0003_concurrency_exclusion_constraints.sql',
      needles: ['no_overlapping_equipment_assignments', 'exclude using gist', 'equipment_unit_id with =', 'active_range with &&']
    },
    {
      file: 'db/migrations/0096_related_party_financing_control_matrix.sql',
      needles: ['conflict_related_party_unblock_requires_evidence', 'approved_with_controls', 'Equipment Group independence must never be inferred']
    }
  ],
  scenarioRegistryAdjacent: [
    {
      file: 'db/migrations/0032_financial_scenarios.sql',
      needles: ['create table financial_scenarios', 'financial_scenario_events', 'financial_scenario_events_append_only']
    },
    {
      file: 'lib/finance/scenario-validation.ts',
      needles: ['unsupported financial input', 'scenarioType', 'validateEquipmentGroupAssumptions']
    },
    {
      file: 'lib/finance/scenario-store.ts',
      needles: ['scenario_hash', 'superseded', 'saved']
    },
    {
      file: 'lib/actions/financial-scenarios.ts',
      needles: ['finance.scenario_saved', 'approveFinancialScenarioAction', 'financial_scenario_events']
    }
  ]
};

const surfaceResults = {};
let missingExpectedSurfaceNeedleCount = 0;
const missingExpectedSurfaceNeedles = [];
for (const [group, rows] of Object.entries(expectedAdjacentSurfaces)) {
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

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static exact/semantic scan only; zero hits are evidence gaps rather than proof that no differently named implementation exists; DB behavior not executed',
  scannedFileCount: scannedFiles.length,
  exactFixtureHitCounts: exactHitCounts,
  semanticHitCounts,
  cooccurrenceFiles: cooccurrence,
  expectedAdjacentSurfaces: surfaceResults,
  summary: {
    exactFixtureTotalHits: Object.values(exactHitCounts).reduce((sum, count) => sum + count, 0),
    semanticTotalHits: Object.values(semanticHitCounts).reduce((sum, count) => sum + count, 0),
    assetEconomicsCooccurrenceFileCount: cooccurrence.assetEconomics.length,
    capitalScenarioCooccurrenceFileCount: cooccurrence.capitalScenario.length,
    lifecycleFairnessCooccurrenceFileCount: cooccurrence.lifecycleFairness.length,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-capital-lifecycle-deep-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-capital-lifecycle-deep-static.json', scannedFileCount: result.scannedFileCount, exactFixtureTotalHits: result.summary.exactFixtureTotalHits, missingExpectedSurfaceNeedleCount }));
