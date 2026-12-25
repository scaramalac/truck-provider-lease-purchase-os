import { describe, expect, it } from 'vitest';
import {
  buildMatrixArtifactContent,
  executionBlockingReasons,
  independenceRenderingPermitted,
  matrixArtifactSha256,
  serializeMatrixArtifact,
  verifyMatrixArtifactHash,
  MatrixArtifactError,
  type MatrixRow
} from '@/lib/contracts/related-party-matrix';

function completeRow(overrides: Partial<MatrixRow> = {}): MatrixRow {
  return {
    legalName: 'Equipment Group LLC',
    role: 'equipment financing provider',
    ownershipPercentType: [{ entityLegalName: 'Equipment Group LLC', ownershipPercentBasisPoints: 10000, ownershipType: 'membership interest' }],
    officerDirectorManagerOverlap: true,
    financingSupport: true,
    guaranteesGivenOrReceived: false,
    familyProxyNomineeRelationship: false,
    decisionIndependenceFacts: 'Leasing, pricing, credit, and disposition decisions are directed by the carrier; documented in governance minutes.',
    evidenceSource: 'governance minutes and operating agreement',
    evidenceDate: '2026-12-01',
    evidenceReference: 'GOV-MIN-2026-12-01',
    counselReviewStatus: 'approved_with_controls',
    ...overrides
  };
}

const CONTRACT = '11111111-2222-3333-4444-555555555555';

describe('TP-LP-048 matrix artifact (H0-R2/H0-R3)', () => {
  it('canonical serialization is deterministic and hash-verifiable', () => {
    const content = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow()] });
    const ser1 = serializeMatrixArtifact(content);
    const ser2 = serializeMatrixArtifact(buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow()] }));
    expect(ser1).toBe(ser2);
    const hash = matrixArtifactSha256(content);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(verifyMatrixArtifactHash(ser1, hash)).toBe(true);
    expect(verifyMatrixArtifactHash(ser1 + ' ', hash)).toBe(false);
  });

  it('a one-cent-equivalent mutation in any fact changes the hash', () => {
    const a = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow()] });
    const b = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow({ ownershipPercentType: [{ entityLegalName: 'Equipment Group LLC', ownershipPercentBasisPoints: 9999, ownershipType: 'membership interest' }] })] });
    expect(matrixArtifactSha256(a)).not.toBe(matrixArtifactSha256(b));
  });

  it('complete rows yield zero execution-blocking reasons', () => {
    const content = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow()] });
    expect(executionBlockingReasons(content)).toEqual([]);
  });

  it('unknown mandatory facts are execution-blocking states, never completion values', () => {
    const content = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow({ financingSupport: null, evidenceDate: null })] });
    const reasons = executionBlockingReasons(content);
    expect(reasons.join('\n')).toContain('financing support unknown');
    expect(reasons.join('\n')).toContain('evidence date missing');
  });

  it('unapproved counsel review blocks execution', () => {
    const content = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow({ counselReviewStatus: 'under_review' })] });
    expect(executionBlockingReasons(content).join('\n')).toContain('counsel review status under_review');
  });

  it('empty matrix is fully blocking', () => {
    const content = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [] });
    expect(executionBlockingReasons(content).join('\n')).toContain('no rows');
  });

  it('Equipment Group in-house financing never renders independent', () => {
    const content = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow()] });
    expect(independenceRenderingPermitted(content, 'equipment_group_in_house')).toBe(false);
    expect(independenceRenderingPermitted(content, 'contractor_owned')).toBe(false);
  });

  it('independent third-party financing renders independence language only with a complete approved matrix', () => {
    const complete = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow()] });
    expect(independenceRenderingPermitted(complete, 'independent_third_party_financing')).toBe(true);
    const incomplete = buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow({ guaranteesGivenOrReceived: null })] });
    expect(independenceRenderingPermitted(incomplete, 'independent_third_party_financing')).toBe(false);
  });

  it('rejects structurally invalid rows', () => {
    expect(() => buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow({ legalName: '' })] })).toThrow(MatrixArtifactError);
    expect(() => buildMatrixArtifactContent({ contractInstanceId: CONTRACT, rows: [completeRow({ ownershipPercentType: [{ entityLegalName: 'X', ownershipPercentBasisPoints: 10001, ownershipType: 'y' }] })] })).toThrow(MatrixArtifactError);
  });
});
