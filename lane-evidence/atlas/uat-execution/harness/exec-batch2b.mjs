// Batch2b: resume G06-G07 from checkpoint — consent + package prep + envelope verification.
import { browser, ownerContext, loginContractor, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
const WF = 'a8a6ad16-7eb7-4bb8-9fee-8658cbd78e20';
const CONTRACTOR_ID = '03ae2c77-984e-470a-813b-71ece3044c2c';
const CONTRACTOR_EMAIL = 'synthetic.performance.contractor1@example.invalid';
const cid = '2a65f7bd-c59b-466f-9f8e-174060ba4ca8';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  try {
    const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
    return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  } catch (e) { return ['QUERY-ERROR']; }
}
function checkpoint(name) { console.log(`[${new Date().toISOString()}] ${name}`); fs.writeFileSync('scratch/uat/out-batch2b.json', JSON.stringify(out, null, 2)); }

const b = await browser();
// contractor consent FIRST (independent of owner session)
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, CONTRACTOR_EMAIL);
checkpoint('contractor logged in: ' + cp.url());
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await cp.waitForTimeout(2000);
await shot(cp, 'g06-03-portal-before-consent');
out.g06 = {};
out.g06.portalBody = (await cp.innerText('body')).slice(0, 1200);
out.g06.consentFormVisible = /Electronic signature consent/.test(out.g06.portalBody);
checkpoint('portal loaded, consent form visible: ' + out.g06.consentFormVisible);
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
await cp.waitForTimeout(2500);
await shot(cp, 'g06-04-portal-after-consent');
out.g06.afterConsentUrl = cp.url();
out.g06.consentSimple = sysq(`select consent_type, action from electronic_consent_records where contractor_id='${CONTRACTOR_ID}' order by occurred_at desc limit 1;`)[0];
out.g06.afterConsentBody = (await cp.innerText('body')).slice(0, 1500);
checkpoint('consent record: ' + out.g06.consentSimple);

// owner: prepare package (consent now exists)
const { ctx } = await ownerContext(b);
const page = await ctx.newPage();
page.setDefaultTimeout(90000); page.setDefaultNavigationTimeout(120000);
await page.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1500);
const hasAck = await page.$('input[name=syntheticReadinessAcknowledgment]');
out.g07 = {};
out.g07.prepareFormPresent = !!hasAck;
if (hasAck) {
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
  await page.waitForTimeout(3000);
}
await shot(page, 'g07-01-after-package-prepare');
out.g07.envelopeRows = sysq(`select id, status, provider from signature_envelopes where organization_id='${ORG}' and workflow_instance_id='${WF}' order by created_at desc limit 3;`);
out.g07.envelopeId = (out.g07.envelopeRows[0] || '').split('|')[0];
checkpoint('envelope: ' + out.g07.envelopeId + ' rows=' + JSON.stringify(out.g07.envelopeRows));
if (out.g07.envelopeId && out.g07.envelopeId !== 'QUERY-ERROR' && out.g07.envelopeId.length === 36) {
  out.g07.envelopeDocs = sysq(`select me.document_identifier, rdi.state, sed.document_hash is not null, cgd.contract_instance_id from signature_envelope_documents sed join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id left join contract_generated_documents cgd on cgd.id=sed.generated_document_id and cgd.organization_id=sed.organization_id where sed.organization_id='${ORG}' and sed.signature_envelope_id='${out.g07.envelopeId}' order by me.document_identifier;`);
  out.g07.envelopeDocCount = out.g07.envelopeDocs.length;
  out.g07.missingHash = out.g07.envelopeDocs.filter(l => l.split('|')[2] !== 't').length;
  out.g07.wrongContractInstance = out.g07.envelopeDocs.filter(l => (l.split('|')[3] || '').trim() !== '' && (l.split('|')[3] || '').trim() !== cid).length;
  out.g07.internalIncluded = out.g07.envelopeDocs.filter(l => ['TP-LP-025','TP-LP-029','TP-LP-045','TP-LP-049'].includes(l.split('|')[0])).length;
  out.g07.recipients = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${out.g07.envelopeId}' order by recipient_role;`);
  out.g07.signingOrder = sysq(`select signing_order_mode from signature_envelopes where id='${out.g07.envelopeId}';`)[0];
}
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch2b.json', JSON.stringify(out, null, 2));
console.log('BATCH2B-DONE ' + JSON.stringify({ consent: out.g06.consentSimple, envelopeId: out.g07.envelopeId, rows: out.g07.envelopeRows, docs: out.g07.envelopeDocCount, missingHash: out.g07.missingHash, wrongCi: out.g07.wrongContractInstance, internal: out.g07.internalIncluded, recipients: out.g07.recipients }));
await b.close();
