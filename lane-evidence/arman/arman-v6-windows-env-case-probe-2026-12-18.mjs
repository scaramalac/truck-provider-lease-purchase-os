// arman-v6-windows-env-case-probe-2026-12-18.mjs — machine proof that Windows
// process.env controlled-credential keys are case-insensitive in child processes.
// Synthetic development evidence tooling only — authorizes nothing.
import { spawnSync } from 'node:child_process';

const childCode = `console.log(JSON.stringify({exactLookup:process.env.DATABASE_URL_SYSTEM||null,lowerLookup:process.env.database_url_system||null,hasUpper:Object.prototype.hasOwnProperty.call(process.env,'DATABASE_URL_SYSTEM'),hasLower:Object.prototype.hasOwnProperty.call(process.env,'database_url_system'),matchingEntries:Object.entries(process.env).filter(([k])=>k.toLowerCase()==='database_url_system')}))`;
const results = [];
for (const key of ['database_url_system', 'Database_Url_System', 'DATABASE_URL_SYSTEM']) {
  const r = spawnSync(process.execPath, ['-e', childCode], {
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, [key]: 'case-probe-secret' },
    encoding: 'utf8'
  });
  results.push({ spawnedKey: key, exitCode: r.status, childEvidence: JSON.parse((r.stdout || '{}').trim() || '{}') });
}
console.log(JSON.stringify({ artifactType: 'arman-windows-env-case-probe', platform: process.platform, nodeVersion: process.version, results }, null, 1));
