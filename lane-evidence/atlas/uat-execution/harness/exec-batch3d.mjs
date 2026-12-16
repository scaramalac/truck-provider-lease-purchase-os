// Batch3d: direct navigation to open contractor session, complete signing.
import { browser, loginContractor, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const ENVELOPE = '7977275c-5e06-4e9e-a090-535b9c6094e3';
const WF = 'c015528e-cf25-4558-9c3b-cc436307dab5';
const SESSION = '20603efc-82f7-4f3e-91ec-5cdd0ba63ead';
const CONTRACTOR_EMAIL = 'synthetic.performance.contractor1@example.invalid';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  try {
    const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
    return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  } catch (e) { return ['QUERY-ERROR']; }
}
const b = await browser();
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, CONTRACTOR_EMAIL);
await cp.goto(`${BASE}/portal/agreements/sign/${SESSION}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await cp.waitForTimeout(2000);
await shot(cp, 'g08-09-direct-ceremony');
out.g08 = {};
const bodyText = await cp.innerText('body');
out.g08.ceremonyLoaded = !/couldn.t load|error occurred/i.test(bodyText);
out.g08.bodyStart = bodyText.slice(0, 400);
console.log('ceremony loaded:', out.g08.ceremonyLoaded);
const hasForm = await cp.$('input[name=signatureIntent]');
out.g08.signFormPresent = !!hasForm;
if (hasForm) {
  await cp.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('input[name=signatureIntent]').closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, 'Synthetic Performance Contractor 01 LLC');
    for (const name of ['signatureIntent', 'identityAssertion']) {
      const box = form.querySelector(`input[name=${name}]`);
      if (box && !box.checked) box.click();
    }
  });
  const beforeSign = await cp.innerText('body');
  await cp.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
  await waitBodyChange(cp, beforeSign, 90000);
  await cp.waitForTimeout(2500);
  await shot(cp, 'g08-10-signed');
  out.g08.afterUrl = cp.url();
  out.g08.finalBody = (await cp.innerText('body')).slice(0, 800);
}
out.g08.contractorStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='contractor';`)[0];
out.g08.envelopeStatus = sysq(`select status from signature_envelopes where id='${ENVELOPE}';`)[0];
out.g08.certHash = sysq(`select completion_certificate_hash is not null, length(coalesce(completion_certificate_hash,'')) from signature_envelopes where id='${ENVELOPE}';`)[0];
out.g08.blockedAfter = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
out.g08.sessionFinal = sysq(`select status from embedded_signing_sessions where id='${SESSION}';`)[0];
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch3e.json', JSON.stringify(out, null, 2));
console.log('BATCH3E-DONE ' + JSON.stringify(out.g08));
await b.close();
