import './load-env';
import { systemDb } from '@/lib/db';
import { verifyAuditChain } from './audit-chain-scan';

async function main() {
  const result = await systemDb(async (db) => verifyAuditChain(db));
  if (result.failures.length) {
    console.error(`audit chain verification failed:
${result.failures.slice(0, 20).join('\n')}`);
    process.exit(1);
  }
  console.log(`audit chain verification passed: ${result.verifiedCount} chained events across ${result.organizationCount} organization scopes`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
