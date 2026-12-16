// Batch EG driver: all 37 EG scripts in one browser session.
import { browser, loginOwner, sysq, shot, cfg, mutationPreflight, measureEnvironment, writeResult } from './harness2.mjs';
const BASE = cfg().baseUrl;
import fs from 'node:fs';

const metas = JSON.parse(fs.readFileSync('lane-evidence/atlas/uat-execution/harness/eg-meta.json', 'utf8'));
const preflight = mutationPreflight();
const out = { environment: measureEnvironment(), preflight, started: new Date().toISOString(), scripts: {} };
const orgId = sysq('select id from organizations limit 1;')[0].trim();
const workflowId = sysq(`select id from legal_workflow_instances where organization_id='${orgId}' order by created_at limit 1;`)[0].trim();
out.orgId = orgId; out.workflowId = workflowId;

const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(page);

// cache workflow detail text once (rows identical for all scripts)
await page.goto(`${BASE}/legal-workflows/${workflowId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
const wfText = await page.innerText('body');
await shot(page, 'eg-shared-workflow-detail');

// cache probe surfaces once - same surfaces recur across scripts
const allSurfaces = [...new Set(metas.flatMap(m => m.probe.split(',').map(s => s.trim())))];
const surfaceCache = {};
for (const surface of allSurfaces) {
  try {
    await page.goto(`${BASE}${surface}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(800);
    await shot(page, `eg-probe${surface.replace(/\//g, '_')}`);
    const t = await page.innerText('body');
    surfaceCache[surface] = {
      hasSyntheticLanguage: /synthetic/i.test(t),
      hasBlockedOrUnavailable: /blocked|unavailable|not authorized|pending|approval/i.test(t),
      excerpt: t.slice(0, 300)
    };
  } catch (e) {
    surfaceCache[surface] = { error: String(e).slice(0, 200) };
  }
  console.log('probed', surface);
}
fs.writeFileSync('scratch/uat/eg-surface-cache.json', JSON.stringify(surfaceCache, null, 2));
out.wfCaptured = true;
for (const meta of metas) {
  const r = { docs: meta.docs.map(d => ({ doc: d, visibleInWorkflow: wfText.includes(d) })), executionBlockedBanner: /execution blocked/i.test(wfText) };
  r.dbRows = meta.docs.map(d => {
    const rows = sysq(`select me.document_identifier, rdi.state, rdi.execution_blocked, rdi.applicability_reason is not null as has_reason, length(coalesce(rdi.blocking_exceptions::text,'')) from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id where rdi.organization_id='${orgId}' and rdi.workflow_instance_id='${workflowId}' and me.document_identifier='${d}';`);
    return rows[0] ? rows[0].trim() : 'MISSING';
  });
  r.probes = meta.probe.split(',').map(s => s.trim()).map(s => ({ surface: s, ...surfaceCache[s], excerpt: undefined }));
  out.scripts[meta.id] = r;
}
out.finished = new Date().toISOString();
writeResult('out-eg-all.json', out);
console.log('EG-ALL-DONE scripts=' + Object.keys(out.scripts).length);
await b.close();
