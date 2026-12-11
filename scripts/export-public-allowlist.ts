import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

type Entry = { source: string; target: string; approvalReference: string };

const root = process.cwd();
const allowlistPath = path.join(root, 'public-export.allowlist.json');
const entries = JSON.parse(fs.readFileSync(allowlistPath, 'utf8')) as Entry[];
const forbidden = /(?:^|\/)(?:\.env|control-docs|docs\/legal|security|secrets?|internal|migration|db\/|lib\/|app\/|scripts\/)(?:\/|$)|(?:credential|password|secret|token)/i;

if (!Array.isArray(entries)) throw new Error('public export allowlist must be an array');
if (entries.length === 0) {
  console.log('public export allowlist is empty; nothing approved for export');
  process.exit(0);
}

const outputRoot = path.join(root, 'dist', 'public-export');
fs.rmSync(outputRoot, { recursive: true, force: true });
fs.mkdirSync(outputRoot, { recursive: true });
const manifest: { target: string; sha256: string; approvalReference: string }[] = [];
for (const entry of entries) {
  if (!entry.source || !entry.target || !entry.approvalReference) throw new Error('each export entry requires source,target,approvalReference');
  const source = path.resolve(root, entry.source);
  const target = path.resolve(outputRoot, entry.target);
  if (!source.startsWith(root + path.sep) || !target.startsWith(outputRoot + path.sep)) throw new Error('export paths must stay within approved boundaries');
  if (forbidden.test(entry.source) || forbidden.test(entry.target)) throw new Error(`refusing non-allowlisted sensitive path: ${entry.source}`);
  const bytes = fs.readFileSync(source);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
  manifest.push({ target: entry.target, sha256: crypto.createHash('sha256').update(bytes).digest('hex'), approvalReference: entry.approvalReference });
}
fs.writeFileSync(path.join(outputRoot, 'export-manifest.json'), JSON.stringify({ generatedAt: new Date().toISOString(), entries: manifest }, null, 2));
console.log(`exported ${manifest.length} explicitly allowlisted public artifact(s)`);
