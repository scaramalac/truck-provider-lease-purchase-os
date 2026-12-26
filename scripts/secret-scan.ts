import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const findings: string[] = [];
const files = execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 }).split('\n').filter(Boolean);
const patterns: Array<[string, RegExp]> = [
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['private key block', /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/],
  ['GitHub token', /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/],
  ['Slack token', /\bxox[baprs]-[A-Za-z0-9-]{10,}\b/],
  ['Stripe live secret', /\bsk_live_[A-Za-z0-9]{16,}\b/],
  ['generic long bearer token', /\bBearer\s+[A-Za-z0-9._~+/=-]{32,}\b/]
];
const binaryExtensions = ['.png', '.jpg', '.jpeg', '.pdf', '.zip', '.ico'];
for (const file of files) {
  if (binaryExtensions.some((extension: string) => file.toLowerCase().endsWith(extension))) continue;
  let text = '';
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  for (const [name, pattern] of patterns) {
    const match = pattern.exec(text);
    if (match) findings.push(`${file}: ${name}`);
  }
}
if (findings.length) {
  console.error(`secret scan failed:\n${findings.join('\n')}`);
  process.exit(1);
}
console.log(`secret scan passed: ${files.length} tracked files inspected`);
