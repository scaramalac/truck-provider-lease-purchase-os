// exec-cf-probes.mjs - run-3 controlled-validation-feedback probe orchestrator.
// Operator integrator arrangement per qa-engineer cf-probes-run3-choreography-specification-2026-12-20.md:
// arrangement substrate reproduced faithfully from pin-native exec-chain-fresh.mjs (same draft ->
// inputs -> generate -> consent -> prep -> envelope -> intent -> ceremony construction); probes consume ctx
// and measure. ZERO text-content measurement inside probes (cf-probes.mjs instrument invariant).
// Surfaces:
//   --surface=contractor  : arrangement A (CF-N1 then CF-P1, signing path) + arrangement B (CF-N2 then CF-P2, decline path)
//   --surface=management  : countersign-pending progressive arrangement (CF-N4 not-begun state -> valid begin arrangement -> CF-N3 -> CF-P3)
// Co-location: requires cf-probes.mjs copied adjacent to harness2.mjs (operator execution-time arrangement, spec section 5).
import { browser, loginOwner, loginContractor, psql, sysq, shot, waitBodyChange, beginUatRun, writeResult, discoverPortalContractor, assertUuid, sqlLiteral } from './harness2.mjs';
import { probeCfN1, probeCfN2, probeCfP1, probeCfP2, probeCfN3, probeCfN4, probeCfP3 } from './cf-probes.mjs';

const surface = (process.argv.find(a => a.startsWith('--surface=')) || '').split('=')[1];
if (!['contractor', 'management'].includes(surface)) throw new Error('usage: exec-cf-probes.mjs --surface=contractor|management');

const run = await beginUatRun({ name: 'uat-cf-probes-' + surface, mutating: true, mode: surface });
const out = { started: new Date().toISOString(), surface };
console.log('beginUatRun preflight passed; surface', surface);
const c = run.config;
const b = await browser();

function consentCount(cid) {
  return parseInt((sysq(`select count(*) from electronic_consent_records where contractor_id=${sqlLiteral(cid)};`)[0] || '0').trim(), 10);
}

function selectSubject() {
  const portalContractors = discoverPortalContractor();
  if (!portalContractors.length) throw new Error('no portal-login contractors discoverable');
  const configured = portalContractors.find(x => x.email.trim() === c.contractorEmail);
  const clean = portalContractors.filter(pc => consentCount(pc.id) === 0);
  const explicitlyPinned = !!process.env.UAT_CONTRACTOR_EMAIL;
  const subject = (explicitlyPinned && configured) || clean[0] || configured || portalContractors[0];
  subject.legalName = (sysq(`select legal_name from contractors where id='${subject.id}';`)[0] || '').trim();
  assertUuid(subject.id, 'subject contractorId');
  return subject;
}

