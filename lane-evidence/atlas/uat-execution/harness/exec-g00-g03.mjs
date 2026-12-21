// UAT-G00..G03 execution driver - harness2 canonical port.
// Synthetic/nonproduction only. G03 clicks "Recalculate checklist" (a browser submission),
// therefore this driver is mutating:true and requires full RC freshness proofs.
import { browser, loginOwner, sysq, shot, beginUatRun, writeResult, discoverOwnerOrganization, assertUuid, sqlLiteral } from './harness2.mjs';

const run = await beginUatRun({ name: 'uat-g00-g03', mutating: true });
const out = { started: new Date().toISOString(), scripts: {} };

const b = await browser();
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await ctx.newPage();

const landing = await loginOwner(page);
out.login = { landingUrl: landing, settledUrl: page.url() };
await shot(page, run, 'g00-00-post-login');

// --- UAT-G00: catalog/manifest/workflow pinning ---
await page.goto(`${run.baseUrl}/legal-workflows`, { waitUntil: 'domcontentloaded', timeout: 30000 });
await shot(page, run, 'g00-01-legal-workflows-command-center');
const pageText = await page.innerText('body');

const wfHrefs = await page.$$eval('a[href]', els => els.map(e => e.getAttribute('href')));
let workflowId = null;
for (const href of wfHrefs) {
  const m = href && href.match(/^\/legal-workflows\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/);
  if (m) { workflowId = m[1]; break; }
}
const org = discoverOwnerOrganization();
const orgId = org.id;
assertUuid(orgId, 'orgId');
out.g00 = { orgId, workflowId, organizationName: org.name };

out.g00.manifestEntries = sysq(`select count(*) from legal_document_manifest_entries where organization_id=${sqlLiteral(orgId)};`)[0];
if (workflowId) {
  assertUuid(workflowId, 'workflowId');
  const rows = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where organization_id=${sqlLiteral(orgId)} and workflow_instance_id=${sqlLiteral(workflowId)};`);
  out.g00.checklistRowCounts = rows[0];
}
out.g00.workflowVersion = sysq(`select version_number,status,config_hash, stage_gate_configuration->>'manifestHash', stage_gate_configuration->>'executionActivation' from legal_workflow_versions where organization_id=${sqlLiteral(orgId)} order by version_number desc limit 1;`)[0];
out.g00.pageExcerpts = {
  hasExecutionBlocked: /execution blocked/i.test(pageText),
  hasMissingCard: /Mandatory missing workflow documents/.test(pageText),
};

if (workflowId) {
  await page.goto(`${run.baseUrl}/legal-workflows/${workflowId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await shot(page, run, 'g00-02-workflow-detail');
  out.g00.detailExcerpt = (await page.innerText('body')).slice(0, 1500);
}

// --- UAT-G01: baseline blocked workflow state ---
if (workflowId) {
  out.g01 = {};
  out.g01.instance = sysq(`select status,current_stage,activation_blocked,blocking_reason from legal_workflow_instances where organization_id=${sqlLiteral(orgId)} and id=${sqlLiteral(workflowId)};`)[0];
  out.g01.stages = sysq(`select stage_code,status from legal_workflow_stage_instances where organization_id=${sqlLiteral(orgId)} and workflow_instance_id=${sqlLiteral(workflowId)} order by stage_code;`);
  await shot(page, run, 'g01-01-workflow-status');
  out.g01.stageCount = out.g01.stages.length;
}

// --- UAT-G02: missing workflow document types card ---
await page.goto(`${run.baseUrl}/legal-workflows`, { waitUntil: 'domcontentloaded', timeout: 30000 });
await shot(page, run, 'g02-01-missing-docs-card');
const gapsText = await page.innerText('body');
out.g02 = {
  gaps: ['GAP-APPLICATION-001','GAP-PRIVACY-001','GAP-ECOMM-001','GAP-ESIGN-001','GAP-SCREENING-001'].map(g => ({ id: g, visible: gapsText.includes(g) })),
  hasBlockerWording: /explicit blockers, not omissions/.test(gapsText),
};

// --- UAT-G03: deterministic recalculation ---
if (workflowId) {
  out.g03 = {};
  out.g03.hashBefore = sysq(`select transaction_facts_hash from legal_workflow_instances where id=${sqlLiteral(workflowId)};`)[0] || sysq(`select config_hash from legal_workflow_versions where organization_id=${sqlLiteral(orgId)} order by version_number desc limit 1;`)[0];
  await page.goto(`${run.baseUrl}/legal-workflows/${workflowId}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const recalcBtn = await page.$('button:has-text("Recalculate checklist")');
  out.g03.recalculateButtonPresent = !!recalcBtn;
  if (recalcBtn) {
    await recalcBtn.click();
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(2000);
    await shot(page, run, 'g03-01-after-recalculate');
    out.g03.hashAfter = sysq(`select transaction_facts_hash from legal_workflow_instances where id=${sqlLiteral(workflowId)};`)[0];
    out.g03.resolutionEvents = sysq(`select count(*) from legal_workflow_events where organization_id=${sqlLiteral(orgId)} and workflow_instance_id=${sqlLiteral(workflowId)} and event_type like '%resolution%';`)[0];
  }
}

out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('G00-G03-DONE', JSON.stringify({ output: rec.fileName, sha256: rec.sha256, g00: out.g00.checklistRowCounts }));
await b.close();
