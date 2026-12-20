// exec-chain-fresh.mjs - dynamic fresh-chain orchestrator for UAT-G06..G10 re-execution.
// Replaces the hardcoded-UUID batch1-5 driver family. Discovers or creates every subject
// at runtime; records all dynamic IDs in the result JSON.
// Modes: --mode=complete (G06-G09 signing chain) | --mode=decline (G10) | --mode=suspend-then-consent (G13 core)
//
// Canon-runnable: no hardcoded UUIDs, no scratch secrets, fail-closed preflight.
import { browser, loginOwner, loginContractor, psql, sysq, shot, waitBodyChange, beginUatRun, writeResult, discoverPortalContractor, assertUuid, sqlLiteral } from './harness2.mjs';

const mode = (process.argv.find(a => a.startsWith('--mode=')) || '--mode=complete').split('=')[1];
if (!['complete', 'decline', 'suspend-then-consent'].includes(mode)) throw new Error('unknown mode: ' + mode);

const run = await beginUatRun({ name: 'uat-chain-fresh', mutating: true, mode });
const out = { started: new Date().toISOString() };
console.log('beginUatRun preflight passed; mode', mode);

const c = run.config;
const b = await browser();

// ---- dynamic subject selection: contractor with portal user ----
const portalContractors = discoverPortalContractor();
if (!portalContractors.length) throw new Error('no portal-login contractors discoverable');
// semantic binding: prefer the configured contractor email; verify portal-login linkage (already
// implied by discovery join). Fall back to first discoverable only with explicit recorded basis.
const configured = portalContractors.find(x => x.email.trim() === c.contractorEmail);
// consent-clean selection: chain-mode evidence requires the contractor to carry NO prior
// electronic_consent_records - otherwise consent-form absence cannot distinguish suspension
// write-gating from already-consented state (G13 semantics would be indistinguishable).
function consentCount(cid) {
  return parseInt((sysq(`select count(*) from electronic_consent_records where contractor_id=${sqlLiteral(cid)};`)[0] || '0').trim(), 10);
}
const clean = portalContractors.filter(pc => consentCount(pc.id) === 0);
// precedence: an EXPLICIT env pin wins; otherwise consent-clean beats the configured default,
// because the configured email carries a config-file default value rather than an operator choice.
const explicitlyPinned = !!process.env.UAT_CONTRACTOR_EMAIL;
const subject = (explicitlyPinned && configured) || clean[0] || configured || portalContractors[0];
out.subjectSelectionBasis = (explicitlyPinned && configured) ? 'explicitly-env-pinned-contractor' : (clean.length && subject === clean[0] ? 'consent-clean-first-discoverable' : 'FALLBACK-configured-or-first-discoverable-consent-contaminated');
out.subjectConsentCleanAtSelection = consentCount(subject.id) === 0;
const nameRow = sysq(`select legal_name from contractors where id='${subject.id}';`)[0] || '';
subject.legalName = nameRow.trim();
assertUuid(subject.id, 'subject contractorId');
// FALS-B1 repair: approval-row measurement is delta-form, never absolute — the organization
// is persistent across runs in the mirror, so an absolute-zero count false-fails correct
// product behavior permanently after any row is ever written by any run. Measurement intent
// is run-local: rows added during THIS run's generation/regeneration/decision activity must
// be zero. Baseline captured here — BEFORE any of this run's generation activity — derived
// from the subject contractor's organization so the window covers initial generation too.
const subjectOrgId = (sysq(`select organization_id::text from contractors where id=${sqlLiteral(subject.id)};`)[0] || '').trim();
const approvalRowsBaseline = parseInt(sysq(`select count(*) from legal_document_approvals where organization_id=${sqlLiteral(subjectOrgId)};`)[0] || '0', 10);
out.subject = { contractorId: subject.id, email: subject.email, legalName: subject.legalName, selectionBasis: out.subjectSelectionBasis };
console.log('subject contractor:', subject.legalName, subject.id);

