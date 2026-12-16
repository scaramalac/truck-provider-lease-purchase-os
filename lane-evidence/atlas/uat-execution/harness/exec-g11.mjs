// UAT-G11: manual execution intake + independent verification.
import { browser, loginOwner, loginOwnerAs, psql, shot, BASE, waitBodyChange, sysq } from './harness.mjs';
import fs from 'node:fs';
const WF = '8cc5c1a2-7253-439b-aa12-dd9f309c30cf';
const out = { started: new Date().toISOString(), workflowId: WF };
const b = await browser();
const op = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(op);
await op.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await op.waitForTimeout(1500);
await shot(op, 'g11-01-workflow-before');
// submit manual execution: first doc option, wet_signature, synthetic pdf
out.formPresent = await op.evaluate(() => {
  return !!document.querySelector('select[name=requiredDocumentInstanceId]');
});
if (out.formPresent) {
  const docLabel = await op.evaluate(() => {
    const sel = document.querySelector('select[name=requiredDocumentInstanceId]');
    sel.value = sel.options[0].value;
    return sel.options[0].text;
  });
  out.docLabel = docLabel;
  await op.setInputFiles('input[name=manualExecutionFile]', 'scratch/uat/synthetic-evidence.pdf');
  const before = await op.innerText('body');
  await op.evaluate(() => {
    const sel = document.querySelector('select[name=requiredDocumentInstanceId]');
    sel.closest('form').requestSubmit();
  });
  await waitBodyChange(op, before, 90000);
  await op.waitForTimeout(2000);
  await shot(op, 'g11-02-after-upload');
  out.afterUploadUrl = op.url();
}
out.manualRow = sysq(`select mer.id, mer.verification_status, mer.execution_method from manual_execution_records mer where mer.workflow_instance_id='${WF}' order by mer.created_at desc limit 1;`)[0] || 'NONE';
console.log('manual row:', out.manualRow);

// self-verification attempt as owner (same submitter) — expect failure
out.selfVerify = {};
const vfPresent = await op.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=manualExecutionRecordId]'));
  if (!f) return false;
  const notes = f.querySelector('input[name=verificationNotes]');
  if (notes) {
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    s.call(notes, 'self-verification attempt — must fail');
    notes.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return true;
});
out.selfVerify.formPresent = vfPresent;
if (vfPresent) {
  const bv = await op.innerText('body');
  await op.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    forms.find(x => x.querySelector('input[name=manualExecutionRecordId]')).requestSubmit();
  });
  await waitBodyChange(op, bv, 60000);
  await op.waitForTimeout(1500);
  await shot(op, 'g11-03-self-verify-result');
  out.selfVerify.url = op.url();
  out.selfVerify.errorVisible = /independent|different user|error/i.test(await op.innerText('body')) || /error/.test(op.url());
}
out.selfVerify.statusAfter = sysq(`select verification_status from manual_execution_records where workflow_instance_id='${WF}' order by created_at desc limit 1;`)[0];
console.log('self-verify status after:', out.selfVerify.statusAfter, 'errVisible:', out.selfVerify.errorVisible);
fs.writeFileSync('scratch/uat/out-g11-partial.json', JSON.stringify(out, null, 2));

// independent verification as controller
const cp = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwnerAs(cp, 'synthetic.controller@example.invalid', fs.readFileSync('scratch/contractor-pw', 'utf8').trim());
await cp.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1500);
await shot(cp, 'g11-04-controller-view');
out.controllerVerify = {};
out.controllerVerify.formPresent = await cp.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=manualExecutionRecordId]'));
  if (!f) return false;
  const notes = f.querySelector('input[name=verificationNotes]');
  if (notes) {
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    s.call(notes, 'Independent synthetic review: scan and hash evidence match the uploaded artifact.');
    notes.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return true;
});
if (out.controllerVerify.formPresent) {
  const bc = await cp.innerText('body');
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    forms.find(x => x.querySelector('input[name=manualExecutionRecordId]')).requestSubmit();
  });
  await waitBodyChange(cp, bc, 60000);
  await cp.waitForTimeout(1500);
  await shot(cp, 'g11-05-after-verify');
}
out.controllerVerify.statusAfter = sysq(`select verification_status, reviewer_user_id is not null from manual_execution_records where workflow_instance_id='${WF}' order by created_at desc limit 1;`)[0];
console.log('controller verify:', out.controllerVerify.statusAfter);

// final inspection: document state, evidence, delivery, boundary language
out.final = {};
out.final.documentStates = sysq(`select me.document_identifier, rdi.state, rdi.execution_blocked from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id where rdi.workflow_instance_id='${WF}' and rdi.state in ('executed_copy_delivered','fully_executed') limit 5;`);
out.final.blockedCount = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
out.final.scanRows = sysq(`select scan_status, scanner_adapter from document_scan_events order by created_at desc limit 1;`)[0] || 'NONE';
out.final.docObject = sysq(`select sha256 is not null, malware_scan_status, quarantined_at is null from document_objects order by created_at desc limit 1;`)[0] || 'NONE';
out.final.workflowEvents = sysq(`select event_type from legal_workflow_events where workflow_instance_id='${WF}' and event_type like '%manual%' order by created_at desc limit 4;`);
out.final.pageBoundaryLanguage = /synthetic|nonbinding|not.*production|not.*legal approval/i.test(await cp.innerText('body'));
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g11.json', JSON.stringify(out, null, 2));
console.log('G11-DONE', JSON.stringify({ manual: out.manualRow, selfAfter: out.selfVerify.statusAfter, ctrlAfter: out.controllerVerify.statusAfter, blocked: out.final.blockedCount }));
await b.close();
