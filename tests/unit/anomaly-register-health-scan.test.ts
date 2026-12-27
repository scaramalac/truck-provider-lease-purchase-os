import { describe, expect, it } from 'vitest';
import { anomalyRegisterHealthFindings, anomalyRegisterSizeLimitBytes, runAnomalyRegisterHealthPositiveControls } from '@/scripts/anomaly-register-health-scan';

describe('anomaly register health scan', () => {
  it('accepts a clean register with zero scan errors', () => {
    expect(anomalyRegisterHealthFindings(JSON.stringify({ schema: 'anomaly-watcher-register/v2', scanErrors: [] }))).toEqual([]);
  });

  it('fails loud when scan errors are present — vacuous scans must not merge', () => {
    const findings = anomalyRegisterHealthFindings(JSON.stringify({ scanErrors: [{ scan: 'git-grep:x', error: 'status 128 — vacuous' }] }));
    expect(findings[0]?.reason).toBe('scan-errors-present');
    expect(findings[0]?.detail).toContain('git-grep:x');
  });

  it('enforces the 500KB boundary exactly', () => {
    const atLimit = JSON.stringify({ scanErrors: [], pad: 'y'.repeat(anomalyRegisterSizeLimitBytes - 60) });
    expect(anomalyRegisterHealthFindings(atLimit).some((f) => f.reason === 'oversize-register')).toBe(false);
    const overLimit = JSON.stringify({ scanErrors: [], pad: 'y'.repeat(anomalyRegisterSizeLimitBytes) });
    expect(anomalyRegisterHealthFindings(overLimit).some((f) => f.reason === 'oversize-register')).toBe(true);
  });

  it('fails closed on unparseable register content', () => {
    expect(anomalyRegisterHealthFindings('{corrupt')[0]?.reason).toBe('unparseable-register');
  });

  it('positive controls all pass — the pin verifies itself', () => {
    expect(runAnomalyRegisterHealthPositiveControls()).toEqual([]);
  });
});
