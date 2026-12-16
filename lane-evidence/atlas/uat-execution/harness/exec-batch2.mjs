// Batch2: G06-G09 chain for Synthetic Performance Contractor 01 LLC (zero-consent start state).
import { browser, loginOwner, ownerContext, loginContractor, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
const WF = 'a8a6ad16-7eb7-4bb8-9fee-8658cbd78e20';
const CONTRACTOR_ID = '03ae2c77-984e-470a-813b-71ece3044c2c';
const CONTRACTOR_EMAIL = 'synthetic.performance.contractor1@example.invalid';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  try {
    const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
    return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  } catch (e) { return ['QUERY-ERROR']; }
}
function checkpoint(name) { console.log(`[${new Date().toISOString()}] ${name}`); fs.writeFileSync('scratch/uat/out-batch2.json', JSON.stringify(out, null, 2)); }

const b = await browser();
const { ctx } = await ownerContext(b);
const page = await ctx.newPage();
page.setDefaultTimeout(90000); page.setDefaultNavigationTimeout(120000);
checkpoint('owner context ready');

await page.goto(`${BASE}/lease-agreements`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.evaluate(() => {
  const sel = document.querySelector('select[name=contractorId]');
  const opt = [...sel.options].find(o => o.textContent.includes('Synthetic Performance Contractor 01'));
  if (opt) sel.value = opt.value;
  const prog = document.querySelector('select[name=programCode]');
  if (prog && !prog.value) { const po = [...prog.options].find(o => o.value); if (po) prog.value = po.value; }
});
const beforeCreate = await page.innerText('body');
await page.evaluate(() => {
  const sel = document.querySelector('select[name=contractorId]');
  sel.closest('form').requestSubmit();
});
await waitBodyChange(page, beforeCreate, 90000);
await page.waitForTimeout(2000);
const m = page.url().match(/lease-agreements\/([0-9a-f-]{36})\/prepare/);
out.g06 = {};
out.g06.contractInstanceId = m ? m[1] : null;
checkpoint('draft created: ' + out.g06.contractInstanceId);
if (!out.g06.contractInstanceId) throw new Error('draft creation failed, url=' + page.url());
const cid = out.g06.contractInstanceId;

await page.evaluate(() => {
  const box = document.querySelector('input[name=lessorIndependenceConfirmed]');
  if (box && !box.checked) box.click();
  for (const sel of [...document.querySelectorAll('select[required]')]) {
    if (!sel.value) { const opt = [...sel.options].find(o => o.value); if (opt) sel.value = opt.value; }
  }
});
const beforeSave = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const tx = forms.find(f => f.querySelector('input[name=carrierLegalName]'));
  if (tx) tx.requestSubmit();
});
await waitBodyChange(page, beforeSave, 90000);
await page.waitForTimeout(2000);
out.g06.inputSaved = /saved=1/.test(page.url());
checkpoint('input saved: ' + out.g06.inputSaved);

const beforeGen = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const asm = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  if (asm) asm.requestSubmit();
});
await waitBodyChange(page, beforeGen, 120000);
await page.waitForTimeout(3000);
out.g06.generatedCount = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
checkpoint('generated: ' + out.g06.generatedCount);

// === G06 negative: prepare without consent ===
await page.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await shot(page, 'g06-01-workflow-before-consent');
await page.evaluate(() => {
  const box = document.querySelector('input[name=syntheticReadinessAcknowledgment]');
  if (box && !box.checked) box.click();
});
const beforePrep = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const prep = forms.find(f => f.querySelector('input[name=syntheticReadinessAcknowledgment]'));
  if (prep) prep.requestSubmit();
});
await waitBodyChange(page, beforePrep, 90000);
await page.waitForTimeout(2000);
await shot(page, 'g06-02-prepare-without-consent-result');
const failBody = await page.innerText('body');
out.g06.prepareWithoutConsent = {
  url: page.url(),
  consentErrorVisible: /consent/i.test(failBody),
  excerpt: (failBody.match(/[^\n]{0,120}[Cc]onsent[^\n]{0,120}/) || ['none'])[0],
};
out.g06.envelopeCountAfterNoConsent = sysq(`select count(*) from signature_envelopes where organization_id='${ORG}' and workflow_instance_id='${WF}';`)[0];
checkpoint('g06 negative done: envelopeCount=' + out.g06.envelopeCountAfterNoConsent);

