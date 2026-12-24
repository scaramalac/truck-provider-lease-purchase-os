import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import type { PoolClient } from 'pg';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import { createCanonicalFinancingArtifacts, canonicalMatrixRows } from './canonical-artifact-fixture';
import { persistMatrixArtifact } from '@/lib/contracts/matrix-persistence';
import { verifyMatrixArtifactHash } from '@/lib/contracts/related-party-matrix';
import { basePayload } from './base-payload';

// H-0 artifact probes — remediation spec section 4.4 pass conditions.
// Negative-path probes fail fast at artifact verification inside the generation transaction,
// before any document rendering occurs.

async function setupContractWithInput(db: PoolClient, label: string) {
  const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
  // users are not visible to the system runtime role — resolve through the migration-owner fixture path
  const user = { rows: [{ id: await migrationFixtureDb(async (mig) => (await mig.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid'`)).rows[0]!.id) }] };
  const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(`select id,legal_name,email::text from contractors where organization_id=$1 and email is not null order by created_at limit 1`, [org.rows[0]!.id]);
  const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='tractor' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
  const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='trailer' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
  const program = await db.query<{ id: string; code: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string }>(
    `select id,code,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents,config_version_id from program_options where organization_id=$1 and code='B_STANDARD'`,
    [org.rows[0]!.id]
  );
  const contract = await db.query<{ id: string }>(
    `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
     values($1,$2,$3,$4,$5,'counsel_unresolved','draft',repeat('d',64),false,true) returning id`,
    [org.rows[0]!.id, contractor.rows[0]!.id, program.rows[0]!.id, program.rows[0]!.config_version_id, `h0-probe-${label}`]
  );
  const contractId = contract.rows[0]!.id;
  await captureTemplateSnapshots(db, org.rows[0]!.id, contractId, user.rows[0]!.id);
  const payload = basePayload({
    transactionType: 'accelerated_lease_purchase',
    contractorLegalName: contractor.rows[0]!.legal_name,
    contractorEmail: contractor.rows[0]!.email ?? 'contractor@example.invalid',
    tractorUnitId: tractor.rows[0]!.id,
    tractorUnitNumber: tractor.rows[0]!.unit_number,
    tractorVin: tractor.rows[0]!.vin,
    tractorYearMakeModel: `${tractor.rows[0]!.model_year} ${tractor.rows[0]!.make} ${tractor.rows[0]!.model}`,
    trailerUnitId: trailer.rows[0]!.id,
    trailerUnitNumber: trailer.rows[0]!.unit_number,
    trailerVin: trailer.rows[0]!.vin,
    trailerYearMakeModel: `${trailer.rows[0]!.model_year} ${trailer.rows[0]!.make} ${trailer.rows[0]!.model}`,
    compensationProgramCode: 'B_STANDARD',
    contractorPercent: Number(program.rows[0]!.contractor_percent),
    carrierPercent: Number(program.rows[0]!.gross_pool_percent),
    weeklyTrailerRentCents: program.rows[0]!.weekly_trailer_rent_cents
  });
  await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
  return {
    organizationId: org.rows[0]!.id,
    contractId,
    contractorId: contractor.rows[0]!.id,
    userId: user.rows[0]!.id,
    payload
  };
}

describe('H-0 artifact probes (spec section 4.4)', () => {
  it('REL-H0-MANAGEMENT-TEXT: legacy enum/boolean/free-text payload without artifacts fails generation', async () => {
    await systemDb(async (db) => {
      const fixture = await setupContractWithInput(db, 'mgmt-text');
      // payload carries the full legacy trio (financingProviderType, lessorIndependenceConfirmed,
      // relatedPartyRelationshipSummary) but no contractor-facing artifacts exist.
      await expect(generatePopulatedContractPackage(db, { organizationId: fixture.organizationId, contractInstanceId: fixture.contractId, userId: fixture.userId }))
        .rejects.toThrow(/financingElectionArtifact/);
    });
  }, 60_000);

  it('REL-H0-EXACTLY-ONE: an election without a matrix artifact fails generation', async () => {
    await systemDb(async (db) => {
      const fixture = await setupContractWithInput(db, 'no-matrix');
      const { persistFinancingElection } = await import('@/lib/contracts/election-persistence');
      await persistFinancingElection(db, {
        organizationId: fixture.organizationId,
        content: {
          artifactType: 'tp_lp_040_financing_election',
          artifactTemplateVersion: 'tp-lp-040-financing-election-v1',
          contractInstanceId: fixture.contractId,
          contractorId: fixture.contractorId,
          tractorEquipmentUnitId: null,
          trailerEquipmentUnitId: null,
          structure: 'independent_third_party_financing',
          providerLegalName: fixture.payload.lessorLegalName,
          providerAddress: '100 Synthetic Lane, Indianapolis IN',
          providerEmail: 'lessor@example.invalid',
          affirmationText: 'I affirmatively elect independent third-party equipment financing.',
          affirmedAt: new Date().toISOString(),
          evidenceReference: 'ELECT-H0-1'
        },
        actorUserId: fixture.userId,
        sessionTokenHash: 'a'.repeat(64)
      });
      await expect(generatePopulatedContractPackage(db, { organizationId: fixture.organizationId, contractInstanceId: fixture.contractId, userId: fixture.userId }))
        .rejects.toThrow(/relatedPartyMatrixArtifact/);
    });
  }, 60_000);

  it('REL-H0-UNKNOWN-BLOCKS: an execution-blocking matrix (unknown/missing mandatory facts) keeps generation blocked', async () => {
    await systemDb(async (db) => {
      const fixture = await setupContractWithInput(db, 'blocking-matrix');
      const { persistFinancingElection } = await import('@/lib/contracts/election-persistence');
      await persistFinancingElection(db, {
        organizationId: fixture.organizationId,
        content: {
          artifactType: 'tp_lp_040_financing_election',
          artifactTemplateVersion: 'tp-lp-040-financing-election-v1',
          contractInstanceId: fixture.contractId,
          contractorId: fixture.contractorId,
          tractorEquipmentUnitId: null,
          trailerEquipmentUnitId: null,
          structure: 'independent_third_party_financing',
          providerLegalName: fixture.payload.lessorLegalName,
          providerAddress: '100 Synthetic Lane, Indianapolis IN',
          providerEmail: 'lessor@example.invalid',
          affirmationText: 'I affirmatively elect independent third-party equipment financing.',
          affirmedAt: new Date().toISOString(),
          evidenceReference: 'ELECT-H0-2'
        },
        actorUserId: fixture.userId,
        sessionTokenHash: 'a'.repeat(64)
      });
      // matrix rows with missing evidence and unapproved counsel review — execution-blocking
      const incompleteRows = canonicalMatrixRows(fixture.payload.lessorLegalName).map((row) => ({
        ...row,
        evidenceReference: null,
        counselReviewStatus: 'under_review' as const
      }));
      await persistMatrixArtifact(db, {
        organizationId: fixture.organizationId,
        contractInstanceId: fixture.contractId,
        rows: incompleteRows,
        createdBy: fixture.userId
      });
      await expect(generatePopulatedContractPackage(db, { organizationId: fixture.organizationId, contractInstanceId: fixture.contractId, userId: fixture.userId }))
        .rejects.toThrow(/execution-blocking/);
    });
  }, 60_000);

  it('REL-H0-HASH-TAMPER: a one-byte matrix content change fails hash verification; stored artifacts are update-immune', async () => {
    await systemDb(async (db) => {
      const fixture = await setupContractWithInput(db, 'hash-tamper');
      const { matrix } = await createCanonicalFinancingArtifacts(db, {
        organizationId: fixture.organizationId,
        contractInstanceId: fixture.contractId,
        contractorId: fixture.contractorId,
        actorUserId: fixture.userId,
        structure: 'independent_third_party_financing',
        providerLegalName: fixture.payload.lessorLegalName
      });
      // verification layer: a single-byte change in canonical content invalidates the hash
      const stored = await db.query<{ canonical_json: string; content_sha256: string }>(
        `select canonical_json,content_sha256 from transaction_related_party_matrix_artifacts where organization_id=$1 and id=$2`,
        [fixture.organizationId, matrix.id]
      );
      expect(verifyMatrixArtifactHash(stored.rows[0]!.canonical_json, stored.rows[0]!.content_sha256)).toBe(true);
      const tampered = stored.rows[0]!.canonical_json.replace(/evidenceSource":"synthetic/, 'evidenceSource":"zynthetic');
      expect(tampered).not.toBe(stored.rows[0]!.canonical_json);
      expect(verifyMatrixArtifactHash(tampered, stored.rows[0]!.content_sha256)).toBe(false);
      // database layer: direct mutation of the stored artifact is blocked outright
      await expect(db.query(
        `update transaction_related_party_matrix_artifacts set canonical_json=$1 where organization_id=$2 and id=$3`,
        [tampered, fixture.organizationId, matrix.id]
      )).rejects.toThrow(/immutable|append-only|permission denied/);
    });
  }, 60_000);

  it('REL-1: a complete F-RP render shows exactly one selected option, exact matrix version/hash, and populated TP-LP-048 rows', async () => {
    await systemDb(async (db) => {
      const fixture = await setupContractWithInput(db, 'rel1-positive');
      const { matrix } = await createCanonicalFinancingArtifacts(db, {
        organizationId: fixture.organizationId,
        contractInstanceId: fixture.contractId,
        contractorId: fixture.contractorId,
        actorUserId: fixture.userId,
        structure: 'independent_third_party_financing',
        providerLegalName: fixture.payload.lessorLegalName
      });
      const generated = await generatePopulatedContractPackage(db, { organizationId: fixture.organizationId, contractInstanceId: fixture.contractId, userId: fixture.userId });
      const electionDoc = generated.documents.find((document) => document.slug === 'contractor-equipment-financing-election-acknowledgment');
      expect(electionDoc).toBeDefined();
      const electionStored = await db.query<{ html_content: string }>(
        `select html_content from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='contractor-equipment-financing-election-acknowledgment'`,
        [fixture.organizationId, fixture.contractId]
      );
      const html = electionStored.rows[0]!.html_content;
      // exactly one selected option; the other two visibly unselected
      expect(html).toContain('[X] OPTION B — SELECTED');
      expect(html).not.toContain('[X] OPTION A');
      expect(html).not.toContain('[X] OPTION C');
      expect(html).toContain(fixture.payload.lessorLegalName);
      expect(html).toContain(matrix.contentSha256);
      const matrixStored = await db.query<{ html_content: string }>(
        `select html_content from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='related-party-disclosure-attachment'`,
        [fixture.organizationId, fixture.contractId]
      );
      const matrixHtml = matrixStored.rows[0]!.html_content;
      expect(matrixHtml).toContain(matrix.contentSha256);
      expect(matrixHtml).toContain('GOV-MIN-SYNTH-1');
      expect(matrixHtml).not.toContain('all fields completed: [____]');
    });
  }, 240_000);
});
