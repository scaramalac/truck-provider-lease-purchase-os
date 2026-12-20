// Batch EG driver: all 37 EG scripts in one browser session - harness2 canonical port.
// Read-only navigation probes and select queries only; no submissions, therefore mutating:false.
import { browser, loginOwner, sysq, shot, beginUatRun, writeResult, discoverOwnerOrganization, assertUuid, sqlLiteral, REPO_ROOT } from './harness2.mjs';
import { captureSurfaceState } from './eg-structured-capture.mjs';
import fs from 'node:fs';
import path from 'node:path';

const metas = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'lane-evidence/atlas/uat-execution/harness/eg-meta.json'), 'utf8'));
const run = await beginUatRun({ name: 'uat-eg-all', mutating: false });
const BASE = run.baseUrl;
const out = { started: new Date().toISOString(), scripts: {} };
const org = discoverOwnerOrganization();
const orgId = org.id;
assertUuid(orgId, 'orgId');
// semantic workflow binding: the EG scripts verify catalog-level execution-gate rows, so bind
// to the workflow carrying the most complete required-document checklist (ties broken by
// creation order). First-row ordering is NOT used - the basis is recorded for evidence.
const wfRows = sysq(`select w.id::text, count(rdi.id) as doc_rows from legal_workflow_instances w left join legal_required_document_instances rdi on rdi.workflow_instance_id=w.id where w.organization_id=${sqlLiteral(orgId)} group by w.id, w.created_at order by doc_rows desc, w.created_at asc limit 1;`);
if (!wfRows.length) throw new Error('no workflow instances discoverable for EG batch');
const workflowId = wfRows[0].split('|')[0].trim();
assertUuid(workflowId, 'workflowId');
out.orgId = orgId; out.workflowId = workflowId;
out.workflowSelectionBasis = 'most-complete-required-document-checklist';

const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(page);

// cache workflow detail text once (rows identical for all scripts)
await page.goto(`${BASE}/legal-workflows/${workflowId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
const checklistPageSizeSelector = 'select[aria-label="Contractor legal required document checklist rows per page"]';
const checklistPageSizeControl = await page.$(checklistPageSizeSelector);
out.workflowChecklistPagination = { controlPresent: !!checklistPageSizeControl, selected50: false, allRowsPaginationTextVisible: false };
if (checklistPageSizeControl) {
  await page.selectOption(checklistPageSizeSelector, '50');
  await page.waitForTimeout(1000);
  out.workflowChecklistPagination.selected50 = true;
}
const wfText = await page.innerText('body');
out.workflowChecklistPagination.allRowsPaginationTextVisible = /49 of 49/.test(wfText);
// D1-adjudicated disclosure capture: the execution-blocked pill is static unconditional
// JSX (product-verified), so this measures disclosure PRESENCE structurally — never
// dynamic state. Inert corroborating fact; dynamic blocking state is measured DB-side only.
// Structural identity is the danger-tone class composition in the header region
// (tone-compositional, no semantic attribute exists — ariel Q1 resolution, fragility stated).
out.executionBlockedDisclosure = await page.evaluate(() => {
  const dangerPills = document.querySelectorAll('span.text-danger');
  return {
    dangerTonePillCount: dangerPills.length,
    captureClass: 'static-disclosure-presence-invariant-to-state',
    inert: true
  };
}).catch(() => ({ dangerTonePillCount: null, captureClass: 'capture-failed', inert: true }));
await shot(page, run, 'eg-shared-workflow-detail');

// cache probe surfaces once - same surfaces recur across scripts
const allSurfaces = [...new Set(metas.flatMap(m => m.probe.split(',').map(s => s.trim())))];
const surfaceCache = {};
// RUN-3 instrument repair (Track B.1, ariel reference implementation integration):
// keyword classification replaced wholesale by structural-state capture; screenshots
// captured AFTER render-completion gating (pre-repair +800ms shots recorded skeleton
// compositions as if product state). Zero text-content measurement enters this cache.
for (const surface of allSurfaces) {
  try {
    surfaceCache[surface] = await captureSurfaceState(page, `${BASE}${surface}`);
    await shot(page, run, `eg-probe${surface.replace(/\//g, '_')}`);
  } catch (e) {
    surfaceCache[surface] = { captureError: String(e).slice(0, 200) };
  }
  console.log('probed', surface);
}
out.surfaceCache = surfaceCache;
out.wfCaptured = true;
for (const meta of metas) {
  // D1 rename: disclosure-presence fact transcribed from the workflow-level capture,
  // never a state inference. visibleInWorkflow is exact-string fixture-identity matching
  // (canon-enumerated document identifiers ARE the fixture identity — admissible per Q-resolution).
  const r = { docs: meta.docs.map(d => ({ doc: d, visibleInWorkflow: wfText.includes(d) })), executionBlockedDisclosure: out.executionBlockedDisclosure };
  r.dbRows = meta.docs.map(d => {
    const rows = sysq(`select me.document_identifier, rdi.state, rdi.execution_blocked, rdi.applicability_reason is not null as has_reason, length(coalesce(rdi.blocking_exceptions::text,'')) from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id where rdi.organization_id='${orgId}' and rdi.workflow_instance_id='${workflowId}' and me.document_identifier='${d}';`);
    return rows[0] ? rows[0].trim() : 'MISSING';
  });
  r.probes = meta.probe.split(',').map(s => s.trim()).map(s => ({ surface: s, ...surfaceCache[s], excerpt: undefined }));
  out.scripts[meta.id] = r;
}
out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('EG-ALL-DONE scripts=' + Object.keys(out.scripts).length + ' output=' + rec.fileName);
await b.close();
