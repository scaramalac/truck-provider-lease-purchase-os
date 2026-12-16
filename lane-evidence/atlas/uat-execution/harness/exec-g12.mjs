// UAT-G12: controlled legal exports.
import { browser, loginOwner, sysq, shot, BASE } from './harness.mjs';
import fs from 'node:fs';
const out = { started: new Date().toISOString(), reports: {} };
const b = await browser();
// unauthenticated probe first
const anon = await (await b.newContext()).newPage();
const resp = await anon.goto(`${BASE}/api/legal-workflows/inventory/csv`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(e => null);
out.unauthenticated = { status: resp ? resp.status() : 'nav-error', url: anon.url() };
await anon.close();

const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await ctx.newPage();
await loginOwner(page);
const secrets = /AKIA[0-9A-Z]{16}|-----BEGIN|password\s*[:=]|secret\s*[:=]|api[_-]?key\s*[:=]/i;
const prodClaims = /approved for production|counsel approved|production execution authorized|legally executed and binding/i;
const boundary = /synthetic|nonbinding|not approved|nonapproval|non-approval|not legal|blocked/i;
for (const report of ['inventory', 'dependency_matrix', 'readiness', 'audit']) {
  const r = {};
  const resp2 = await page.goto(`${BASE}/api/legal-workflows/${report}/csv`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => null);
  r.status = resp2 ? resp2.status() : 'nav-error';
  let text = '';
  try { text = await page.innerText('body'); } catch {}
  if (text.length < 100 && resp2) {
    try { text = await resp2.text(); } catch {}
  }
  r.length = text.length;
  r.hasBoundaryLanguage = boundary.test(text);
  r.hasSecretsShaped = secrets.test(text);
  r.hasProductionClaims = prodClaims.test(text);
  r.hasRealHostnames = /https?:\/\/(?!127\.0\.0\.1|localhost)[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
  r.excerpt = text.slice(0, 300);
  fs.writeFileSync(`lane-evidence/atlas/uat-execution/export-${report}.csv.txt`, text.slice(0, 20000));
  out.reports[report] = r;
  console.log(report, r.status, 'len', r.length, 'boundary', r.hasBoundaryLanguage, 'secrets', r.hasSecretsShaped, 'prodclaims', r.hasProductionClaims);
}
await shot(page, 'g12-01-exports');
// access evidence: audit events / export records in db
out.exportAccessEvidence = sysq(`select count(*) from legal_workflow_events where event_type like '%export%';`)[0];
try { out.auditExportRows = sysq(`select event_type, count(*) from legal_workflow_events group by event_type order by 1 limit 20;`).slice(0, 20); } catch {}
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g12.json', JSON.stringify(out, null, 2));
console.log('G12-DONE');
await b.close();
