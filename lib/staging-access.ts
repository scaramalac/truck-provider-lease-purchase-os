// Staging access control — application-layer half (PAPER-31).
//
// Doctrine: staging must never be world-readable by default. The gate is bound to the
// environment identity itself (APP_ENV=staging activates; there is no separate enable
// flag — an opt-out variable is exactly how staging becomes public accidentally).
// Deny-by-default: an empty or absent allowlist denies everything except the
// content-free health probe the load balancer requires. Operators who genuinely want
// open staging set the allowlist to the explicit wildcard 0.0.0.0/0 — an overt,
// greppable decision rather than an absent-minded omission.
//
// Honest residual: this is the application layer. Determined actors reach the origin
// only through the edge; the ALB-edge restriction (security-group/source filtering)
// requires provisioning and is documented in PHASE13_STAGING_ACCESS_CONTROL.md —
// the application layer does not depend on it and does not trust it.

export const STAGING_NOINDEX_HEADER = 'noindex, nofollow, noarchive, nosnippet';

export type StagingAccessDecision = {
  outcome: 'allow' | 'deny';
  reason: string;
};

export function stagingEnvironmentActive(appEnv: string | undefined): boolean {
  return appEnv === 'staging';
}

function parseIpv4(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = (value * 256) + octet;
  }
  return value >>> 0;
}

export function allowlistEntryMatches(entry: string, clientIp: string): boolean {
  const trimmed = entry.trim();
  if (trimmed === '') return false;
  const ip = parseIpv4(clientIp);
  if (ip === null) return false;
  if (!trimmed.includes('/')) {
    return parseIpv4(trimmed) === ip;
  }
  const [networkRaw, bitsRaw] = trimmed.split('/');
  const network = parseIpv4(networkRaw ?? '');
  // bitsRaw must be present digits — Number('') is 0, which would silently parse a
  // malformed trailing-slash entry as the /0 wildcard: fail closed instead.
  if (!/^\d+$/.test(bitsRaw ?? '')) return false;
  const bits = Number(bitsRaw);
  if (network === null || bits < 0 || bits > 32) return false;
  if (bits === 0) return true;
  const mask = (0xffffffff << (32 - bits)) >>> 0;
  return (ip & mask) === (network & mask);
}

export function parseAllowlist(raw: string | undefined): string[] {
  return (raw ?? '').split(',').map((entry) => entry.trim()).filter((entry) => entry.length > 0);
}

// The health probe is content-free by design (app/api/health/route.ts discloses only
// up/down) and the load balancer must reach it unauthenticated or the service never
// enters rotation — exempting it widens nothing.
export const HEALTH_PROBE_PATH = '/api/health';

export function extractClientIp(forwardedFor: string | null): string | null {
  if (!forwardedFor) return null;
  const first = forwardedFor.split(',')[0]?.trim();
  return first && first.length > 0 ? first : null;
}

export function evaluateStagingAccess(input: {
  appEnv: string | undefined;
  allowlistRaw: string | undefined;
  path: string;
  clientIp: string | null;
}): StagingAccessDecision {
  if (!stagingEnvironmentActive(input.appEnv)) {
    return { outcome: 'allow', reason: 'not-staging-environment' };
  }
  if (input.path === HEALTH_PROBE_PATH) {
    return { outcome: 'allow', reason: 'health-probe-exemption' };
  }
  const entries = parseAllowlist(input.allowlistRaw);
  if (entries.length === 0) {
    // Fail-closed when enabled-but-unconfigured: staging with no allowlist denies
    // everything. Never a silent open default.
    return { outcome: 'deny', reason: 'staging-gate-unconfigured-deny-all' };
  }
  if (!input.clientIp) {
    return { outcome: 'deny', reason: 'client-ip-unattributable' };
  }
  if (entries.some((entry) => allowlistEntryMatches(entry, input.clientIp!))) {
    return { outcome: 'allow', reason: 'allowlisted' };
  }
  return { outcome: 'deny', reason: 'not-in-allowlist' };
}
