// RC-G24 freeze-package rollup validator CLI.
//
// Reads a freeze package directory containing rollup.json plus hash-bound
// artifacts, recomputes every referenced artifact hash from bytes on disk
// (never trusting driver or assembler summaries), evaluates the fail-closed
// check families of lib/rc-g24-uat-rollup.ts, writes rollup-validation.json
// with validator self-provenance, and exits with verdict-honest semantics:
//
//   exit 0  pass
//   exit 3  conditional_disposition (never rendered as pass)
//   exit 1  fail
//   exit 2  malformed invocation/input
//
// Operator usage:
//   npx tsx scripts/validate-rc-g24-uat-rollup.ts --package <freeze-package-dir> [--out <path>]
//
// This tool evaluates synthetic-development release evidence only and
// authorizes nothing.

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  exitCodeForVerdict,
  validateRcG24Rollup,
  type ArtifactProbe
} from '../lib/rc-g24-uat-rollup';

interface Args {
  packageDir: string;
  outPath: string | null;
  expectedBranch: string;
}

function parseArgs(argv: string[]): Args {
  const args: { packageDir?: string; outPath?: string; expectedBranch?: string } = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = argv[index + 1];
    if (arg === '--package' && value) { args.packageDir = value; index += 1; }
    else if (arg === '--out' && value) { args.outPath = value; index += 1; }
    else if (arg === '--expected-branch' && value) { args.expectedBranch = value; index += 1; }
  }
  if (!args.packageDir || !args.expectedBranch) {
    // BRANCH-AUTH-2: the authoritative release ref is a required external
    // input — the operator-supplied branch inside the package can never
    // prove itself, and validating without the external reference is circular.
    console.error('usage: --package <freeze-package-dir> --expected-branch <authoritative-release-ref> [--out <validation-output-path>]');
    process.exit(2);
  }
  return {
    packageDir: args.packageDir,
    outPath: args.outPath ?? null,
    expectedBranch: args.expectedBranch
  };
}

function sha256File(filePath: string): string {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

// Filesystem-backed artifact probe. Package-relative POSIX paths only;
// absolute paths and traversal never resolve.
function filesystemProbe(packageDir: string): ArtifactProbe {
  const root = path.resolve(packageDir);
  return {
    readArtifact(packageRelativePath: string): Buffer | null {
      if (/^([a-zA-Z]:[\\/]|\\\\|\/)/.test(packageRelativePath)) return null;
      if (packageRelativePath.split(/[\\/]/).includes('..')) return null;
      const resolved = path.resolve(root, ...packageRelativePath.split('/'));
      if (!resolved.startsWith(root + path.sep) && resolved !== root) return null;
      if (!existsSync(resolved)) return null;
      try {
        return readFileSync(resolved);
      } catch {
        return null;
      }
    }
  };
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));
  const rollupPath = path.join(args.packageDir, 'rollup.json');
  if (!existsSync(rollupPath)) {
    console.error(`malformed input: ${rollupPath} does not exist — a freeze package without rollup.json fails closed`);
    process.exit(2);
  }
  let rollup: unknown;
  try {
    rollup = JSON.parse(readFileSync(rollupPath, 'utf8'));
  } catch (error) {
    console.error(`malformed input: rollup.json is not parseable JSON — ${(error as Error).message}`);
    process.exit(2);
  }

  const probe = filesystemProbe(args.packageDir);
  const result = validateRcG24Rollup(rollup, probe, { expectedBranch: args.expectedBranch });

  // Validator self-provenance: implementation file hashes pinned in the
  // validation artifact so the validating code itself is hash-bound.
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, '..');
  const selfProvenance = {
    validator: { path: 'scripts/validate-rc-g24-uat-rollup.ts', sha256: sha256File(path.join(scriptDir, 'validate-rc-g24-uat-rollup.ts')) },
    evaluator: { path: 'lib/rc-g24-uat-rollup.ts', sha256: sha256File(path.join(repoRoot, 'lib', 'rc-g24-uat-rollup.ts')) },
    ciGateEvaluator: { path: 'lib/phase12-ci-gate-evidence.ts', sha256: sha256File(path.join(repoRoot, 'lib', 'phase12-ci-gate-evidence.ts')) }
  };

  const artifact = {
    schema: 'rc-g24-uat-rollup-validation/v1',
    artifactType: 'rc-g24-uat-rollup-validation',
    validatedAt: new Date().toISOString(),
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    verdict: result.verdict,
    conditionalReasons: result.conditionalReasons,
    checks: result.checks,
    findings: result.findings,
    artifactsRecomputed: result.artifactsRecomputed,
    validatorSelfProvenance: selfProvenance,
    rollupSha256: createHash('sha256').update(readFileSync(rollupPath)).digest('hex')
  };

  const outPath = args.outPath ?? path.join(args.packageDir, 'rollup-validation.json');
  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');

  console.log(`verdict: ${result.verdict}`);
  console.log(`checks: ${result.checks.filter((check) => check.status === 'pass').length}/${result.checks.length} families pass; ${result.findings.length} findings; ${result.artifactsRecomputed} artifacts recomputed`);
  for (const finding of result.findings.slice(0, 25)) {
    console.log(`  [${finding.family}] ${finding.detail}`);
  }
  if (result.findings.length > 25) console.log(`  … ${result.findings.length - 25} further findings in ${outPath}`);
  console.log(`validation artifact: ${outPath}`);

  process.exit(exitCodeForVerdict(result.verdict));
}

main();
