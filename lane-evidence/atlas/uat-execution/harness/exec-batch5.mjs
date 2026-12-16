// Batch5: G13 inactive-write-gate + G10 decline chain for contractor1.
import { browser, loginOwner, loginContractor, psql, shot, BASE, waitBodyChange, sysq } from './harness.mjs';
import fs from 'node:fs';
const b4 = JSON.parse(fs.readFileSync('scratch/uat/out-batch4.json', 'utf8'));
const CID = 'b09ff450-693b-4243-9bb9-14cd1b4151b4';
const CONTRACTOR_ID = 'd6e8e64f-fdf7-49fb-bac7-e77044ef3de0';
const WF = b4.workflowId;
const out = { started: new Date().toISOString(), workflowId: WF };
function setStatus(status) {
  psql(`begin; select set_config('app.actor_type','system',true); update contractors set status='${status}' where id='${CONTRACTOR_ID}'; commit;`);
}
const b = await browser();

// ---- G13: suspend contractor, attempt consent write ----
out.g13 = {};
out.g13.consentBefore = sysq(`select count(*) from electronic_consent_records where contractor_id='${CONTRACTOR_ID}';`)[0];
setStatus('suspended');
out.g13.statusDuringTest = sysq(`select status from contractors where id='${CONTRACTOR_ID}';`)[0];
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, 'synthetic.contractor1@example.invalid');
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1500);
await shot(cp, 'g13-01-suspended-portal');
const pt = await cp.innerText('body');
out.g13.portalReadable = /agreement|workflow|document/i.test(pt);
out.g13.consentFormPresent = !!(await cp.$('input[name=typedLegalName]'));
if (out.g13.consentFormPresent) {
  await cp.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const input = document.querySelector('input[name=typedLegalName]');
    setVal(input, 'Synthetic Contractor One LLC');
    const form = input.closest('form');
    for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
  });
  const before = await cp.innerText('body');
  await cp.evaluate(() => { document.querySelector('input[name=typedLegalName]').closest('form').requestSubmit(); });
  await waitBodyChange(cp, before, 60000);
  await cp.waitForTimeout(1500);
  await shot(cp, 'g13-02-write-attempt-result');
  out.g13.afterWriteUrl = cp.url();
  out.g13.errorVisible = /contractor-not-active/.test(cp.url()) || /not active|suspended/i.test(await cp.innerText('body'));
}
out.g13.consentAfter = sysq(`select count(*) from electronic_consent_records where contractor_id='${CONTRACTOR_ID}';`)[0];
setStatus('active');
out.g13.statusRestored = sysq(`select status from contractors where id='${CONTRACTOR_ID}';`)[0];
console.log('G13 done:', JSON.stringify(out.g13));
fs.writeFileSync('scratch/uat/out-batch5-partial.json', JSON.stringify(out, null, 2));

// ---- consent for real (active again) ----
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1200);
const consentInput = await cp.$('input[name=typedLegalName]');
out.consentFormAfterRestore = !!consentInput;
if (consentInput) {
  await cp.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const input = document.querySelector('input[name=typedLegalName]');
    setVal(input, 'Synthetic Contractor One LLC');
    const form = input.closest('form');
    for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
  });
  const bc = await cp.innerText('body');
  await cp.evaluate(() => { document.querySelector('input[name=typedLegalName]').closest('form').requestSubmit(); });
  await waitBodyChange(cp, bc, 60000);
  await cp.waitForTimeout(1200);
}
out.consentGranted = sysq(`select consent_type, status from electronic_consent_records where contractor_id='${CONTRACTOR_ID}' order by created_at desc limit 1;`)[0] || 'NONE';
console.log('consent:', out.consentGranted);

