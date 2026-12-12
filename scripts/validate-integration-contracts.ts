import { readFileSync } from 'node:fs';
import { runSyntheticIntegrationContractChecks } from '../lib/integrations/contract-runner';
import type { MockProviderFixture } from '../lib/integrations/mock-providers';

async function main() {
  const fixture = JSON.parse(readFileSync('scripts/fixtures/phase14-integration-providers.json', 'utf8')) as MockProviderFixture;
  const report = await runSyntheticIntegrationContractChecks(fixture);
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
