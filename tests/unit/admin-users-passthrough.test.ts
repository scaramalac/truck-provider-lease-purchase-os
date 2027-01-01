import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// wave-2A throw-tranche instrument: the admin-users invite-path passthrough is terminated.
// Raw internal error text must never reach the operator; only the exact refusal-definite
// operator-correctable classes may surface verbatim, and the fallback copy is the
// outcome-uncertain class (never asserts write state in either direction).

const src = readFileSync('lib/actions/admin-users.ts', 'utf8');

describe('ADMIN-USERS-PASSTHROUGH: raw internal error text never reaches the operator', () => {
  it('ADMINPASS-P1-RAW-PASSTHROUGH-ELIMINATED', () => {
    expect(src, 'raw passthrough must not regress').not.toContain('error instanceof Error ? error.message');
    expect(src).not.toContain("message: error instanceof Error ? error.message :");
  });

  it('ADMINPASS-P2-WHITELIST-EXACTLY-THE-OPERATOR-CORRECTABLE-CLASSES', () => {
    const m = src.match(/operatorVisibleInviteRefusals = new Set\(\[([\s\S]*?)\]\)/);
    expect(m, 'whitelist declaration missing').toBeTruthy();
    const members = [...m![1]!.matchAll(/'([^']+)'/g)].map((x) => x[1]!).sort();
    // byte-verified against the invite-path throw sites: exactly the authority refusal
    // (assertCanAssignRole) and the two input-scope validation throws
    expect(members).toEqual([
      'Assigning this privileged or launch-gate-critical role requires users.assign_privileged',
      'Contractor invitations require a contractor scope',
      'Only contractor invitations may include contractor scope'
    ].sort());
    // machinery throw text must NOT be in the whitelist — invariant and session internals
    expect(members.join(' ')).not.toContain('Governed invitation issuance');
    expect(members.join(' ')).not.toContain('Authenticated session token');
  });

  it('ADMINPASS-P3-ZOD-INPUT-VALIDATION-KEYED', () => {
    expect(src).toContain('error instanceof z.ZodError');
    expect(src).toContain('Check the invitation fields');
  });

  it('ADMINPASS-P4-FALLBACK-IS-OUTCOME-UNCERTAIN-CLASS', () => {
    const idx = src.indexOf('Invitation could not be completed');
    expect(idx, 'generic fallback missing').toBeGreaterThan(-1);
    const region = src.slice(idx, idx + 220);
    // outcome-uncertain doctrine: machinery failure may occur before OR after the write —
    // the copy must never assert write state in either direction
    expect(region).not.toMatch(/no invitation was (created|written)|was not created|was created/i);
    expect(region).toContain('Verify the invitation details and retry');
  });
});
