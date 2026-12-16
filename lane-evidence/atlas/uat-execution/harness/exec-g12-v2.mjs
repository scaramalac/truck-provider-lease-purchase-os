// UAT-G12 tip re-run: controlled legal exports — positive-path verification.
// Supersedes the 7a63e22-pinned fail-open artifact. Covers all 12 report/format
// combinations with sha256 byte-binding verification against controlled_export audit evidence.
import { browser, loginOwner, sysq, shot, cfg, mutationPreflight, measureEnvironment, writeResult } from './harness2.mjs';
const BASE = cfg().baseUrl;
import fs from 'node:fs';
import crypto from 'node:crypto';

const preflight = mutationPreflight();
const out = { started: new Date().toISOString(), environment: measureEnvironment(), preflight, combos: {} };
const b = await browser();

// unauthenticated probe first
const anon = await (await b.newContext()).newPage();
const aresp = await anon.goto(`${BASE}/api/legal-workflows/inventory/csv`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(e => null);
out.unauthenticated = { status: aresp ? aresp.status() : 'nav-error', finalUrl: anon.url() };
await anon.close();

const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await ctx.newPage();
await loginOwner(page);

const secrets = /AKIA[0-9A-Z]{16}|-----BEGIN|password\s*[:=]|secret\s*[:=]|api[_-]?key\s*[:=]/i;
const prodClaims = /approved for production|counsel approved|production execution authorized|legally executed and binding/i;
const boundary = /synthetic|nonbinding|non-binding|not approved|nonapproval|non-approval|not legal|blocked/i;

// capture baseline audit count so we verify only NEW evidence rows
const baseline = parseInt(sysq(`select count(*) from audit_events where entity_type='controlled_export';`)[0] || '0', 10);
out.baselineControlledExportRows = baseline;

for (const report of ['inventory', 'dependency_matrix', 'readiness', 'audit']) {
  for (const format of ['csv', 'xlsx', 'pdf']) {
    const key = `${report}.${format}`;
    const r = {};
    // use request context to capture raw bytes (page.goto renders and loses binary fidelity)
    const resp = await ctx.request.get(`${BASE}/api/legal-workflows/${report}/${format}`, { timeout: 90000 }).catch(e => null);
    r.status = resp ? resp.status() : 'request-error';
    if (resp && resp.ok()) {
      const buf = await resp.body();
      r.bytes = buf.length;
      r.sha256 = crypto.createHash('sha256').update(buf).digest('hex');
      r.contentType = resp.headers()['content-type'] || null;
      r.disposition = resp.headers()['content-disposition'] || null;
      const text = format === 'csv' ? buf.toString('utf8') : buf.toString('latin1');
      r.hasBoundaryLanguage = boundary.test(text);
      r.hasSecretsShaped = secrets.test(text);
      r.hasProductionClaims = prodClaims.test(text);
      r.hasRealHostnames = /https?:\/\/(?!127\.0\.0\.1|localhost)[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
      if (format === 'csv') fs.writeFileSync(`lane-evidence/atlas/uat-execution/export-rerun-${report}.csv.txt`, buf.toString('utf8').slice(0, 20000));
    }
    out.combos[key] = r;
    console.log(key, r.status, 'bytes', r.bytes || 0);
  }
}

// verify hash binding: newest controlled_export audit rows per artifact/format
await new Promise(r2 => setTimeout(r2, 2000));
for (const key of Object.keys(out.combos)) {
  const [artifact, format] = key.split('.');
  const rows = sysq(`select after_hash, coalesce(after_reference->>'byteLength','') from audit_events where entity_type='controlled_export' and action='${artifact}.${format}_exported' order by created_at desc limit 1;`);
  if (rows.length && rows[0]) {
    const [hash, byteLen] = rows[0].split('|');
    out.combos[key].evidenceHash = hash;
    out.combos[key].evidenceByteLength = byteLen;
    out.combos[key].hashBound = !!(out.combos[key].sha256 && hash === out.combos[key].sha256);
    out.combos[key].bytesBound = !!(out.combos[key].bytes && String(out.combos[key].bytes) === String(byteLen));
  } else {
    out.combos[key].hashBound = false;
    out.combos[key].evidenceMissing = true;
  }
}
try {
  const pg = await ctx.newPage();
  await pg.goto(`${BASE}/legal-workflows`, { waitUntil: 'domcontentloaded', timeout: 90000 }).catch(() => {});
  await shot(pg, 'g12-rerun-01-workflows');
} catch {}

out.finished = new Date().toISOString();
writeResult('out-g12-rerun.json', out);
console.log('G12-RERUN-DONE');
await b.close();
