import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readGitTreeFiles } from './git-tree-inputs';

// Hermetic by construction per CTO SH-2: enumeration and content come from the
// git tree at the scanned ref — never the working tree. The pre-conversion scan
// read working-tree bytes with a silent skip on read failure, so an unreadable
// file was an unscanned input surface; git-tree reads fail loud instead.

const binaryExtensions = ['.png', '.jpg', '.jpeg', '.pdf', '.zip', '.ico'];

export function scanGitTreeForSecrets(root: string, ref = 'HEAD') {
  const findings: string[] = [];
  const inputs = readGitTreeFiles(root, { ref });
  const patterns: Array<[string, RegExp]> = [
    ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
    ['private key block', /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/],
    ['GitHub token', /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/],
    ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
    ['Stripe live secret', /\bsk_live_[A-Za-z0-9]{16,}\b/],
    ['generic long bearer token', /\bBearer\s+[A-Za-z0-9._~+/=-]{32,}\b/]
  ];
  for (const file of inputs.files) {
    if (binaryExtensions.some((extension: string) => file.toLowerCase().endsWith(extension))) continue;
    const text = inputs.contents.get(file) ?? '';
    for (const [name, pattern] of patterns) {
      const match = pattern.exec(text);
      if (match) findings.push(`${file}: ${name}`);
    }
  }
  return { findings, filesInspected: inputs.files.length, ref: inputs.ref };
}

function main() {
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  const result = scanGitTreeForSecrets('.', ref);
  if (result.findings.length) {
    console.error(`secret scan failed:\n${result.findings.join('\n')}`);
    process.exit(1);
  }
  console.log(`secret scan passed: ${result.filesInspected} tracked files inspected`);
}
if ((process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined) === import.meta.url) {
  main();
}
