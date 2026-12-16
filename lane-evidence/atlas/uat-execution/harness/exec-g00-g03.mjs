// UAT-G00..G03 execution driver — synthetic/nonproduction only.
// Records observed values to stdout JSON for evidence transcription; screenshots to evidence dir.
import { browser, loginOwner, psql, shot, BASE } from './harness.mjs';
import fs from 'node:fs';

const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };

const b = await browser();
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await ctx.newPage();

// login
const landing = await loginOwner(page);
out.login = { landingUrl: landing, settledUrl: page.url() };
await shot(page, 'g00-00-post-login');

// --- UAT-G00: catalog/manifest/workflow pinning ---
await page.goto(`${BASE}/legal-workflows`, { waitUntil: 'domcontentloaded', timeout: 30000 });
await shot(page, 'g00-01-legal-workflows-command-center');
const pageText = await page.innerText('body');

// identify first workflow link
const wfHrefs = await page.$$eval('a[href]', els => els.map(e => e.getAttribute('href')));
let workflowId = null;
for (const href of wfHrefs) {
  const m = href && href.match(/^\/legal-workflows\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/);
  if (m) { workflowId = m[1]; break; }
}
// org id via system-context query
const orgRows = psql(`begin; select set_config('app.actor_type','system',true); select id from organizations limit 1;`);
const orgId = orgRows.split('\n').pop().trim();
out.g00 = { orgId, workflowId };

// db counts (system context)
function sysq(sql) {
  const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
  const lines = raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  return lines;
}
out.g00.manifestEntries = sysq(`select count(*) from legal_document_manifest_entries where organization_id='${orgId}';`)[0];
if (workflowId) {
  const rows = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where organization_id='${orgId}' and workflow_instance_id='${workflowId}';`);
  out.g00.checklistRowCounts = rows[0];
}
out.g00.workflowVersion = sysq(`select version_number,status,config_hash, stage_gate_configuration->>'manifestHash', stage_gate_configuration->>'executionActivation' from legal_workflow_versions where organization_id='${orgId}' order by version_number desc limit 1;`)[0];
out.g00.pageExcerpts = {
  hasExecutionBlocked: /execution blocked/i.test(pageText),
  hasMissingCard: /Mandatory missing workflow documents/.test(pageText),
};

// open workflow detail
if (workflowId) {
  await page.goto(`${BASE}/legal-workflows/${workflowId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await shot(page, 'g00-02-workflow-detail');
  out.g00.detailExcerpt = (await page.innerText('body')).slice(0, 1500);
}

// --- UAT-G01: baseline blocked workflow state ---
if (workflowId) {
  out.g01 = {};
  out.g01.instance = sysq(`select status,current_stage,activation_blocked,blocking_reason from legal_workflow_instances where organization_id='${orgId}' and id='${workflowId}';`)[0];
  out.g01.stages = sysq(`select stage_code,status from legal_workflow_stage_instances where organization_id='${orgId}' and workflow_instance_id='${workflowId}' order by stage_code;`);
  await shot(page, 'g01-01-workflow-status');
  out.g01.stageCount = out.g01.stages.length;
}

// --- UAT-G02: missing workflow document types card ---
await page.goto(`${BASE}/legal-workflows`, { waitUntil: 'domcontentloaded', timeout: 30000 });
await shot(page, 'g02-01-missing-docs-card');
const gapsText = await page.innerText('body');
out.g02 = {
  gaps: ['GAP-APPLICATION-001','GAP-PRIVACY-001','GAP-ECOMM-001','GAP-ESIGN-001','GAP-SCREENING-001'].map(g => ({ id: g, visible: gapsText.includes(g) })),
  hasBlockerWording: /explicit blockers, not omissions/.test(gapsText),
};

// --- UAT-G03: deterministic recalculation ---
if (workflowId) {
  out.g03 = {};
  out.g03.hashBefore = sysq(`select transaction_facts_hash from legal_workflow_instances where id='${workflowId}';`)[0] || sysq(`select config_hash from legal_workflow_versions where organization_id='${orgId}' order by version_number desc limit 1;`)[0];
  await page.goto(`${BASE}/legal-workflows/${workflowId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const recalcBtn = await page.$('button:has-text("Recalculate checklist")');
  out.g03.recalculateButtonPresent = !!recalcBtn;
  if (recalcBtn) {
    await recalcBtn.click();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
    await shot(page, 'g03-01-after-recalculate');
    out.g03.hashAfter = sysq(`select transaction_facts_hash from legal_workflow_instances where id='${workflowId}';`)[0];
    out.g03.resolutionEvents = sysq(`select count(*) from legal_workflow_events where organization_id='${orgId}' and workflow_instance_id='${workflowId}' and event_type like '%resolution%';`)[0];
  }
}

out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g00-g03.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 3000));
await b.close();
