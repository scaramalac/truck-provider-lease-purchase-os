import { describe, expect, it } from 'vitest';
import { complianceExpired, effectiveComplianceStatus, verificationAgeText } from '@/lib/compliance-display';

// CO21-A species-1/2 verification atoms: expiry-blind affirmative status and
// invisible verification age are display-semantics violations — these atoms pin
// the lazy-eval-at-render repair contract.

describe('compliance display truth repair (CO21-A)', () => {
  const now = new Date('2026-06-15T12:00:00Z');

  it('species-1: verified status degrades to expired once the expiration day has passed', () => {
    expect(effectiveComplianceStatus('verified', '2026-06-14', now)).toBe('expired');
    expect(effectiveComplianceStatus('verified', '2026-01-01', now)).toBe('expired');
  });

  it('species-1: expiration day itself is inclusive — not expired on the day', () => {
    expect(effectiveComplianceStatus('verified', '2026-06-15', now)).toBe('verified');
    expect(complianceExpired('2026-06-15', now)).toBe(false);
  });

  it('species-1: future expiration keeps the stored affirmative status', () => {
    expect(effectiveComplianceStatus('verified', '2026-12-31', now)).toBe('verified');
  });

  it('species-1: non-affirmative statuses are never rewritten', () => {
    expect(effectiveComplianceStatus('pending', '2026-01-01', now)).toBe('pending');
    expect(effectiveComplianceStatus('submitted', '2026-01-01', now)).toBe('submitted');
    expect(effectiveComplianceStatus('rejected', '2026-01-01', now)).toBe('rejected');
    expect(effectiveComplianceStatus('expired', '2026-01-01', now)).toBe('expired');
  });

  it('species-1: missing expiration date never degrades (insufficient data stays honest)', () => {
    expect(effectiveComplianceStatus('verified', null, now)).toBe('verified');
    expect(complianceExpired(undefined, now)).toBe(false);
  });

  it('species-2: verification age is visible in days', () => {
    expect(verificationAgeText('2026-06-15T08:00:00Z', now)).toBe('2026-06-15 (today)');
    expect(verificationAgeText('2026-06-14T08:00:00Z', now)).toBe('2026-06-14 (1d ago)');
    expect(verificationAgeText('2026-05-01T08:00:00Z', now)).toBe('2026-05-01 (45d ago)');
    expect(verificationAgeText('2025-06-15T08:00:00Z', now)).toBe('2025-06-15 (365d ago)');
  });

  it('species-2: missing verification stays the honest em-dash', () => {
    expect(verificationAgeText(null, now)).toBe('—');
    expect(verificationAgeText(undefined, now)).toBe('—');
  });

  it('timestamptz text inputs with time components compare on date granularity', () => {
    expect(effectiveComplianceStatus('verified', '2026-06-14T23:59:59+00:00', now)).toBe('expired');
  });
});