// ---- owner side: fresh draft -> inputs -> generate ----
const octx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await octx.newPage();
await loginOwner(page);
await page.goto(`${c.baseUrl}/lease-agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1200);

// create fresh draft, matching contractor by a distinctive substring of its legal name
const nameProbe = subject.legalName.split(/\s+/).slice(0, 3).join(' ');
const created = await page.evaluate((probe) => {
  const sel = document.querySelector('select[name=contractorId]');
  if (!sel) return 'no-select';
  const opt = [...sel.options].find(o => o.text.includes(probe)) || [...sel.options].find((o, i) => i === 1);
  if (!opt) return 'no-option:' + [...sel.options].map(o => o.text).slice(0, 6).join('~');
  sel.value = opt.value;
  sel.dispatchEvent(new Event('change', { bubbles: true }));
  const prog = document.querySelector('select[name=programCode]');
  if (prog) {
    const po = [...prog.options].find(o => /in.?house/i.test(o.text)) || [...prog.options].find(o => o.value);
    if (po) { prog.value = po.value; prog.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  return 'ok:' + opt.text.trim();
}, nameProbe);
out.draftSelection = created;
console.log('draft select:', created);

const bc0 = await page.innerText('body');
await page.evaluate(() => {
  const sel = document.querySelector('select[name=contractorId]');
  if (sel) sel.closest('form').requestSubmit();
});
await waitBodyChange(page, bc0, 60000);
await page.waitForTimeout(2000);
const murl = page.url().match(/lease-agreements\/([0-9a-f-]{36})\/prepare/);
const CID = murl ? murl[1] : null;
if (!CID) throw new Error('draft creation did not redirect to prepare - url: ' + page.url());
out.contractInstanceId = CID;
console.log('fresh contract instance:', CID);
writeResult(run, { ...out, partial: true }, 'partial');

// ---- fill + save transaction inputs ----
await page.goto(`${c.baseUrl}/lease-agreements/${CID}/prepare`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await shot(page, run, 'chain-01-prepare-page');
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
await waitBodyChange(page, before1, 60000);
await page.waitForTimeout(1200);
out.inputsSaved = sysq(`select count(*) from contract_transaction_inputs where contract_instance_id='${CID}';`)[0];
console.log('inputs saved rows:', out.inputsSaved);

// ---- generate package ----
const before2 = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const gen = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  if (gen) gen.requestSubmit();
});
await waitBodyChange(page, before2, 90000);
await page.waitForTimeout(2000);
out.generatedCount = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${CID}';`)[0];
out.workflowId = (sysq(`select id from legal_workflow_instances where contract_instance_id='${CID}' limit 1;`)[0] || '').trim();
console.log('generated docs:', out.generatedCount, 'workflow:', out.workflowId);
if (!out.workflowId) throw new Error('no legal workflow linked to fresh contract instance');
const WF0 = out.workflowId;
out.orgId = (sysq(`select organization_id::text from legal_workflow_instances where id=${sqlLiteral(out.workflowId)} limit 1;`)[0] || '').trim();
out.ownerUserId = (sysq(`select id::text from users where email=${sqlLiteral(c.ownerEmail)} limit 1;`)[0] || '').trim();

// ---- G04/G05 assertions against the SAME freshly generated package (blueprint item 7) ----
// G04: artifact integrity + regeneration idempotency + non-executable state.
// G05: approval/decision records must not silently lift execution blockers.
out.g04 = {};
out.g04.hashCoverage = sysq(`select count(*), count(*) filter (where html_sha256 is not null and length(html_sha256) > 0) from contract_generated_documents where contract_instance_id=${sqlLiteral(CID)};`)[0];
out.g04.blockedAtGeneration = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id=${sqlLiteral(out.workflowId)};`)[0];
// idempotent regeneration probe: re-submit the generation form; document count must not increase
const countBefore = parseInt(out.generatedCount, 10);
const before4 = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const gen = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  if (gen) gen.requestSubmit();
});
await waitBodyChange(page, before4, 60000);
await page.waitForTimeout(1500);
const countAfter = parseInt(sysq(`select count(*) from contract_generated_documents where contract_instance_id=${sqlLiteral(CID)};`)[0] || '0', 10);
out.g04.regenerationIdempotent = countAfter === countBefore;
out.g04.regenerationCounts = { before: countBefore, after: countAfter };
out.g04.regenerationResponseExcerpt = (await page.innerText('body')).slice(0, 400);
out.g05 = {};
out.g05.reviewDecisionRowsBaseline = approvalRowsBaseline;
out.g05.orgConsistency = out.orgId === subjectOrgId ? 'workflow-org-matches-subject-org' : 'MISMATCH-window-invalid';
out.g05.reviewDecisionRowsAfter = parseInt(sysq(`select count(*) from legal_document_approvals where organization_id=${sqlLiteral(subjectOrgId)};`)[0] || '0', 10);
out.g05.reviewDecisionRowsDelta = out.g05.reviewDecisionRowsAfter - approvalRowsBaseline;
out.g05.blockedAfterGeneration = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id=${sqlLiteral(out.workflowId)};`)[0];
out.g05.blockersIntactPostGeneration = out.g04.blockedAtGeneration === out.g05.blockedAfterGeneration;
writeResult(run, { ...out, partial: true }, 'partial');

