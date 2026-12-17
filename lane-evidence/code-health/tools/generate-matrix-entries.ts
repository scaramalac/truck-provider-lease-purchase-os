import { observeArrangementHelper } from '../../../scripts/gate-c-parameter-matrix-scan';

const root = process.cwd();

const createSessionUserFiles = [
  'tests/unit/ancillary-charge-permission-boundary.test.ts',
  'tests/unit/correction-action-permission-boundary.test.ts',
  'tests/unit/escrow-disbursement-reversal.test.ts',
  'tests/unit/escrow-permission-boundary.test.ts',
  'tests/unit/lifecycle-state-idempotency.test.ts',
  'tests/unit/lifecycle-transition.test.ts',
  'tests/unit/purchase-credit-rr061.test.ts',
  'tests/unit/rob-escrow-interest-reversal-netting.test.ts',
  'tests/unit/rob-validation-guards-2.test.ts',
  'tests/unit/rob-validation-guards-hardening.test.ts',
  'tests/unit/rob-validation-guards.test.ts',
  'tests/unit/settlement-permission-boundary.test.ts',
  'tests/unit/settlement-tractor-payment-linkage.test.ts'
];

function shortName(file: string) {
  return file.replace('tests/unit/', '').replace('.test.ts', '');
}

const lines: string[] = [];
for (const file of createSessionUserFiles) {
  const observed = observeArrangementHelper(root, file, 'createSessionUser');
  if (!observed.found) {
    lines.push(`// MISSING: ${file}`);
    continue;
  }
  const permissions = [...new Set(observed.callSites.flatMap((site) => site.permissionLiterals))].sort();
  const roles = [...new Set(observed.callSites.flatMap((site) => site.roleLiterals))].sort();
  const callSites = observed.callSites.map((site) => `      { line: ${site.line}, enclosingFunction: ${site.enclosingFunction ? `'${site.enclosingFunction}'` : 'null'} }`).join(',\n');
  const dynamicSites = observed.callSites.filter((site) => site.nonStaticSecurityArgument);
  const permLine = permissions.length ? `      permissionLiterals: [\n${permissions.map((p) => `        '${p}'`).join(',\n')}\n      ],` : null;
  const roleLine = roles.length ? `      roleLiterals: [${roles.map((r) => `'${r}'`).join(', ')}],` : null;
  const domainLine = observed.emailDomains.length ? `      emailDomains: [${observed.emailDomains.map((d) => `'${d}'`).join(', ')}]` : null;
  const secLines = [permLine, roleLine, domainLine].filter(Boolean).join('\n');
  const dynamicLine = dynamicSites.length
    ? `\n    approvedDynamicArguments: [\n${dynamicSites.map((site) => `      { line: ${site.line}, parameter: 'roleCode', justification: 'TODO-ADJUDICATE' }`).join(',\n')}\n    ],`
    : '';
  lines.push(`  {
    helperId: '${shortName(file)}.createSessionUser',
    file: '${file}',
    functionName: 'createSessionUser',
    bodySha256: '${observed.bodySha256}',
    approvedCallSites: [
${callSites}
    ],
    securityParameters: {
${secLines}
    },${dynamicLine}
    rationale: 'TODO'
  },`);
}
console.log(lines.join('\n'));
