import { describe, expect, it } from 'vitest';
import { evaluateRetentionConformance, runRetentionAudit, DEFAULT_COMMIT_WINDOW_MS } from '@/lib/retention-audit';
import type { InventoryObject } from '@/lib/retention-audit';

const NOW = new Date('2026-12-24T12:00:00Z');
const HOUR = 60 * 60 * 1000;
const POLICY_MS = 7 * 365.25 * 24 * HOUR; // 7-year contract surface (RA-L1 canonical arithmetic)

function objectAt(ageMs: number, overrides: Partial<InventoryObject> = {}): InventoryObject {
  return {
    key: `key-${ageMs}-${Math.random().toString(36).slice(2, 8)}`,
    lastModified: new Date(NOW.getTime() - ageMs),
    retentionMode: 'COMPLIANCE',
    retainUntil: new Date(NOW.getTime() - ageMs + POLICY_MS),
    ...overrides,
  };
}

function evaluate(inventory: InventoryObject[], committedKeys: string[] = [], policyRetentionMs = POLICY_MS) {
  return evaluateRetentionConformance({
    inventory,
    committedKeys: new Set(committedKeys),
    now: NOW,
    policyRetentionMs,
  });
}

describe('evaluateRetentionConformance', () => {
  it('returns conformant with empty inventory — zero-findings evidence shape', () => {
    const verdict = evaluate([]);
    expect(verdict.status).toBe('conformant');
    expect(verdict.findings).toHaveLength(0);
    expect(verdict.census.objectsEnumerated).toBe(0);
  });

  it('exempts objects within the commit window regardless of retention state', () => {
    const young = objectAt(30 * 60 * 1000, { retentionMode: null, retainUntil: null });
    const verdict = evaluate([young], []);
    expect(verdict.status).toBe('conformant');
    expect(verdict.census.objectsWithinCommitWindow).toBe(1);
    expect(verdict.census.objectsAudited).toBe(0);
  });

  it('flags unretained object past commit window WITH db reference — crashed commit or adapter defect', () => {
    const obj = objectAt(2 * HOUR, { retentionMode: null, retainUntil: null });
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.status).toBe('findings');
    expect(verdict.findings).toHaveLength(1);
    expect(verdict.findings[0]!.kind).toBe('unretained-object-past-commit-window');
    expect(verdict.findings[0]!.dbReferencePresent).toBe(true);
    expect(verdict.findings[0]!.detail).toContain('database commit references it');
  });

  it('flags unretained object past commit window WITHOUT db reference — cleanup failure shape', () => {
    const obj = objectAt(2 * HOUR, { retentionMode: null, retainUntil: null });
    const verdict = evaluate([obj], []);
    expect(verdict.findings[0]!.kind).toBe('unretained-object-past-commit-window');
    expect(verdict.findings[0]!.dbReferencePresent).toBe(false);
    expect(verdict.findings[0]!.detail).toContain('cleanup failure');
  });

  it('flags GOVERNANCE-mode retention as nonconforming — contract requires COMPLIANCE', () => {
    const obj = objectAt(2 * HOUR, { retentionMode: 'GOVERNANCE' });
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.findings[0]!.kind).toBe('unretained-object-past-commit-window');
  });

  it('flags retained orphan — compliance retention present but no db commit reference', () => {
    const obj = objectAt(2 * HOUR);
    const verdict = evaluate([obj], []);
    // zero committed keys + aged inventory co-fires the visibility self-check finding
    const objectFindings = verdict.findings.filter((f) => f.objectKey !== '(audit-visibility)');
    expect(objectFindings).toHaveLength(1);
    expect(objectFindings[0]!.kind).toBe('retained-orphan-object');
    expect(verdict.findings[0]!.detail).toContain('retained orphan');
  });

  it('flags retention shorter than policy horizon', () => {
    const obj = objectAt(2 * HOUR, { retainUntil: new Date(NOW.getTime() + HOUR) });
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.findings[0]!.kind).toBe('retention-short-of-policy');
  });

  it('passes compliant object — compliance retention at policy horizon with db reference', () => {
    const obj = objectAt(2 * HOUR);
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.status).toBe('conformant');
    expect(verdict.census.compliantObjects).toBe(1);
    expect(verdict.census.objectsAudited).toBe(1);
  });

  it('RA-B1: missing retainUntil with compliance mode is a finding, never conformance — fail-closed on malformed inventory', () => {
    const obj = objectAt(2 * HOUR, { retainUntil: null });
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.status).toBe('findings');
    expect(verdict.findings[0]!.kind).toBe('malformed-retention-state');
    expect(verdict.findings[0]!.detail).toContain('without a valid retain-until');
  });

  it('RA-B1: impossible retention state (retain-until before last-modified) is malformed, not conformant', () => {
    const obj = objectAt(2 * HOUR, { retainUntil: new Date(NOW.getTime() - 3 * HOUR) });
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.findings[0]!.kind).toBe('malformed-retention-state');
    expect(verdict.findings[0]!.detail).toContain('impossible retention state');
  });

  it('RA-B1: non-Date retainUntil at runtime is malformed — TypeScript types are not runtime evidence', () => {
    const obj = objectAt(2 * HOUR);
    (obj as { retainUntil: unknown }).retainUntil = 'not-a-date';
    const verdict = evaluate([obj], [obj.key]);
    expect(verdict.findings[0]!.kind).toBe('malformed-retention-state');
  });

  it('RA-B1: malformed inventory entry (invalid last-modified) is a finding, never silently skipped', () => {
    const obj = objectAt(2 * HOUR);
    (obj as { lastModified: unknown }).lastModified = 'garbage';
    const verdict = evaluate([obj], []);
    expect(verdict.status).toBe('findings');
    expect(verdict.findings[0]!.kind).toBe('malformed-retention-state');
    expect(verdict.findings[0]!.detail).toContain('inventory entry malformed');
  });

  it('commit-window boundary is exclusive — object exactly at window age is audited', () => {
    const obj = objectAt(DEFAULT_COMMIT_WINDOW_MS, { retentionMode: null, retainUntil: null });
    const verdict = evaluate([obj], []);
    expect(verdict.census.objectsAudited).toBe(1);
    expect(verdict.findings[0]!.kind).toBe('unretained-object-past-commit-window');
  });

  it('census arithmetic is exact across mixed populations', () => {
    const young = objectAt(10 * 60 * 1000, { retentionMode: null, retainUntil: null });
    const bad = objectAt(3 * HOUR, { retentionMode: null, retainUntil: null });
    const good = objectAt(4 * HOUR);
    const verdict = evaluate([young, bad, good], [good.key]);
    expect(verdict.census.objectsEnumerated).toBe(3);
    expect(verdict.census.objectsWithinCommitWindow).toBe(1);
    expect(verdict.census.objectsAudited).toBe(2);
    expect(verdict.census.compliantObjects).toBe(1);
    expect(verdict.findings).toHaveLength(1);
  });
});

