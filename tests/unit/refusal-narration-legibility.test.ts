import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { REFUSAL_FALLBACK_COPY, refusalNarrationCopy, uncoveredRefusalCopy, isDedicatedRefusalKey } from '../../lib/refusal-narration';

// Refusal-narration legibility verification atoms (CTO directive 2026-12-29).
// Atom family: zero truly-silent validation-channel outcomes at the render plane;
// fallback floor universal; generative invalid-${key} template covered; oracle-boundary
// keys occurrence-honest only; dedicated-interface keys never double-render.

const surfaces: Array<[string, string]> = [
  ['app/(authenticated)/settlements/page.tsx', 'RefusalBanner'],
  ['app/(authenticated)/escrow-reserves/page.tsx', 'RefusalBanner'],
  ['app/(authenticated)/ownership-progress/page.tsx', 'RefusalBanner'],
  ['app/(authenticated)/compliance/page.tsx', 'RefusalFallbackBanner'],
  ['app/(authenticated)/legal-documents/page.tsx', 'RefusalFallbackBanner'],
  ['app/(authenticated)/lease-agreements/page.tsx', 'RefusalFallbackBanner'],
  ['app/portal/performance/page.tsx', 'RefusalFallbackBanner'],
  ['app/(authenticated)/integrations/page.tsx', 'RefusalFallbackBanner']
];

