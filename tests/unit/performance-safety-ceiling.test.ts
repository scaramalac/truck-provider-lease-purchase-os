import { describe, expect, it } from 'vitest';
import { defaultSafetyCeilings, safetyCeilingForGateLevel } from '@/lib/performance/scoring';

describe('safetyCeilingForGateLevel', () => {
  it('falls back to the canonical defaults per gate level when unconfigured', () => {
    expect(safetyCeilingForGateLevel('serious', {})).toBe(79);
    expect(safetyCeilingForGateLevel('major', {})).toBe(59);
    expect(safetyCeilingForGateLevel('critical', {})).toBe(39);
  });

  it('defaults unknown gate levels to 100 (no ceiling)', () => {
    expect(safetyCeilingForGateLevel('minor', {})).toBe(100);
    expect(safetyCeilingForGateLevel('', {})).toBe(100);
  });

  it('honors configured ceilings over the defaults', () => {
    expect(safetyCeilingForGateLevel('serious', { serious: 70 })).toBe(70);
    expect(safetyCeilingForGateLevel('critical', { critical: 25 })).toBe(25);
  });

  it('treats a configured zero as a real ceiling, not an absent value', () => {
    expect(safetyCeilingForGateLevel('major', { major: 0 })).toBe(0);
  });

  it('clamps configured ceilings into [0, 100]', () => {
    expect(safetyCeilingForGateLevel('serious', { serious: 140 })).toBe(100);
    expect(safetyCeilingForGateLevel('serious', { serious: -10 })).toBe(0);
  });

  it('falls back to the level default for non-finite configuration', () => {
    expect(safetyCeilingForGateLevel('major', { major: Number.NaN })).toBe(59);
    expect(safetyCeilingForGateLevel('critical', { critical: Number.POSITIVE_INFINITY })).toBe(39);
  });

  it('tolerates null and undefined ceiling configuration', () => {
    expect(safetyCeilingForGateLevel('serious', null)).toBe(79);
    expect(safetyCeilingForGateLevel('major', undefined)).toBe(59);
    expect(safetyCeilingForGateLevel('unknown-level', null)).toBe(100);
  });

  it('exposes the canonical default table for seeding and fixtures', () => {
    expect(defaultSafetyCeilings).toEqual({ serious: 79, major: 59, critical: 39 });
  });
});