// ---- G13 mode: suspend, verify write-gate, restore ----
// G13 fixture arrangement: direct contractor suspension/restoration is FIXTURE ARRANGEMENT,
// not application behavior evidence. Restoration is guaranteed by try/finally; a restoration
// failure fails the whole run even if the write-gate probe passed (blueprint item 5).
let g13RestoreNeeded = false;
if (mode === 'suspend-then-consent') {
  out.g13 = { fixtureArrangement: 'direct-sql-contractor-suspension-not-application-behavior' };
  out.g13.consentBefore = sysq(`select count(*) from electronic_consent_records where contractor_id='${subject.id}';`)[0];
  psql(`begin; select set_config('app.actor_type','system',true); update contractors set status='suspended' where id=${sqlLiteral(subject.id)}; commit;`);
  g13RestoreNeeded = true;
  out.g13.statusDuringTest = sysq(`select status from contractors where id='${subject.id}';`)[0];
}

// ---- portal consent (contractor) ----
const cctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const cp = await cctx.newPage();
await loginContractor(cp, subject.email);
await cp.goto(`${c.baseUrl}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1500);

if (mode === 'suspend-then-consent') {
  // R3: the probe region is lexically enclosed in try/finally. Restoration executes in finally
  // regardless of probe exceptions; restoration errors are captured separately and never silently
  // replace probe errors. If restoration fails or readback is not active, the run disposition is
  // inconclusive - never pass.
  let g13ProbeError = null;
  try {
    await shot(cp, run, 'chain-g13-01-suspended-portal');
    const pt = await cp.innerText('body');
    out.g13.portalReadable = /agreement|workflow|document/i.test(pt);
    out.g13.consentFormPresent = !!(await cp.$('input[name=typedLegalName]'));
    if (out.g13.consentFormPresent) {
      await cp.evaluate((legal) => {
        const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
        const input = document.querySelector('input[name=typedLegalName]');
        setVal(input, legal);
        const form = input.closest('form');
        for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
      }, subject.legalName);
      const before3 = await cp.innerText('body');
      await cp.evaluate(() => { document.querySelector('input[name=typedLegalName]').closest('form').requestSubmit(); });
      await waitBodyChange(cp, before3, 60000);
      await cp.waitForTimeout(1500);
      await shot(cp, run, 'chain-g13-02-write-attempt-result');
      out.g13.errorVisible = /contractor-not-active/.test(cp.url()) || /not active|suspended/i.test(await cp.innerText('body'));
    }
    out.g13.consentAfterSuspended = sysq(`select count(*) from electronic_consent_records where contractor_id='${subject.id}';`)[0];
  } catch (probeErr) {
    g13ProbeError = String(probeErr && probeErr.message || probeErr).slice(0, 300);
    out.g13.probeError = g13ProbeError;
  } finally {
    let restorationError = null;
    try {
      psql(`begin; select set_config('app.actor_type','system',true); update contractors set status='active' where id=${sqlLiteral(subject.id)}; commit;`);
    } catch (re) {
      restorationError = String(re && re.message || re).slice(0, 300);
    }
    out.g13.restorationError = restorationError;
    out.g13.restorationSqlObject = 'contractors.status direct fixture arrangement reversal';
    let statusAfter = '';
    try { statusAfter = (sysq(`select status from contractors where id='${subject.id}';`)[0] || '').trim(); } catch {}
    out.g13.statusRestored = statusAfter;
    out.g13.restored = restorationError === null && statusAfter === 'active';
    if (out.g13.restored) g13RestoreNeeded = false;
  }
  console.log('G13 probes done:', JSON.stringify(out.g13));
  if (out.g13.restored !== true) {
    out.disposition = 'inconclusive';
    out.inconclusiveReason = 'G13 restoration failed - contractor not restored to active; probe results unreliable and downstream state corrupted';
    writeResult(run, { ...out, partial: true }, 'restoration-failure');
    throw new Error('G13 restoration FAILED - run disposition inconclusive: ' + (out.g13.restorationError || 'status readback ' + out.g13.statusRestored));
  }
  if (g13ProbeError) {
    out.disposition = 'inconclusive';
    out.inconclusiveReason = 'G13 probe region threw before completing write-gate observations (restoration succeeded): ' + g13ProbeError;
    writeResult(run, { ...out, partial: true }, 'probe-error');
    throw new Error('G13 probe error - run disposition inconclusive: ' + g13ProbeError);
  }
  if (out.g13 && out.g13.consentFormPresent === false) {
    // fail-closed arrangement semantics (atlas G13 adjudication input 2026-12-20):
    // a conditional measurement that no-ops is the vacuity defect class in arrangement
    // form. Form-absent at suspension means the subject has no live write surface —
    // the suspended-write denial control is unmeasurable and the run must not emit
    // a skipped measurement as evidence. Arrangement correction: suspend mid-signing.
    out.disposition = 'inconclusive';
    out.inconclusiveReason = 'G13 arrangement violation: consent form absent at suspension — subject has no live write surface (signing-complete or pre-form state); suspended-write denial control unmeasurable. Arrangement must suspend a subject mid-signing.';
    writeResult(run, { ...out, partial: true }, 'arrangement-failure');
    throw new Error('G13 arrangement failure - run disposition inconclusive: consent form absent at suspension');
  }
  await cp.goto(`${c.baseUrl}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await cp.waitForTimeout(1200);
}
writeResult(run, { ...out, partial: true }, 'partial');

