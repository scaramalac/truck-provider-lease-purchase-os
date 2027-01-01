import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

// FEEDBACK-SEAM coherence probes: every error-code redirect to an operator surface
// must have a corresponding rendered feedback path on that surface. This is the
// generalized pin for the defect class first found in the step-up ceremony
// (legal-workflows signing_error mismatch) and the /performance error black hole.

function read(rel: string) {
  return fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
}

describe('FEEDBACK-SEAM-PERFORMANCE: every error code redirected to /performance renders operator feedback', () => {
  const actionSrc = read('lib/actions/performance.ts');
  const pageSrc = read('app/(authenticated)/performance/page.tsx');

  it('FEEDBACK-SEAM-PERF-P1-CODE-COVERAGE', () => {
    // surface-precise extraction: /portal/performance emissions belong to the contractor
    // portal surface (covered there by keyed copy + the structural RefusalFallbackBanner)
    // and must not be dragged into the management surface's keyspace by substring matching
    const codes = [...actionSrc.matchAll(/(?<!\/portal)\/performance\?error=([a-z0-9-]+)/g)].map((m) => m[1]);
    const unique = [...new Set(codes)];
    expect(unique.length).toBeGreaterThan(0);
    for (const code of unique) {
      expect(pageSrc, `banner entry missing for ${code}`).toContain(`'${code}'`);
    }
  });

  it('FEEDBACK-SEAM-PERF-P2-BANNER-RENDERED', () => {
    expect(pageSrc).toContain('params.error');
    expect(pageSrc).toContain('performanceErrorBanners[params.error]');
    expect(pageSrc).toContain('role="alert"');
  });

  it('FEEDBACK-SEAM-PERF-P3-UNKNOWN-CODE-FALLBACK', () => {
    // unknown codes render raw rather than vanish
    // unknown keyed codes render a generic non-vanishing fallback rather than echoing the raw param
    expect(pageSrc).toContain('performanceErrorBanners[params.error] ??');
  });
});

describe('FEEDBACK-SEAM-SUCCESS: success-param redirects render confirmation on target surfaces', () => {
  const cases: Array<{ actionFile: string; surface: string; pageFile: string; params: string[] }> = [
    { actionFile: 'lib/actions/settlements.ts', surface: '/settlements', pageFile: 'app/(authenticated)/settlements/page.tsx', params: ['voided', 'reconciliationOpen'] },
    { actionFile: 'lib/actions/integrations.ts', surface: '/integrations', pageFile: 'app/(authenticated)/integrations/page.tsx', params: ['processed', 'reviewed'] }
  ];

  for (const c of cases) {
    it(`FEEDBACK-SEAM-SUCCESS-${c.surface.slice(1).toUpperCase()}-PARAMS-RENDER`, () => {
      const actionSrc = read(c.actionFile);
      const pageSrc = read(c.pageFile);
      for (const param of c.params) {
        expect(actionSrc, `action does not redirect ${param}`).toContain(`${c.surface}?${param}=`);
        // two genuine render idioms: direct keyed-param render, or the strictly stronger
        // verified-render pattern (uuid param consumed through batchOutcomeRef and the banner
        // gated on a server-side org-scoped existence verification of the referenced object).
        const directIdiom = pageSrc.includes(`params.${param}`);
        const verifiedIdiom = pageSrc.includes(`batchOutcomeRef('${param}')`) || pageSrc.includes(`OutcomeRef('${param}')`);
        expect(directIdiom || verifiedIdiom, `page does not render ${param}`).toBe(true);
      }
    });
  }
});

describe('FEEDBACK-SEAM-DASHBOARD-NOTIFICATION: notification redirects render feedback on dashboard', () => {
  it('FEEDBACK-SEAM-DASH-P1-BOTH-STATES-RENDER', () => {
    const actionSrc = read('lib/actions/governance.ts');
    const pageSrc = read('app/(authenticated)/dashboard/page.tsx');
    expect(actionSrc).toContain('/dashboard?notification=invalid');
    expect(actionSrc).toContain('/dashboard?notification=read');
    expect(pageSrc).toContain("params.notification === 'invalid'");
    expect(pageSrc).toContain("params.notification === 'read'");
  });
});

describe('INSURER-CONSENT-BOUND: insurer identity derives from the hash-bound signed terms payload before the mutable catalog row', () => {
  it('INSURER-CONSENT-P1-SIGNED-FIRST', () => {
    const src = read('lib/actions/contracts.ts');
    // derivation must prefer the election-time signed snapshot over the live catalog row
    expect(src).toContain('signedPayload.service?.thirdPartyProvider');
    const idx = src.indexOf('insurer: typeof signedPayload.service?.thirdPartyProvider');
    expect(idx).toBeGreaterThan(-1);
    // catalog fallback must remain for pre-repair elections lacking the signed capture
    expect(src).toContain('row.third_party_provider');
  });
});
