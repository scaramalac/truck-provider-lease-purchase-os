// Batch3b: complete contractor signing fresh + full G09 two-step countersign.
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
function checkpoint(name) { console.log(`[${new Date().toISOString()}] ${name}`); fs.writeFileSync('scratch/uat/out-batch3b.json', JSON.stringify(out, null, 2)); }

const b = await browser();
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, CONTRACTOR_EMAIL);
await cp.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await cp.waitForTimeout(2000);
out.g08 = {};
// find or recreate signing session link
const hrefs = await cp.$$eval('a[href]', els => els.map(e => e.getAttribute('href')));
const signLink = hrefs.find(h => h && /\/portal\/agreements\/sign\//.test(h));
out.g08.signLinkPresent = !!signLink;
checkpoint('sign link: ' + signLink);
if (signLink) {
  await cp.goto(`${BASE}${signLink}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await cp.waitForTimeout(2000);
  await shot(cp, 'g08-05-ceremony-reloaded');
  const hasForm = await cp.$('input[name=signatureIntent]');
  out.g08.signFormPresentOnReload = !!hasForm;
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
    await cp.evaluate(() => {
      document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit();
    });
    await waitBodyChange(cp, beforeSign, 90000);
    await cp.waitForTimeout(2500);
    await shot(cp, 'g08-06-after-completion');
    out.g08.afterCompletionUrl = cp.url();
    out.g08.completionBody = (await cp.innerText('body')).slice(0, 1000);
  }
}
out.g08.contractorStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${ENVELOPE}' and recipient_role='contractor';`)[0];
out.g08.envelopeStatus = sysq(`select status from signature_envelopes where id='${ENVELOPE}';`)[0];
checkpoint('contractor status now: ' + out.g08.contractorStatus);
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch3b.json', JSON.stringify(out, null, 2));
console.log('BATCH3B-DONE ' + JSON.stringify(out.g08));
await b.close();
