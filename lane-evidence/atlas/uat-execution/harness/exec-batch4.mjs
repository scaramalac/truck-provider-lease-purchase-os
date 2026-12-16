// Batch4: owner-side pipeline for contractor1 draft b09ff450: save inputs, generate.
import { browser, loginOwner, psql, shot, BASE, waitBodyChange, sysq } from './harness.mjs';
import fs from 'node:fs';
const CID = 'b09ff450-693b-4243-9bb9-14cd1b4151b4';
const out = { started: new Date().toISOString() };
const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(page);
await page.goto(`${BASE}/lease-agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);
// create fresh draft for Synthetic Contractor 1 LLC (seed draft is not program-linked)
const created = await page.evaluate(() => {
  const sel = document.querySelector('select[name=contractorId]');
  if (!sel) return 'no-select';
  const opt = [...sel.options].find(o => /Synthetic Contractor 1/.test(o.text));
  if (!opt) return 'no-option:' + [...sel.options].map(o => o.text).slice(0, 6).join('~');
  sel.value = opt.value;
  sel.dispatchEvent(new Event('change', { bubbles: true }));
  const prog = document.querySelector('select[name=programCode]');
  if (prog) {
    const po = [...prog.options].find(o => /in.?house/i.test(o.text)) || [...prog.options].find(o => o.value);
    if (po) { prog.value = po.value; prog.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  return 'ok';
});
console.log('draft select:', created);
const bc0 = await page.innerText('body');
await page.evaluate(() => {
  const sel = document.querySelector('select[name=contractorId]');
  if (sel) sel.closest('form').requestSubmit();
});
await waitBodyChange(page, bc0, 60000);
await page.waitForTimeout(2000);
const murl = page.url().match(/lease-agreements\/([0-9a-f-]{36})\/prepare/);
const NEWCID = murl ? murl[1] : null;
console.log('new contract instance:', NEWCID, page.url().slice(-70));
if (!NEWCID) throw new Error('draft creation did not redirect to prepare');
await page.goto(`${BASE}/lease-agreements/${NEWCID}/prepare`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await shot(page, 'g10-00-prepare-page');
// fill + save transaction inputs
await page.fill('input[name=carrierLegalName]', 'Truck Provider LLC').catch(() => {});
await page.evaluate(() => {
  const box = document.querySelector('input[name=lessorIndependenceConfirmed]');
  if (box && !box.checked) box.click();
  for (const sel of [...document.querySelectorAll('select[required]')]) {
    if (!sel.value) {
      const opt = [...sel.options].find(o => o.value);
      if (opt) sel.value = opt.value;
    }
  }
});
const before = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const txForm = forms.find(f => f.querySelector('input[name=carrierLegalName]'));
  if (txForm) txForm.requestSubmit();
});
await waitBodyChange(page, before, 60000);
await page.waitForTimeout(1200);
out.saveUrl = page.url();
out.inputRow = sysq(`select payload_hash is not null from contract_transaction_inputs where contract_instance_id='${NEWCID}';`)[0] || 'NONE';
console.log('inputs saved:', out.inputRow, out.saveUrl.slice(-60));
// generate
const before2 = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const gen = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  if (gen) gen.requestSubmit();
});
await waitBodyChange(page, before2, 90000);
await page.waitForTimeout(2000);
out.genUrl = page.url();
out.generatedCount = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${NEWCID}';`)[0];
console.log('generated:', out.generatedCount, out.genUrl.slice(-60));
out.workflowId = (sysq(`select id from legal_workflow_instances where contract_instance_id='${NEWCID}' limit 1;`)[0] || '').trim();
// if workflow link is on a separate table try legal workflow by contractor
if (!out.workflowId) {
  out.workflowId = (sysq(`select id from legal_workflow_instances where contract_instance_id='${NEWCID}' limit 1;`)[0] || '').trim();
}
out.contractInstanceId = NEWCID;
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch4.json', JSON.stringify(out, null, 2));
console.log('BATCH4-DONE ' + JSON.stringify(out));
await b.close();
