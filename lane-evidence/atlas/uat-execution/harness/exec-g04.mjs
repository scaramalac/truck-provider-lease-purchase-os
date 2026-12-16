// UAT-G04 driver — transaction package generation remains non-executable.
import { browser, loginOwner, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
function sysq(sql) {
  const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
  return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
}

const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(page);

// step 1: open /lease-agreements, create a fresh synthetic draft through the UI
const REUSE = process.env.REUSE_CID || '';
if (REUSE) {
  await page.goto(`${BASE}/lease-agreements/${REUSE}/prepare`, { waitUntil: 'domcontentloaded', timeout: 30000 });
}
await page.goto(REUSE ? `${BASE}/lease-agreements/${REUSE}/prepare` : `${BASE}/lease-agreements`, { waitUntil: 'domcontentloaded', timeout: 30000 });
await shot(page, 'g04-01-generation-workspace');
out.g04 = {};
let landedUrl = page.url();
if (!REUSE) {
  const contractorSel = await page.$('select[name=contractorId]');
  const programSel = await page.$('select[name=programCode]');
  out.g04.createFormPresent = !!(contractorSel && programSel);
  if (!contractorSel) throw new Error('create-draft form missing');
  const optCount = await contractorSel.$$eval('option', os => os.length);
  await contractorSel.selectOption({ index: Math.min(3, optCount - 1) });
  await programSel.selectOption({ index: 1 });
  const beforeBody = await page.innerText('body');
  await page.click('form button[type=submit]');
  await waitBodyChange(page, beforeBody, 20000);
  await page.waitForTimeout(1500);
  landedUrl = page.url();
} else {
  out.g04.createFormPresent = 'reused existing draft ' + REUSE;
}
out.g04.afterCreateUrl = landedUrl;
const m = landedUrl.match(/lease-agreements\/([0-9a-f-]{36})\/prepare/);
out.g04.contractInstanceId = m ? m[1] : null;
if (!out.g04.contractInstanceId) {
  await shot(page, 'g04-fail-no-redirect');
  out.g04.createFailure = 'no redirect to prepare page; url=' + landedUrl;
} else {
  const cid = out.g04.contractInstanceId;
  await shot(page, 'g04-02-prepare-page');
  // step 2: snapshots captured at draft creation
  out.g04.snapshotCount = sysq(`select count(*) from contract_template_version_snapshots where contract_instance_id='${cid}';`)[0];
  const bodyNow = await page.innerText('body');
  out.g04.preparePageHasBlockedLanguage = /execution blocked/i.test(bodyNow);
  out.g04.preparePageHasSyntheticPill = /Synthetic preparation only/.test(bodyNow);

  // step 3: negative test — blank a required field with client-side required removed, submit, expect server validation failure
  await page.evaluate(() => {
    const f = document.querySelector('input[name=carrierLegalName]');
    if (f) { f.removeAttribute('required'); f.value = ''; }
  });
  const before3 = await page.innerText('body');
  // submit the transaction-input form (first form with saveContractTransactionInputAction — identified by hidden contractInstanceId + many fields)
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const txForm = forms.find(f => f.querySelector('input[name=carrierLegalName]'));
    if (txForm) { txForm.noValidate = true; txForm.requestSubmit(); }
  });
  await waitBodyChange(page, before3, 20000);
  await page.waitForTimeout(1200);
  await shot(page, 'g04-03-blank-field-validation');
  const errBody = await page.innerText('body');
  out.g04.blankFieldTest = {
    errorShown: /error=/i.test(page.url()) || /required|invalid|missing/i.test(errBody.slice(0, 4000)),
    url: page.url(),
  };
  out.g04.inputRowCountAfterBlank = sysq(`select count(*) from contract_transaction_inputs where contract_instance_id='${cid}';`)[0];

  // step 4: restore valid value and fill any empty required selects, then save
  await page.fill('input[name=carrierLegalName]', 'Truck Provider LLC').catch(() => {});
  await page.evaluate(() => {
    const box = document.querySelector('input[name=lessorIndependenceConfirmed]');
    if (box && !box.checked) box.click();
  });
  await page.evaluate(() => {
    for (const sel of [...document.querySelectorAll('select[required]')]) {
      if (!sel.value) {
        const opt = [...sel.options].find(o => o.value);
        if (opt) sel.value = opt.value;
      }
    }
  });
  const before4 = await page.innerText('body');
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const txForm = forms.find(f => f.querySelector('input[name=carrierLegalName]'));
    if (txForm) txForm.requestSubmit();
  });
  await waitBodyChange(page, before4, 20000);
  await page.waitForTimeout(1200);
  await shot(page, 'g04-04-after-valid-save');
  out.g04.saveUrl = page.url();
  out.g04.savedParam = /saved=1/.test(page.url());
  out.g04.inputRow = sysq(`select payload_hash, locked_at is not null from contract_transaction_inputs where contract_instance_id='${cid}';`)[0] || 'NONE';

  // step 5: generate the package
  const genBtn = await page.$('button:has-text("Generate"), button[type=submit]:has-text("generate")');
  // find assemble form button more robustly
  const assembleExists = await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    return forms.some(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  });
  out.g04.assembleFormPresent = assembleExists || !!genBtn;
  const before5 = await page.innerText('body');
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const asm = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
    if (asm) asm.requestSubmit();
  });
  await waitBodyChange(page, before5, 60000);
  await page.waitForTimeout(2500);
  await shot(page, 'g04-05-after-generate');
  out.g04.generatedCount = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
  out.g04.lockedAfterGenerate = sysq(`select locked_at is not null from contract_transaction_inputs where contract_instance_id='${cid}';`)[0];
  out.g04.generatedState = sysq(`select count(*), count(distinct html_sha256), count(*) filter (where html_sha256 is not null and docx_sha256 is not null and pdf_sha256 is not null) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
  out.g04.assemblies = sysq(`select id, manifest_sha256, manifest->>'document_count' from contract_package_assemblies where contract_instance_id='${cid}' order by created_at;`).slice(0, 5);

  // step 6: idempotent re-generation
  const before6 = await page.innerText('body');
  await page.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    const asm = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
    if (asm) asm.requestSubmit();
  });
  await waitBodyChange(page, before6, 60000);
  await page.waitForTimeout(2500);
  await shot(page, 'g04-06-after-regenerate');
  out.g04.assembliesAfterRegen = sysq(`select count(*) from contract_package_assemblies where contract_instance_id='${cid}';`)[0];
  out.g04.generatedCountAfterRegen = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
}
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g04.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 4000));
await b.close();
