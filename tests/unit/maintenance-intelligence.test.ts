import { describe, expect, it } from 'vitest';
import { classifyMaintenanceEvidence, type MaintenanceEvidenceFeed, type MaintenanceSignalContent } from '@/lib/intelligence/maintenance/read-model';
import type { EldFeedMachine } from '@/lib/integrations/eld/staleness';

function machine(state: EldFeedMachine['state']): EldFeedMachine {
  return { state, extractionTimestamp: state === 'unknown' ? null : '2026-12-26T10:00:00Z' };
}

function feed(feedKey: string, state: EldFeedMachine['state'], signals: MaintenanceSignalContent | null): MaintenanceEvidenceFeed {
  return { feedKey, machine: machine(state), signals };
}

const CLEAN_SIGNALS: MaintenanceSignalContent = { highMileageUnitCount: 0, activeFaultCodeCount: 0, fuelEfficiencyDegradationPercent: 0 };

describe('classifyMaintenanceEvidence — absent evidence never yields clean-maintenance', () => {
  it('unknown machine position classifies unknown EVEN WITH zero-signal content — content cannot rescue attribution', () => {
    const verdict = classifyMaintenanceEvidence([feed('tms-telemetry', 'unknown', CLEAN_SIGNALS)]);
    expect(verdict.kind).toBe('unknown');
    if (verdict.kind === 'unknown') expect(verdict.recommendation).toBe('evidence-acquisition-required');
  });

  it('fresh position with absent signal content classifies unknown — position without content is still absent evidence', () => {
    expect(classifyMaintenanceEvidence([feed('tms-telemetry', 'fresh', null)]).kind).toBe('unknown');
  });

  it('stale position classifies unattestable-stale even with clean-looking signals', () => {
    const verdict = classifyMaintenanceEvidence([feed('tms-telemetry', 'stale', CLEAN_SIGNALS)]);
    expect(verdict.kind).toBe('unattestable-stale');
    if (verdict.kind === 'unattestable-stale') expect(verdict.recommendation).toBe('evidence-refresh-required');
  });

  it('empty feed set classifies unknown', () => {
    expect(classifyMaintenanceEvidence([]).kind).toBe('unknown');
  });
});

describe('attestable zone — typed signal classification', () => {
  it('fresh + zero-signal content is the ONLY path to no-signal-attested', () => {
    const verdict = classifyMaintenanceEvidence([feed('tms-telemetry', 'fresh', CLEAN_SIGNALS)]);
    expect(verdict.kind).toBe('no-signal-attested');
    if (verdict.kind === 'no-signal-attested') expect(verdict.recommendation).toBe('no-action-indicated');
  });

  it('one active fault code attests attention — fault codes are never ignorable', () => {
    const verdict = classifyMaintenanceEvidence([feed('tms-telemetry', 'fresh', { ...CLEAN_SIGNALS, activeFaultCodeCount: 1 })]);
    expect(verdict.kind).toBe('maintenance-attention-required');
    if (verdict.kind === 'maintenance-attention-required') {
      expect(verdict.attestedSignals[0]?.signalKind).toBe('fault-code');
      expect(verdict.recommendation).toBe('human-review-required');
    }
  });

  it('high-mileage units attest attention with exact magnitude', () => {
    const verdict = classifyMaintenanceEvidence([feed('tms-telemetry', 'fresh', { ...CLEAN_SIGNALS, highMileageUnitCount: 3 })]);
    expect(verdict.kind).toBe('maintenance-attention-required');
    if (verdict.kind === 'maintenance-attention-required') {
      expect(verdict.attestedSignals[0]?.signalKind).toBe('high-mileage');
      expect(verdict.attestedSignals[0]?.magnitude).toBe(3);
    }
  });

  it('THRESHOLD DISCRIMINATION: four percent fuel degradation is noise-band, five percent is attention-grade', () => {
    const noise = classifyMaintenanceEvidence([feed('fuel-feed', 'fresh', { ...CLEAN_SIGNALS, fuelEfficiencyDegradationPercent: 4 })]);
    expect(noise.kind).toBe('no-signal-attested');
    const signal = classifyMaintenanceEvidence([feed('fuel-feed', 'fresh', { ...CLEAN_SIGNALS, fuelEfficiencyDegradationPercent: 5 })]);
    expect(signal.kind).toBe('maintenance-attention-required');
    if (signal.kind === 'maintenance-attention-required') expect(signal.attestedSignals[0]?.signalKind).toBe('fuel-efficiency-degradation');
  });

  it('multiple signal kinds across feeds compose into one exact inventory', () => {
    const verdict = classifyMaintenanceEvidence([
      feed('tms-telemetry', 'fresh', { ...CLEAN_SIGNALS, activeFaultCodeCount: 2 }),
      feed('fuel-feed', 'aging', { ...CLEAN_SIGNALS, fuelEfficiencyDegradationPercent: 7 }),
    ]);
    expect(verdict.kind).toBe('maintenance-attention-required');
    if (verdict.kind === 'maintenance-attention-required') {
      expect(verdict.attestedSignals).toHaveLength(2);
      expect(verdict.detail).toContain('NEVER acts autonomously');
    }
  });
});

describe('composition — weakest-link semantics', () => {
  it('one unknown feed poisons the joint surface even when others are fresh-and-clean', () => {
    const verdict = classifyMaintenanceEvidence([
      feed('tms-telemetry', 'fresh', CLEAN_SIGNALS),
      feed('fuel-feed', 'unknown', CLEAN_SIGNALS),
    ]);
    expect(verdict.kind).toBe('unknown');
    if (verdict.kind === 'unknown') expect(verdict.unattributableFeeds).toEqual(['fuel-feed']);
  });

  it('mixed fresh+aging clean feeds report worst position honestly', () => {
    const verdict = classifyMaintenanceEvidence([
      feed('tms-telemetry', 'fresh', CLEAN_SIGNALS),
      feed('fuel-feed', 'aging', CLEAN_SIGNALS),
    ]);
    expect(verdict.kind).toBe('no-signal-attested');
    if (verdict.kind === 'no-signal-attested') expect(verdict.detail).toContain('aging');
  });
});
