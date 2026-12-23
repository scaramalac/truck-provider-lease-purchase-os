import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  query: vi.fn()
}));

vi.mock('@/lib/db', () => ({
  query: mocks.query
}));

import { GET } from '@/app/api/health/route';

describe('health liveness probe', () => {
  beforeEach(() => {
    mocks.query.mockReset();
  });

  it('returns 200 ok with no-store when the database answers', async () => {
    mocks.query.mockResolvedValue({ rows: [{ '?column?': 1 }] });
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(mocks.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('returns 503 unavailable with no-store when the database fails', async () => {
    mocks.query.mockRejectedValue(new Error('connection refused'));
    const response = await GET();
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: 'unavailable' });
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('discloses no error detail in the failure payload', async () => {
    mocks.query.mockRejectedValue(new Error('password authentication failed for user "secret-probe"'));
    const response = await GET();
    const body = JSON.stringify(await response.json());
    expect(body).not.toContain('password');
    expect(body).not.toContain('secret-probe');
    expect(body).not.toContain('connection');
  });
});
