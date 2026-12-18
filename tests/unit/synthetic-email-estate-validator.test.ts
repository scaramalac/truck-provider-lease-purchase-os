import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  evaluateSyntheticEmailEstate,
  isSyntheticExampleInvalidEmail,
  scanSyntheticEmailLiterals,
  SYNTHETIC_EMAIL_NEGATIVE_CONTROL_MARKER,
  type SyntheticEmailDatabaseReport
} from '../helpers/synthetic-email-estate';

const productionEmail = `info@${'truckprovider.com'}`;
const otherProductionEmail = `carrier.ops@${'truckprovider.com'}`;
const syntheticTestEmail = `actor@${'synthetic.test'}`;
const exampleComProbeEmail = `probe@${'example.com'}`;
const plainActorEmail = `plain.actor@${'example.net'}`;
const ordinaryActorProbeEmail = `ordinary.actor@${'example.com'}`;
const scrubFixtureEmail = `a@${'example.com'}`;

function writeFixture(files: Record<string, string>) {
  const root = mkdtempSync(path.join(tmpdir(), 'synthetic-email-scan-'));
  for (const [relativePath, contents] of Object.entries(files)) {
    const filePath = path.join(root, ...relativePath.split('/'));
    mkdirSync(path.dirname(filePath), { recursive: true });
    writeFileSync(filePath, contents, 'utf8');
  }
  return root;
}

function cleanDatabaseReport(): SyntheticEmailDatabaseReport {
  return {
    users: { total: 3, nonExampleCount: 0, nonExampleEmails: [] },
    contractors: { total: 2, withEmail: 1, nullEmail: 1, nonExampleCount: 0, nonExampleEmails: [] },
    companyOwner: { activeSubjectCount: 1, activeExampleInvalidCount: 1, nonExampleCount: 0, nonExampleEmails: [] }
  };
}

