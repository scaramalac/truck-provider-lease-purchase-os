import { describe, expect, it } from 'vitest';
import {
  controlledExportRateLimits,
  controlledExportScopeCaps,
  evaluateControlledExportGuard,
  fingerprintExportContent
} from '@/lib/export-governance';

describe('controlled-export governance', () => {
  it('content fingerprints are sha256 of the exact exported bytes', () => {
    const body = 'a,b,c\n1,2,3\n';
    const fingerprint = fingerprintExportContent(body);
    expect(fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(fingerprint).toBe(fingerprintExportContent(body));
    expect(fingerprint).not.toBe(fingerprintExportContent(`${body}x`));
    expect(fingerprint).toBe(fingerprintExportContent(Buffer.from(body, 'utf8')));
  });

  it('contractors are forbidden organization-grain exports in every configuration', () => {
    const decision = evaluateControlledExportGuard({ actorType: 'contractor', grain: 'organization', rowCount: 1, recentExportCount: 0 });
    expect(decision.allowed).toBe(false);
    expect(decision.code).toBe('grain_forbidden');
    expect(decision.status).toBe(403);
  });

  it('row scope caps bind per role and grain with exact boundaries', () => {
    const contractorCap = controlledExportScopeCaps.contractor.contractor!;
    const atCap = evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: contractorCap, recentExportCount: 0 });
    expect(atCap.allowed).toBe(true);
    const overCap = evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: contractorCap + 1, recentExportCount: 0 });
    expect(overCap.allowed).toBe(false);
    expect(overCap.code).toBe('scope_exceeded');

    const managementCap = controlledExportScopeCaps.management.organization!;
    expect(evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount: managementCap, recentExportCount: 0 }).allowed).toBe(true);
    expect(evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount: managementCap + 1, recentExportCount: 0 }).allowed).toBe(false);
  });

  it('rate limits bind at the role threshold with exact boundaries', () => {
    const contractorLimit = controlledExportRateLimits.contractor.maxExports;
    const atLimit = evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: 5, recentExportCount: contractorLimit });
    expect(atLimit.allowed).toBe(false);
    expect(atLimit.code).toBe('rate_limited');
    expect(atLimit.status).toBe(429);
    const belowLimit = evaluateControlledExportGuard({ actorType: 'contractor', grain: 'contractor', rowCount: 5, recentExportCount: contractorLimit - 1 });
    expect(belowLimit.allowed).toBe(true);

    const managementLimit = controlledExportRateLimits.management.maxExports;
    expect(evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount: 5, recentExportCount: managementLimit }).allowed).toBe(false);
    expect(evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount: 5, recentExportCount: managementLimit - 1 }).allowed).toBe(true);
    expect(managementLimit).toBeGreaterThan(contractorLimit);
  });

  it('non-integer or negative row counts fail closed', () => {
    for (const rowCount of [-1, 1.5, Number.NaN]) {
      const decision = evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount, recentExportCount: 0 });
      expect(decision.allowed).toBe(false);
      expect(decision.code).toBe('scope_exceeded');
    }
    expect(evaluateControlledExportGuard({ actorType: 'management', grain: 'organization', rowCount: 0, recentExportCount: 0 }).allowed).toBe(true);
  });

  it('grain and scope guard evaluation precedes rate evaluation so capability violations are never masked', () => {
    const decision = evaluateControlledExportGuard({
      actorType: 'contractor',
      grain: 'organization',
      rowCount: 1,
      recentExportCount: controlledExportRateLimits.contractor.maxExports + 100
    });
    expect(decision.code).toBe('grain_forbidden');
  });
});