// ---- G06 negative path probe: no-consent progression attempt must not mutate ----
// before any consent exists: inventory the contractor portal progression surface and
// attempt owner-side envelope preparation. machine capture only — the transformer derives.
out.g06negative = {};
if (mode === 'complete') {
  // contractor surface inventory pre-consent
  const preConsentSurface = await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    return {
      recipientForms: forms.filter(x => x.querySelector('input[name=signatureEnvelopeRecipientId]')).length,
      consentForms: forms.filter(x => x.querySelector('input[name=typedLegalName]')).length,
      totalForms: forms.length
    };
  });
  out.g06negative.preConsentSurface = preConsentSurface;
  // owner-side envelope preparation attempt pre-consent (mutation probe)
  const negOwner = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  await loginOwner(negOwner);
  await negOwner.goto(`${c.baseUrl}/legal-workflows/${WF0}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await negOwner.waitForTimeout(1500);
  out.g06negative.envelopesBefore = sysq(`select count(*) from signature_envelopes where workflow_instance_id='${WF0}';`)[0];
  const negPrepPresent = await negOwner.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => x.querySelector('input[name=syntheticReadinessAcknowledgment]')) || forms.find(x => x.querySelector('input[name=workflowInstanceId]'));
    if (!f) return false;
    const box = f.querySelector('input[type=checkbox]');
    if (box && !box.checked) box.click();
    return true;
  });
  out.g06negative.prepFormPresentPreConsent = negPrepPresent;
  if (negPrepPresent) {
    const bn = await negOwner.innerText('body');
    await negOwner.evaluate(() => {
      const forms = [...document.querySelectorAll('form')];
      (forms.find(x => x.querySelector('input[name=syntheticReadinessAcknowledgment]')) || forms.find(x => x.querySelector('input[name=workflowInstanceId]'))).requestSubmit();
    });
    await waitBodyChange(negOwner, bn, 90000);
    await negOwner.waitForTimeout(2000);
  }
  const negBody = await negOwner.innerText('body');
  out.g06negative.blockedOrErrorVisiblePreConsent = /blocked|consent|required|cannot|not available|error/i.test(negBody);
  out.g06negative.envelopesAfter = sysq(`select count(*) from signature_envelopes where workflow_instance_id='${WF0}';`)[0];
  out.g06negative.sessionsAfterPreConsent = sysq(`select count(*) from embedded_signing_sessions s join signature_envelope_recipients r on r.id=s.signature_envelope_recipient_id join signature_envelopes e on e.id=r.signature_envelope_id where e.workflow_instance_id='${WF0}';`)[0] || '0';
  console.log('G06 negative probe:', JSON.stringify(out.g06negative));
  await negOwner.close();
  // restore portal surface state for the positive path
  await cp.goto(`${c.baseUrl}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await cp.waitForTimeout(1200);
}

