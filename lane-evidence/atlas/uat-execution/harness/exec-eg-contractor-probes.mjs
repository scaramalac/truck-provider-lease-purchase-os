// Supplementary probe: contractor portal surface as CONTRACTOR (for EG-36 evidence) - harness2 port.
// Read-only navigation probes; no submissions, therefore mutating:false (facts still recorded).
import { browser, loginContractor, shot, beginUatRun, writeResult, discoverPortalContractor } from './harness2.mjs';

const run = await beginUatRun({ name: 'uat-eg-contractor-probes', mutating: false });
const out = { started: new Date().toISOString() };

// semantic subject selection: configured contractor email, verified discoverable as a portal contractor
const portalContractors = discoverPortalContractor();
const subject = portalContractors.find(c => c.email === run.config.contractorEmail) || portalContractors[0];
out.subject = { email: subject.email, legalName: subject.legalName, selectionBasis: subject.email === run.config.contractorEmail ? 'configured-contractor-email' : 'first-discoverable-portal-contractor' };

const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginContractor(page, subject.email);
for (const surface of ['/portal', '/portal/agreements', '/portal/settlements']) {
  try {
    await page.goto(`${run.baseUrl}${surface}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    await shot(page, run, `eg-probe_contractor${surface.replace(/\//g, '_')}`);
    const t = await page.innerText('body');
    out[surface] = {
      hasSyntheticLanguage: /synthetic/i.test(t),
      hasBlockedOrUnavailable: /blocked|unavailable|not authorized|pending|approval/i.test(t),
      excerpt: t.slice(0, 300)
    };
  } catch (e) { out[surface] = { error: String(e).slice(0, 150) }; }
  console.log('probed', surface);
}
out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('CONTRACTOR-PROBES-DONE', rec.fileName);
await b.close();
