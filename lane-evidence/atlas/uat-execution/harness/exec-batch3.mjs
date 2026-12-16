// Batch3: G08 contractor signing ceremony + G09 carrier countersign.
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
function checkpoint(name) { console.log(`[${new Date().toISOString()}] ${name}`); fs.writeFileSync('scratch/uat/out-batch3.json', JSON.stringify(out, null, 2)); }

const b = await browser();
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, CONTRACTOR_EMAIL);
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await cp.waitForTimeout(2000);
await shot(cp, 'g08-01-portal-with-package');
out.g08 = {};
const portalBody = await cp.innerText('body');
out.g08.packageVisible = /document|sign/i.test(portalBody);
out.g08.portalExcerpt = portalBody.slice(0, 1500);
checkpoint('portal loaded');

// step 2: package intent submission (typedLegalName + packageIntent + identityAssertion)
const hasIntentForm = await cp.$('input[name=packageIntent]');
out.g08.intentFormPresent = !!hasIntentForm;
if (hasIntentForm) {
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
  const beforeIntent = await cp.innerText('body');
  await cp.evaluate(() => {
    document.querySelector('input[name=packageIntent]').closest('form').requestSubmit();
  });
  await waitBodyChange(cp, beforeIntent, 90000);
  await cp.waitForTimeout(2500);
}
out.g08.afterIntentUrl = cp.url();
checkpoint('after intent: ' + cp.url());

// step 3: signing ceremony page — either redirected or navigate via link
if (!/portal\/agreements\/sign\//.test(cp.url())) {
  const hrefs = await cp.$$eval('a[href]', els => els.map(e => e.getAttribute('href')));
  const signLink = hrefs.find(h => h && /\/portal\/agreements\/sign\//.test(h));
  if (signLink) await cp.goto(`${BASE}${signLink}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
}
await cp.waitForTimeout(1500);
await shot(cp, 'g08-02-signing-ceremony');
const signBody = await cp.innerText('body');
out.g08.ceremonyUrl = cp.url();
out.g08.ceremony = {
  hashesVisible: /sha|hash|[0-9a-f]{16,}/i.test(signBody),
  declineVisible: /Decline package/i.test(signBody),
  syntheticWarning: /synthetic|nonbinding|non-binding|not.*legal/i.test(signBody),
  documentListVisible: /TP-LP/.test(signBody),
};
checkpoint('ceremony inspected: ' + JSON.stringify(out.g08.ceremony));

// step 4a: negative test — omit identityAssertion, use noValidate to reach server validation
const hasSignForm = await cp.$('input[name=signatureIntent]');
out.g08.signFormPresent = !!hasSignForm;
if (hasSignForm) {
  await cp.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('input[name=signatureIntent]').closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Synthetic Performance Contractor 01 LLC');
    const intent = form.querySelector('input[name=signatureIntent]');
    if (intent && !intent.checked) intent.click();
    // deliberately NOT checking identityAssertion
  });
  const beforeNeg = await cp.innerText('body');
  await cp.evaluate(() => {
    const form = document.querySelector('input[name=signatureIntent]').closest('form');
    form.noValidate = true;
    form.querySelector('input[name=identityAssertion]').removeAttribute('required');
    form.requestSubmit();
  });
  await waitBodyChange(cp, beforeNeg, 60000);
  await cp.waitForTimeout(2000);
  await shot(cp, 'g08-03-negative-missing-identity');
  out.g08.negativeTest = {
    url: cp.url(),
    bodyExcerpt: (await cp.innerText('body')).slice(0, 600),
    recipientStatus: sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='contractor';`)[0],
  };
  checkpoint('negative test: status=' + out.g08.negativeTest.recipientStatus);

  // step 4b: complete properly — check identityAssertion now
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
  await cp.evaluate(() => {
    const form = document.querySelector('input[name=signatureIntent]')?.closest('form');
    if (form) form.requestSubmit();
  });
  await waitBodyChange(cp, beforeSign, 90000);
  await cp.waitForTimeout(2500);
}
await shot(cp, 'g08-04-after-signing');
out.g08.afterSigningUrl = cp.url();
out.g08.contractorStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='contractor';`)[0];
out.g08.envelopeStatusAfterContractor = sysq(`select status from signature_envelopes where id='${ENVELOPE}';`)[0];
out.g08.completionLabel = /synthetic|nonbinding|non-binding/i.test(await cp.innerText('body'));
checkpoint('contractor status: ' + out.g08.contractorStatus + ' envelope: ' + out.g08.envelopeStatusAfterContractor);

// === G09: carrier countersign as owner ===
const { ctx } = await ownerContext(b);
const page = await ctx.newPage();
page.setDefaultTimeout(90000); page.setDefaultNavigationTimeout(120000);
await page.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(1500);
await shot(page, 'g09-01-workflow-before-countersign');
out.g09 = {};
// begin management countersign
const beginForm = await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]') && x.textContent.includes('ype your legal name') === false);
  return forms.map(x => x.innerHTML.slice(0, 80));
});
out.g09.formCount = beginForm.length;
// use beginManagementCountersignAction: form with signatureEnvelopeRecipientId hidden input
const hasCountersign = await page.$('form input[name=signatureEnvelopeRecipientId]');
out.g09.countersignFormPresent = !!hasCountersign;
if (hasCountersign) {
  // fill any typed name + checkboxes in that form, then submit
  await page.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const input = document.querySelector('form input[name=signatureEnvelopeRecipientId]');
    const form = input.closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Vlad Ursu');
    for (const box of form.querySelectorAll('input[type=checkbox]')) {
      if (!box.checked) box.click();
    }
  });
  const beforeCs = await page.innerText('body');
  await page.evaluate(() => {
    const input = document.querySelector('form input[name=signatureEnvelopeRecipientId]');
    input.closest('form').requestSubmit();
  });
  await waitBodyChange(page, beforeCs, 90000);
  await page.waitForTimeout(2500);
}
await shot(page, 'g09-02-after-countersign-attempt');
out.g09.afterCountersignUrl = page.url();
out.g09.carrierStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='carrier';`)[0];
out.g09.envelopeStatus = sysq(`select status from signature_envelopes where id='${ENVELOPE}';`)[0];
// G09 core assertion: completion does not lift execution blockers
out.g09.blockedCountsAfterCompletion = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
out.g09.workflowStatus = sysq(`select status, activation_blocked, blocking_reason from legal_workflow_instances where id='${WF}';`)[0];
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch3.json', JSON.stringify(out, null, 2));
console.log('BATCH3-DONE ' + JSON.stringify({ g08: { intent: out.g08.intentFormPresent, ceremony: out.g08.ceremony, contractorStatus: out.g08.contractorStatus, envAfterC: out.g08.envelopeStatusAfterContractor }, g09: { carrierStatus: out.g09.carrierStatus, envelopeStatus: out.g09.envelopeStatus, blocked: out.g09.blockedCountsAfterCompletion, wf: out.g09.workflowStatus } }));
await b.close();