describe('visibility self-check — noe advisory hardening', () => {
  it('zero committed keys + non-empty past-window inventory fires suspect-visibility finding — the RLS-misconfiguration signature', () => {
    const obj = objectAt(2 * HOUR); // compliant retention, but no keys committed at all
    const verdict = evaluate([obj], []);
    expect(verdict.visibilitySelfCheck.suspectVisibilityIncomplete).toBe(true);
    expect(verdict.findings.some((f) => f.objectKey === '(audit-visibility)')).toBe(true);
  });

  it('zero committed keys + empty inventory does NOT fire — brand-new deployment is legitimate', () => {
    const verdict = evaluate([], []);
    expect(verdict.visibilitySelfCheck.suspectVisibilityIncomplete).toBe(false);
  });

  it('zero committed keys + only-within-window inventory does NOT fire — no aged evidence either way', () => {
    const young = objectAt(10 * 60 * 1000, { retentionMode: null, retainUntil: null });
    const verdict = evaluate([young], []);
    expect(verdict.visibilitySelfCheck.suspectVisibilityIncomplete).toBe(false);
  });

  it('nonzero committed keys never fires even when inventory is large', () => {
    const obj = objectAt(2 * HOUR);
    const verdict = evaluate([obj], ['some-other-key']);
    expect(verdict.visibilitySelfCheck.suspectVisibilityIncomplete).toBe(false);
    expect(verdict.visibilitySelfCheck.committedKeyCount).toBe(1);
  });
});

describe('runRetentionAudit — contract-source composition', () => {
  it('composes inventory and reference sources through the contract interfaces', async () => {
    const obj = objectAt(2 * HOUR);
    const verdict = await runRetentionAudit({
      inventorySource: { listObjects: async () => [obj] },
      referenceSource: { listCommittedStorageKeys: async () => new Set([obj.key]) },
      now: NOW,
      policyRetentionMs: POLICY_MS,
    });
    expect(verdict.status).toBe('conformant');
  });

  it('propagates inventory-source failure — scan failure is never a silent pass', async () => {
    await expect(runRetentionAudit({
      inventorySource: { listObjects: async () => { throw new Error('enumeration exploded'); } },
      referenceSource: { listCommittedStorageKeys: async () => new Set<string>() },
      now: NOW,
      policyRetentionMs: POLICY_MS,
    })).rejects.toThrow('enumeration exploded');
  });
});
