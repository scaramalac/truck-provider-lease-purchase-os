import { describe, expect, it } from 'vitest';
import {
  detectCentDivergences,
  runMutatedInputProbe,
  executeV5GoldenCases,
  isExactUnitsCents,
  provenanceClassForResolution,
  runMutatedOutputProbe,
  supportedVerdictsForProvenance,
  syntheticSelfTestAdapter,
  SELF_TEST_LABEL
} from '../helpers/v5-golden-executor';

describe('v5 golden executor machinery', () => {
  it('resolves provenance class machine-decidably for repository sources', () => {
    expect(provenanceClassForResolution('repository')).toBe('SYNTHETIC-SCAFFOLD');
    expect(provenanceClassForResolution('environment')).toBe('UNVERIFIED');
    expect(provenanceClassForResolution('environment', 'ORACLE-PARITY')).toBe('ORACLE-PARITY');
  });

  it('constrains verdict language by provenance class', () => {
    expect(supportedVerdictsForProvenance('SYNTHETIC-SCAFFOLD')).not.toContain('DOCTRINE-TRUTH');
    expect(supportedVerdictsForProvenance('ORACLE-PARITY')).toContain('DOCTRINE-TRUTH');
    expect(supportedVerdictsForProvenance('UNVERIFIED')).not.toContain('DOCTRINE-TRUTH');
  });

  it('validates exact-units shape', () => {
    expect(isExactUnitsCents({ unit: 'usd_cents', cents: 100 })).toBe(true);
    expect(isExactUnitsCents({ unit: 'usd_cents', cents: 1.5 })).toBe(false);
    expect(isExactUnitsCents({ unit: 'usd', cents: 100 })).toBe(false);
  });

  it('detects a single flipped cent', () => {
    const divergences = detectCentDivergences({ netSettlementCents: 57500 }, { netSettlementCents: 57501 });
    expect(divergences).toHaveLength(1);
    expect(divergences[0]?.path).toBe('netSettlementCents');
    expect(detectCentDivergences({ a: 1 }, { a: 1 })).toHaveLength(0);
  });

  it('mutated-output positive control fires detection', () => {
    const probe = runMutatedOutputProbe({ netSettlementCents: 57500 }, { netSettlementCents: 57500 }, 'netSettlementCents');
    expect(probe.detectionFired).toBe(true);
  });

  it('executes the self-test adapter end-to-end with provenance header', async () => {
    const record = await executeV5GoldenCases({ adapter: syntheticSelfTestAdapter() });
    expect(record.recordKind).toBe('v5-golden-execution');
    expect(record.provenanceClass).toBe('SYNTHETIC-SCAFFOLD');
    expect(record.supportedVerdicts).not.toContain('DOCTRINE-TRUTH');
    expect(record.fixtureSha256).toMatch(/^[0-9a-f]{64}$/);
    expect(record.summary.total).toBe(12);
    const implemented = ['V5-F01', 'V5-F02', 'V5-F07', 'V5-F09'];
    for (const caseId of implemented) {
      const execution = record.cases.find((c) => c.caseId === caseId);
      expect(execution?.status).toBe('executed');
    }
    const unimplemented = record.cases.filter((c) => c.status === 'adapter-unimplemented');
    expect(unimplemented.length).toBe(12 - implemented.length);
  });

  it('self-test adapter outputs match scaffold expectations for implemented cases', async () => {
    const record = await executeV5GoldenCases({ adapter: syntheticSelfTestAdapter() });
    for (const caseId of ['V5-F01', 'V5-F02', 'V5-F07', 'V5-F09'] as const) {
      const execution = record.cases.find((c) => c.caseId === caseId);
      expect(execution?.status).toBe('executed');
      const divergences = detectCentDivergences(execution!.expected, execution!.actual);
      expect(divergences).toHaveLength(0);
    }
  });


  it('mutated-input probe witnesses transmission on output-relevant paths', async () => {
    const adapter = syntheticSelfTestAdapter();
    const { loadV5ReferenceFixtures } = await import('../helpers/v5-golden-fixtures');
    const fixtures = loadV5ReferenceFixtures();
    const f09 = fixtures.fixture.cases.find((c) => c.id === 'V5-F09')!;
    const probe = await runMutatedInputProbe(adapter['V5-F09']!, f09, 'cpmCents', 1);
    expect(probe.probe).toBe('mutated-input');
    expect(probe.outputChanged).toBe(true);
    expect(probe.transmissionEvidence).toBe('transmitted');
  });

  it('mutated-input probe honestly reports inconclusive when output ignores inputs', async () => {
    const { loadV5ReferenceFixtures } = await import('../helpers/v5-golden-fixtures');
    const fixtures = loadV5ReferenceFixtures();
    const f09 = fixtures.fixture.cases.find((c) => c.id === 'V5-F09')!;
    const inputIgnoringHandler = () => ({ grossWagesCents: 66000 });
    const probe = await runMutatedInputProbe(inputIgnoringHandler, f09, 'cpmCents', 1);
    expect(probe.outputChanged).toBe(false);
    expect(probe.transmissionEvidence).toBe('inconclusive-or-broken');
    expect(probe.detail).toContain('never silently assumed');
  });

  it('F09 numeric inputs are all output-relevant — fixture-design witness', async () => {
    const adapter = syntheticSelfTestAdapter();
    const { loadV5ReferenceFixtures } = await import('../helpers/v5-golden-fixtures');
    const fixtures = loadV5ReferenceFixtures();
    const f09 = fixtures.fixture.cases.find((c) => c.id === 'V5-F09')!;
    for (const path of ['cpmCents', 'loadedMiles', 'deadheadMiles']) {
      const probe = await runMutatedInputProbe(adapter['V5-F09']!, f09, path, 1);
      expect(probe.outputChanged).toBe(true);
    }
  });

  it('self-test label is honest and non-vacuous', () => {
    expect(SELF_TEST_LABEL).toContain('NOT verification evidence');
  });
});