describe('synthetic email estate validator', () => {
  it('detects unannotated production-shaped literals while allowing only annotated test negative controls', () => {
    const root = writeFixture({
      'app/page.tsx': `const carrierEmail = '${productionEmail}';\n`,
      'scripts/seed.ts': `const ownerEmail = '${productionEmail}';\n// ${SYNTHETIC_EMAIL_NEGATIVE_CONTROL_MARKER}\nconst stillInvalid = '${otherProductionEmail}';\n`,
      'tests/unit/negative.test.ts': `// ${SYNTHETIC_EMAIL_NEGATIVE_CONTROL_MARKER}\nconst negativeInput = '${productionEmail}';\n`,
      'tests/unit/valid.test.ts': `const ownerEmail = 'owner@example.invalid';\n`,
      'tests/unit/zz-identity-unannotated.test.ts': `await db.query(\`insert into users(email,full_name) values($1,$2)\`, ['${syntheticTestEmail}', 'Actor']);\n`,
      'tests/unit/zz-identity-annotated.test.ts': `// ${SYNTHETIC_EMAIL_NEGATIVE_CONTROL_MARKER}\nawait db.query(\`insert into users(email,full_name) values($1,$2)\`, ['${exampleComProbeEmail}', 'Probe']);\n`
    });

    const report = scanSyntheticEmailLiterals(root);

    expect(report.scannedFiles).toBe(6);
    expect(report.occurrenceCount).toBe(7);
    expect(report.negativeControlCount).toBe(2);
    expect(report.violationCount).toBe(4);
    expect(report.productionViolationCount).toBe(3);
    expect(report.identityViolationCount).toBe(1);
    expect(report.violations.map((occurrence) => occurrence.path).slice(0, 3)).toEqual([
      'app/page.tsx',
      'scripts/seed.ts',
      'scripts/seed.ts'
    ]);
    expect(report.violations.find((occurrence) => occurrence.path === 'tests/unit/zz-identity-unannotated.test.ts')).toMatchObject({
      detection: 'non-example-literal',
      domain: 'synthetic.test'
    });
    expect(report.occurrences.find((occurrence) => occurrence.path === 'tests/unit/zz-identity-annotated.test.ts')).toMatchObject({
      detection: 'non-example-literal',
      negativeControl: true
    });
    expect(report.occurrences.find((occurrence) => occurrence.path === 'tests/unit/negative.test.ts')).toMatchObject({
      negativeControl: true,
      email: productionEmail
    });
  });

  it('classifies narrow non-identity examples and detects multiline user-insertion evasion fail-closed', () => {
    const root = writeFixture({
      'tests/unit/connection.test.ts': `const url = 'postgresql://runtime:secret@db.example.com/app';
const secondUrl = 'postgres://runtime@db.example.com/app';
`,
      'tests/unit/uri-query-evasion.test.ts': `const url = 'postgres://db.example.com/lpos?notify=${plainActorEmail}';
`,
      'tests/unit/uri-path-evasion.test.ts': `const url = 'postgres://db.example.com/${plainActorEmail}';
`,
      'scripts/scrub-inventory-scan.ts': `{ id: 'nc.example-domain', path: 'ctrl/neg2.txt', buffer: Buffer.from('mail me at ${scrubFixtureEmail} or host example.net', 'utf8'), expect: 'clean' };
`,
      'tests/unit/unclassified.test.ts': `const contact = '${plainActorEmail}';
`,
      'tests/unit/multiline-evasion.test.ts': [
        'await db.query(',
        '  `insert into users(',
        '     email,',
        '     full_name,',
        '     status,',
        '     mfa_required',
        '   ) values(',
        "     '" + ordinaryActorProbeEmail + "',",
        "     'Synthetic ordinary actor',",
        "     'active',",
        '     false',
        '   )`,',
        '  []',
        ');',
        ''
      ].join('\n')
    });

    const report = scanSyntheticEmailLiterals(root);

    expect(report.scannedFiles).toBe(6);
    expect(report.occurrenceCount).toBe(7);
    expect(report.nonIdentityCount).toBe(3);
    expect(report.negativeControlCount).toBe(0);
    expect(report.violationCount).toBe(4);
    expect(report.violations.map((occurrence) => `${occurrence.path}:${occurrence.line}`)).toEqual([
      'tests/unit/multiline-evasion.test.ts:8',
      'tests/unit/unclassified.test.ts:1',
      'tests/unit/uri-path-evasion.test.ts:1',
      'tests/unit/uri-query-evasion.test.ts:1'
    ]);
    expect(report.occurrences.filter((occurrence) => occurrence.path === 'tests/unit/connection.test.ts')).toHaveLength(2);
    expect(report.occurrences.filter((occurrence) => occurrence.path === 'tests/unit/connection.test.ts')).toEqual(expect.arrayContaining([
      expect.objectContaining({ classification: 'postgresql-uri-userinfo', violation: false }),
      expect.objectContaining({ classification: 'postgresql-uri-userinfo', violation: false })
    ]));
    expect(report.occurrences.find((occurrence) => occurrence.path === 'tests/unit/uri-query-evasion.test.ts')).toMatchObject({ classification: 'unclassified', violation: true });
    expect(report.occurrences.find((occurrence) => occurrence.path === 'tests/unit/uri-path-evasion.test.ts')).toMatchObject({ classification: 'unclassified', violation: true });
    expect(report.occurrences.find((occurrence) => occurrence.path === 'scripts/scrub-inventory-scan.ts')).toMatchObject({ classification: 'scrub-negative-fixture', violation: false });
  });

  it('treats example.invalid classification as exact-domain, nonempty-local-part semantics', () => {
    expect(isSyntheticExampleInvalidEmail('owner@example.invalid')).toBe(true);
    expect(isSyntheticExampleInvalidEmail('Owner@Example.Invalid')).toBe(true);
    expect(isSyntheticExampleInvalidEmail('x@@example.invalid')).toBe(false);
    expect(isSyntheticExampleInvalidEmail('@example.invalid')).toBe(false);
    expect(isSyntheticExampleInvalidEmail('owner@example.invalid.' + 'evil.test')).toBe(false);
    expect(isSyntheticExampleInvalidEmail(productionEmail)).toBe(false);
  });

  it('fails closed on unannotated literals, missing database inspection, offender rows, and missing synthetic owner identity', () => {
    const root = writeFixture({ 'tests/unit/control.test.ts': `const value = '${productionEmail}';\n` });
    const staticScan = scanSyntheticEmailLiterals(root);

    expect(evaluateSyntheticEmailEstate({ staticScan, databaseRequired: false }).status).toBe('fail');
    expect(evaluateSyntheticEmailEstate({ staticScan: { ...staticScan, violationCount: 0, violations: [] } }).failures).toContain('database estate inspection is required but was not executed');

    const offenderDatabase = cleanDatabaseReport();
    offenderDatabase.users = { total: 2, nonExampleCount: 1, nonExampleEmails: [productionEmail] };
    offenderDatabase.companyOwner.activeExampleInvalidCount = 0;
    const evaluation = evaluateSyntheticEmailEstate({
      staticScan: { ...staticScan, violationCount: 0, violations: [] },
      database: offenderDatabase
    });
    expect(evaluation.status).toBe('fail');
    expect(evaluation.failures).toEqual(expect.arrayContaining([
      'users contain non-example.invalid emails: 1',
      'no active company_owner grant uses an example.invalid identity'
    ]));
  });

  it('passes only when static, database, owner-substitution, and requested negative-probe controls are clean', () => {
    const root = writeFixture({ 'tests/unit/valid.test.ts': `const ownerEmail = 'owner@example.invalid';\n` });
    const staticScan = scanSyntheticEmailLiterals(root);
    const evaluation = evaluateSyntheticEmailEstate({
      staticScan,
      database: cleanDatabaseReport(),
      negativeProbe: { status: 'pass' }
    });

    expect(staticScan.violationCount).toBe(0);
    expect(evaluation).toEqual({ status: 'pass', failures: [] });
    expect(evaluateSyntheticEmailEstate({
      staticScan,
      database: cleanDatabaseReport(),
      negativeProbe: { status: 'fail', detail: 'canary did not fire' }
    }).failures).toEqual(['negative canary sensitivity probe failed: canary did not fire']);
  });
});
