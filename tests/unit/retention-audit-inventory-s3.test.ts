import { describe, expect, it } from 'vitest';
import { createS3InventorySourceFromPort } from '@/lib/retention-audit-inventory-s3';
import type { S3InventoryPort } from '@/lib/retention-audit-inventory-s3';

const T = new Date('2026-12-24T10:00:00Z');
const RETAIN = new Date('2033-12-24T10:00:00Z');

function portOf(pages: { keys: { key: string; lastModified: Date }[]; next?: string; truncated: boolean }[], heads: Record<string, { mode?: string; until?: Date }> = {}): S3InventoryPort {
  const calls: string[] = [];
  return {
    async listPage({ continuationToken }) {
      const idx = continuationToken ? Number(continuationToken) : 0;
      const page = pages[idx];
      if (!page) throw new Error(`no page at index ${idx}`);
      return {
        keys: page.keys,
        ...(page.next !== undefined ? { nextContinuationToken: page.next } : {}),
        isTruncated: page.truncated,
      };
    },
    async headObject({ key }) {
      calls.push(key);
      const h = heads[key] ?? {};
      return {
        ...(h.until !== undefined ? { objectLockRetainUntilDate: h.until } : {}),
        ...(h.mode !== undefined ? { objectLockMode: h.mode } : {}),
      };
    },
  };
}

describe('createS3InventorySourceFromPort — RA-C1 contract surface', () => {
  it('enumerates single-page inventory with retention semantics from head objects', async () => {
    const source = createS3InventorySourceFromPort(portOf(
      [{ keys: [{ key: 'org/01ABC.bin', lastModified: T }], truncated: false }],
      { 'org/01ABC.bin': { mode: 'COMPLIANCE', until: RETAIN } }
    ), 'bucket');
    const objects = await source.listObjects();
    expect(objects).toHaveLength(1);
    expect(objects[0]!.retentionMode).toBe('COMPLIANCE');
    expect(objects[0]!.retainUntil).toEqual(RETAIN);
  });

  it('paginates through continuation tokens until untruncated', async () => {
    const source = createS3InventorySourceFromPort(portOf([
      { keys: [{ key: 'k1', lastModified: T }], next: '1', truncated: true },
      { keys: [{ key: 'k2', lastModified: T }], truncated: false },
    ]), 'bucket');
    const objects = await source.listObjects();
    expect(objects.map((o) => o.key)).toEqual(['k1', 'k2']);
  });

  it('fails closed when truncated page carries no continuation token — partial inventory is never silent', async () => {
    const source = createS3InventorySourceFromPort(portOf([
      { keys: [{ key: 'k1', lastModified: T }], truncated: true },
    ]), 'bucket');
    await expect(source.listObjects()).rejects.toThrow('truncated but no continuation token');
  });

  it('fails closed on invalid listing last-modified — enumeration data is conformance evidence', async () => {
    const port = portOf([{ keys: [{ key: 'k1', lastModified: T }], truncated: false }]);
    const bad = { ...port, listPage: async () => ({ keys: [{ key: 'k1', lastModified: 'garbage' as unknown as Date }], isTruncated: false }) };
    await expect(createS3InventorySourceFromPort(bad, 'bucket').listObjects()).rejects.toThrow('invalid last-modified');
  });

  it('objects without object-lock head fields enumerate with null retention — honest absence', async () => {
    const source = createS3InventorySourceFromPort(portOf(
      [{ keys: [{ key: 'k1', lastModified: T }], truncated: false }]
    ), 'bucket');
    const objects = await source.listObjects();
    expect(objects[0]!.retentionMode).toBeNull();
    expect(objects[0]!.retainUntil).toBeNull();
  });

  it('governance mode maps distinctly — not collapsed into compliance or null', async () => {
    const source = createS3InventorySourceFromPort(portOf(
      [{ keys: [{ key: 'k1', lastModified: T }], truncated: false }],
      { k1: { mode: 'GOVERNANCE', until: RETAIN } }
    ), 'bucket');
    const objects = await source.listObjects();
    expect(objects[0]!.retentionMode).toBe('GOVERNANCE');
  });

  it('head-object failure propagates as scan failure — never skipped-then-green', async () => {
    const port = portOf([{ keys: [{ key: 'k1', lastModified: T }], truncated: false }]);
    const failing = { ...port, headObject: async () => { throw new Error('access denied on head'); } };
    await expect(createS3InventorySourceFromPort(failing, 'bucket').listObjects()).rejects.toThrow('access denied on head');
  });

  it('empty bucket enumerates empty — zero objects is a valid census, distinct from scan failure', async () => {
    const source = createS3InventorySourceFromPort(portOf([{ keys: [], truncated: false }]), 'bucket');
    expect(await source.listObjects()).toEqual([]);
  });
});
