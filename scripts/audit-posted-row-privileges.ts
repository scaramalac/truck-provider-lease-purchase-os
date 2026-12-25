import './load-env';
import { systemDb } from '@/lib/db';
import { auditPostedRowPrivileges } from '@/lib/posted-row-privilege-audit';

async function main() {
  const violations = await systemDb(async (db) => auditPostedRowPrivileges(db));
  if (violations.length) {
    console.error(`posted-row privilege audit failed:\n${violations.map((v) => `${v.kind}: ${v.tableName} ${v.privilegeType} -> ${v.grantee}`).join('\n')}`);
    process.exit(1);
  }
  console.log('posted-row privilege audit passed: mutation grants on posted-entry tables exactly match the ratcheted baseline');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