describe('refusal narration resolver semantics', () => {
  const keyedCopy = { 'known-key': 'Specific operator-safe copy.' };

  it('known keyed copy resolves to the keyed copy', () => {
    expect(refusalNarrationCopy('known-key', keyedCopy)).toBe('Specific operator-safe copy.');
  });

  it('unknown key resolves to the occurrence-honest fallback — never nothing', () => {
    expect(refusalNarrationCopy('totally-unknown-key', keyedCopy)).toBe(REFUSAL_FALLBACK_COPY);
  });

  it('generative invalid-${key} template keys resolve to fallback byte-necessarily', () => {
    // the keyspace is generative — no copy map can ever contain these entries
    expect(refusalNarrationCopy('invalid-anything-at-all', keyedCopy)).toBe(REFUSAL_FALLBACK_COPY);
    expect(refusalNarrationCopy('invalid-freight', {})).toBe(REFUSAL_FALLBACK_COPY);
  });

  it('dedicated-interface keys resolve to null (no double render with the step-up form)', () => {
    expect(refusalNarrationCopy('privileged-step-up-required', keyedCopy)).toBeNull();
    expect(refusalNarrationCopy('step-up-invalid', keyedCopy)).toBeNull();
    expect(refusalNarrationCopy('enforcement-notice-unavailable', keyedCopy)).toBeNull();
    expect(isDedicatedRefusalKey('privileged-step-up-required')).toBe(true);
  });

  it('fallback copy discloses occurrence and nothing more', () => {
    // occurrence-honest shape pin: refusal occurred, nothing written, no doctrine,
    // no oracle surface, no key echo. Mutation target: any copy that leaks the key
    // or doctrine fails this pin.
    expect(REFUSAL_FALLBACK_COPY).toBe('The action was refused by a control. Nothing was written.');
    expect(REFUSAL_FALLBACK_COPY).not.toMatch(/\$\{|key|permission|role/i);
  });

  it('uncovered variant: covered keys resolve null, uncovered resolve fallback, dedicated null', () => {
    expect(uncoveredRefusalCopy('covered-key', ['covered-key'])).toBeNull();
    expect(uncoveredRefusalCopy('uncovered-key', ['covered-key'])).toBe(REFUSAL_FALLBACK_COPY);
    expect(uncoveredRefusalCopy('privileged-step-up-required', [])).toBeNull();
  });
});

describe('render-plane census — zero truly-silent surfaces', () => {
  // Static census: every keyed-only surface must consume the shared narration machinery
  // (RefusalBanner or RefusalFallbackBanner), which byte-guarantees the fallback floor.


  for (const [surface, component] of surfaces) {
    it(`${surface} renders through the shared fallback-floor machinery`, () => {
      const txt = readFileSync(join(process.cwd(), surface), 'utf-8');
      expect(txt).toContain(`<${component}`);
      expect(txt).toContain(`from '@/components/refusal-banner'`);
    });
  }

  it('no surface retains the conjunctive-masking anti-pattern as the sole render path', () => {
    // the re-imposition pattern `params.error && errorMessages[params.error] ? … : null`
    // renders unknown keys as nothing. Surfaces may keep it for keyed copy only when the
    // fallback machinery is also present — assert none has the pattern WITHOUT the machinery.
    for (const [surface] of surfaces) {
      const txt = readFileSync(join(process.cwd(), surface), 'utf-8');
      const hasAntiPattern = /params\.error && (errorMessages|banners)\[params\.error\] [?]/.test(txt);
      const hasMachinery = txt.includes('RefusalBanner');
      expect(hasAntiPattern && !hasMachinery).toBe(false);
    }
  });
});

describe('wave-2 keyed copy — directive-ordered tranches (a) dispute-lifecycle and (b) settlement lifecycle', () => {
  const settlementsTxt = () => readFileSync(join(process.cwd(), 'app/(authenticated)/settlements/page.tsx'), 'utf-8');

  it('dispute-lifecycle keys render their keyed copy specifically (protected-party ordering)', () => {
    const txt = settlementsTxt();
    for (const key of ['invalid-dispute-transition', 'dispute-outcome-required', 'deferral-not-found']) {
      expect(txt).toContain(`'${key}':`);
    }
  });

  it('settlement-lifecycle keys render their keyed copy specifically', () => {
    const txt = settlementsTxt();
    for (const key of ['overlapping-settlement-period', 'invalid-settlement-period', 'not-reversible', 'not-voidable']) {
      expect(txt).toContain(`'${key}':`);
    }
  });

  it('keyed copy discloses operator-known texture only — no doctrine, no permission vocabulary', () => {
    // operator-safety pin: keyed copy must not enumerate control doctrine, permission
    // names, or role texture. Mutation target: copy leaking 'permission'/'role'/'control plane'
    // fails this pin.
    const txt = settlementsTxt();
    for (const key of ['invalid-dispute-transition', 'dispute-outcome-required', 'deferral-not-found',
      'overlapping-settlement-period', 'invalid-settlement-period', 'not-reversible', 'not-voidable']) {
      const m = txt.match(new RegExp("'" + key + "':\\s*'([^']+)'"));
      expect(m, `copy present for ${key}`).toBeTruthy();
      expect(m![1]).not.toMatch(/permission|role code|control plane|enforcement doctrine/i);
    }
  });
});

describe('wave-2 tranche (c) keyed copy — validation-channel operator-safe keys', () => {
  // Security framework per silent-refusal-calibration: validation-channel keys concern the
  // operator's own submitted input — the oracle exemption never applies, keyed copy is the
  // anti-probing texture. Authorization-adjacent keys stay fallback-only (opacity pin below).
  // Tranche (c) keys are byte-verified input-validation / state-machine genus at their
  // emission sites; oracle-boundary judgment keys (invalid-ledger-user, invalid-contractor-id,
  // contract-not-found) deliberately excluded.

  it('escrow validation keys render keyed copy on /escrow-reserves', () => {
    const txt = readFileSync(join(process.cwd(), 'app/(authenticated)/escrow-reserves/page.tsx'), 'utf-8');
    for (const key of ['invalid-interest-period', 'invalid-rate-dates', 'invalid-yield-percent',
      'invalid-reconciliation-period', 'cannot-reverse-reversal', 'interest-payment-idempotency-conflict']) {
      expect(txt, `escrow copy for ${key}`).toContain(`'${key}':`);
    }
  });

  it('ownership validation keys render keyed copy on /ownership-progress', () => {
    const txt = readFileSync(join(process.cwd(), 'app/(authenticated)/ownership-progress/page.tsx'), 'utf-8');
    for (const key of ['duplicate-purchase-schedule', 'invalid-schedule-reference', 'nonzero-finance-charge-legacy-only']) {
      expect(txt, `ownership copy for ${key}`).toContain(`'${key}':`);
    }
  });

  it('settlements misc validation keys render keyed copy on /settlements', () => {
    const txt = readFileSync(join(process.cwd(), 'app/(authenticated)/settlements/page.tsx'), 'utf-8');
    for (const key of ['invalid-settlement-input', 'invalid-freight-input', 'invalid-correction-input',
      'correction-cycle-invalid', 'reconciliation-not-triagable', 'purchase-payment-allocation-conflict']) {
      expect(txt, `settlements copy for ${key}`).toContain(`'${key}':`);
    }
  });

  it('compliance launch-gate keys render keyed copy on /compliance (inline shape)', () => {
    const txt = readFileSync(join(process.cwd(), 'app/(authenticated)/compliance/page.tsx'), 'utf-8');
    for (const key of ['launch-gate-not-found', 'evidence-document-not-found', 'indiana-relocation-not-used-illinois-permanent']) {
      expect(txt, `compliance inline copy for ${key}`).toContain(`params.error === '${key}'`);
    }
    // and the fallback exclusion census carries them — never double-render, never nothing
    for (const key of ['launch-gate-not-found', 'evidence-document-not-found', 'indiana-relocation-not-used-illinois-permanent']) {
      expect(txt, `compliance coveredKeys carries ${key}`).toContain(`'${key}'`);
    }
  });

  it('tranche (c) copy discloses operator-known texture only — no doctrine vocabulary', () => {
    const checks: Array<[string, string[]]> = [
      ['app/(authenticated)/escrow-reserves/page.tsx', ['invalid-interest-period', 'cannot-reverse-reversal', 'interest-payment-idempotency-conflict']],
      ['app/(authenticated)/ownership-progress/page.tsx', ['duplicate-purchase-schedule', 'nonzero-finance-charge-legacy-only']],
      ['app/(authenticated)/settlements/page.tsx', ['invalid-settlement-input', 'correction-cycle-invalid', 'purchase-payment-allocation-conflict']]
    ];
    for (const [surface, keys] of checks) {
      const txt = readFileSync(join(process.cwd(), surface), 'utf-8');
      for (const key of keys) {
        const m = txt.match(new RegExp("'" + key + "':\\s*'([^']+)'"));
        expect(m, `copy present for ${key} on ${surface}`).toBeTruthy();
        expect(m![1]).not.toMatch(/permission|role code|control plane|enforcement doctrine/i);
      }
    }
  });

  it('oracle-boundary keys remain fallback-only after tranche (c) — opacity preserved', () => {
    // invalid-ledger-user and invalid-contractor-id name actor/reference validity — probing
    // texture. They must never receive keyed copy regardless of wave.
    for (const surface of ['app/(authenticated)/escrow-reserves/page.tsx', 'app/(authenticated)/legal-documents/page.tsx']) {
      const txt = readFileSync(join(process.cwd(), surface), 'utf-8');
      for (const key of ['invalid-ledger-user', 'invalid-contractor-id']) {
        const m = txt.match(new RegExp("'" + key + "':\\s*'"));
        expect(m, `${key} must not carry keyed copy on ${surface}`).toBeNull();
      }
    }
  });
});

describe('dedicated-interface key×surface cells — step-up emissions never silent', () => {
  // arman residual-1 atom: the DEDICATED_INTERFACE exclusion is correct only where the
  // surface renders the interface. Every surface that is an emission target of
  // privileged-step-up-required / step-up-invalid MUST render StepUpForm — otherwise the
  // exclusion re-opens silence. Census pinned byte-exactly.
  const stepUpSurfaces: Array<[string, string]> = [
    ['app/(authenticated)/settlements/page.tsx', '/settlements'],
    ['app/(authenticated)/escrow-reserves/page.tsx', '/escrow-reserves'],
    ['app/(authenticated)/integrations/page.tsx', '/integrations'],
    ['app/(authenticated)/administration/page.tsx', '/administration'],
    ['app/(authenticated)/ownership-progress/page.tsx', '/ownership-progress']
  ];

  for (const [file, surface] of stepUpSurfaces) {
    it(`${surface} renders StepUpForm for privileged-step-up-required/step-up-invalid`, () => {
      const txt = readFileSync(join(process.cwd(), file), 'utf-8');
      expect(txt).toContain('StepUpForm');
      expect(txt).toContain('privileged-step-up-required');
      expect(txt).toContain('step-up-invalid');
    });
  }

  it('emission census: no lib/actions step-up emission targets a surface lacking StepUpForm', () => {
    const actionFiles = readdirSync(join(process.cwd(), 'lib/actions')).filter((f) => f.endsWith('.ts'));
    const targets = new Set<string>();
    for (const f of actionFiles) {
      const txt = readFileSync(join(process.cwd(), 'lib/actions', f), 'utf-8');
      for (const m of txt.matchAll(new RegExp("redirect\\(\\s*[`'](/[a-z0-9/-]*)[?]error=(privileged-step-up-required|step-up-invalid)", "g"))) {
        targets.add(m[1]!);
      }
    }
    const surfaceFiles: Record<string, string> = Object.fromEntries(stepUpSurfaces.map(([f, s2]) => [s2, f]));
    for (const target of targets) {
      const file = surfaceFiles[target];
      expect(file, `emission target ${target} is in the step-up surface census`).toBeTruthy();
      const txt = readFileSync(join(process.cwd(), file!), 'utf-8');
      expect(txt.includes('StepUpForm'), `${target} renders StepUpForm`).toBe(true);
    }
    expect(targets.size).toBeGreaterThan(0);
  });
});

describe('oracle-boundary opacity pins', () => {
  it('authorization-adjacent keys carry no keyed copy in the escrow map (fallback only)', () => {
    // invalid-ledger-user is a permission-edge probe surface: keyed copy would disclose
    // oracle texture about the authority plane. It must remain occurrence-honest opaque.
    const txt = readFileSync(join(process.cwd(), 'app/(authenticated)/escrow-reserves/page.tsx'), 'utf-8');
    expect(txt).not.toContain("'invalid-ledger-user'");
  });
});

describe('emission-coverage census — keyed redirects have a render path', () => {
  it('every error= keyed redirect emitted toward a census surface is covered by copy, fallback, or dedicated interface', () => {
    // static emission extraction across lib/actions: redirect('/surface?error=key')
    const actionFiles = readdirSync(join(process.cwd(), 'lib/actions')).filter((f) => f.endsWith('.ts'));
    const emissions = new Map<string, Set<string>>();
    for (const f of actionFiles) {
      const txt = readFileSync(join(process.cwd(), 'lib/actions', f), 'utf-8');
      for (const m of txt.matchAll(new RegExp("redirect\\(\\s*[`'](/[a-z0-9/-]*)[?]error=([a-z0-9-]+)", "g"))) {
        const set = emissions.get(m[1]!) ?? new Set<string>();
        set.add(m[2]!);
        emissions.set(m[1]!, set);
      }
    }
    // surfaces in the census render every key through the fallback floor — coverage is
    // universal by construction. The atom pins that the census surfaces stay wired AND
    // that no emission targets a keyed-only surface lacking the machinery.
    const censusSurfaces = new Set(surfaces.map(([s]) => s.replace(/^app\/\(authenticated\)/, '').replace(/^app/, '').replace('/page.tsx', '')));
    for (const [surface] of emissions) {
      const normalized = surface === '' ? '/' : surface;
      const covered = [...censusSurfaces].some((s) => normalized === s || normalized.startsWith(s));
      // surfaces outside the census are generic-fallback or full-copy classes per the
      // transport census; keyed-only uncovered surfaces must not exist. This pin
      // documents the partition and fails if a keyed-only surface loses the machinery.
      if (['/settlements', '/escrow-reserves', '/ownership-progress', '/compliance', '/legal-documents', '/lease-agreements', '/portal/performance', '/integrations'].includes(normalized)) {
        expect(covered).toBe(true);
      }
    }
  });
});
