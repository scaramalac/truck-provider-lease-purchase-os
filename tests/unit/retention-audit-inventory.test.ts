import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { createLocalDiskInventorySource } from '@/lib/retention-audit-inventory';

let root: string;

beforeEach(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'retention-audit-test-'));
});

afterEach(async () => {
  await fs.rm(root, { recursive: true, force: true });
});

describe('createLocalDiskInventorySource', () => {
  it('missing root fails closed by default — vacuity hazard repair: missing root is not an empty inventory', async () => {
    const source = createLocalDiskInventorySource(path.join(root, 'does-not-exist'));
    await expect(source.listObjects()).rejects.toThrow('inventory root missing');
  });

  it('missing root returns empty only under explicit operator attestation', async () => {
    const source = createLocalDiskInventorySource(path.join(root, 'does-not-exist'), { allowMissingRoot: true });
    expect(await source.listObjects()).toEqual([]);
  });

  it('enumerates objects with honest null retention — local backend implements no commit transition', async () => {
    const orgDir = path.join(root, 'org-1');
    await fs.mkdir(orgDir, { recursive: true });
    await fs.writeFile(path.join(orgDir, 'abc.bin'), Buffer.from('bytes'));
    const source = createLocalDiskInventorySource(root);
    const objects = await source.listObjects();
    expect(objects).toHaveLength(1);
    expect(objects[0]!.key).toBe('org-1/abc.bin'); // posix-join contract — keys must match backend storage_key format exactly
    expect(objects[0]!.retentionMode).toBeNull();
    expect(objects[0]!.retainUntil).toBeNull();
    expect(objects[0]!.lastModified.getTime()).toBeLessThanOrEqual(Date.now());
  });

  it('enumerates across multiple organizations and skips non-file entries', async () => {
    await fs.mkdir(path.join(root, 'org-1'), { recursive: true });
    await fs.mkdir(path.join(root, 'org-2'), { recursive: true });
    await fs.writeFile(path.join(root, 'org-1', 'a.bin'), 'a');
    await fs.writeFile(path.join(root, 'org-2', 'b.bin'), 'b');
    await fs.writeFile(path.join(root, 'stray-file-at-root'), 'x');
    const objects = await createLocalDiskInventorySource(root).listObjects();
    expect(objects).toHaveLength(2);
    expect(new Set(objects.map((o) => o.key.split('/')[0]))).toEqual(new Set(['org-1', 'org-2']));
  });

  it('empty organizations contribute zero objects without error', async () => {
    await fs.mkdir(path.join(root, 'org-empty'), { recursive: true });
    const objects = await createLocalDiskInventorySource(root).listObjects();
    expect(objects).toEqual([]);
  });
});
