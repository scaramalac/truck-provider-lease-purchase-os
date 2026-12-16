// Batch5e: valid decline only, fresh ceremony navigation.
import { browser, loginContractor, shot, BASE, waitBodyChange, sysq } from './harness.mjs';
import fs from 'node:fs';
const out = { started: new Date().toISOString() };
const WF = '8cc5c1a2-7253-439b-aa12-dd9f309c30cf';
const ENV = '19b38cb4-6522-4edc-9c79-2677534eecf6';
const b = await browser();
const cp = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginContractor(cp, 'synthetic.contractor1@example.invalid');
const sess = (sysq(`select ess.id from embedded_signing_sessions ess join signature_envelope_recipients ser on ser.id=ess.signature_envelope_recipient_id where ser.signature_envelope_id='${ENV}' and ser.recipient_role='contractor' order by ess.created_at desc limit 1;`)[0] || '').trim();
out.sessionId = sess;
await cp.goto(`${BASE}/portal/agreements/sign/${sess}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1500);
await shot(cp, 'g10-05-ceremony-fresh');
const hasForm = await cp.evaluate(() => {
  const f = [...document.querySelectorAll('form')].find(x => x.querySelector('textarea[name=declineReason]'));
  if (!f) return false;
  const fld = f.querySelector('textarea[name=declineReason]');
  const s = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  s.call(fld, 'Synthetic UAT decline: the package terms do not match the disclosed synthetic transaction facts.');
  fld.dispatchEvent(new Event('input', { bubbles: true }));
  return true;
});
out.declineFormPresent = hasForm;
if (hasForm) {
  const before = await cp.innerText('body');
  await cp.evaluate(() => {
    [...document.querySelectorAll('form')].find(x => x.querySelector('textarea[name=declineReason]')).requestSubmit();
  });
  await waitBodyChange(cp, before, 90000);
  await cp.waitForTimeout(2000);
  await shot(cp, 'g10-06-after-valid-decline');
  out.afterUrl = cp.url();
  out.finalBody = (await cp.innerText('body')).slice(0, 500);
}
out.envelopeFinal = sysq(`select status from signature_envelopes where id='${ENV}';`)[0];
out.recipients = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${ENV}';`);
out.events = sysq(`select event_type from legal_workflow_events where workflow_instance_id='${WF}' order by created_at desc limit 6;`);
out.sessionFinal = sysq(`select status from embedded_signing_sessions where id='${sess}';`)[0];
out.blockedAfter = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch5e.json', JSON.stringify(out, null, 2));
console.log('BATCH5E-DONE', JSON.stringify({ env: out.envelopeFinal, recips: out.recipients, session: out.sessionFinal, blocked: out.blockedAfter }));
await b.close();