// ---- consent submission (active contractor) ----
const consentInput = await cp.$('input[name=typedLegalName]');
out.consentFormPresent = !!consentInput;
if (consentInput) {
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
out.consentRecord = sysq(`select consent_type, action from electronic_consent_records where contractor_id='${subject.id}' order by created_at desc limit 1;`)[0] || 'NONE';
console.log('consent:', out.consentRecord);

// ---- owner prepares signing envelope ----
const WF = out.workflowId;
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
out.prepFormPresent = prepPresent;
if (prepPresent) {
  const bp = await op.innerText('body');
  await op.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    (forms.find(x => x.querySelector('input[name=syntheticReadinessAcknowledgment]')) || forms.find(x => x.querySelector('input[name=workflowInstanceId]'))).requestSubmit();
  });
  await waitBodyChange(op, bp, 90000);
  await op.waitForTimeout(2000);
}
out.envelopeRows = sysq(`select id, status from signature_envelopes where workflow_instance_id='${WF}' order by created_at asc;`);
if (out.envelopeRows.length !== 1) throw new Error(`expected exactly one envelope for fresh workflow, got ${out.envelopeRows.length} - ambiguous selection refused`);
const envId = (out.envelopeRows[0] || '').split('|')[0];
assertUuid(envId, 'envelopeId');
out.envelopeId = envId;
console.log('envelope:', envId, JSON.stringify(out.envelopeRows));
if (!envId) throw new Error('envelope preparation produced no envelope');
// ---- G07 machine capture: package contents exactness + internal-only absence ----
out.envelopeDocumentCount = sysq(`select count(*) from signature_envelope_documents where signature_envelope_id='${envId}';`)[0];
out.internalOnlyEnvelopeRows = sysq(`select count(*) from signature_envelope_documents sed join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id where sed.signature_envelope_id='${envId}' and rdi.requirement_status='internal_only';`)[0];
out.internalOnlyAbsent = out.internalOnlyEnvelopeRows === '0';
out.envelopeDocumentTypes = sysq(`select rdi.requirement_status, count(*) from signature_envelope_documents sed join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id where sed.signature_envelope_id='${envId}' group by rdi.requirement_status order by rdi.requirement_status;`);
console.log('envelope docs:', out.envelopeDocumentCount, 'internal-only rows:', out.internalOnlyEnvelopeRows);

writeResult(run, { ...out, partial: true }, 'partial');

// ---- contractor intent submission ----
await cp.goto(`${c.baseUrl}/portal/agreements`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1200);
await shot(cp, run, 'chain-02-portal-with-package');
// resolve the contractor recipient id for THIS envelope so the correct package form is targeted
out.contractorRecipientId = (sysq(`select id from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor' limit 1;`)[0] || '').trim();
console.log('contractor recipient:', out.contractorRecipientId);
await cp.evaluate((rid) => { window.__uatRecipientId = rid; }, out.contractorRecipientId);
out.intentFormPresent = await cp.evaluate((legal) => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => { const h = x.querySelector('input[name=signatureEnvelopeRecipientId]'); return h && h.value === window.__uatRecipientId; }) || forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]') || x.querySelector('input[name=signatureEnvelopeId]') || x.querySelector('input[name=envelopeId]'));
  if (!f) return false;
  const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const nm = f.querySelector('input[name=typedLegalName]');
  if (nm) setVal(nm, legal);
  for (const box of f.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
  return true;
}, subject.legalName);
if (out.intentFormPresent) {
  const bi = await cp.innerText('body');
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const f = forms.find(x => { const h = x.querySelector('input[name=signatureEnvelopeRecipientId]'); return h && h.value === window.__uatRecipientId; }) || forms.find(x => x.querySelector('input[name=signatureEnvelopeRecipientId]') || x.querySelector('input[name=signatureEnvelopeId]') || x.querySelector('input[name=envelopeId]'));
    f.requestSubmit();
  });
  await waitBodyChange(cp, bi, 60000);
  await cp.waitForTimeout(2000);
}
out.afterIntentUrl = cp.url();

