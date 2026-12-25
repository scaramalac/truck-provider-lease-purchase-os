import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { firstOrganization, suffix } from './helpers';
import { persistMatrixArtifact, loadLatestMatrixArtifact } from '@/lib/contracts/matrix-persistence';
import type { MatrixRow } from '@/lib/contracts/related-party-matrix';

function row(overrides: Partial<MatrixRow> = {}): MatrixRow {
  return {
    legalName: 'Equipment Group LLC',
    role: 'equipment financing provider',
    ownershipPercentType: [{ entityLegalName: 'Equipment Group LLC', ownershipPercentBasisPoints: 10000, ownershipType: 'membership interest' }],
    officerDirectorManagerOverlap: true,
    financingSupport: true,
    guaranteesGivenOrReceived: false,
    familyProxyNomineeRelationship: false,
    decisionIndependenceFacts: 'Carrier directs leasing, pricing, credit, and disposition decisions.',
    evidenceSource: 'governance minutes',
    evidenceDate: '2026-12-01',
    evidenceReference: 'GOV-1',
    counselReviewStatus: 'approved_with_controls',
    ...overrides
  };
}

describe('matrix artifact persistence (H0-R2)', () => {
  it('persists an immutable versioned artifact and reloads it with hash verification', async () => {
    const tag = suffix();
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      const contract = await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 and synthetic=true order by created_at desc limit 1`, [organizationId]);
      const contractInstanceId = contract.rows[0]!.id;
      const saved = await persistMatrixArtifact(db, { organizationId, contractInstanceId, rows: [row()], createdBy: null });
      expect(saved.version).toBeGreaterThanOrEqual(1);
      expect(saved.executionBlocking).toBe(false);
      expect(saved.counselReviewStatus).toBe('approved_with_controls');

      const loaded = await loadLatestMatrixArtifact(db, { organizationId, contractInstanceId });
      expect(loaded!.id).toBe(saved.id);
      expect(loaded!.contentSha256).toBe(saved.contentSha256);
      expect(loaded!.content.rows[0]!.legalName).toBe('Equipment Group LLC');

      // a corrected matrix is a new version with its own hash
      const corrected = await persistMatrixArtifact(db, { organizationId, contractInstanceId, rows: [row({ decisionIndependenceFacts: 'corrected facts ' + tag })], createdBy: null });
      expect(corrected.version).toBe(saved.version + 1);
      expect(corrected.contentSha256).not.toBe(saved.contentSha256);
      const reloaded = await loadLatestMatrixArtifact(db, { organizationId, contractInstanceId });
      expect(reloaded!.version).toBe(corrected.version);

      // immutability assertions last: the first failure aborts the transaction, so nothing
      // may follow them inside this systemDb scope. update/delete both raise.
      await expect(db.query(`update transaction_related_party_matrix_artifacts set canonical_json='tampered' where organization_id=$1 and id=$2`, [organizationId, saved.id])).rejects.toThrow();
    });
  }, 30_000);

  it('incomplete facts persist with execution_blocking true', async () => {
    const organizationId = await firstOrganization();
    await systemDb(async (db) => {
      const contract = await db.query<{ id: string }>(`select id from contract_instances where organization_id=$1 and synthetic=true order by created_at desc limit 1`, [organizationId]);
      const saved = await persistMatrixArtifact(db, { organizationId, contractInstanceId: contract.rows[0]!.id, rows: [row({ financingSupport: null, counselReviewStatus: 'unreviewed' })], createdBy: null });
      expect(saved.executionBlocking).toBe(true);
    });
  }, 30_000);
});