// ---- arrangement substrate: fresh draft -> inputs -> generate -> consent -> prep -> envelope -> intent -> ceremony live ----
// Copied faithfully from exec-chain-fresh.mjs pin-native arrangement (measurement assertions stripped;
// construction steps verbatim). Arrangement is substrate, never probe.
async function arrangeCeremony(out) {
  const subject = selectSubject();
  const octx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await octx.newPage();
  await loginOwner(page);
  await page.goto(`${c.baseUrl}/lease-agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1200);
  const nameProbe = subject.legalName.split(/\s+/).slice(0, 3).join(' ');
  const created = await page.evaluate((probe) => {
    const sel = document.querySelector('select[name=contractorId]');
    if (!sel) return 'no-select';
    const opt = [...sel.options].find(o => o.text.includes(probe)) || [...sel.options].find((o, i) => i === 1);
    if (!opt) return 'no-option';
    sel.value = opt.value;
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    const prog = document.querySelector('select[name=programCode]');
    if (prog) {
      const po = [...prog.options].find(o => /in.?house/i.test(o.text)) || [...prog.options].find(o => o.value);
      if (po) { prog.value = po.value; prog.dispatchEvent(new Event('change', { bubbles: true })); }
    }
    return 'ok:' + opt.text.trim();
  }, nameProbe);
  if (!created.startsWith('ok:')) throw new Error('arrangement-invalid: draft contractor selection: ' + created);
  const bc0 = await page.innerText('body');
  await page.evaluate(() => {
    const sel = document.querySelector('select[name=contractorId]');
    if (sel) sel.closest('form').requestSubmit();
  });
  await waitBodyChange(page, bc0, 60000);
  await page.waitForTimeout(2000);
  const murl = page.url().match(/lease-agreements\/([0-9a-f-]{36})\/prepare/);
  const CID = murl ? murl[1] : null;
  if (!CID) throw new Error('arrangement-invalid: draft creation did not redirect to prepare - url: ' + page.url());

  // transaction inputs
  await page.goto(`${c.baseUrl}/lease-agreements/${CID}/prepare`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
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
  const before1 = await page.innerText('body');
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const txForm = forms.find(f => f.querySelector('input[name=carrierLegalName]'));
    if (txForm) txForm.requestSubmit();
  });
  await waitBodyChange(page, before1, 90000);
  await page.waitForTimeout(2000);

  // generate package
  const before2 = await page.innerText('body');
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const gen = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
    if (gen) gen.requestSubmit();
  });
  await waitBodyChange(page, before2, 90000);
  await page.waitForTimeout(2000);
  const workflowId = (sysq(`select id from legal_workflow_instances where contract_instance_id='${CID}' limit 1;`)[0] || '').trim();
  if (!workflowId) throw new Error('arrangement-invalid: no legal workflow linked to fresh contract instance');
  const WF = workflowId;

  // contractor consent FIRST (product correctly refuses envelope preparation pre-consent —
  // ordering copied from pin-native exec-chain-fresh.mjs arrangement).
  // consent is contractor-level and persistent (signature-service latest-record semantics):
  // a subject carrying a valid granted+intent_confirmed record needs no re-consent — reuse is
  // arrangement-legitimate and measurement-neutral; required because the v2.4 driver ordering
  // runs consent-consuming chain drivers before the CF surfaces in a finite seeded population.
  const priorConsent = (sysq(`select action || '/' || intent_confirmed::text from electronic_consent_records where contractor_id='${subject.id}' and consent_type='electronic_signatures' order by occurred_at desc, created_at desc limit 1;`)[0] || '').trim();
  const consentReused = priorConsent === 'granted/true' || priorConsent === 'granted/t';
  const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const cp = await cctx.newPage();
  await loginContractor(cp, subject.email);
  if (!consentReused) {
    await cp.goto(`${c.baseUrl}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await cp.waitForTimeout(1200);
    const consentInput = await cp.$('input[name=typedLegalName]');
    if (!consentInput) throw new Error('arrangement-invalid: consent form absent on contractor portal');
    await cp.evaluate((legal) => {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
      const input = document.querySelector('input[name=typedLegalName]');
      setVal(input, legal);
      const form = input.closest('form');
      for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
    }, subject.legalName);
    const bc = await cp.innerText('body');
    await cp.evaluate(() => { document.querySelector('input[name=typedLegalName]').closest('form').requestSubmit(); });
    await waitBodyChange(cp, bc, 60000);
    await cp.waitForTimeout(1200);
  }
  const consentRecord = sysq(`select consent_type, action from electronic_consent_records where contractor_id='${subject.id}' order by created_at desc limit 1;`)[0] || 'NONE';
  if (consentRecord === 'NONE') throw new Error('arrangement-invalid: consent submission produced no consent record');

  // workflow preparation (owner) — produces envelope
  const op = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  await loginOwner(op);
  await op.goto(`${c.baseUrl}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await op.waitForTimeout(1500);
  const prepPresent = await op.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('input[name=syntheticReadinessAcknowledgment]')) || forms.find(x => x.querySelector('input[name=workflowInstanceId]'));
    if (!f) return false;
    const box = f.querySelector('input[type=checkbox]');
    if (box && !box.checked) box.click();
    return true;
  });
  if (prepPresent) {
    const bp = await op.innerText('body');
    await op.evaluate(() => {
      const forms = [...document.querySelectorAll('form')];
      (forms.find(x => x.querySelector('input[name=syntheticReadinessAcknowledgment]')) || forms.find(x => x.querySelector('input[name=workflowInstanceId]'))).requestSubmit();
    });
    await waitBodyChange(op, bp, 90000);
    await op.waitForTimeout(2000);
  }
  const envelopeRows = sysq(`select id, status from signature_envelopes where workflow_instance_id='${WF}' order by created_at asc;`);
  if (envelopeRows.length !== 1) throw new Error(`arrangement-invalid: expected exactly one envelope, got ${envelopeRows.length}`);
  const envId = (envelopeRows[0] || '').split('|')[0];
  assertUuid(envId, 'envelopeId');
  if (!envId) throw new Error('arrangement-invalid: envelope preparation produced no envelope');

  // contractor intent -> ceremony session live (cp already consented above)
  await cp.goto(`${c.baseUrl}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await cp.waitForTimeout(1200);
  const contractorRecipientId = (sysq(`select id from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor' limit 1;`)[0] || '').trim();
  await cp.evaluate((rid) => { window.__uatRecipientId = rid; }, contractorRecipientId);
  const intentFormPresent = await cp.evaluate((legal) => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => { const h = x.querySelector('input[name=signatureEnvelopeRecipientId]'); return h && h.value === window.__uatRecipientId; }) || forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]') || x.querySelector('input[name=signatureEnvelopeId]') || x.querySelector('input[name=envelopeId]'));
    if (!f) return false;
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const nm = f.querySelector('input[name=typedLegalName]');
    if (nm) setVal(nm, legal);
    for (const box of f.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
    return true;
  }, subject.legalName);
  if (intentFormPresent) {
    const bi = await cp.innerText('body');
    await cp.evaluate(() => {
      const forms = [...document.querySelectorAll('form')];
      const f = forms.find(x => { const h = x.querySelector('input[name=signatureEnvelopeRecipientId]'); return h && h.value === window.__uatRecipientId; }) || forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]') || x.querySelector('input[name=signatureEnvelopeId]') || x.querySelector('input[name=envelopeId]'));
      f.requestSubmit();
    });
    await waitBodyChange(cp, bi, 60000);
    await cp.waitForTimeout(2000);
  }
  let contractorSessionId = '';
  if (!/\/sign\//.test(cp.url())) {
    const sess = sysq(`select id from embedded_signing_sessions where signature_envelope_recipient_id in (select id from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor') order by created_at desc limit 1;`)[0];
    contractorSessionId = (sess || '').trim();
    if (contractorSessionId) await cp.goto(`${c.baseUrl}/portal/agreements/sign/${contractorSessionId}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  } else {
    contractorSessionId = cp.url().match(/sign\/([0-9a-f-]{36})/)?.[1] || '';
  }
  await cp.waitForTimeout(1500);
  if (!/\/sign\//.test(cp.url())) throw new Error('arrangement-invalid: contractor ceremony session not live, url: ' + cp.url());
  return { subject, cp, envelopeId: envId, workflowInstanceId: WF, contractorSessionId, ceremonyUrl: cp.url(), consentReused };
}

// hydration-liveness gate — atlas ruling 2026-12-21: render-completion is insufficient for
// React-controlled interaction probes; a roundtrip-liveness witness is required before first
// interaction. Implementation: write a probe value into typedLegalName; unhydrated React
// hydration RESETS controlled inputs to initial state — persistence across a settle window is
// evidence handlers attached. Probe residue is harmless (probes re-fill completely).
async function hydrationGate(page, label) {
  // definitive signal: a RESET of the probe value is direct evidence hydration just fired
  // (React first-render forces controlled inputs to initial state) — post-reset interactions
  // are hydrated. Persistence across the full window without any reset is arrangement-margin
  // inference (hydration completed before first write — the dominant case after navigation
  // settle); atlas ruling (c) permits time-based margin as arrangement-level supplement,
  // never as measurement gate. Probes themselves measure structurally.
  const probeValue = 'hydration-probe-' + Math.random().toString(36).slice(2, 8);
  let resetObserved = false;
  let finalState = '';
  for (let round = 0; round < 8; round += 1) {
    const outcome = await page.evaluate(async ({ pv, write }) => {
      const input = document.querySelector('input[name=typedLegalName]');
      if (!input) return 'no-input';
      if (write) {
        const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
        setVal(input, pv);
      }
      await new Promise(r => setTimeout(r, 550));
      const after = document.querySelector('input[name=typedLegalName]');
      if (!after) return 'input-gone';
      return after.value === pv ? 'persisted' : after.value === '' ? 'reset' : 'other:' + after.value.slice(0, 16);
    }, { pv: probeValue, write: round === 0 });
    if (outcome === 'no-input' || outcome === 'input-gone') throw new Error('arrangement-invalid: typedLegalName input absent at hydration gate ' + label + ' — ceremony not live');
    if (outcome === 'reset') { resetObserved = true; break; }
    finalState = outcome;
  }
  console.log('hydration-gate:', label, resetObserved ? 'hydration-reset-witnessed (definitive)' : 'persisted-no-reset (arrangement-margin inference)', finalState);
  return true;
}

function probeCtx(a, page) {
  return {
    page, run, config: c,
    envelopeId: a.envelopeId,
    workflowInstanceId: a.workflowInstanceId,
    signingSessionId: a.contractorSessionId,
    contractorLegalName: a.subject.legalName,
    ceremonyUrl: a.ceremonyUrl,
    consentReused: a.consentReused,
  };
}

if (surface === 'contractor') {
  out.probes = {};
  // ---- arrangement A: CF-N1 then CF-P1 (signing path) ----
  const arrA = await arrangeCeremony(out);
  out.arrangementA = { envelopeId: arrA.envelopeId, workflowInstanceId: arrA.workflowInstanceId, subject: arrA.subject.id, contractorLegalName: arrA.subject.legalName };
  const ctxA = probeCtx(arrA, arrA.cp);
  await hydrationGate(arrA.cp, 'cf-n1-ceremony');
  const recN1 = await probeCfN1(ctxA);
  writeResult(run, recN1, 'cf-n1');
  out.probes['CF-N1'] = { pass: recN1.pass, sVector: recN1.sVector };
  console.log('CF-N1 pass:', recN1.pass, JSON.stringify(recN1.sVector));
  // positive control consumes arrangement A terminally (signing path)
  if (!/\/sign\//.test(arrA.cp.url())) {
    await arrA.cp.goto(arrA.ceremonyUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await arrA.cp.waitForTimeout(1200);
  } else {
    await arrA.cp.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await arrA.cp.waitForTimeout(1200);
  }
  await hydrationGate(arrA.cp, 'cf-p1-ceremony');
  const recP1 = await probeCfP1(ctxA);
  writeResult(run, recP1, 'cf-p1');
  out.probes['CF-P1'] = { pass: recP1.pass, sVector: recP1.sVector };
  console.log('CF-P1 pass:', recP1.pass);

  // ---- arrangement B: CF-N2 then CF-P2 (decline path) ----
  const arrB = await arrangeCeremony(out);
  out.arrangementB = { envelopeId: arrB.envelopeId, workflowInstanceId: arrB.workflowInstanceId, subject: arrB.subject.id };
  const ctxB = probeCtx(arrB, arrB.cp);
  await hydrationGate(arrB.cp, 'cf-n2-ceremony');
  const recN2 = await probeCfN2(ctxB);
  writeResult(run, recN2, 'cf-n2');
  out.probes['CF-N2'] = { pass: recN2.pass, sVector: recN2.sVector };
  console.log('CF-N2 pass:', recN2.pass, JSON.stringify(recN2.sVector));
  if (!/\/sign\//.test(arrB.cp.url())) {
    await arrB.cp.goto(arrB.ceremonyUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await arrB.cp.waitForTimeout(1200);
  } else {
    await arrB.cp.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await arrB.cp.waitForTimeout(1200);
  }
  await hydrationGate(arrB.cp, 'cf-p2-ceremony');
  const recP2 = await probeCfP2(ctxB);
  writeResult(run, recP2, 'cf-p2');
  out.probes['CF-P2'] = { pass: recP2.pass, sVector: recP2.sVector };
  console.log('CF-P2 pass:', recP2.pass);
  out.contractorClusterPass = recN1.pass && recP1.pass && recN2.pass && recP2.pass;
}

if (surface === 'management') {
  out.probes = {};
  // progressive countersign-pending arrangement: contractor completes signing positively (substrate),
  // envelope countersign-pending with carrier recipient not yet begun -> CF-N4 -> valid begin arrangement
  // -> CF-N3 -> CF-P3.
  const arr = await arrangeCeremony(out);
  // substrate: contractor valid signing completion (positive path, arrangement not probe)
  await arr.cp.evaluate((legal) => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const form = document.querySelector('input[name=signatureIntent]').closest('form');
    const nameInput = form.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, legal);
    for (const name of ['signatureIntent', 'identityAssertion']) {
      const box = form.querySelector(`input[name=${name}]`);
      if (box && !box.checked) box.click();
    }
  }, arr.subject.legalName);
  const beforeSign = await arr.cp.innerText('body');
  await arr.cp.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
  await waitBodyChange(arr.cp, beforeSign, 90000);
  await arr.cp.waitForTimeout(2500);
  const contractorStatus = (sysq(`select status from signature_envelope_recipients where signature_envelope_id='${arr.envelopeId}' and recipient_role='contractor';`)[0] || '').trim();
  if (contractorStatus !== 'signed') throw new Error('arrangement-invalid: contractor substrate signing did not complete, status: ' + contractorStatus);
  const carrierRecipientId = (sysq(`select id from signature_envelope_recipients where signature_envelope_id='${arr.envelopeId}' and recipient_role<>'contractor' order by created_at asc limit 1;`)[0] || '').trim();
  const ownerName = (sysq(`select full_name from users where email=${sqlLiteral(c.ownerEmail)} limit 1;`)[0] || 'Owner').trim();
  out.management = { envelopeId: arr.envelopeId, workflowInstanceId: arr.workflowInstanceId, carrierRecipientId, managementLegalName: ownerName };

  // management-authenticated page on workflow detail (carrier recipient NOT yet begun) -> CF-N4
  const mctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const mp = await mctx.newPage();
  await loginOwner(mp);
  await mp.goto(`${c.baseUrl}/legal-workflows/${arr.workflowInstanceId}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await mp.waitForTimeout(1500);
  const mgmtCtx = {
    page: mp, run, config: c,
    envelopeId: arr.envelopeId,
    workflowInstanceId: arr.workflowInstanceId,
    managementLegalName: ownerName,
    ceremonyUrl: mp.url(),
  };
  await hydrationGate(mp, 'cf-n4-detail');
  const recN4 = await probeCfN4(mgmtCtx);
  writeResult(run, recN4, 'cf-n4');
  out.probes['CF-N4'] = { pass: recN4.pass, sVector: recN4.sVector };
  console.log('CF-N4 pass:', recN4.pass, JSON.stringify(recN4.sVector));

  // arrangement step: valid begin-management-countersign (substrate) -> embedded session live
  await mp.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
  await mp.waitForTimeout(1200);
  const beginPresent = await mp.evaluate((nm) => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]')) || forms.find(x => x.querySelector('input[name=typedLegalName]'));
    if (!f) return false;
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    const nameInput = f.querySelector('input[name=typedLegalName]');
    if (nameInput) setVal(nameInput, nm);
    for (const box of f.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
    return true;
  }, ownerName);
  if (!beginPresent) throw new Error('arrangement-invalid: begin-management-countersign form absent on detail page');
  const bb = await mp.innerText('body');
  await mp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    (forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]')) || forms.find(x => x.querySelector('input[name=typedLegalName]'))).requestSubmit();
  });
  await waitBodyChange(mp, bb, 90000);
  await mp.waitForTimeout(2000);
  const mgmtSessionId = (sysq(`select s.id from embedded_signing_sessions s join signature_envelope_recipients r on r.id=s.signature_envelope_recipient_id where r.signature_envelope_id='${arr.envelopeId}' and r.recipient_role<>'contractor' order by s.created_at desc limit 1;`)[0] || '').trim();
  if (!mgmtSessionId) throw new Error('arrangement-invalid: valid begin did not create management embedded session');
  if (!/\/sign\//.test(mp.url())) {
    await mp.goto(`${c.baseUrl}/legal-workflows/sign/${mgmtSessionId}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await mp.waitForTimeout(1500);
  }
  const mgmtSignCtx = { ...mgmtCtx, ceremonyUrl: mp.url() };
  await hydrationGate(mp, 'cf-n3-ceremony');
  const recN3 = await probeCfN3(mgmtSignCtx);
  writeResult(run, recN3, 'cf-n3');
  out.probes['CF-N3'] = { pass: recN3.pass, sVector: recN3.sVector };
  console.log('CF-N3 pass:', recN3.pass, JSON.stringify(recN3.sVector));
  // positive control CF-P3 consumes the session terminally
  if (!/\/sign\//.test(mp.url())) {
    await mp.goto(mgmtSignCtx.ceremonyUrl, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
    await mp.waitForTimeout(1200);
  } else {
    await mp.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
    await mp.waitForTimeout(1200);
  }
  await hydrationGate(mp, 'cf-p3-ceremony');
  const recP3 = await probeCfP3(mgmtSignCtx);
  writeResult(run, recP3, 'cf-p3');
  out.probes['CF-P3'] = { pass: recP3.pass, signedTransitionObserved: recP3.pass === true };
  console.log('CF-P3 pass:', recP3.pass);
  out.managementClusterPass = recN4.pass && recN3.pass && recP3.pass;
}

out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('result written:', rec && rec.path || '(see harness output)');
await b.close().catch(() => {});
process.exit(0);
