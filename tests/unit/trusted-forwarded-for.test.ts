import { afterEach, describe, expect, it } from 'vitest';
import { trustedForwardedFor } from '@/lib/trusted-forwarded-for';

function headerSource(entries: Record<string, string>) {
  return { get: (name: string) => entries[name] ?? null };
}

const originalEnv = process.env.TRUST_X_FORWARDED_FOR;
afterEach(() => {
  if (originalEnv === undefined) delete process.env.TRUST_X_FORWARDED_FOR;
  else process.env.TRUST_X_FORWARDED_FOR = originalEnv;
});

describe('trustedForwardedFor', () => {
  it('returns null when the trust flag is unset, even with a header present', () => {
    delete process.env.TRUST_X_FORWARDED_FOR;
    expect(trustedForwardedFor(headerSource({ 'x-forwarded-for': '203.0.113.9' }))).toBeNull();
  });

  it('returns null when the trust flag is not exactly true', () => {
    for (const value of ['false', '1', 'yes', 'TRUE', '']) {
      process.env.TRUST_X_FORWARDED_FOR = value;
      expect(trustedForwardedFor(headerSource({ 'x-forwarded-for': '203.0.113.9' }))).toBeNull();
    }
  });

  it('returns null when the header is absent despite trust', () => {
    process.env.TRUST_X_FORWARDED_FOR = 'true';
    expect(trustedForwardedFor(headerSource({}))).toBeNull();
  });

  it('extracts the first hop of a multi-hop forwarding chain', () => {
    process.env.TRUST_X_FORWARDED_FOR = 'true';
    expect(trustedForwardedFor(headerSource({ 'x-forwarded-for': '203.0.113.9, 10.0.0.1, 10.0.0.2' }))).toBe('203.0.113.9');
  });

  it('trims whitespace around the first hop', () => {
    process.env.TRUST_X_FORWARDED_FOR = 'true';
    expect(trustedForwardedFor(headerSource({ 'x-forwarded-for': '  203.0.113.9  , 10.0.0.1' }))).toBe('203.0.113.9');
  });

  it('normalizes empty-after-trim values to null', () => {
    process.env.TRUST_X_FORWARDED_FOR = 'true';
    expect(trustedForwardedFor(headerSource({ 'x-forwarded-for': '   ' }))).toBeNull();
  });

  it('accepts a bare single-address header', () => {
    process.env.TRUST_X_FORWARDED_FOR = 'true';
    expect(trustedForwardedFor(headerSource({ 'x-forwarded-for': '203.0.113.9' }))).toBe('203.0.113.9');
  });
});
