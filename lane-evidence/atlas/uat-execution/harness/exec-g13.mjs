// UAT-G13: inactive contractor write gate.
import { browser, loginContractor, psql, shot, BASE, waitBodyChange, sysq } from './harness.mjs';
import fs from 'node:fs';

const CID = 'd6e8e64f-fdf7-49fb-bac7-e77044ef3de0';
const out = { started: new Date().toISOString() };
out.before = {
  consentCount: sysq(`select count(*) from electronic_consent_records where contractor_id='${CID}';`)[0],
  status: sysq(`select status from contractors where id='${CID}';`)[0]
};
// flip to suspended (committed, temporary, restored after)
psql(`begin; select set_config('app.actor_type','system',true); update contractors set status='suspended' where id='${CID}'; commit;`);
out.statusDuringTest = sysq(`select status from contractors where id='${CID}';`)[0];

const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginContractor(page, 'synthetic.contractor1@example.invalid');
await page.goto(`${BASE}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await shot(page, 'g13-01-inactive-portal');
const t = await page.innerText('body');
out.portalReadable = /agreement|document|status/i.test(t);
out.portalExcerpt = t.slice(0, 400);
// attempt consent submission if form present
const consentInput = await page.$('input[name=typedLegalName]');
out.consentFormPresent = !!consentInput;
if (consentInput) {
  await page.evaluate(() => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const input = document.querySelector('input[name=typedLegalName]');
    setVal(input, 'Synthetic Contractor One');
    const form = input.closest('form');
    for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
  });
  const before = await page.innerText('body');
  await page.evaluate(() => { document.querySelector('input[name=typedLegalName]').closest('form').requestSubmit(); });
  await waitBodyChange(page, before, 60000);
  await page.waitForTimeout(1500);
  await shot(page, 'g13-02-after-write-attempt');
  out.afterWriteUrl = page.url();
  out.errorVisible = /contractor-not-active|not active|suspended|inactive/i.test(await page.innerText('body')) || /error=contractor-not-active/.test(page.url());
}
out.after = {
  consentCount: sysq(`select count(*) from electronic_consent_records where contractor_id='${CID}';`)[0],
  intentCount: sysq(`select count(*) from signature_package_intent_records where contractor_id='${CID}';`)[0] || 'n/a'
};
// restore
psql(`begin; select set_config('app.actor_type','system',true); update contractors set status='active' where id='${CID}'; commit;`);
out.statusRestored = sysq(`select status from contractors where id='${CID}';`)[0];
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g13.json', JSON.stringify(out, null, 2));
console.log('G13-DONE ' + JSON.stringify({ before: out.before, after: out.after, err: out.errorVisible, restored: out.statusRestored, formPresent: out.consentFormPresent }));
await b.close();
