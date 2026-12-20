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
import { deriveG14Applicability } from '../lib/rc-g24-g14-applicability';

interface Args {
  packageDir: string;
  outPath: string | null;
  expectedBranch: string;
  egMetaPath: string;
  g14CanonPath: string;
  g14ApplicabilityPath: string;
}

function parseArgs(argv: string[]): Args {
  const args: { packageDir?: string; outPath?: string; expectedBranch?: string; egMetaPath?: string; g14CanonPath?: string; g14ApplicabilityPath?: string } = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = argv[index + 1];
    if (arg === '--package' && value) { args.packageDir = value; index += 1; }
    else if (arg === '--out' && value) { args.outPath = value; index += 1; }
    else if (arg === '--expected-branch' && value) { args.expectedBranch = value; index += 1; }
    else if (arg === '--eg-meta' && value) { args.egMetaPath = value; index += 1; }
    else if (arg === '--g14-canon' && value) { args.g14CanonPath = value; index += 1; }
    else if (arg === '--g14-applicability' && value) { args.g14ApplicabilityPath = value; index += 1; }
  }
  // RT-G24V-01 repair: the G14 applicability input is NON-OPTIONAL. The
  // pre-repair defect was a dead control — applicability was only ever
  // injected in tests. Validation without the applicability input is
  // non-evidence for the g14_cross_reference control and fails closed.
  if (!args.packageDir || !args.expectedBranch || !args.egMetaPath || !args.g14CanonPath || !args.g14ApplicabilityPath) {
    console.error('usage: --package <freeze-package-dir> --expected-branch <authoritative-release-ref> --eg-meta <canonical-eg-meta.json> --g14-canon <g14-effect-class-canon.json> --g14-applicability <g14-applicability.json> [--out <validation-output-path>]');
    process.exit(2);
  }
  return {
    packageDir: args.packageDir,
    outPath: args.outPath ?? null,
    expectedBranch: args.expectedBranch,
    egMetaPath: args.egMetaPath,
    g14CanonPath: args.g14CanonPath,
    g14ApplicabilityPath: args.g14ApplicabilityPath
  };
}

// RT-G24V-01 repair: load and validate the applicability input fail-closed.
// The artifact is never trusted as-authored — the validator RE-DERIVES it
// from the canonical eg-meta bytes and the effect-class canon, and requires
// byte-exact equality with the committed artifact. Absent, malformed, stale,
// hash-mismatched, or inconsistent input refuses validation entirely.
function loadG14Applicability(args: Args): { applicable: Set<string>; expectedClasses: Map<string, readonly string[]> } {
  const fail = (reason: string): never => {
    console.error(`g14 applicability input refuses validation: ${reason}`);
    process.exit(2);
  };
  if (!existsSync(args.egMetaPath)) fail(`eg-meta canon absent at ${args.egMetaPath}`);
  if (!existsSync(args.g14CanonPath)) fail(`effect-class canon absent at ${args.g14CanonPath}`);
  if (!existsSync(args.g14ApplicabilityPath)) fail(`applicability artifact absent at ${args.g14ApplicabilityPath}`);
  const egMetaBytes = readFileSync(args.egMetaPath);
  const canonBytes = readFileSync(args.g14CanonPath);
  const artifactBytes = readFileSync(args.g14ApplicabilityPath);
  let parsed: unknown;
  try {
    parsed = JSON.parse(artifactBytes.toString('utf8'));
  } catch {
    fail('applicability artifact is not parseable JSON — malformed input');
  }
  if ((parsed as { schema?: unknown }).schema !== 'g14-applicability/v1') {
    fail('applicability artifact schema is not g14-applicability/v1');
  }
  const { artifact: rederived, errors } = deriveG14Applicability({ egMetaBytes, canonBytes });
  if (errors.length > 0) {
    fail(`canon/eg-meta inconsistency — derivation fails closed: ${errors.join('; ')}`);
  }
  const canonicalBytes = `${JSON.stringify(rederived, null, 2)}
`;
  if (artifactBytes.toString('utf8') !== canonicalBytes) {
    fail('applicability artifact is not byte-exact with a fresh derivation from the canonical eg-meta/canon bytes — stale, drifted, or substituted input');
  }
  const ids = (rederived.g14ApplicableScriptIds as string[] | undefined) ?? [];
  const expectedClasses = new Map<string, readonly string[]>();
  const perEg = (rederived.perEgMapping as { id?: unknown; g14Classes?: unknown }[] | undefined) ?? [];
  for (const entry of perEg) {
    if (typeof entry.id === 'string' && Array.isArray(entry.g14Classes)) {
      expectedClasses.set(entry.id, entry.g14Classes.filter((c): c is string => typeof c === 'string'));
    }
  }
  return { applicable: new Set(ids), expectedClasses };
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

  const g14Applicability = loadG14Applicability(args);
  const g14ApplicableScriptIds = g14Applicability.applicable;
  const probe = filesystemProbe(args.packageDir);
  const result = validateRcG24Rollup(rollup, probe, { expectedBranch: args.expectedBranch, g14ApplicableScriptIds, g14ExpectedClassesByScriptId: g14Applicability.expectedClasses });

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
    g14ApplicabilityProvenance: {
      egMetaPath: args.egMetaPath,
      egMetaSha256: sha256File(args.egMetaPath),
      canonPath: args.g14CanonPath,
      canonSha256: sha256File(args.g14CanonPath),
      applicabilityPath: args.g14ApplicabilityPath,
      applicabilitySha256: sha256File(args.g14ApplicabilityPath),
      applicableScriptCount: g14ApplicableScriptIds.size,
      rederivationByteExactVerified: true
    },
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
