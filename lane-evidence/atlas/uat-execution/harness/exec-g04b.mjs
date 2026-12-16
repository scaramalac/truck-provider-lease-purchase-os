// UAT-G04 continuation — locked state, idempotent regeneration, artifact integrity, workflow linkage.
import { browser, loginOwner, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const cid = 'e0738f1c-3322-4668-a7dd-419ea72b3806';
const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  let raw;
  try { raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`); } catch (e) { return ['QUERY-ERROR']; }
  return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
}
const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(page);
await page.goto(`${BASE}/lease-agreements/${cid}/prepare`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await shot(page, 'g04-07-prepare-after-generation');
const body = await page.innerText('body');
out.g04b = {};
out.g04b.lockedBanner = /locked because a package has been generated/i.test(body);
out.g04b.immutableLanguage = /immutable/i.test(body);
out.g04b.notForSignatureLanguage = /not for signature|non-executable|execution blocked/i.test(body);
out.g04b.lockedInDb = sysq(`select locked_at is not null from contract_transaction_inputs where contract_instance_id='${cid}';`)[0];
out.g04b.hashIntegrity = sysq(`select count(*), count(*) filter (where html_sha256 is not null and docx_sha256 is not null and pdf_sha256 is not null), count(distinct html_sha256) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
out.g04b.generatedSlugs = sysq(`select slug from contract_generated_documents where contract_instance_id='${cid}' order by document_identifier;`);
out.g04b.internalOnlyInCatalog = sysq(`select count(*) from legal_document_manifest_entries where organization_id='${ORG}' and required_status='internal_only';`)[0] || 'n/a';
out.g04b.beforeRegen = sysq(`select count(*) from contract_package_assemblies where contract_instance_id='${cid}';`)[0];

// idempotent re-generation via the assemble form
const before = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const asm = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  if (asm) asm.requestSubmit();
});
await waitBodyChange(page, before, 60000);
await page.waitForTimeout(2500);
await shot(page, 'g04-08-after-duplicate-regen');
out.g04b.afterRegenAssemblies = sysq(`select count(*) from contract_package_assemblies where contract_instance_id='${cid}';`)[0];
out.g04b.afterRegenDocs = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${cid}';`)[0];

// workflow linkage: checklist rows for generated documents
out.g04b.workflowLinkage = sysq(`select me.document_identifier, rdi.requirement_status, rdi.state, rdi.execution_blocked, rdi.generated_document_id is not null from legal_required_document_instances rdi join legal_workflow_instances wi on wi.id=rdi.workflow_instance_id join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id where wi.organization_id='${ORG}' and wi.contract_instance_id='${cid}' order by me.document_identifier limit 60;`);
out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g04b.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 3500));
await b.close();
