import { describe, expect, it } from 'vitest';
import { classifySafetyEvidence, type SafetyEvidenceFeed } from '@/lib/intelligence/safety/read-model';
import type { EldFeedMachine } from '@/lib/integrations/eld/staleness';

function machine(state: EldFeedMachine['state']): EldFeedMachine {
  return { state, extractionTimestamp: state === 'unknown' ? null : '2026-12-26T10:00:00Z' };
}

function feed(feedKey: string, state: EldFeedMachine['state'], adverseEventCount: number | null): SafetyEvidenceFeed {
  return { feedKey, machine: machine(state), adverseEventCount };
}

describe('classifySafetyEvidence — the central invariant: absent evidence never yields clean-safety', () => {
  it('unknown machine position classifies unknown EVEN WITH a zero-adverse payload — payload cannot rescue attribution', () => {
    const verdict = classifySafetyEvidence([feed('eld-main', 'unknown', 0)]);
    expect(verdict.kind).toBe('unknown');
    if (verdict.kind === 'unknown') {
      expect(verdict.recommendation).toBe('evidence-acquisition-required');
      expect(verdict.unattributableFeeds).toEqual(['eld-main']);
    }
  });

  it('fresh machine position with ABSENT payload classifies unknown — fresh position without content is still absent evidence', () => {
    const verdict = classifySafetyEvidence([feed('eld-main', 'fresh', null)]);
    expect(verdict.kind).toBe('unknown');
  });

  it('stale position classifies unattestable-stale even with a clean-looking payload', () => {
    const verdict = classifySafetyEvidence([feed('eld-main', 'stale', 0)]);
    expect(verdict.kind).toBe('unattestable-stale');
    if (verdict.kind === 'unattestable-stale') expect(verdict.recommendation).toBe('evidence-refresh-required');
  });

  it('empty feed set classifies unknown — no evidence is never compliance', () => {
    const verdict = classifySafetyEvidence([]);
    expect(verdict.kind).toBe('unknown');
  });
});

describe('attestable zone — the narrow gate to clean', () => {
  it('fresh + zero adverse attested is the ONLY path to signal-clean', () => {
    const verdict = classifySafetyEvidence([feed('eld-main', 'fresh', 0)]);
    expect(verdict.kind).toBe('signal-clean');
    if (verdict.kind === 'signal-clean') expect(verdict.recommendation).toBe('no-action-indicated');
  });

  it('aging position can attest — clean reachable but worst-position is honest', () => {
    const verdict = classifySafetyEvidence([feed('eld-main', 'aging', 0)]);
    expect(verdict.kind).toBe('signal-clean');
    if (verdict.kind === 'signal-clean') expect(verdict.detail).toContain('aging');
  });

  it('fresh + adverse events classifies signal-adverse with human-review recommendation — never autonomous action', () => {
    const verdict = classifySafetyEvidence([feed('eld-main', 'fresh', 3)]);
    expect(verdict.kind).toBe('signal-adverse');
    if (verdict.kind === 'signal-adverse') {
      expect(verdict.recommendation).toBe('human-review-required');
      expect(verdict.totalAdverseEvents).toBe(3);
      expect(verdict.detail).toContain('NEVER acts autonomously');
    }
  });
});

describe('composition — weakest-link semantics, attribution never averaged away', () => {
  it('one unknown feed poisons the joint surface even when others are fresh-and-clean', () => {
    const verdict = classifySafetyEvidence([
      feed('eld-main', 'fresh', 0),
      feed('tms-dispatch', 'unknown', 0),
    ]);
    expect(verdict.kind).toBe('unknown');
    if (verdict.kind === 'unknown') expect(verdict.unattributableFeeds).toEqual(['tms-dispatch']);
  });

  it('adverse events aggregate across feeds — total is exact not approximate', () => {
    const verdict = classifySafetyEvidence([
      feed('eld-main', 'fresh', 2),
      feed('tms-dispatch', 'aging', 3),
    ]);
    expect(verdict.kind).toBe('signal-adverse');
    if (verdict.kind === 'signal-adverse') expect(verdict.totalAdverseEvents).toBe(5);
  });

  it('mixed fresh+aging clean feeds report worst position honestly', () => {
    const verdict = classifySafetyEvidence([
      feed('eld-main', 'fresh', 0),
      feed('tms-dispatch', 'aging', 0),
    ]);
    expect(verdict.kind).toBe('signal-clean');
    if (verdict.kind === 'signal-clean') expect(verdict.detail).toContain('aging');
  });

  it('unknown outranks stale in composition — a surface with both classifies unknown', () => {
    const verdict = classifySafetyEvidence([
      feed('eld-main', 'stale', 0),
      feed('tms-dispatch', 'unknown', 0),
    ]);
    expect(verdict.kind).toBe('unknown');
  });
});
