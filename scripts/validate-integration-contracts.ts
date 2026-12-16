import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { runSyntheticIntegrationContractChecks } from '../lib/integrations/contract-runner';
import type { MockProviderFixture } from '../lib/integrations/mock-providers';

async function main() {
  const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;
  const report = await runSyntheticIntegrationContractChecks(fixture);
  const evidenceDir = process.env.INTEGRATION_CONTRACT_EVIDENCE_DIR ?? '.release-evidence';
  mkdirSync(evidenceDir, { recursive: true });
  writeFileSync(path.join(evidenceDir, 'integration-contracts.json'), `${JSON.stringify({
    artifactType: 'integration-contract-validation',
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    syntheticOnly: true,
    productionAuthorization: false,
    report
  }, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