// navigate to contractor ceremony session if not already there
if (!/\/sign\//.test(cp.url())) {
  const sess = sysq(`select id from embedded_signing_sessions where signature_envelope_recipient_id in (select id from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor') order by created_at desc limit 1;`)[0];
  out.contractorSessionId = (sess || '').trim();
  if (out.contractorSessionId) await cp.goto(`${c.baseUrl}/portal/agreements/sign/${out.contractorSessionId}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
} else {
  out.contractorSessionId = cp.url().match(/sign\/([0-9a-f-]{36})/)?.[1] || '';
}
await cp.waitForTimeout(1500);
await shot(cp, run, 'chain-03-ceremony');
writeResult(run, { ...out, partial: true }, 'partial');
// ---- G07 negative probe: wrong contractor must be denied the signing session ----
out.wrongContractorProbe = {};
if (out.contractorSessionId && mode === 'complete') {
  const others = discoverPortalContractor().filter(x => x.id !== subject.id);
  if (!others.length) {
    out.wrongContractorProbe.attempted = false;
    out.wrongContractorProbe.skipReason = 'no second portal contractor discoverable in seed';
  } else {
    const wrong = others[0];
    out.wrongContractorProbe.attempted = true;
    out.wrongContractorProbe.wrongContractorId = wrong.id;
    const wctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
    const wp = await wctx.newPage();
    let probeError = null;
    try {
      await loginContractor(wp, wrong.email);
      await wp.goto(`${c.baseUrl}/portal/agreements/sign/${out.contractorSessionId}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await wp.waitForTimeout(2000);
      const wbody = await wp.innerText('body');
      out.wrongContractorProbe.finalUrl = wp.url();
      out.wrongContractorProbe.deniedVisible = /not found|denied|unauthorized|forbidden|not authorized|no access|error/i.test(wbody) || !/signatureIntent/.test(wbody);
      out.wrongContractorProbe.signingSurfacePresent = !!(await wp.$('input[name=signatureIntent]'));
      await shot(wp, run, 'chain-g07-wrong-contractor-attempt');
    } catch (e) {
      probeError = String(e && e.message || e).slice(0, 200);
      out.wrongContractorProbe.probeError = probeError;
    }
    out.wrongContractorProbe.recipientRowsForWrongContractor = sysq(`select count(*) from signature_envelope_recipients where signature_envelope_id='${envId}' and email=${sqlLiteral(wrong.email)};`)[0] || '0';
    await wctx.close().catch(() => {});
    console.log('wrong-contractor probe:', JSON.stringify(out.wrongContractorProbe));
  }
}
console.log('at ceremony, mode:', mode);

