import { observeArrangementHelper } from '../../../scripts/gate-c-parameter-matrix-scan';

const root = process.cwd();

const targets = [
  ['tests/unit/admin-optimistic-concurrency.test.ts', 'createSessionUser'],
  ['tests/unit/admin-optimistic-concurrency.test.ts', 'createGovernanceSession'],
  ['tests/unit/escrow-interest-concurrency.test.ts', 'createSessionUser'],
  ['tests/unit/settlement-floor-lifecycle-actions.test.ts', 'createContractFreightFixture'],
  ['tests/unit/general-ledger-export.test.ts', 'createBaseFixture']
] as const;

for (const [file, fn] of targets) {
  const observed = observeArrangementHelper(root, file, fn);
  console.log(`=== ${file} :: ${fn}`);
  console.log(`found=${observed.found} bodySha256=${observed.bodySha256}`);
  console.log(`emailDomains=${JSON.stringify(observed.emailDomains)}`);
  for (const site of observed.callSites) {
    console.log(`  call line=${site.line} enclosing=${site.enclosingFunction ?? '<module>'} perms=${JSON.stringify(site.permissionLiterals)} roles=${JSON.stringify(site.roleLiterals)} nonstatic=${site.nonStaticSecurityArgument}`);
  }
}
