// Batch driver: one login, executes G04-continuation + G05 in a single browser session.
import { browser, loginOwner, ownerContext, psql, shot, BASE, waitBodyChange } from './harness.mjs';
import fs from 'node:fs';

const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
const cid = 'e0738f1c-3322-4668-a7dd-419ea72b3806';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  try {
    const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
    return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  } catch (e) { return ['QUERY-ERROR']; }
}
const b = await browser();
const { ctx, firstPage: page, fresh } = await ownerContext(b);
console.log('context ready, fresh login:', fresh);

// ---- G04 continuation ----
out.g04b = {};
await page.goto(`${BASE}/lease-agreements/${cid}/prepare`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await shot(page, 'g04-07-prepare-after-generation');
const body = await page.innerText('body');
out.g04b.lockedBanner = /locked because a package has been generated/i.test(body);
out.g04b.immutableLanguage = /immutable/i.test(body);
out.g04b.notForSignatureLanguage = /not for signature|non-executable|execution blocked/i.test(body);
out.g04b.unresolvedReportVisible = /Unresolved field report/i.test(body);
out.g04b.lockedInDb = sysq(`select locked_at is not null from contract_transaction_inputs where contract_instance_id='${cid}';`)[0];
out.g04b.hashIntegrity = sysq(`select count(*), count(*) filter (where html_sha256 is not null and docx_sha256 is not null and pdf_sha256 is not null), count(distinct html_sha256) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
out.g04b.generatedSlugs = sysq(`select slug from contract_generated_documents where contract_instance_id='${cid}' order by document_identifier;`);
out.g04b.internalOnlyCount = sysq(`select count(*) from legal_document_manifest_entries where organization_id='${ORG}' and required_status='internal_only';`)[0];
out.g04b.beforeRegen = sysq(`select count(*) from contract_package_assemblies where contract_instance_id='${cid}';`)[0];
console.log('g04b state captured, attempting idempotent regen');
const before = await page.innerText('body');
await page.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const asm = forms.find(f => f.querySelector('input[name=contractInstanceId]') && !f.querySelector('input[name=carrierLegalName]'));
  if (asm) asm.requestSubmit();
});
await waitBodyChange(page, before, 90000);
await page.waitForTimeout(2500);
await shot(page, 'g04-08-after-duplicate-regen');
out.g04b.afterRegenAssemblies = sysq(`select count(*) from contract_package_assemblies where contract_instance_id='${cid}';`)[0];
out.g04b.afterRegenDocs = sysq(`select count(*) from contract_generated_documents where contract_instance_id='${cid}';`)[0];
out.g04b.workflowLinkage = sysq(`select me.document_identifier, rdi.requirement_status, rdi.state, rdi.execution_blocked, rdi.generated_document_id is not null from legal_required_document_instances rdi join legal_workflow_instances wi on wi.id=rdi.workflow_instance_id join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id where wi.organization_id='${ORG}' and wi.contract_instance_id='${cid}' order by me.document_identifier limit 60;`);
console.log('g04b complete');

// ---- G05 ----
out.g05 = {};
await page.goto(`${BASE}/legal-documents`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await shot(page, 'g05-01-legal-documents');
const lbody = await page.innerText('body');
out.g05.pageHasBlockedLanguage = /execution blocked|blocked_not_approved|not approved/i.test(lbody);
const hrefs = await page.$$eval('a[href]', els => els.map(e => e.getAttribute('href')));
const tplHref = hrefs.find(h => h && /^\/legal-documents\/[0-9a-f-]{36}/.test(h));
out.g05.templateHref = tplHref || null;
if (tplHref) {
  await page.goto(`${BASE}${tplHref}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await shot(page, 'g05-02-template-detail');
  const tplBody = await page.innerText('body');
  out.g05.templatePageExcerpt = tplBody.slice(0, 2500);
  out.g05.templateBoundary = {
    counselReview: /counsel/i.test(tplBody),
    notApproved: /not approved|execution blocked|blocked/i.test(tplBody),
    synthetic: /synthetic/i.test(tplBody),
  };
}
out.g05.reviewTables = sysq(`select table_name from information_schema.tables where table_name like '%review%' or table_name like '%approval%' or table_name like '%decision%' order by 1;`);
out.g05.blockedCounts = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where organization_id='${ORG}';`)[0];
out.g05.rowsWithEmptyExceptions = sysq(`select count(*) from legal_required_document_instances where organization_id='${ORG}' and (blocking_exceptions is null or blocking_exceptions::text in ('[]','{}',''));`)[0];
out.g05.manifestApprovalStates = sysq(`select approval_status, count(*) from legal_document_manifest_entries where organization_id='${ORG}' group by 1 order by 1;`);
out.g05.blockingEffects = sysq(`select execution_blocking_effect, count(*) from legal_document_manifest_entries where organization_id='${ORG}' group by 1 order by 1;`);
console.log('g05 complete');

out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-batch1.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 5000));
await b.close();
