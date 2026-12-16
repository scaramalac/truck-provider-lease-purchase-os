// Supplementary probe: contractor portal surface as CONTRACTOR (for EG-36 evidence)
import { browser, loginContractor, shot, BASE } from './harness.mjs';
import fs from 'node:fs';
const out = {};
const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginContractor(page, 'synthetic.performance.contractor1@example.invalid');
for (const surface of ['/portal', '/portal/agreements', '/portal/settlements']) {
  try {
    await page.goto(`${BASE}${surface}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(1200);
    await shot(page, `eg-probe_contractor${surface.replace(/\//g, '_')}`);
    const t = await page.innerText('body');
    out[surface] = {
      hasSyntheticLanguage: /synthetic/i.test(t),
      hasBlockedOrUnavailable: /blocked|unavailable|not authorized|pending|approval/i.test(t),
      excerpt: t.slice(0, 300)
    };
  } catch (e) { out[surface] = { error: String(e).slice(0, 150) }; }
  console.log('probed', surface);
}
fs.writeFileSync('scratch/uat/eg-contractor-probes.json', JSON.stringify(out, null, 2));
console.log('CONTRACTOR-PROBES-DONE');
await b.close();