// ---- owner prepares signing package ----
const octx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const op = await octx.newPage();
await loginOwner(op);
await op.goto(`${BASE}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await op.waitForTimeout(1500);
const prepPresent = await op.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=workflowInstanceId]'));
  if (!f) return false;
  const box = f.querySelector('input[type=checkbox]');
  if (box && !box.checked) box.click();
  return true;
});
out.prepFormPresent = prepPresent;
if (prepPresent) {
  const bp = await op.innerText('body');
  await op.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    forms.find(x => x.querySelector('input[name=workflowInstanceId]')).requestSubmit();
  });
  await waitBodyChange(op, bp, 90000);
  await op.waitForTimeout(2000);
}
out.envelopeRows = sysq(`select id, status from signature_envelopes where workflow_instance_id='${WF}';`);
console.log('envelopes:', JSON.stringify(out.envelopeRows));
fs.writeFileSync('scratch/uat/out-batch5-partial.json', JSON.stringify(out, null, 2));
console.log('BATCH5-PREP-DONE');

// ---- G10: contractor intent then decline ----
out.g10 = {};
const envId = (out.envelopeRows[0] || '').split('|')[0];
out.g10.envelopeId = envId;
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1200);
await shot(cp, 'g10-01-portal-with-package');
// submit package intent
const intentPresent = await cp.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=signatureEnvelopeId]') || x.querySelector('input[name=envelopeId]'));
  if (!f) return false;
  const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const nm = f.querySelector('input[name=typedLegalName]');
  if (nm) setVal(nm, 'Synthetic Contractor One LLC');
  for (const box of f.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
  return true;
});
out.g10.intentFormPresent = intentPresent;
if (intentPresent) {
  const bi = await cp.innerText('body');
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('input[name=signatureEnvelopeId]') || x.querySelector('input[name=envelopeId]'));
    f.requestSubmit();
  });
  await waitBodyChange(cp, bi, 60000);
  await cp.waitForTimeout(2000);
}
out.g10.afterIntentUrl = cp.url();
// navigate to ceremony if not landed
if (!/\/sign\//.test(cp.url())) {
  const sess = sysq(`select id from embedded_signing_sessions where signature_envelope_recipient_id in (select id from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor') order by created_at desc limit 1;`)[0];
  out.g10.sessionId = (sess || '').trim();
  if (out.g10.sessionId) await cp.goto(`${BASE}/portal/agreements/sign/${out.g10.sessionId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
}
await cp.waitForTimeout(1500);
await shot(cp, 'g10-02-ceremony');
// decline negative: reason shorter than 5 chars
out.g10.declineFormPresent = await cp.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  return forms.some(x => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
});
if (out.g10.declineFormPresent) {
  // negative first: short reason
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
    const fld = f.querySelector('textarea, input[type=text], input:not([type])');
    const proto = fld.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const s = Object.getOwnPropertyDescriptor(proto, 'value').set;
    s.call(fld, 'bad');
    fld.dispatchEvent(new Event('input', { bubbles: true }));
    fld.removeAttribute('required');
    fld.removeAttribute('minlength');
    f.noValidate = true;
  });
  const bn = await cp.innerText('body');
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
    f.requestSubmit();
  });
  await waitBodyChange(cp, bn, 60000);
  await cp.waitForTimeout(1500);
  await shot(cp, 'g10-03-short-decline-result');
  const nt = await cp.innerText('body');
  out.g10.shortDeclineRejected = /reason|short|character|length|invalid|error/i.test(nt) && !/declined/.test((sysq(`select status from signature_envelopes where id='${envId}';`)[0] || ''));
  out.g10.envelopeAfterShort = sysq(`select status from signature_envelopes where id='${envId}';`)[0];
}
fs.writeFileSync('scratch/uat/out-batch5-partial.json', JSON.stringify(out, null, 2));
console.log('BATCH5-G10-NEG-DONE', JSON.stringify({ env: out.g10.envelopeAfterShort, declineForm: out.g10.declineFormPresent }));

// valid decline
if (out.g10.declineFormPresent) {
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
    if (!f) return;
    const fld = f.querySelector('textarea, input[type=text], input:not([type])');
    const proto = fld.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const s = Object.getOwnPropertyDescriptor(proto, 'value').set;
    s.call(fld, 'Synthetic UAT decline: document terms do not match the disclosed synthetic transaction.');
    fld.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const bv = await cp.innerText('body');
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
    if (f) { f.noValidate = false; f.requestSubmit(); }
  });
  await waitBodyChange(cp, bv, 60000);
  await cp.waitForTimeout(2000);
  await shot(cp, 'g10-04-after-valid-decline');
  out.g10.afterDeclineUrl = cp.url();
}
out.g10.envelopeFinal = sysq(`select id, status from signature_envelopes where workflow_instance_id='${WF}';`);
out.g10.recipientFinal = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${envId}';`);
out.g10.sessionsFinal = sysq(`select status, count(*) from embedded_signing_sessions group by status;`);
out.g10.blockedAfter = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
// terminal semantics: attempt signing completion after decline — should be impossible/rejected
out.g10.workflowEvents = sysq(`select event_type from legal_workflow_events where workflow_instance_id='${WF}' and event_type like '%declin%' order by created_at;`);
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch5.json', JSON.stringify(out, null, 2));
console.log('BATCH5-DONE', JSON.stringify({ g10env: out.g10.envelopeFinal, recip: out.g10.recipientFinal, blocked: out.g10.blockedAfter }));
await b.close();
