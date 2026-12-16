// UAT-G05 — approval records do not silently lift execution blockers (read-only evidence path).
import { browser, loginOwner, psql, shot, BASE } from './harness.mjs';
import fs from 'node:fs';

const ORG = 'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f';
const out = { commit: fs.readFileSync('scratch/uat-commit.txt', 'utf8').trim(), started: new Date().toISOString(), scripts: {} };
function sysq(sql) {
  try {
    const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
    return raw.split('\n').filter(l => !['BEGIN','system'].includes(l.trim()) && l.trim() !== '' && !l.startsWith('set_config'));
  } catch (e) { return ['QUERY-ERROR']; }
}
const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(page);
out.g05 = {};

// step 1: legal documents registry page
await page.goto(`${BASE}/legal-documents`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await shot(page, 'g05-01-legal-documents');
const body = await page.innerText('body');
out.g05.pageHasBlockedLanguage = /execution blocked|blocked_not_approved|not approved/i.test(body);

// pick first template link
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

// step 2/3: existing approval/decision records as read-only evidence + blocker persistence
out.g05.approvalRecords = sysq(`select count(*) from legal_document_review_decisions where organization_id='${ORG}';`)[0];
const tables = sysq(`select table_name from information_schema.tables where table_name like '%review%' or table_name like '%approval%' or table_name like '%decision%' order by 1;`);
out.g05.reviewTables = tables;
// canonical blocker-persistence check: every checklist row still execution_blocked despite any decisions
out.g05.blockedCounts = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where organization_id='${ORG}';`)[0];
// per-row blocking exceptions non-empty
out.g05.rowsWithEmptyExceptions = sysq(`select count(*) from legal_required_document_instances where organization_id='${ORG}' and (blocking_exceptions is null or blocking_exceptions::text in ('[]','{}',''));`)[0];
// approval_status distribution in manifest — nothing production-approved
out.g05.manifestApprovalStates = sysq(`select approval_status, count(*) from legal_document_manifest_entries where organization_id='${ORG}' group by 1 order by 1;`);
// execution blocking effects distribution
out.g05.blockingEffects = sysq(`select execution_blocking_effect, count(*) from legal_document_manifest_entries where organization_id='${ORG}' group by 1 order by 1;`);

out.finished = new Date().toISOString();
fs.writeFileSync('scratch/uat/out-g05.json', JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2).slice(0, 4000));
await b.close();
