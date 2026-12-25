import { describe, expect, it } from 'vitest';
import {
  allowlistEntryMatches,
  evaluateStagingAccess,
  extractClientIp,
  parseAllowlist,
  stagingEnvironmentActive,
} from '@/lib/staging-access';

const base = { path: '/dashboard', clientIp: '203.0.113.10' };

describe('staging environment binding', () => {
  it('activates exactly on staging', () => {
    expect(stagingEnvironmentActive('staging')).toBe(true);
    expect(stagingEnvironmentActive('production')).toBe(false);
    expect(stagingEnvironmentActive('test')).toBe(false);
    expect(stagingEnvironmentActive('development')).toBe(false);
    expect(stagingEnvironmentActive(undefined)).toBe(false);
    expect(stagingEnvironmentActive('STAGING')).toBe(false);
  });

  it('never gates non-staging environments regardless of allowlist state', () => {
    for (const appEnv of ['production', 'test', 'development', undefined]) {
      const verdict = evaluateStagingAccess({ ...base, appEnv, allowlistRaw: undefined });
      expect(verdict.outcome).toBe('allow');
      expect(verdict.reason).toBe('not-staging-environment');
    }
  });
});

describe('deny-by-default gate in staging', () => {
  it('fails closed when the allowlist is absent', () => {
    const verdict = evaluateStagingAccess({ ...base, appEnv: 'staging', allowlistRaw: undefined });
    expect(verdict).toEqual({ outcome: 'deny', reason: 'staging-gate-unconfigured-deny-all' });
  });

  it('fails closed when the allowlist is empty or whitespace-only', () => {
    for (const allowlistRaw of ['', '   ', ',,,']) {
      const verdict = evaluateStagingAccess({ ...base, appEnv: 'staging', allowlistRaw });
      expect(verdict.outcome).toBe('deny');
      expect(verdict.reason).toBe('staging-gate-unconfigured-deny-all');
    }
  });

  it('denies when the client ip cannot be attributed', () => {
    const verdict = evaluateStagingAccess({ ...base, appEnv: 'staging', allowlistRaw: '203.0.113.10', clientIp: null });
    expect(verdict).toEqual({ outcome: 'deny', reason: 'client-ip-unattributable' });
  });

  it('denies ips outside the allowlist', () => {
    const verdict = evaluateStagingAccess({ ...base, appEnv: 'staging', allowlistRaw: '198.51.100.5' });
    expect(verdict).toEqual({ outcome: 'deny', reason: 'not-in-allowlist' });
  });

  it('allows exact-match ips in the allowlist', () => {
    const verdict = evaluateStagingAccess({ ...base, appEnv: 'staging', allowlistRaw: '198.51.100.5, 203.0.113.10' });
    expect(verdict).toEqual({ outcome: 'allow', reason: 'allowlisted' });
  });
});

describe('health probe exemption', () => {
  it('allows the health probe even when unconfigured', () => {
    const verdict = evaluateStagingAccess({ appEnv: 'staging', allowlistRaw: undefined, path: '/api/health', clientIp: null });
    expect(verdict).toEqual({ outcome: 'allow', reason: 'health-probe-exemption' });
  });

  it('does not exempt lookalike paths', () => {
    for (const path of ['/api/healthz', '/api/health/extra', '/api/health-check']) {
      const verdict = evaluateStagingAccess({ appEnv: 'staging', allowlistRaw: undefined, path, clientIp: null });
      expect(verdict.outcome).toBe('deny');
    }
  });
});

describe('allowlist entry matching', () => {
  it('matches exact ipv4 addresses', () => {
    expect(allowlistEntryMatches('203.0.113.10', '203.0.113.10')).toBe(true);
    expect(allowlistEntryMatches('203.0.113.11', '203.0.113.10')).toBe(false);
  });

  it('matches ipv4 cidr ranges', () => {
    expect(allowlistEntryMatches('203.0.113.0/24', '203.0.113.10')).toBe(true);
    expect(allowlistEntryMatches('203.0.113.0/24', '203.0.114.10')).toBe(false);
    expect(allowlistEntryMatches('10.0.0.0/8', '10.255.255.255')).toBe(true);
    expect(allowlistEntryMatches('10.0.0.0/8', '11.0.0.1')).toBe(false);
    expect(allowlistEntryMatches('192.0.2.0/25', '192.0.2.127')).toBe(true);
    expect(allowlistEntryMatches('192.0.2.0/25', '192.0.2.128')).toBe(false);
  });

  it('treats the wildcard as an overt open decision', () => {
    expect(allowlistEntryMatches('0.0.0.0/0', '203.0.113.10')).toBe(true);
    expect(allowlistEntryMatches('0.0.0.0/0', '1.2.3.4')).toBe(true);
  });

  it('rejects malformed entries and malformed client ips fail-closed', () => {
    expect(allowlistEntryMatches('not-an-ip', '203.0.113.10')).toBe(false);
    expect(allowlistEntryMatches('203.0.113.0/33', '203.0.113.10')).toBe(false);
    expect(allowlistEntryMatches('203.0.113.0/-1', '203.0.113.10')).toBe(false);
    expect(allowlistEntryMatches('203.0.113.0/', '203.0.113.10')).toBe(false);
    expect(allowlistEntryMatches('999.1.1.1', '999.1.1.1')).toBe(false);
    expect(allowlistEntryMatches('203.0.113.10', 'garbage')).toBe(false);
    expect(allowlistEntryMatches('', '203.0.113.10')).toBe(false);
  });

  it('matches at cidr boundary bits', () => {
    expect(allowlistEntryMatches('203.0.113.10/32', '203.0.113.10')).toBe(true);
    expect(allowlistEntryMatches('203.0.113.10/32', '203.0.113.11')).toBe(false);
  });
});

describe('allowlist parsing and client ip extraction', () => {
  it('parses comma-separated entries with whitespace tolerance', () => {
    expect(parseAllowlist(' 203.0.113.10 , 10.0.0.0/8 ,,')).toEqual(['203.0.113.10', '10.0.0.0/8']);
    expect(parseAllowlist(undefined)).toEqual([]);
    expect(parseAllowlist('')).toEqual([]);
  });

  it('extracts the first x-forwarded-for entry', () => {
    expect(extractClientIp('203.0.113.10, 10.1.2.3, 172.16.0.1')).toBe('203.0.113.10');
    expect(extractClientIp('  203.0.113.10  ')).toBe('203.0.113.10');
    expect(extractClientIp(null)).toBeNull();
    expect(extractClientIp('')).toBeNull();
  });
});
