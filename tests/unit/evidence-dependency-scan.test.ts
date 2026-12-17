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

  it('negative: indirect path variables and concatenation fail closed', () => {
    const source = `
      const prefix = 'lane-evidence/';
      const artifactPath = prefix + 'release-tester/probes.json';
      const artifact = readFileSync(artifactPath, 'utf8');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.map((finding) => finding.kind)).toContain('evidence-filesystem-read');
  });

  it('negative: imported, destructured, and property-assigned filesystem aliases fail closed', () => {
    const source = `
      import { readFileSync as rf } from 'node:fs';
      const rf2 = fs.readFileSync;
      const { existsSync: evidenceExists } = require('node:fs');
      rf('lane-evidence/release-tester/probes.json', 'utf8');
      rf2('lane-evidence/release-tester/probes.json', 'utf8');
      evidenceExists('lane-evidence/release-tester/probes.json');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-filesystem-read')).toHaveLength(3);
  });

  it('negative: fs.promises methods fail closed', () => {
    const source = `
      const artifactPath = 'lane-evidence/release-tester/probes.json';
      await fs.promises.access(artifactPath);
      await fs.promises.readdir(artifactPath);
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-filesystem-read')).toHaveLength(2);
  });

  it('negative: dynamic imports through direct and indirect inputs fail closed', () => {
    const source = `
      const evidenceModule = 'lane-evidence/release-tester/probes.json';
      await import('lane-evidence/direct/probes.json');
      await import(evidenceModule);
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-import')).toHaveLength(2);
  });

  it('negative: child-process invocation using lane evidence fails closed', () => {
    const source = `
      import { execFileSync as runFile } from 'node:child_process';
      const evidencePath = 'lane-evidence/release-tester/probes.json';
      execSync(` + '`cat lane-evidence/release-tester/probes.json`' + `);
      runFile('cat', [evidencePath]);
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-process-invocation')).toHaveLength(2);
  });

  it('negative: object property paths and object destructuring fail closed', () => {
    const source = `
      const paths = { artifact: 'lane-evidence/release-tester/probes.json', clean: 'tests/fixtures/certification/adversarial-probes.json' };
      const { artifact } = paths;
      readFileSync(paths.artifact, 'utf8');
      readFileSync(artifact, 'utf8');
      readFileSync(paths.clean, 'utf8');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-filesystem-read')).toHaveLength(2);
  });

  it('negative: mutable reassignment and array-index paths fail closed', () => {
    const source = `
      let artifactPath = 'tests/fixtures/certification/adversarial-probes.json';
      artifactPath = 'lane-evidence/release-tester/probes.json';
      const candidates = ['tests/fixtures/certification/adversarial-probes.json', 'lane-evidence/release-tester/probes.json'];
      readFileSync(artifactPath, 'utf8');
      readFileSync(candidates[1], 'utf8');
      readFileSync(candidates[0], 'utf8');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-filesystem-read')).toHaveLength(2);
  });

  it('negative: identifier-to-identifier filesystem aliases fail closed', () => {
    const source = `
      import { readFileSync } from 'node:fs';
      const reader = readFileSync;
      const secondReader = reader;
      secondReader('lane-evidence/release-tester/probes.json', 'utf8');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-filesystem-read')).toHaveLength(1);
  });

  it('negative: function parameter pass-through fails closed', () => {
    const source = `
      function loadArtifact(artifactPath: string) {
        return readFileSync(artifactPath, 'utf8');
      }
      loadArtifact('lane-evidence/release-tester/probes.json');
    `;
    const findings = scanSourceForEvidenceDependencies('tests/unit/example.test.ts', source);
    expect(findings.filter((finding) => finding.kind === 'evidence-filesystem-read')).toHaveLength(1);
  });
});
