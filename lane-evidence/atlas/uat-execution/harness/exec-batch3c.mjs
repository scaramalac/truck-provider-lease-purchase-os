// Batch3c: resubmit intent, complete signing, then G09 two-step countersign.
import { browser, ownerContext, loginContractor, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
const WF = 'c015528e-cf25-4558-9c3b-cc436307dab5';
const ENVELOPE = '7977275c-5e06-4e9e-a090-535b9c6094e3';
const CONTRACTOR_EMAIL = 'synthetic.performance.contractor1@example.invalid';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  try {
    const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
    return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  } catch (e) { return ['QUERY-ERROR']; }
}
function checkpoint(name) { console.log(`[${new Date().toISOString()}] ${name}`); fs.writeFileSync('scratch/uat/out-batch3c.json', JSON.stringify(out, null, 2)); }
function fillCeremonyForm(doc) {}

const b = await browser();
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, CONTRACTOR_EMAIL);
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await cp.waitForTimeout(2000);
out.g08 = {};
// resubmit package intent
const hasIntent = await cp.$('input[name=packageIntent]');
out.g08.intentFormPresent = !!hasIntent;
if (hasIntent) {
  await cp.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('input[name=packageIntent]').closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Synthetic Performance Contractor 01 LLC');
    for (const name of ['packageIntent', 'identityAssertion']) {
      const box = form.querySelector(`input[name=${name}]`);
      if (box && !box.checked) box.click();
    }
  });
  const before = await cp.innerText('body');
  await cp.evaluate(() => { document.querySelector('input[name=packageIntent]').closest('form').requestSubmit(); });
  await waitBodyChange(cp, before, 90000);
  await cp.waitForTimeout(2500);
}
out.g08.afterIntentUrl = cp.url();
checkpoint('intent resubmitted: ' + cp.url());
// complete signing on the ceremony page
if (/portal\/agreements\/sign\//.test(cp.url())) {
  await shot(cp, 'g08-07-ceremony-fresh');
  await cp.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('input[name=signatureIntent]')?.closest('form');
    if (!form) return;
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Synthetic Performance Contractor 01 LLC');
    for (const name of ['signatureIntent', 'identityAssertion']) {
      const box = form.querySelector(`input[name=${name}]`);
      if (box && !box.checked) box.click();
    }
  });
  const beforeSign = await cp.innerText('body');
  await cp.evaluate(() => { document.querySelector('input[name=signatureIntent]')?.closest('form')?.requestSubmit(); });
  await waitBodyChange(cp, beforeSign, 90000);
  await cp.waitForTimeout(2500);
  await shot(cp, 'g08-08-after-completion');
  out.g08.afterCompletionUrl = cp.url();
  out.g08.completionBody = (await cp.innerText('body')).slice(0, 900);
}
out.g08.contractorStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='contractor';`)[0];
out.g08.envelopeStatus = sysq(`select status from signature_envelopes where id='${ENVELOPE}';`)[0];
out.g08.signingEvidence = sysq(`select count(*) from signature_envelope_events where signature_envelope_id='${ENVELOPE}';`)[0] || 'n/a';
checkpoint('contractor: ' + out.g08.contractorStatus + ' envelope: ' + out.g08.envelopeStatus);

// === G09: two-step carrier countersign ===
const { ctx } = await ownerContext(b);
const page = await ctx.newPage();
page.setDefaultTimeout(90000); page.setDefaultNavigationTimeout(120000);
await page.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1500);
await shot(page, 'g09-01-before-countersign');
out.g09 = {};
// step 1: beginManagementCountersign — form with signatureEnvelopeRecipientId + typedLegalName + checkboxes
const csFormInfo = await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  return forms.map((f, i) => ({
    i,
    hasRecipient: !!f.querySelector('input[name=signatureEnvelopeRecipientId]'),
    names: [...f.querySelectorAll('input[name]')].map(x => x.name).filter((v, k, a) => a.indexOf(v) === k).slice(0, 8),
  })).filter(f => f.hasRecipient);
});
out.g09.countersignForms = csFormInfo;
if (csFormInfo.length) {
  await page.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('form input[name=signatureEnvelopeRecipientId]').closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Vlad Ursu');
    for (const box of form.querySelectorAll('input[type=checkbox]')) {
      if (!box.checked) box.click();
    }
  });
  const beforeCs = await page.innerText('body');
  await page.evaluate(() => {
    document.querySelector('form input[name=signatureEnvelopeRecipientId]').closest('form').requestSubmit();
  });
  await waitBodyChange(page, beforeCs, 90000);
  await page.waitForTimeout(2500);
}
await shot(page, 'g09-02-after-begin-countersign');
out.g09.afterBeginUrl = page.url();
// step 2: completeManagementSyntheticSigning — check for embedded session completion form
out.g09.carrierStatusMid = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='carrier';`)[0];
checkpoint('carrier mid: ' + out.g09.carrierStatusMid + ' url: ' + page.url());
// the management completion may be on a management sign page — inspect current page for completion form
const completionInfo = await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  return forms.map(f => [...f.querySelectorAll('input[name]')].map(x => x.name).filter((v, k, a) => a.indexOf(v) === k).slice(0, 8));
});
out.g09.formsAfterBegin = completionInfo;
const hasComplete = await page.$('input[name=embeddedSigningSessionId]');
if (hasComplete) {
  await page.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('input[name=embeddedSigningSessionId]').closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Vlad Ursu');
    for (const box of form.querySelectorAll('input[type=checkbox]')) {
      if (!box.checked) box.click();
    }
  });
  const beforeComplete = await page.innerText('body');
  await page.evaluate(() => {
    document.querySelector('input[name=embeddedSigningSessionId]').closest('form').requestSubmit();
  });
  await waitBodyChange(page, beforeComplete, 90000);
  await page.waitForTimeout(2500);
}
await shot(page, 'g09-03-after-complete');
out.g09.carrierStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='carrier';`)[0];
out.g09.envelopeStatus = sysq(`select status from signature_envelopes where id='${ENVELOPE}';`)[0];
out.g09.completionCertHash = sysq(`select completion_certificate_hash is not null from signature_envelopes where id='${ENVELOPE}';`)[0];
out.g09.blockedCountsAfterCompletion = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
out.g09.workflowStatus = sysq(`select status, activation_blocked, blocking_reason from legal_workflow_instances where id='${WF}';`)[0];
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch3c.json', JSON.stringify(out, null, 2));
console.log('BATCH3C-DONE ' + JSON.stringify({ g08: { contractor: out.g08.contractorStatus, env: out.g08.envelopeStatus }, g09: { carrier: out.g09.carrierStatus, env: out.g09.envelopeStatus, certHash: out.g09.completionCertHash, blocked: out.g09.blockedCountsAfterCompletion, wf: out.g09.workflowStatus } }));
await b.close();
