import { describe, expect, it } from 'vitest';
import { scanSourceForEvidenceDependencies } from '../../scripts/evidence-dependency-scan';

describe('evidence dependency scanner', () => {
  it('positive control: product-owned fixture reads and synthetic evidence strings are not dependencies', () => {
    const source = `
      import fs from 'node:fs';
      const artifact = fs.readFileSync('tests/fixtures/certification/adversarial-probes.json', 'utf8');
      const syntheticDiffFiles = ['lane-evidence/test/heartbeat.md'];
    `;
    expect(scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source)).toEqual([]);
  });

  it('negative: direct filesystem read of lane evidence fails closed', () => {
    const source = `
      import { readFileSync } from 'node:fs';
      import path from 'node:path';
      const artifact = readFileSync(path.join(process.cwd(), 'lane-evidence/release-tester/probes.json'), 'utf8');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.map((finding) => finding.kind)).toContain('evidence-filesystem-read');
  });

  it('negative: module import from lane evidence fails closed', () => {
    const source = `import artifact from '../lane-evidence/test/probes.json';`;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.map((finding) => finding.kind)).toContain('evidence-import');
  });

  it('negative: repository fixture candidate lists may not prefer lane evidence', () => {
    const source = `
      export const V5_REFERENCE_FIXTURE_REPO_CANDIDATES = [
        'lane-evidence/qa-engineer/v5/fixtures.json',
        'tests/fixtures/v5/fixtures.json'
      ] as const;
    `;
    const findings = scanSourceForEvidenceDependencies('tests/helpers/example.ts', source);
    expect(findings.map((finding) => finding.kind)).toContain('evidence-fixture-candidate');
  });

  it('negative: require and existsSync lane-evidence inputs fail closed', () => {
    const source = `
      const artifact = require('../lane-evidence/test/probes.json');
      const present = fs.existsSync(path.join(root, 'lane-evidence/test/probes.json'));
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.map((finding) => finding.kind)).toContain('evidence-filesystem-read');
  });
});
