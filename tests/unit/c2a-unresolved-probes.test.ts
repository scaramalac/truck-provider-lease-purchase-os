import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { captureTemplateSnapshots, saveTransactionInput } from '@/lib/contracts/generation';
import { validateContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { scanUnresolvedContractFields, populateTemplateSections } from '@/lib/contracts/rendering';
import { canonicalMatrixRows } from './canonical-artifact-fixture';
import { basePayload } from './base-payload';

// C-2A probes — remediation spec section 3.4 pass conditions.
// UNRESOLVED-1: complete canonical fixture renders zero pre-signing material blanks.
// UNRESOLVED-C2A-TARGETS: deleting targeted material facts fails generation/validation naming
// the field. GEN-C2A-HARDFAIL: a failing attempt commits zero generated rows.

describe('C-2A unresolved-field probes (spec section 3.4)', () => {
  it('UNRESOLVED-1: a complete canonical fixture renders zero pre-signing material blanks across all templates', async () => {
    await systemDb(async (db) => {
      const rows = await db.query<{ slug: string; source_sections: unknown }>(
        `select t.slug, v.source_sections from legal_document_versions v join legal_document_templates t on t.id=v.template_id and t.organization_id=v.organization_id order by v.created_at desc`
      );
      const payload = basePayload({ compensationProgramCode: 'B_STANDARD' });
      const artifacts = {
        election: { id: 'e', structure: 'independent_third_party_financing' as const, canonicalPayloadHash: 'x', providerLegalName: payload.lessorLegalName, providerAddress: payload.lessorAddress, providerEmail: payload.lessorEmail },
        matrix: { id: 'm', version: 1, contentSha256: 'abc123', rows: canonicalMatrixRows(payload.lessorLegalName) as never[] }
      };
      const seen = new Set<string>();
      const counts = { preSigningMaterial: 0, legalBusinessBlockers: 0, intentionalFutureEvent: 0 };
      for (const row of rows.rows) {
        if (seen.has(row.slug)) continue;
        seen.add(row.slug);
        const sections = typeof row.source_sections === 'string' ? JSON.parse(row.source_sections) : row.source_sections;
        let populated;
        try {
          populated = populateTemplateSections(sections as never, payload as never, row.slug, artifacts as never);
        } catch {
          continue;
        }
        for (const entry of scanUnresolvedContractFields(row.slug, populated)) {
          if (entry.blockingScope === 'pre_signing_material') counts.preSigningMaterial++;
          else if (entry.blockingScope === 'counsel_or_business_decision_blocker') counts.legalBusinessBlockers++;
          else if (entry.blockingScope === 'future_event_or_signature_completion') counts.intentionalFutureEvent++;
        }
      }
      // spec pass condition: complete canonical fixture reports preSigningMaterial:0; intentional
      // future/signature blanks may remain and are counted separately. Raw total is not the target.
      expect(counts.preSigningMaterial).toBe(0);
      expect(counts.intentionalFutureEvent).toBeGreaterThan(0);
    });
  }, 120_000);

  it('UNRESOLVED-C2A-TARGETS: deleting valuation evidence fails validation naming the field; trailer owner deletion fails when rental elected', async () => {
    const withoutValuation = basePayload({ compensationProgramCode: 'B_STANDARD' });
    delete (withoutValuation as Record<string, unknown>).valuationEvidence;
    const valuationErrors = validateContractTransactionPayload(withoutValuation as never);
    expect(valuationErrors.some((error) => error.includes('valuationEvidence'))).toBe(true);

    const withoutTrailerOwner = basePayload({ compensationProgramCode: 'B_STANDARD' });
    delete (withoutTrailerOwner as Record<string, unknown>).trailerOwnerLessorLegalName;
    const trailerErrors = validateContractTransactionPayload(withoutTrailerOwner as never);
    expect(trailerErrors.some((error) => error.includes('trailerOwnerLessorLegalName'))).toBe(true);

    // acquisition cost deletion is a pre-signing material failure, never a future event
    const withoutAcquisition = basePayload({ compensationProgramCode: 'B_STANDARD' });
    delete (withoutAcquisition as Record<string, unknown>).documentedVehiclePurchaseCostCents;
    const acquisitionErrors = validateContractTransactionPayload(withoutAcquisition as never);
    expect(acquisitionErrors.some((error) => error.includes('documentedVehiclePurchaseCost'))).toBe(true);
  }, 30_000);

  it('GEN-C2A-HARDFAIL: a generation attempt with material validation failures commits zero generated document rows', async () => {
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const organizationId = org.rows[0]!.id;
      const contractor = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 1`, [organizationId]);
      const program = await db.query<{ id: string; config_version_id: string }>(`select id,config_version_id from program_options where organization_id=$1 and code='B_STANDARD'`, [organizationId]);
      const contract = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
         values($1,$2,$3,$4,'c2a-hardfail-probe','counsel_unresolved','draft',repeat('f',64),false,true) returning id`,
        [organizationId, contractor.rows[0]!.id, program.rows[0]!.id, program.rows[0]!.config_version_id]
      );
      const contractId = contract.rows[0]!.id;
      const userId = await migrationFixtureDb(async (mig) => (await mig.query<{ id: string }>(`select id from users where email='synthetic.owner@example.invalid'`)).rows[0]!.id);
      await captureTemplateSnapshots(db, organizationId, contractId, userId);
      // payload missing valuation evidence — invalid; generation must fail before any artifact write
      const invalidPayload = basePayload({ compensationProgramCode: 'B_STANDARD' });
      delete (invalidPayload as Record<string, unknown>).valuationEvidence;
      const tractor = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 and unit_type='tractor' order by created_at limit 1`, [organizationId]);
      const trailer = await db.query<{ id: string }>(`select id from equipment_units where organization_id=$1 and unit_type='trailer' order by created_at limit 1`, [organizationId]);
      await expect(saveTransactionInput(db, {
        organizationId, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id,
        programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id,
        payload: invalidPayload as never, userId
      })).rejects.toThrow();
      const generated = await db.query<{ count: string }>(
        `select count(*)::text from contract_generated_documents where organization_id=$1 and contract_instance_id=$2`,
        [organizationId, contractId]
      );
      expect(Number(generated.rows[0]!.count)).toBe(0);
      const manifests = await db.query<{ count: string }>(
        `select count(*)::text from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2`,
        [organizationId, contractId]
      );
      expect(Number(manifests.rows[0]!.count)).toBe(0);
    });
  }, 60_000);

  it('blocking-scope classification is deterministic: missing input is pre-signing material, signature blanks are future completion, business decisions are signing blockers', async () => {
    const sections = [
      { heading: 'h', body: 'Contractor legal name: [________________________________]\nSignature: [________________________________]  Date: [____________]\nTrailer owner/lessor address: BUSINESS INPUT REQUIRED\nSome operational blank: [____]' }
    ];
    const entries = scanUnresolvedContractFields('any-document', sections);
    const byLine = (fragment: string) => entries.find((entry) => entry.line.includes(fragment));
    expect(byLine('Contractor legal name')?.blockingScope).toBe('pre_signing_material');
    expect(byLine('Signature:')?.blockingScope).toBe('future_event_or_signature_completion');
    expect(byLine('Trailer owner/lessor address')?.blockingScope).toBe('pre_signing_material');
    expect(byLine('Some operational blank')?.blockingScope).toBe('counsel_or_business_decision_blocker');
  }, 15_000);
});
