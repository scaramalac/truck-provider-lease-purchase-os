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
  '1,000 synthetic rows twice',
  '1000 synthetic rows twice',
  '1,000 unique eligible records',
  '1000 unique eligible records',
  'not 2,000',
  'not 2000',
  'credential revocation',
  'inconsistent odometer',
  'unmapped driver',
  'stale flags',
  'late correction'
];

const semanticNeedles = [
  'snapshot_cursor_backfill',
  'snapshot',
  'cursor',
  'backfill',
  'replay',
  'idempotency',
  'source hash',
  'payload hash',
  'late correction',
  'revision differs',
  'deletion',
  'revocation',
  'credential revocation',
  'provider outage',
  'stale flag',
  'stale flags',
  'unmapped driver',
  'unmapped contractor',
  'inconsistent odometer',
  'odometer',
  'rate limit',
  'retryAfterMs',
  'bank_statement',
  'load_board',
  'fmcsa',
  'production approved',
  'productionConnectivity',
  'mock_ready',
  'read-only by default',
  'control totals',
  'no forced joins'
];

const exactHitCounts = Object.fromEntries(exactFixtureNeedles.map((needle) => [needle, 0]));
const semanticHitCounts = Object.fromEntries(semanticNeedles.map((needle) => [needle, 0]));
const providerRows = [];
const cooccurrence = {
  sharedAdapterContract: [],
  authorityFailureMatrix: [],
  providerInventory: []
};

for (const file of files) {
  const buffer = fs.readFileSync(file);
  const text = buffer.toString('utf8');
  const lower = text.toLowerCase();
  for (const needle of exactFixtureNeedles) if (text.includes(needle)) exactHitCounts[needle] += 1;
  for (const needle of semanticNeedles) if (lower.includes(needle.toLowerCase())) semanticHitCounts[needle] += 1;
  const hasAll = (needles) => needles.every((needle) => lower.includes(needle.toLowerCase()));
  if (hasAll(['cursor', 'idempotency', 'control totals', 'reconcile', 'health'])) cooccurrence.sharedAdapterContract.push(file);
  if (hasAll(['pagination', 'rate limit', 'late correction', 'credential revocation', 'unmapped driver', 'inconsistent odometer'])) cooccurrence.authorityFailureMatrix.push(file);
  if (hasAll(['datatruck', 'eld', 'accounting', 'fuel', 'repair', 'insurance', 'bank', 'load', 'fmcsa'])) cooccurrence.providerInventory.push(file);
}

