// G14 applicability derivation CLI — RT-G24V-01 repair component.
//
// Thin CLI over lib/rc-g24-g14-applicability.ts. Emits the deterministic
// hash-bound applicability artifact; refuses emission (exit 2) on any
// canon/eg-meta inconsistency — a stale or drifted canon can never silently
// produce applicability evidence.
//
// Usage:
//   npx tsx scripts/derive-g14-applicability.ts --eg-meta <path> --canon <path> --out <path>
//
// Synthetic certification machinery only; authorizes nothing.

import { readFileSync, writeFileSync } from 'node:fs';
import { deriveG14Applicability } from '../lib/rc-g24-g14-applicability';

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

export function canonicalArtifactBytes(artifact: Record<string, unknown>): string {
  return `${JSON.stringify(artifact, null, 2)}\n`;
}

function main(): number {
  const args = parseArgs(process.argv.slice(2));
  if (!args['eg-meta'] || !args.canon || !args.out) {
    console.error('usage: --eg-meta <path> --canon <path> --out <path>');
    return 2;
  }
  const egMetaBytes = readFileSync(args['eg-meta']);
  const canonBytes = readFileSync(args.canon);
  const { artifact, errors } = deriveG14Applicability({ egMetaBytes, canonBytes });
  if (errors.length > 0) {
    console.error(JSON.stringify({ refusal: 'g14-applicability-derivation-failed', errors }, null, 2));
    return 2;
  }
  writeFileSync(args.out, canonicalArtifactBytes(artifact));
  console.log(
    JSON.stringify({
      emitted: args.out,
      applicableCount: (artifact.g14ApplicableScriptIds as string[]).length,
      sourceEgMetaSha256: artifact.sourceEgMetaSha256
    })
  );
  return 0;
}

process.exit(main());