// === G06 positive: contractor consent ===
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
cp.setDefaultTimeout(90000); cp.setDefaultNavigationTimeout(120000);
await loginContractor(cp, CONTRACTOR_EMAIL);
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await shot(cp, 'g06-03-portal-before-consent');
out.g06.consentFormVisible = await cp.innerText('body').then(t => /Electronic signature consent/.test(t));
await cp.evaluate(() => {
  const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const nameInput = document.querySelector('input[name=typedLegalName]');
  if (nameInput) setVal(nameInput, 'Synthetic Performance Contractor 01 LLC');
});
const beforeConsent = await cp.innerText('body');
await cp.evaluate(() => {
  for (const name of ['electronicConsent', 'signatureIntent', 'identityAssertion']) {
    const box = document.querySelector(`input[name=${name}]`);
    if (box && !box.checked) box.click();
  }
  const nameInput = document.querySelector('input[name=typedLegalName]');
  if (nameInput) nameInput.closest('form').requestSubmit();
});
await waitBodyChange(cp, beforeConsent, 90000);
await cp.waitForTimeout(2000);
await shot(cp, 'g06-04-portal-after-consent');
out.g06.consentSimple = sysq(`select consent_type, action from electronic_consent_records where contractor_id='${CONTRACTOR_ID}' order by occurred_at desc limit 1;`)[0];
checkpoint('consent: ' + out.g06.consentSimple);

// === G07: owner prepares package ===
await page.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
const hasAck2 = await page.$('input[name=syntheticReadinessAcknowledgment]');
if (hasAck2) {
  await page.evaluate(() => {
    const box = document.querySelector('input[name=syntheticReadinessAcknowledgment]');
    if (box && !box.checked) box.click();
  });
  const beforePrep2 = await page.innerText('body');
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const prep = forms.find(f => f.querySelector('input[name=syntheticReadinessAcknowledgment]'));
    if (prep) prep.requestSubmit();
  });
  await waitBodyChange(page, beforePrep2, 90000);
  await page.waitForTimeout(2500);
}
await shot(page, 'g07-01-after-package-prepare');
out.g07 = {};
out.g07.envelopeRows = sysq(`select id, status, signer_count, signers_completed from signature_envelopes where organization_id='${ORG}' and workflow_instance_id='${WF}' order by created_at desc limit 3;`);
out.g07.envelopeId = (out.g07.envelopeRows[0] || '').split('|')[0];
checkpoint('envelope: ' + out.g07.envelopeId);
if (out.g07.envelopeId) {
  out.g07.envelopeDocs = sysq(`select me.document_identifier, rdi.state, sed.document_hash is not null, cgd.contract_instance_id from signature_envelope_documents sed join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id left join contract_generated_documents cgd on cgd.id=sed.generated_document_id and cgd.organization_id=sed.organization_id where sed.organization_id='${ORG}' and sed.signature_envelope_id='${out.g07.envelopeId}' order by me.document_identifier;`);
  out.g07.envelopeDocCount = out.g07.envelopeDocs.length;
  out.g07.missingHash = out.g07.envelopeDocs.filter(l => l.split('|')[2] !== 't').length;
  out.g07.wrongContractInstance = out.g07.envelopeDocs.filter(l => (l.split('|')[3] || '').trim() !== '' && (l.split('|')[3] || '').trim() !== cid).length;
  out.g07.internalIncluded = out.g07.envelopeDocs.filter(l => ['TP-LP-025','TP-LP-029','TP-LP-045','TP-LP-049'].includes(l.split('|')[0])).length;
  out.g07.recipients = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${out.g07.envelopeId}' order by recipient_role;`);
}
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch2.json', JSON.stringify(out, null, 2));
console.log('BATCH2-PART1-DONE ' + JSON.stringify({ cid, inputSaved: out.g06.inputSaved, generatedCount: out.g06.generatedCount, noConsentEnvelopes: out.g06.envelopeCountAfterNoConsent, consent: out.g06.consentSimple, envelopeId: out.g07.envelopeId, docs: out.g07.envelopeDocCount, missingHash: out.g07.missingHash, wrongCi: out.g07.wrongContractInstance, internal: out.g07.internalIncluded, recipients: out.g07.recipients }));
await b.close();
