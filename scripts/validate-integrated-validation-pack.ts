// Integrated exact-commit validation — independent pack validator CLI.
//
// Evaluates a collector-emitted pack against the canonical registry with real
// filesystem artifact hash recomputation. The evaluator recomputes the verdict
// itself; pack-carried verdicts are never trusted.
//
// Usage:
//   tsx scripts/validate-integrated-validation-pack.ts \
//     --pack <path> --candidate-sha <40hex> --candidate-tree-hash <40hex> \
//     --artifact-root <dir>
//
// Exit codes: 0 pass; 3 conditional (lawful waivers only); 2 fail; 1 usage/io.
// Mirrors rc-g24 rollup exit semantics. Synthetic certification machinery
// only; no production authorization.

import fs from 'node:fs';
import path from 'node:path';
import { evaluateIntegratedValidationPack } from '../lib/integrated-validation-gate';
import { sha256Hex } from '../lib/integrated-validation-collector';

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token !== undefined && token.startsWith('--')) {
      args[token.slice(2)] = argv[index + 1] ?? '';
      index += 1;
    }
  }
  return args;
}

function main(): number {
  const args = parseArgs(process.argv.slice(2));
  const packPath = args.pack;
  const candidateSha = args['candidate-sha'];
  const candidateTreeHash = args['candidate-tree-hash'];
  const artifactRoot = args['artifact-root'];
  if (!packPath || !candidateSha || !candidateTreeHash || !artifactRoot) {
    console.error('usage: --pack --candidate-sha --candidate-tree-hash --artifact-root are required');
    return 1;
  }

  let packRaw: unknown;
  try {
    packRaw = JSON.parse(fs.readFileSync(packPath, 'utf8'));
  } catch (error) {
    console.error(`pack unreadable: ${error instanceof Error ? error.message : 'unknown'}`);
    return 1;
  }

  const evaluation = evaluateIntegratedValidationPack({
    packRaw,
    artifactHashProbe: (artifactRefPath) => {
      // Real recomputation over artifact bytes — never echo recorded values.
      // IVC-R1: containment enforced at the resolution layer too — any path
      // escaping the artifact root resolves as unreadable (fail closed).
      const root = path.resolve(artifactRoot);
      const target = path.resolve(root, artifactRefPath);
      if (target !== root && !target.startsWith(root + path.sep)) {
        return null;
      }
      if (path.isAbsolute(artifactRefPath) || artifactRefPath.split('/').includes('..') || artifactRefPath.includes('\\')) {
        return null;
      }
      try {
        const bytes = fs.readFileSync(target);
        return { path: artifactRefPath, sha256: sha256Hex(bytes), byteLength: bytes.byteLength };
      } catch {
        return null;
      }
    },
    expectedCandidateSha: candidateSha,
    expectedCandidateTreeHash: candidateTreeHash
  });

  console.log(
    JSON.stringify(
      {
        schema: 'integrated-validation-evaluation/v1',
        verdict: evaluation.verdict,
        probeSummary: evaluation.probeSummary,
        findings: evaluation.findings,
        evaluatedAt: evaluation.evaluatedAt
      },
      null,
      2
    )
  );
  if (evaluation.verdict === 'pass') return 0;
  if (evaluation.verdict === 'conditional') return 3;
  return 2;
}

process.exit(main());
