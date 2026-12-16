// G11-resume: controller independent verification only.
import { browser, loginOwnerAs, shot, BASE, waitBodyChange, sysq } from './harness.mjs';
import fs from 'node:fs';
const WF = '8cc5c1a2-7253-439b-aa12-dd9f309c30cf';
const out = { started: new Date().toISOString() };
const b = await browser();
const cp = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwnerAs(cp, 'synthetic.controller@example.invalid', fs.readFileSync('scratch/contractor-pw', 'utf8').trim());
await cp.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1500);
await shot(cp, 'g11-06-controller-workflow');
out.accessOk = !(await cp.innerText('body')).includes('Access not permitted');
out.formPresent = await cp.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=manualExecutionRecordId]'));
  if (!f) return false;
  const notes = f.querySelector('input[name=verificationNotes]');
  if (notes) {
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    s.call(notes, 'Independent synthetic review: scan/hash evidence matches uploaded artifact; distinct reviewer.');
    notes.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return true;
});
if (out.formPresent) {
  const bc = await cp.innerText('body');
  await cp.evaluate(() => {
    [...document.querySelectorAll('form')].find(x => x.querySelector('input[name=manualExecutionRecordId]')).requestSubmit();
  });
  await waitBodyChange(cp, bc, 90000);
  await cp.waitForTimeout(2000);
  await shot(cp, 'g11-07-after-verify');
  out.afterUrl = cp.url();
  out.pageBoundaryLanguage = /synthetic|nonbinding|not.*production|manual|non-electronic/i.test(await cp.innerText('body'));
}
out.statusAfter = sysq(`select verification_status, reviewer_user_id is not null, reviewer_user_id<>submitted_by_user_id from manual_execution_records where workflow_instance_id='${WF}' order by created_at desc limit 1;`)[0];
out.documentStates = sysq(`select me.document_identifier, rdi.state, rdi.execution_blocked from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id where rdi.workflow_instance_id='${WF}' and rdi.state in ('executed_copy_delivered','fully_executed') limit 5;`);
out.executedRows = sysq(`select count(*), count(*) filter (where nonbinding_synthetic), count(*) filter (where execution_method<>'electronic') from executed_legal_documents where workflow_instance_id='${WF}';`)[0];
out.blockedCount = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
out.events = sysq(`select event_type from legal_workflow_events where workflow_instance_id='${WF}' and event_type like '%manual%' order by created_at desc limit 4;`);
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g11-resume.json', JSON.stringify(out, null, 2));
console.log('G11-RESUME-DONE', JSON.stringify({ access: out.accessOk, form: out.formPresent, status: out.statusAfter, blocked: out.blockedCount, exec: out.executedRows }));
await b.close();