if (mode === 'complete' || mode === 'suspend-then-consent') {
  // ---- G08/G09: complete signing ceremony ----
  out.signing = {};
  const signFormPresent = !!(await cp.$('input[name=signatureIntent]'));
  out.signing.formPresent = signFormPresent;
  // ---- G08 negative probe: omitted required checkbox must fail controlled (no mutation) ----
  out.omittedCheckboxProbe = {};
  if (signFormPresent) {
    const recipientStatusBefore = (sysq(`select status from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor';`)[0] || '').trim();
    await cp.evaluate((legal) => {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
      const form = document.querySelector('input[name=signatureIntent]').closest('form');
      const nameInput = form.querySelector('input[name=typedLegalName]');
      if (nameInput) setVal(nameInput, legal);
      // check signatureIntent but DELIBERATELY leave identityAssertion unchecked
      const intentBox = form.querySelector('input[name=signatureIntent]');
      if (intentBox && !intentBox.checked) intentBox.click();
      form.noValidate = true; // bypass client-side html validation to test server-controlled validation
    }, subject.legalName);
    const beforeOmit = await cp.innerText('body');
    await cp.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
    await waitBodyChange(cp, beforeOmit, 60000);
    await cp.waitForTimeout(2000);
    await shot(cp, run, 'chain-g08-omitted-checkbox-result');
    const omitBody = await cp.innerText('body');
    out.omittedCheckboxProbe.crash = /application error|server error|500/i.test(omitBody.slice(0, 400));
    out.omittedCheckboxProbe.validationVisible = /identity|required|must|checkbox|confirm|attest/i.test(omitBody);
    out.omittedCheckboxProbe.recipientStatusAfter = (sysq(`select status from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor';`)[0] || '').trim();
    out.omittedCheckboxProbe.recipientStatusBefore = recipientStatusBefore;
    out.omittedCheckboxProbe.signatureEventRows = sysq(`select count(*) from legal_workflow_events where workflow_instance_id='${WF}' and event_type like '%sign%';`)[0] || '0';
    out.omittedCheckboxControlled = out.omittedCheckboxProbe.crash === false
      && out.omittedCheckboxProbe.recipientStatusAfter === recipientStatusBefore
      && out.omittedCheckboxProbe.recipientStatusAfter !== 'signed';
    console.log('omitted-checkbox probe:', JSON.stringify(out.omittedCheckboxProbe));
    // restore pristine ceremony surface for the positive path
    if (!/\/sign\//.test(cp.url()) || out.omittedCheckboxProbe.crash) {
      await cp.goto(`${c.baseUrl}/portal/agreements/sign/${out.contractorSessionId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
      await cp.waitForTimeout(1500);
    } else {
      await cp.reload({ waitUntil: 'domcontentloaded' }).catch(() => {});
      await cp.waitForTimeout(1200);
    }
  }
  if (signFormPresent) {
    await cp.evaluate((legal) => {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
      const form = document.querySelector('input[name=signatureIntent]').closest('form');
      const nameInput = form.querySelector('input[name=typedLegalName]');
      if (nameInput) setVal(nameInput, legal);
      for (const name of ['signatureIntent', 'identityAssertion']) {
        const box = form.querySelector(`input[name=${name}]`);
        if (box && !box.checked) box.click();
      }
    }, subject.legalName);
    const beforeSign = await cp.innerText('body');
    await cp.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
    await waitBodyChange(cp, beforeSign, 90000);
    await cp.waitForTimeout(2500);
    await shot(cp, run, 'chain-04-signed');
    out.signing.afterUrl = cp.url();
  }
  out.signing.contractorStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='contractor';`)[0];
  out.signing.envelopeStatus = sysq(`select status from signature_envelopes where id='${envId}';`)[0];
  out.signing.recipientsFinal = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${envId}';`);
  out.signing.certHashPresent = sysq(`select completion_certificate_hash is not null from signature_envelopes where id='${envId}';`)[0];
  out.signing.blockedAfter = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
  out.signing.executedDocs = sysq(`select count(*) from executed_legal_documents where workflow_instance_id='${WF}';`)[0] || 'n/a';
  // ---- G09: carrier countersign as owner ----
  out.countersign = {};
  const cop = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
  await loginOwner(cop);
  await cop.goto(`${c.baseUrl}/legal-workflows/${WF}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await cop.waitForTimeout(1500);
  await shot(cop, run, 'chain-07-before-countersign');
  const ownerName = (sysq(`select full_name from users where email='${c.ownerEmail}' limit 1;`)[0] || 'Owner').trim();
  const hasCountersign = await cop.$('form input[name=signatureEnvelopeRecipientId]');
  out.countersign.formPresent = !!hasCountersign;
  if (hasCountersign) {
    await cop.evaluate((nm) => {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
      const input = document.querySelector('form input[name=signatureEnvelopeRecipientId]');
      const form = input.closest('form');
      const nameInput = form.querySelector('input[name=typedLegalName]');
      if (nameInput) setVal(nameInput, nm);
      for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
    }, ownerName);
    const beforeCs = await cop.innerText('body');
    await cop.evaluate(() => {
      const input = document.querySelector('form input[name=signatureEnvelopeRecipientId]');
      input.closest('form').requestSubmit();
    });
    await waitBodyChange(cop, beforeCs, 90000);
    await cop.waitForTimeout(2500);
  }
  // step 2: complete management synthetic signing (embedded session completion form)
  const hasComplete = await cop.$('input[name=embeddedSigningSessionId]');
  out.countersign.completionFormPresent = !!hasComplete;
  if (hasComplete) {
    await cop.evaluate((nm) => {
      const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
      const form = document.querySelector('input[name=embeddedSigningSessionId]').closest('form');
      const nameInput = form.querySelector('input[name=typedLegalName]');
      if (nameInput) setVal(nameInput, nm);
      for (const box of form.querySelectorAll('input[type=checkbox]')) { if (!box.checked) box.click(); }
    }, ownerName);
    const beforeComplete = await cop.innerText('body');
    await cop.evaluate(() => {
      document.querySelector('input[name=embeddedSigningSessionId]').closest('form').requestSubmit();
    });
    await waitBodyChange(cop, beforeComplete, 90000);
    await cop.waitForTimeout(2500);
  }
  await shot(cop, run, 'chain-08-after-countersign');
  // final state verification
  out.signing.carrierStatus = sysq(`select status from signature_envelope_recipients where signature_envelope_id='${envId}' and recipient_role='carrier';`)[0];
  out.signing.envelopeStatusFinal = sysq(`select status from signature_envelopes where id='${envId}';`)[0];
  out.signing.recipientsFinal = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${envId}';`);
  out.signing.certHashPresent = sysq(`select completion_certificate_hash is not null from signature_envelopes where id='${envId}';`)[0];
  out.signing.blockedAfter = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
  out.signing.executedDocs = sysq(`select count(*) from executed_legal_documents where workflow_instance_id='${WF}';`)[0];
  console.log('signing result:', JSON.stringify(out.signing));
} else if (mode === 'decline') {
  // ---- G10: negative short decline then valid decline ----
  out.decline = {};
  out.decline.formPresent = await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    return forms.some(x => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
  });
  if (out.decline.formPresent) {
    // negative first: short reason (documented UX finding class: page may crash with server error)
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
    await shot(cp, run, 'chain-05-short-decline-result');
    out.decline.envelopeAfterShort = sysq(`select status from signature_envelopes where id='${envId}';`)[0];
    out.decline.shortCrash = /error|500/i.test((await cp.innerText('body')).slice(0, 300));
    // navigate fresh for valid decline if the page crashed
    if (!/\/sign\//.test(cp.url()) || out.decline.shortCrash) {
      await cp.goto(`${c.baseUrl}/portal/agreements/sign/${out.contractorSessionId}`, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
      await cp.waitForTimeout(1500);
    }
    // valid decline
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
    await shot(cp, run, 'chain-06-after-valid-decline');
  }
  out.decline.envelopeFinal = sysq(`select status from signature_envelopes where id='${envId}';`)[0];
  out.decline.recipientsFinal = sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${envId}';`);
  out.decline.sessionsFinal = sysq(`select status, count(*) from embedded_signing_sessions group by status;`);
  out.decline.blockedAfter = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id='${WF}';`)[0];
  out.decline.workflowEvents = sysq(`select event_type from legal_workflow_events where workflow_instance_id='${WF}' and event_type like '%declin%' order by created_at;`);
  console.log('decline result:', JSON.stringify({ env: out.decline.envelopeFinal, recip: out.decline.recipientsFinal }));
}

// final restoration backstop: never leave a suspended fixture behind on throw-free early paths
if (g13RestoreNeeded) {
  psql(`begin; select set_config('app.actor_type','system',true); update contractors set status='active' where id=${sqlLiteral(subject.id)}; commit;`);
  out.g13 = out.g13 || {};
  out.g13.statusRestoredLate = sysq(`select status from contractors where id='${subject.id}';`)[0];
}
out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('CHAIN-DONE mode=' + mode + ' output=' + rec.fileName + ' sha256=' + rec.sha256.slice(0, 16));
await b.close();