const expectedAdjacentSurfaces = {
  sharedAdapterContract: [
    {
      file: 'lib/integrations/contracts.ts',
      needles: ['IntegrationRecordEnvelope', 'revisionIdentifier', 'payloadHash', 'cursor', 'expectedControlTotals', 'idempotencyRequired', 'productionActivated: false', 'productionWritebackEnabled: false']
    },
    {
      file: 'lib/integrations/mock-providers.ts',
      needles: ['cursorOffset', 'invalid synthetic integration cursor', 'integrationControlTotals', 'reconcile', 'mock_ready', 'productionConnectivity']
    },
    {
      file: 'lib/integrations/idempotency.ts',
      needles: ['runExclusive', 'same key used for a different request', 'retryable_failure', 'requestHash']
    },
    {
      file: 'lib/integrations/retry.ts',
      needles: ['maxAttempts', 'baseDelayMs', 'maxDelayMs', 'backoffMultiplier', 'shouldRetryIntegrationResult']
    },
    {
      file: 'lib/integrations/retry-executor.ts',
      needles: ['retryAfterMs', 'integrationRetryDelayMs', 'shouldRetryIntegrationResult']
    }
  ],
  csvImportAndRevisionBoundary: [
    {
      file: 'lib/integrations/csv.ts',
      needles: ['integrationIdentityKey', 'duplicate header', 'gross_amount_cents: must be integer cents', 'controlTotals']
    },
    {
      file: 'lib/integrations/datatruck-import.ts',
      needles: ['duplicate external record/revision within file', 'duplicate external record/revision already exists in an earlier import batch', 'Import control totals do not reconcile to the validated row payload', 'requires approved immutable revision-lineage schema support', 'unmapped contractor', 'unmapped truck']
    },
    {
      file: 'db/migrations/0001_foundation.sql',
      needles: ['integration_import_batches', 'integration_import_rows', 'correction_of_row_id', 'correction_candidate', 'payload_hash']
    },
    {
      file: 'db/migrations/0014_integration_file_replay_protection.sql',
      needles: ['integration_import_batches_unique_file_replay', 'file_sha256']
    },
    {
      file: 'db/migrations/0060_integration_infrastructure_security_hardening.sql',
      needles: ['integration_connections_production_writeback_disabled', 'credentials_reference_format', 'integration_entity_mappings']
    }
  ],
  providerInventoryAndMockBoundary: [
    {
      file: 'scripts/seed.ts',
      needles: ['bank_statement', 'fuel_card', 'tms_provider', 'eld_provider', 'maintenance_system', 'insurance_provider', 'adapter_interface_only', 'liveConnectionConfigured: false']
    },
    {
      file: 'app/(authenticated)/integrations/page.tsx',
      needles: ['integration_connections', 'production_writeback_enabled', 'adapter_type', 'supported_entity_types']
    },
    {
      file: 'tests/unit/integration-contract-runner.test.ts',
      needles: ['runSyntheticIntegrationContractChecks', 'synthetic', 'production: false']
    },
    {
      file: 'scripts/fixtures/phase14-integration-providers.json',
      needles: ['syntheticOnly', 'datatruck', 'eld_provider', 'gps_provider', 'accounting_system', 'electronic_signature', 'fuel_card', 'tms_provider']
    }
  ],
  reconciliationNegativeControls: [
    {
      file: 'tests/unit/tms-settlement-import-reconciliation.test.ts',
      needles: ['paginates TMS pulls through cursor windows without loss or duplication', 'replays an identical pull through the idempotency store without re-executing', 'fails closed when the same idempotency key is reused for a different request', 'reports count and hash mismatches as explicit differences without mutating provider state']
    },
    {
      file: 'tests/unit/integration-reconciliation-edge-cases.test.ts',
      needles: ['rejects duplicate TMS settlement-import projections instead of selecting one silently', 'rejects duplicate provider settlement exports competing for the same settlement identity']
    },
    {
      file: 'tests/unit/eld-gps-reconciliation-edge-cases.test.ts',
      needles: ['reports duplicate projection rows and excludes the ambiguous id from pairwise comparison', 'reports duplicate provider states from a mutated fixture']
    },
    {
      file: 'tests/unit/accounting-journal-export-reconciliation.test.ts',
      needles: ['double-entry-imbalanced projection entries', 'reports duplicates on both sides with ambiguity exclusion from pairwise comparison']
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
  limitation: 'static exact/semantic scan only; zero hits are evidence gaps rather than proof that no differently named implementation exists; DB/live-provider behavior not executed',
  scannedFileCount: files.length,
  exactFixtureHitCounts: exactHitCounts,
  semanticHitCounts,
  cooccurrenceFiles: cooccurrence,
  expectedAdjacentSurfaces: surfaceResults,
  summary: {
    exactFixtureTotalHits: Object.values(exactHitCounts).reduce((sum, count) => sum + count, 0),
    semanticTotalHits: Object.values(semanticHitCounts).reduce((sum, count) => sum + count, 0),
    sharedAdapterCooccurrenceFileCount: cooccurrence.sharedAdapterContract.length,
    authorityFailureMatrixCooccurrenceFileCount: cooccurrence.authorityFailureMatrix.length,
    providerInventoryCooccurrenceFileCount: cooccurrence.providerInventory.length,
    missingExpectedSurfaceNeedleCount,
    missingExpectedSurfaceNeedles
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-integration-authority-deep-static.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-integration-authority-deep-static.json', scannedFileCount: result.scannedFileCount, exactFixtureTotalHits: result.summary.exactFixtureTotalHits, missingExpectedSurfaceNeedleCount }));
