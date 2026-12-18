import '../load-env-helper';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { readDocumentBytes } from '@/lib/storage';
import { CONTRACT_FIELD_DICTIONARY_VERSION, validateContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { baseCanonicalContractPayload as basePayload, insuranceElectionSnapshot, persistCanonicalArtifactReferences } from './canonical-artifact-fixture';
import { selectApplicableContractDocuments } from '@/lib/contracts/document-selection';

const inventoryDocumentCount = (JSON.parse(fs.readFileSync('legal-package/document-inventory.json', 'utf8')) as unknown[]).length;
import { captureTemplateSnapshots, expectedCanonicalPackageManifestEvidence, generateLifecycleTriggeredContractDocuments, generatePopulatedContractPackage, saveTransactionInput, verifyCanonicalPackageManifestEvidence } from '@/lib/contracts/generation';
import { compareAllRenditions, verifyZipArtifacts, validateApprovalExecutionStatusManifest } from '@/lib/legal-parity';

describe('transaction-specific contract generation', () => {
  it('validates required structured fields, approved economics, dependencies, and integer-cent inputs', () => {
    expect(validateContractTransactionPayload(basePayload())).toEqual([]);
    const controlCharacterErrors = validateContractTransactionPayload(basePayload({ contractorLegalName: 'Synthetic\nInjected Contractor', lessorAddress: `Lessor ${'x'.repeat(501)}` }));
    expect(controlCharacterErrors.join('\n')).toContain('contractorLegalName must be single-line printable text');
    expect(controlCharacterErrors.join('\n')).toContain('lessorAddress must not exceed 500 characters');
    const invalid = basePayload({ purchasePriceCents: 2_999_999, downPaymentCents: -1, weeklyPaymentCents: 49_999, paymentTermMonths: 48, startupDeferralWeeks: 9, tractorVin: 'bad', lessorIndependenceConfirmed: false, noAdditionalFeesAttested: false, contractualDeadlines: [] });
    const errors = validateContractTransactionPayload(invalid);
    expect(errors.join('\n')).toContain('purchasePriceCents must be between $30,000 and $70,000');
    expect(errors.join('\n')).toContain('downPaymentCents must be safe nonnegative integer cents');
    expect(errors.join('\n')).toContain('weeklyPaymentCents must be between $500 and $750 for the selected transaction type');
    expect(errors.join('\n')).toContain('paymentTermMonths must be 12, 18, 24, 30, or 36');
    expect(errors.join('\n')).toContain('tractorVin must be 8–32 characters');
    expect(errors.join('\n')).toContain('lessorIndependenceConfirmed');
    expect(errors.join('\n')).toContain('contractualDeadlines are required');
    const affiliatedErrors = validateContractTransactionPayload(basePayload({ financingProviderType: 'equipment_group_in_house', lessorIndependenceConfirmed: true }));
    expect(affiliatedErrors.join('\n')).toContain('Equipment Group LLC must not be represented as independent');
    expect(validateContractTransactionPayload(basePayload({ financingChargeCents: 1, nominalAnnualFinancingRatePercent: 1, residualAmountCents: 1 })).join('\n')).toContain('financingChargeCents must be exactly $0');
    expect(validateContractTransactionPayload(basePayload({ paymentTermWeeks: 103 })).join('\n')).toContain('paymentTermWeeks must equal the exact zero-charge amortization payment count (104)');
    expect(validateContractTransactionPayload(basePayload({ weeklyPaymentCents: 65_001 })).join('\n')).toContain('financed principal must be exactly divisible by the level weekly payment');
    expect(validateContractTransactionPayload(basePayload({ purchasePriceCents: 6_760_100 })).join('\n')).toContain('purchasePriceCents must equal the canonical acquisition-derived cash price');
    expect(validateContractTransactionPayload(basePayload({ financingProviderType: 'equipment_group_in_house', lessorLegalName: 'Equipment Group LLC', lessorIndependenceConfirmed: false, relatedPartyRelationshipSummary: 'Synthetic common ownership/control matrix incomplete; execution blocked pending counsel.' }))).toEqual([]);
    expect(validateContractTransactionPayload(basePayload({ ancillaryServiceElections: [insuranceElectionSnapshot()], insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: true, nonTruckingLiability: false } }))).toEqual([]);
    const missingInsuranceCoverage = insuranceElectionSnapshot();
    delete missingInsuranceCoverage.insuranceCoverage;
    expect(validateContractTransactionPayload(basePayload({ ancillaryServiceElections: [missingInsuranceCoverage], insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: true, nonTruckingLiability: false } })).join('\n')).toContain('occupational_accident_insurance requires exact insurance coverage evidence before contract generation');
    expect(validateContractTransactionPayload(basePayload({ ancillaryServiceElections: [insuranceElectionSnapshot({ billingFrequency: 'monthly' })], insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: true, nonTruckingLiability: false } })).join('\n')).toContain('insurance pricing must use an exact weekly billing frequency');
  });

  it('selects only transaction-applicable documents and omits internal policies', () => {
    const selected = selectApplicableContractDocuments(basePayload());
    const slugs = selected.map((document) => document.slug);
    expect(slugs).toContain('lease-purchase-agreement');
    expect(slugs).toContain('equipment-purchase-agreement');
    expect(slugs).toContain('equipment-financing-cost-payment-disclosure');
    expect(slugs).toContain('contractor-equipment-financing-election-acknowledgment');
    expect(slugs).toContain('equipment-default-cure-repossession-disposition-procedure');
    expect(slugs).toContain('trailer-interchange-lease-addendum');
    expect(slugs).toContain('maintenance-reserve-agreement');
    expect(slugs).toContain('tire-reserve-agreement');
    expect(slugs.filter((slug) => slug === 'security-escrow-agreement')).toHaveLength(1);
    expect(selected.find((document) => document.slug === 'security-escrow-agreement')?.classification).toBe('reference_only_artifact');
    expect(slugs).not.toContain('walk-away-lease-option-addendum');
    expect(slugs).not.toContain('fuel-card-toll-advance-agreement');
    expect(slugs).not.toContain('supplemental-insurance-participation-disclosure');
    expect(slugs).not.toContain('same-day-launch-readiness-checklist');
    expect(slugs).not.toContain('downtime-repair-market-hardship-policy');
    expect(slugs).not.toEqual(expect.arrayContaining(['indiana-relocation-governance-checklist','indiana-relocation-evidence-artifact-set']));
    const walkaway = selectApplicableContractDocuments(basePayload({ transactionType: 'walkaway_lease', trailerRentalElection: false, weeklyTrailerRentCents: 0, insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false }, escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: false } }));
    expect(walkaway.map((document) => document.slug)).not.toContain('lease-purchase-agreement');
    expect(walkaway.map((document) => document.slug)).toContain('walk-away-lease-option-addendum');
    expect(walkaway.map((document) => document.slug)).toContain('tire-reserve-agreement');
    expect(walkaway.filter((document) => document.slug === 'security-escrow-agreement')).toHaveLength(1);
    expect(walkaway.find((document) => document.slug === 'security-escrow-agreement')?.classification).toBe('reference_only_artifact');
  });

  it('makes every contractor-facing canonical lifecycle trigger document reachable in applicability selection', () => {
    const triggered = selectApplicableContractDocuments(basePayload({
      lifecycleTriggerEvents: [
        'cargo_or_property_damage_claim',
        'equipment_delivery',
        'equipment_return',
        'final_settlement',
        'payoff_or_title_transfer',
        'periodic_pm_inspection',
        'settlement_dispute',
        'voluntary_or_walkaway_exit'
      ]
    }));
    const slugs = triggered.map((document) => document.slug);
    expect(slugs).toEqual(expect.arrayContaining([
      'equipment-delivery-condition-report',
      'flatbed-equipment-inventory',
      'trailer-inspection-report',
      'cargo-property-damage-chargeback-packet',
      'walk-away-voluntary-termination-notice',
      'equipment-return-checklist',
      'final-settlement-statement',
      'title-transfer-bill-sale-lien-release',
      'settlement-dispute-form',
      'thirty-day-inspection-form'
    ]));
    expect(slugs).not.toEqual(expect.arrayContaining(['same-day-launch-readiness-checklist', 'gfs-service-documentation', 'internal-control-inventory']));
  });

  it('derives optional-service applicability only from affirmative election snapshots', () => {
    const checkboxOnly = selectApplicableContractDocuments(basePayload({
      operationalElections: { fuelCardTollAdvances: true },
      insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
      ancillaryServiceElections: []
    }));
    expect(checkboxOnly.map((document) => document.slug)).not.toContain('fuel-card-toll-advance-agreement');
    expect(checkboxOnly.map((document) => document.slug)).not.toContain('supplemental-insurance-participation-disclosure');

    const affirmativelyElected = selectApplicableContractDocuments(basePayload({
      operationalElections: { fuelCardTollAdvances: false },
      insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false },
      ancillaryServiceElections: [
        { electionId: 'election-fuel', priceVersionId: 'price-fuel', serviceKey: 'fuel_administration', name: 'Fuel administration', category: 'administrative', contractorPriceCents: 2000, billingFrequency: 'monthly' },
        { electionId: 'election-insurance', priceVersionId: 'price-insurance', serviceKey: 'occupational_accident_insurance', name: 'Occupational accident insurance', category: 'insurance', contractorPriceCents: 10000, billingFrequency: 'monthly' }
      ]
    }));
    expect(affirmativelyElected.map((document) => document.slug)).toContain('fuel-card-toll-advance-agreement');
    expect(affirmativelyElected.map((document) => document.slug)).toContain('supplemental-insurance-participation-disclosure');
  });

  it('generates populated immutable agreements from preserved template snapshots and a verifiable ZIP manifest', async () => {
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users order by created_at limit 1`));
    const generatedResult = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(
        `insert into contractors(organization_id,legal_name,email,status,synthetic)
         values($1,'Generation Canon Contractor '||gen_random_uuid()::text,'generation-canon-'||gen_random_uuid()::text||'@example.invalid','active',true)
         returning id,legal_name,email::text`,
        [org.rows[0]!.id]
      );
      const program = await db.query<{ id: string; code: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string }>(`select id,code,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents,config_version_id from program_options where organization_id=$1 and code='B_STANDARD' limit 1`, [org.rows[0]!.id]);
      const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,'tractor','GEN-T-'||substring(gen_random_uuid()::text,1,8),'GENTRACTOR'||substring(gen_random_uuid()::text,1,8),2021,'Freightliner','Cascadia','available',true)
         returning id,unit_number,vin,model_year,make,model`,
        [org.rows[0]!.id]
      );
      const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(
        `insert into equipment_units(organization_id,unit_type,unit_number,vin,model_year,make,model,status,synthetic)
         values($1,'trailer','GEN-R-'||substring(gen_random_uuid()::text,1,8),'GENTRAILER'||substring(gen_random_uuid()::text,1,8),2020,'Utility','Flatbed','available',true)
         returning id,unit_number,vin,model_year,make,model`,
        [org.rows[0]!.id]
      );
      expect(contractor.rows[0]).toBeTruthy();
      expect(program.rows[0]).toBeTruthy();
      expect(tractor.rows[0]).toBeTruthy();
      expect(trailer.rows[0]).toBeTruthy();
      const contract = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
         values($1,$2,$3,$4,'test-transaction-specific','counsel_unresolved','draft',repeat('a',64),false,true) returning id`,
        [org.rows[0]!.id, contractor.rows[0]!.id, program.rows[0]!.id, program.rows[0]!.config_version_id]
      );
      const contractId = contract.rows[0]!.id;
      expect(await captureTemplateSnapshots(db, org.rows[0]!.id, contractId, user.rows[0]!.id)).toBe(inventoryDocumentCount);

      const firstTemplate = await db.query<{ template_id: string; version_id: string; version: string }>(`select template_id,version_id,version from contract_template_version_snapshots where organization_id=$1 and contract_instance_id=$2 and slug='lease-purchase-agreement'`, [org.rows[0]!.id, contractId]);
      const replacement = await db.query<{ id: string }>(
        `insert into legal_document_versions(organization_id,template_id,version,status,counsel_review_status,html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,source_sections,source_hash,immutable)
         select organization_id,template_id,version||'-replacement-'||gen_random_uuid()::text,'draft','pending',html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,source_sections,source_hash,immutable
           from legal_document_versions where organization_id=$1 and id=$2 returning id`,
        [org.rows[0]!.id, firstTemplate.rows[0]!.version_id]
      );
      await db.query(`update legal_document_templates set current_version_id=$1 where organization_id=$2 and id=$3`, [replacement.rows[0]!.id, org.rows[0]!.id, firstTemplate.rows[0]!.template_id]);

      const persistedArtifacts = await persistCanonicalArtifactReferences(db, {
        organizationId: org.rows[0]!.id,
        contractInstanceId: contractId,
        contractorId: contractor.rows[0]!.id,
        tractorEquipmentUnitId: tractor.rows[0]!.id,
        submittedBy: user.rows[0]!.id,
        contractorLegalName: contractor.rows[0]!.legal_name
      });
      const payload = basePayload({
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
        compensationProgramCode: program.rows[0]!.code,
        contractorPercent: Number(program.rows[0]!.contractor_percent),
        carrierPercent: Number(program.rows[0]!.gross_pool_percent),
        weeklyTrailerRentCents: program.rows[0]!.weekly_trailer_rent_cents
      });
      payload.financingElection = persistedArtifacts.financingElection;
      payload.relatedPartyMatrix = persistedArtifacts.relatedPartyMatrix;
      const saved = await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
      expect(saved.hash).toMatch(/^[0-9a-f]{64}$/);
      const generated = await generatePopulatedContractPackage(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, userId: user.rows[0]!.id });
      expect(generated.documentCount).toBeGreaterThanOrEqual(20);
      expect(generated.documentCount).toBeLessThan(inventoryDocumentCount);
      const leaseDocument = generated.documents.find((document) => document.slug === 'lease-purchase-agreement')!;
      expect(leaseDocument.template_version).toBe(firstTemplate.rows[0]!.version);
      expect(generated.documents.some((document) => document.slug === 'same-day-launch-readiness-checklist')).toBe(false);

      const stored = await db.query<{ html_content: string; docx_bytes: Buffer; pdf_bytes: Buffer; populated_sections: { heading: string; body: string }[] }>(
        `select html_content,docx_bytes,pdf_bytes,populated_sections from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='lease-purchase-agreement'`,
        [org.rows[0]!.id, contractId]
      );
      expect(stored.rows[0]!.html_content).toContain(contractor.rows[0]!.legal_name);
      expect(stored.rows[0]!.html_content).toContain(tractor.rows[0]!.vin);
      expect(stored.rows[0]!.html_content).toContain('$67,600.00');
      expect(stored.rows[0]!.html_content).toContain('$650.00');
      expect(stored.rows[0]!.html_content).toContain('NOT FOR SIGNATURE');
      expect(stored.rows[0]!.pdf_bytes.subarray(0, 4).toString()).toBe('%PDF');
      expect(stored.rows[0]!.populated_sections.some((section) => section.heading === 'Transaction-specific controlled terms')).toBe(true);
      expect(await compareAllRenditions({
        slug: 'lease-purchase-agreement',
        title: leaseDocument.title,
        sections: stored.rows[0]!.populated_sections,
        html: stored.rows[0]!.html_content,
        docx: stored.rows[0]!.docx_bytes,
        pdf: stored.rows[0]!.pdf_bytes
      })).toEqual([]);
      const financialDisclosure = await db.query<{ html_content: string; unresolved_fields: unknown[] }>(
        `select html_content,unresolved_fields from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='equipment-purchase-financial-disclosure'`,
        [org.rows[0]!.id, contractId]
      );
      expect(financialDisclosure.rows[0]!.html_content).toContain('Payoff quote good through: [date]');
      expect(financialDisclosure.rows[0]!.html_content).toContain('Opening remaining purchase balance: $67,600.00');
      expect(financialDisclosure.rows[0]!.unresolved_fields.length).toBeGreaterThan(0);
      const trailerAddendum = await db.query<{ html_content: string }>(
        `select html_content from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='trailer-interchange-lease-addendum'`,
        [org.rows[0]!.id, contractId]
      );
      expect(trailerAddendum.rows[0]!.html_content).toContain('Rental term: week-to-week');
      expect(trailerAddendum.rows[0]!.html_content).toContain('payable to the independent trailer owner/lessor by direct payment');
      expect(trailerAddendum.rows[0]!.html_content).toContain('owner evidence SYN-TRAILER-OWNER-001');
      await db.query(`update legal_document_templates set current_version_id=$1 where organization_id=$2 and id=$3`, [firstTemplate.rows[0]!.version_id, org.rows[0]!.id, firstTemplate.rows[0]!.template_id]);

      const object = await db.query<{ storage_key: string; sha256: string }>(
        `select d.storage_key,d.sha256 from contract_package_assemblies cpa join document_objects d on d.id=cpa.package_document_id and d.organization_id=cpa.organization_id where cpa.organization_id=$1 and cpa.id=$2`,
        [org.rows[0]!.id, generated.assemblyId]
      );
      const zipBytes = await readDocumentBytes(object.rows[0]!.storage_key);
      expect(zipBytes.length).toBeGreaterThan(10_000);
      const zip = await JSZip.loadAsync(zipBytes);
      const manifestText = await zip.file('manifest.json')?.async('string');
      expect(manifestText).toBeTruthy();
      const manifest = JSON.parse(manifestText!);
      expect(manifest.document_count).toBe(generated.documentCount);
      expect(manifest.executable).toBe(false);
      expect(manifest.not_for_signature).toBe(true);
      expect(manifest.independent_attorney_approval_required).toBe(true);
      expect(manifest.controlled_terms_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(manifest.canon_payload_schema_version).toBe(CONTRACT_FIELD_DICTIONARY_VERSION);
      expect(manifest.applicability_facts_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(manifest.transaction_completion_facts_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(manifest.canonical_economics_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(manifest.purchase_schedule_source_sha256).toBe(manifest.canonical_economics_sha256);
      expect(manifest.walkaway_terms_sha256).toBeUndefined();
      expect(manifest.ancillary_election_evidence_hashes).toEqual([]);
      for (const key of ['financing_election_artifact_id','financing_election_artifact_version','financing_election_artifact_sha256','related_party_matrix_artifact_id','related_party_matrix_artifact_version','related_party_matrix_artifact_sha256']) expect(manifest[key], key).toBeTruthy();
      expect(manifest.financing_election_artifact_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(manifest.related_party_matrix_artifact_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(manifest.cross_document_consistency.validated).toBe(true);
      expect(manifest.structured_field_sources.some((field: { key: string; source: string }) => field.key === 'purchasePriceCents' && field.source === 'derived')).toBe(true);
      expect(manifest.documents.find((document: { slug: string }) => document.slug === 'lease-purchase-agreement').structured_field_keys).toContain('purchasePriceCents');
      expect(manifest.source_record_references.programOptionId).toBeTruthy();
      expect(manifest.source_record_references.equipmentAcquisitionRecordId).toBeTruthy();
      expect(manifest.source_record_references.equipmentMarketValuationId).toBeTruthy();
      expect(manifest.unresolved_field_summary.executionBlockers).toBe(0);
      expect(manifest.unresolved_field_summary.intentionalFutureEventBlanks).toBeGreaterThan(0);
      expect(manifest.documents.every((document: { approval_status?: string }) => /pending independent attorney and business approval/.test(document.approval_status ?? '') && /non-executable/.test(document.approval_status ?? ''))).toBe(true);
      expect(Object.keys(zip.files).filter((name) => name.endsWith('.html')).length).toBe(generated.documentCount);
      expect(await verifyZipArtifacts(zipBytes, manifest.documents)).toEqual([]);
      expect(validateApprovalExecutionStatusManifest(manifest)).toEqual([]);
      return { organizationId: org.rows[0]!.id, contractId, contractorId: contractor.rows[0]!.id, userId: user.rows[0]!.id, generated };
    });
    const duplicate = await systemDb(async (db) => generatePopulatedContractPackage(db, { organizationId: generatedResult.organizationId, contractInstanceId: generatedResult.contractId, userId: generatedResult.userId }));
    expect(duplicate.duplicate).toBe(true);
    expect(duplicate.assemblyId).toBe(generatedResult.generated.assemblyId);
    expect(duplicate.documentCount).toBe(generatedResult.generated.documentCount);
    const counts = await systemDb(async (db) => db.query<{ assemblies: string; generated_documents: string }>(
      `select
         (select count(*)::text from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2) assemblies,
         (select count(*)::text from contract_generated_documents where organization_id=$1 and contract_instance_id=$2) generated_documents`,
      [generatedResult.organizationId, generatedResult.contractId]
    ));
    expect(Number(counts.rows[0]!.assemblies)).toBe(1);
    expect(Number(counts.rows[0]!.generated_documents)).toBe(generatedResult.generated.documentCount);
    await expect(systemDb(async (db) => db.query(`update contract_generated_documents set html_content='mutated' where organization_id=$1 and contract_instance_id=$2`, [generatedResult.organizationId, generatedResult.contractId]))).rejects.toThrow('immutable');
    await expect(systemDb(async (db) => db.query(`update contract_transaction_inputs set payload='{}'::jsonb where organization_id=$1 and contract_instance_id=$2`, [generatedResult.organizationId, generatedResult.contractId]))).rejects.toThrow('immutable');
    await expect(systemDb(async (db) => db.query(`update contract_transaction_inputs set locked_at=null where organization_id=$1 and contract_instance_id=$2`, [generatedResult.organizationId, generatedResult.contractId]))).rejects.toThrow('immutable');
    await expect(systemDb(async (db) => db.query(`delete from contract_transaction_inputs where organization_id=$1 and contract_instance_id=$2`, [generatedResult.organizationId, generatedResult.contractId]))).rejects.toThrow('cannot be deleted');

    const lifecycle = await systemDb(async (db) => {
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'periodic_pm_inspection',$4::jsonb)`,
        [generatedResult.organizationId, generatedResult.contractorId, generatedResult.userId, JSON.stringify({ source: 'contract-generation-lifecycle-integration-test' })]
      );
      return generateLifecycleTriggeredContractDocuments(db, { organizationId: generatedResult.organizationId, contractInstanceId: generatedResult.contractId, userId: generatedResult.userId });
    });
    expect(lifecycle.generatedCount).toBe(1);
    expect(lifecycle.documents).toEqual(['thirty-day-inspection-form']);
    expect(lifecycle.newTriggerEvents).toEqual(['periodic_pm_inspection']);
    expect(lifecycle.assemblyId).toBeTruthy();
    expect(lifecycle.assemblyId).not.toBe(generatedResult.generated.assemblyId);

    const lifecycleRows = await systemDb(async (db) => db.query<{
      initial_assemblies: string;
      lifecycle_assemblies: string;
      generated_documents: string;
      lifecycle_assembly_id: string | null;
      lifecycle_package_type: string | null;
      lifecycle_base_facts_sha256: string | null;
      lifecycle_trigger_events: string[] | null;
      lifecycle_document_state: string | null;
    }>(
      `select
         (select count(*)::text from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2 and package_kind='initial_transaction') initial_assemblies,
         (select count(*)::text from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement') lifecycle_assemblies,
         (select count(*)::text from contract_generated_documents where organization_id=$1 and contract_instance_id=$2) generated_documents,
         (select id::text from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement') lifecycle_assembly_id,
         (select manifest->>'package_type' from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement') lifecycle_package_type,
         (select manifest->>'base_transaction_applicability_facts_sha256' from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement') lifecycle_base_facts_sha256,
         (select array(select jsonb_array_elements_text(manifest->'newly_observed_lifecycle_trigger_events')) from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement') lifecycle_trigger_events,
         (select rdi.state
            from contract_generated_documents cgd
            join legal_document_manifest_entries me on me.organization_id=cgd.organization_id and me.slug=cgd.slug
            join legal_workflow_instances wi on wi.organization_id=cgd.organization_id and wi.contract_instance_id=cgd.contract_instance_id
            join legal_required_document_instances rdi on rdi.organization_id=cgd.organization_id and rdi.workflow_instance_id=wi.id and rdi.manifest_entry_id=me.id
           where cgd.organization_id=$1 and cgd.contract_instance_id=$2 and cgd.slug='thirty-day-inspection-form'
           limit 1) lifecycle_document_state`,
      [generatedResult.organizationId, generatedResult.contractId]
    ));
    expect(Number(lifecycleRows.rows[0]!.initial_assemblies)).toBe(1);
    expect(Number(lifecycleRows.rows[0]!.lifecycle_assemblies)).toBe(1);
    expect(Number(lifecycleRows.rows[0]!.generated_documents)).toBe(generatedResult.generated.documentCount + 1);
    expect(lifecycleRows.rows[0]!.lifecycle_assembly_id).toBe(lifecycle.assemblyId);
    expect(lifecycleRows.rows[0]!.lifecycle_package_type).toBe('lifecycle_triggered_supplemental_synthetic_contract_package');
    expect(lifecycleRows.rows[0]!.lifecycle_base_facts_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(lifecycleRows.rows[0]!.lifecycle_trigger_events).toEqual(['periodic_pm_inspection']);
    expect(lifecycleRows.rows[0]!.lifecycle_document_state).toBe('awaiting_internal_approval');

    const repeatedLifecycle = await systemDb(async (db) => generateLifecycleTriggeredContractDocuments(db, { organizationId: generatedResult.organizationId, contractInstanceId: generatedResult.contractId, userId: generatedResult.userId }));
    expect(repeatedLifecycle.generatedCount).toBe(0);
    expect(repeatedLifecycle.skipped).toBe('triggered-documents-already-generated');

    const disputeLifecycle = await systemDb(async (db) => {
      await db.query(
        `insert into contractor_lifecycle_events(organization_id,contractor_id,actor_user_id,event_type,payload)
         values($1,$2,$3,'settlement_dispute',$4::jsonb)`,
        [generatedResult.organizationId, generatedResult.contractorId, generatedResult.userId, JSON.stringify({ source: 'contract-generation-sequential-lifecycle-integration-test' })]
      );
      return generateLifecycleTriggeredContractDocuments(db, { organizationId: generatedResult.organizationId, contractInstanceId: generatedResult.contractId, userId: generatedResult.userId });
    });
    expect(disputeLifecycle.generatedCount).toBe(1);
    expect(disputeLifecycle.documents).toEqual(['settlement-dispute-form']);
    expect(disputeLifecycle.newTriggerEvents).toEqual(['settlement_dispute']);
    expect(disputeLifecycle.assemblyId).toBeTruthy();
    expect(disputeLifecycle.assemblyId).not.toBe(lifecycle.assemblyId);

    const sequentialRows = await systemDb(async (db) => db.query<{ id: string; lifecycle_trigger_events: string[] | null; newly_observed: string[] | null; generated_documents: string }>(
      `select id::text,
              (select array(select jsonb_array_elements_text(manifest->'lifecycle_trigger_events'))) lifecycle_trigger_events,
              (select array(select jsonb_array_elements_text(manifest->'newly_observed_lifecycle_trigger_events'))) newly_observed,
              (select count(*)::text from contract_generated_documents where organization_id=$1 and contract_instance_id=$2) generated_documents
         from contract_package_assemblies
        where organization_id=$1 and contract_instance_id=$2 and package_kind='lifecycle_supplement'
        order by created_at`,
      [generatedResult.organizationId, generatedResult.contractId]
    ));
    expect(sequentialRows.rows).toHaveLength(2);
    expect(sequentialRows.rows[0]).toMatchObject({ id: lifecycle.assemblyId, lifecycle_trigger_events: ['periodic_pm_inspection'], newly_observed: ['periodic_pm_inspection'] });
    expect(sequentialRows.rows[1]).toMatchObject({ id: disputeLifecycle.assemblyId, lifecycle_trigger_events: ['periodic_pm_inspection', 'settlement_dispute'], newly_observed: ['settlement_dispute'] });
    expect(Number(sequentialRows.rows[1]!.generated_documents)).toBe(generatedResult.generated.documentCount + 2);

    const repeatedDisputeLifecycle = await systemDb(async (db) => generateLifecycleTriggeredContractDocuments(db, { organizationId: generatedResult.organizationId, contractInstanceId: generatedResult.contractId, userId: generatedResult.userId }));
    expect(repeatedDisputeLifecycle.generatedCount).toBe(0);
    expect(repeatedDisputeLifecycle.skipped).toBe('triggered-documents-already-generated');
  }, 240_000);

  it('serializes concurrent package generation and returns the original assembly exactly once', async () => {
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users order by created_at limit 1`));
    const fixture = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(
        `insert into contractors(organization_id,legal_name,email,status,synthetic)
         values($1,'Generation Canon Contractor '||gen_random_uuid()::text,'generation-canon-'||gen_random_uuid()::text||'@example.invalid','active',true)
         returning id,legal_name,email::text`,
        [org.rows[0]!.id]
      );
      const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='tractor' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='trailer' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const program = await db.query<{ id: string; code: string; label: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string; config_version: string; config_hash: string }>(
        `select po.id,po.code,po.label,po.contractor_percent::text,po.gross_pool_percent::text,po.weekly_trailer_rent_cents,bcv.id config_version_id,bcv.version config_version,bcv.config_hash
           from program_options po join business_config_versions bcv on bcv.id=po.config_version_id and bcv.organization_id=po.organization_id
          where po.organization_id=$1 and po.code='B_STANDARD' limit 1`,
        [org.rows[0]!.id]
      );
      const contract = await db.query<{ id: string }>(
        `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
         values($1,$2,$3,$4,'concurrency-package','counsel_unresolved','draft',repeat('c',64),false,true) returning id`,
        [org.rows[0]!.id,contractor.rows[0]!.id,program.rows[0]!.id,program.rows[0]!.config_version_id]
      );
      const contractId = contract.rows[0]!.id;
      await captureTemplateSnapshots(db, org.rows[0]!.id, contractId, user.rows[0]!.id);
      const persistedArtifacts = await persistCanonicalArtifactReferences(db, {
        organizationId: org.rows[0]!.id,
        contractInstanceId: contractId,
        contractorId: contractor.rows[0]!.id,
        tractorEquipmentUnitId: tractor.rows[0]!.id,
        submittedBy: user.rows[0]!.id,
        contractorLegalName: contractor.rows[0]!.legal_name
      });
      const payload = basePayload({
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
        compensationProgramCode: program.rows[0]!.code,
        contractorPercent: Number(program.rows[0]!.contractor_percent),
        carrierPercent: Number(program.rows[0]!.gross_pool_percent),
        weeklyTrailerRentCents: program.rows[0]!.weekly_trailer_rent_cents,
        trailerRentalElection: true,
        businessConfigurationSnapshot: {
          configVersionId: program.rows[0]!.config_version_id,
          configVersion: program.rows[0]!.config_version,
          configHash: program.rows[0]!.config_hash,
          programCode: program.rows[0]!.code,
          programLabel: program.rows[0]!.label,
          contractorPercent: Number(program.rows[0]!.contractor_percent),
          grossPoolPercent: Number(program.rows[0]!.gross_pool_percent),
          weeklyTrailerRentCents: program.rows[0]!.weekly_trailer_rent_cents,
          ordinaryTrailerTiresIncluded: false,
          tractorTiresIncluded: false
        }
      });
      payload.financingElection = persistedArtifacts.financingElection;
      payload.relatedPartyMatrix = persistedArtifacts.relatedPartyMatrix;
      await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
      return { organizationId: org.rows[0]!.id, contractId, userId: user.rows[0]!.id };
    });
    const generationInput = { organizationId: fixture.organizationId, contractInstanceId: fixture.contractId, userId: fixture.userId };
    const results = await Promise.all([
      systemDb(async (db) => generatePopulatedContractPackage(db, generationInput)),
      systemDb(async (db) => generatePopulatedContractPackage(db, generationInput))
    ]);
    expect(results.filter((result) => result.duplicate).length).toBe(1);
    expect(results.filter((result) => !result.duplicate).length).toBe(1);
    expect(results[0]!.assemblyId).toBe(results[1]!.assemblyId);
    const created = results.find((result) => !result.duplicate)!;
    const counts = await systemDb(async (db) => db.query<{ assemblies: string; generated_documents: string }>(
      `select
         (select count(*)::text from contract_package_assemblies where organization_id=$1 and contract_instance_id=$2) assemblies,
         (select count(*)::text from contract_generated_documents where organization_id=$1 and contract_instance_id=$2) generated_documents`,
      [fixture.organizationId,fixture.contractId]
    ));
    expect(Number(counts.rows[0]!.assemblies)).toBe(1);
    expect(Number(counts.rows[0]!.generated_documents)).toBe(created.documentCount);
  }, 360_000);

  it('protects immutable legal version artifacts and append-only approval evidence', async () => {
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users order by created_at limit 1`));
    const fixture = await systemDb(async (db) => {
      const version = await db.query<{ id: string; template_id: string; organization_id: string }>(
        `select id,template_id,organization_id from legal_document_versions where immutable=true order by created_at limit 1`
      );
      expect(version.rows[0]).toBeTruthy();
      const approval = await db.query<{ id: string }>(
        `insert into legal_document_approvals(organization_id,template_id,version_id,approval_type,status,approver_user_id,decision_text,decided_at)
         values($1,$2,$3,'technical','approved',$4,'synthetic append-only approval test',now()) returning id`,
        [version.rows[0]!.organization_id,version.rows[0]!.template_id,version.rows[0]!.id,user.rows[0]!.id]
      );
      return { versionId: version.rows[0]!.id, organizationId: version.rows[0]!.organization_id, approvalId: approval.rows[0]!.id };
    });
    for (const statement of [
      `update legal_document_versions set immutable=false where organization_id='${fixture.organizationId}' and id='${fixture.versionId}'`,
      `update legal_document_versions set pdf_bytes=null where organization_id='${fixture.organizationId}' and id='${fixture.versionId}'`,
      `update legal_document_versions set pdf_sha256=null where organization_id='${fixture.organizationId}' and id='${fixture.versionId}'`,
      `delete from legal_document_versions where organization_id='${fixture.organizationId}' and id='${fixture.versionId}'`
    ]) {
      await expect(systemDb(async (db) => db.query(statement))).rejects.toThrow(/immutable|cannot be deleted/);
    }
    await expect(systemDb(async (db) => db.query(`update legal_document_approvals set decision_text='mutated' where organization_id=$1 and id=$2`, [fixture.organizationId,fixture.approvalId]))).rejects.toThrow(/append-only|cannot be UPDATE|permission denied for table legal_document_approvals/);
    await expect(systemDb(async (db) => db.query(`delete from legal_document_approvals where organization_id=$1 and id=$2`, [fixture.organizationId,fixture.approvalId]))).rejects.toThrow(/append-only|cannot be DELETE|permission denied for table legal_document_approvals/);
  });

  it('generates representative rendered packages for all four programs and the walk-away financing structure', async () => {
    const user = await migrationFixtureDb(async (db) => db.query<{ id: string }>(`select id from users order by created_at limit 1`));
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(
        `insert into contractors(organization_id,legal_name,email,status,synthetic)
         values($1,'Generation Canon Contractor '||gen_random_uuid()::text,'generation-canon-'||gen_random_uuid()::text||'@example.invalid','active',true)
         returning id,legal_name,email::text`,
        [org.rows[0]!.id]
      );
      const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='tractor' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='trailer' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const programs = await db.query<{ id: string; code: 'A_OWNER'|'B_STANDARD'|'C_NEWER'|'D_INCLUSIVE'; label: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string; config_version: string; config_hash: string }>(
        `select po.id,po.code,po.label,po.contractor_percent::text,po.gross_pool_percent::text,po.weekly_trailer_rent_cents,bcv.id config_version_id,bcv.version config_version,bcv.config_hash
           from program_options po join business_config_versions bcv on bcv.id=po.config_version_id and bcv.organization_id=po.organization_id
          where po.organization_id=$1 order by po.code`,
        [org.rows[0]!.id]
      );
      expect(programs.rows.map((row) => row.code)).toEqual(['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE']);
      const cases: Array<{ program: (typeof programs.rows)[number]; transactionType: 'accelerated_lease_purchase' | 'walkaway_lease' }> = [
        ...programs.rows.map((program) => ({ program, transactionType: 'accelerated_lease_purchase' as const })),
        { program: programs.rows.find((row) => row.code === 'B_STANDARD')!, transactionType: 'walkaway_lease' as const }
      ];
      for (const testCase of cases) {
        const program = testCase.program;
        const contract = await db.query<{ id: string }>(
          `insert into contract_instances(organization_id,contractor_id,program_option_id,config_version_id,contract_package_version,transaction_type,status,input_hash,executable,synthetic)
           values($1,$2,$3,$4,'representative-package','counsel_unresolved','draft',repeat('b',64),false,true) returning id`,
          [org.rows[0]!.id, contractor.rows[0]!.id, program.id, program.config_version_id]
        );
        const contractId = contract.rows[0]!.id;
        await captureTemplateSnapshots(db, org.rows[0]!.id, contractId, user.rows[0]!.id);
        const useEquipmentGroupFinancing = program.code === 'D_INCLUSIVE' || testCase.transactionType === 'walkaway_lease';
        const relatedPartySummary = useEquipmentGroupFinancing
          ? 'Synthetic Equipment Group common ownership/control matrix incomplete; execution blocked pending counsel.'
          : 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.';
        const persistedArtifacts = await persistCanonicalArtifactReferences(db, {
          organizationId: org.rows[0]!.id,
          contractInstanceId: contractId,
          contractorId: contractor.rows[0]!.id,
          tractorEquipmentUnitId: tractor.rows[0]!.id,
          submittedBy: user.rows[0]!.id,
          contractorLegalName: contractor.rows[0]!.legal_name,
          providerLegalName: useEquipmentGroupFinancing ? 'Equipment Group LLC' : 'Synthetic Independent Equipment Lessor LLC',
          financingStructure: useEquipmentGroupFinancing ? 'equipment_group_llc_in_house_financing' : 'independent_third_party_equipment_financing'
        });
        const payload = basePayload({
          transactionType: testCase.transactionType,
          paymentTermWeeks: testCase.transactionType === 'walkaway_lease' ? Math.round(24 * 52 / 12) : 104,
          financingProviderType: useEquipmentGroupFinancing ? 'equipment_group_in_house' : 'independent_financing_provider',
          lessorLegalName: useEquipmentGroupFinancing ? 'Equipment Group LLC' : 'Synthetic Independent Equipment Lessor LLC',
          lessorIndependenceConfirmed: !useEquipmentGroupFinancing,
          relatedPartyRelationshipSummary: relatedPartySummary,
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
          compensationProgramCode: program.code,
          contractorPercent: Number(program.contractor_percent),
          carrierPercent: Number(program.gross_pool_percent),
          weeklyTrailerRentCents: program.weekly_trailer_rent_cents,
          trailerRentalElection: ['B_STANDARD','C_NEWER'].includes(program.code),
          businessConfigurationSnapshot: {
            configVersionId: program.config_version_id,
            configVersion: program.config_version,
            configHash: program.config_hash,
            programCode: program.code,
            programLabel: program.label,
            contractorPercent: Number(program.contractor_percent),
            grossPoolPercent: Number(program.gross_pool_percent),
            weeklyTrailerRentCents: program.weekly_trailer_rent_cents,
            ordinaryTrailerTiresIncluded: program.code === 'D_INCLUSIVE',
            tractorTiresIncluded: false
          }
        });
        payload.financingElection = persistedArtifacts.financingElection;
        payload.relatedPartyMatrix = persistedArtifacts.relatedPartyMatrix;
        await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
        const generated = await generatePopulatedContractPackage(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, userId: user.rows[0]!.id });
        const slugs = generated.documents.map((document) => document.slug);
        if (testCase.transactionType === 'accelerated_lease_purchase') expect(slugs).toContain('lease-purchase-agreement');
        else expect(slugs).not.toContain('lease-purchase-agreement');
        if (testCase.transactionType === 'walkaway_lease') expect(slugs).toContain('walk-away-lease-option-addendum');
        else expect(slugs).not.toContain('walk-away-lease-option-addendum');
        if (testCase.transactionType === 'accelerated_lease_purchase' && ['B_STANDARD','C_NEWER'].includes(program.code)) expect(slugs, `${program.code} ${testCase.transactionType}`).toContain('equipment-purchase-agreement');
        if (testCase.transactionType === 'walkaway_lease') expect(slugs, `${program.code} ${testCase.transactionType}`).not.toContain('equipment-purchase-agreement');
    expect(slugs).toContain('equipment-financing-cost-payment-disclosure');
    expect(slugs).toContain('contractor-equipment-financing-election-acknowledgment');
    expect(slugs).toContain('equipment-default-cure-repossession-disposition-procedure');
    if ((program.weekly_trailer_rent_cents ?? 0) > 0) expect(slugs).toContain('trailer-interchange-lease-addendum');
        const rendered = await db.query<{ html_content: string; unresolved_fields: unknown[] }>(
          `select html_content,unresolved_fields from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='trailer-program-selection-cost-disclosure'`,
          [org.rows[0]!.id, contractId]
        );
        expect(rendered.rows[0]!.html_content).toContain(program.code);
        expect(rendered.rows[0]!.html_content).toContain('Transaction-specific controlled terms');
        expect(rendered.rows[0]!.html_content).toContain(`${Number(program.contractor_percent)}%`);
        expect(rendered.rows[0]!.html_content).toContain('NOT FOR SIGNATURE');
        expect(rendered.rows[0]!.unresolved_fields.length).toBeGreaterThan(0);
        const financingRendered = await db.query<{ html_content: string }>(
          `select html_content from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='equipment-financing-cost-payment-disclosure'`,
          [org.rows[0]!.id, contractId]
        );
        expect(financingRendered.rows[0]!.html_content).toContain('total financing charge $0.00');
        expect(financingRendered.rows[0]!.html_content).toContain('nominal annual financing-rate input 0%');
        if (testCase.transactionType === 'accelerated_lease_purchase') {
          expect(financingRendered.rows[0]!.html_content).toContain('fixed exactly-25% equipment markup');
          expect(financingRendered.rows[0]!.html_content).toContain('documented vehicle purchase cost $51,080.00');
          expect(financingRendered.rows[0]!.html_content).toContain('documented pre-sale reconditioning cost $3,000.00');
        } else {
          expect(financingRendered.rows[0]!.html_content).toContain('no separate purchase-option schedule exists');
          expect(financingRendered.rows[0]!.html_content).toContain('rental-only');
        }
        expect(financingRendered.rows[0]!.html_content).toContain(relatedPartySummary);
      }
    });
  }, 900_000);

  it('enforces transaction-type-aware weekly payment hard bounds', () => {
    expect(validateContractTransactionPayload(basePayload({ transactionType: 'walkaway_lease', weeklyPaymentCents: 85_000, paymentTermMonths: 12, paymentTermWeeks: 52 }))).toEqual([]);
    expect(validateContractTransactionPayload(basePayload({ transactionType: 'walkaway_lease', weeklyPaymentCents: 85_001 })).join('\n')).toContain('walkawayLeaseTerms.weeklyWalkawayPaymentCents must be the canonical $500–$850 integer-cent payment');
    expect(validateContractTransactionPayload(basePayload({ weeklyPaymentCents: 75_001 })).join('\n')).toContain('weeklyPaymentCents must be between $500 and $750 for the selected transaction type');
  });

  it('rejects package manifests whose canonical artifact evidence was substituted', () => {
    const payload = basePayload();
    const evidence = expectedCanonicalPackageManifestEvidence(payload);
    expect(() => verifyCanonicalPackageManifestEvidence(evidence, payload, 'synthetic package')).not.toThrow();
    expect(evidence.canonical_economics_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(evidence.purchase_schedule_source_sha256).toBe(evidence.canonical_economics_sha256);
    expect(evidence.ancillary_election_evidence_hashes).toEqual([]);
    expect(() => verifyCanonicalPackageManifestEvidence({ ...evidence, financing_election_artifact_sha256: '0'.repeat(64) }, payload, 'synthetic package')).toThrow(/financing_election_artifact_sha256/);
    expect(() => verifyCanonicalPackageManifestEvidence({ ...evidence, related_party_matrix_artifact_version: 99 }, payload, 'synthetic package')).toThrow(/related_party_matrix_artifact_version/);
    expect(() => verifyCanonicalPackageManifestEvidence({ ...evidence, purchase_schedule_source_sha256: null }, payload, 'synthetic package')).toThrow(/purchase_schedule_source_sha256/);
    expect(() => verifyCanonicalPackageManifestEvidence({ ...evidence, walkaway_terms_sha256: '1'.repeat(64) }, payload, 'synthetic package')).toThrow(/walkaway_terms_sha256 forbidden/);
    expect(() => verifyCanonicalPackageManifestEvidence({ ...evidence, walkaway_terms_sha256: null }, payload, 'synthetic package')).toThrow(/walkaway_terms_sha256 forbidden/);
  });

  it('pins sorted ancillary election, price-version, and terms hashes in package manifest evidence', () => {
    const occupationalAccident = insuranceElectionSnapshot();
    const fuelAdministration = insuranceElectionSnapshot({
      serviceKey: 'fuel_administration',
      category: 'administrative',
      electionId: '00000000-0000-4000-8000-000000000302',
      priceVersionId: '00000000-0000-4000-8000-000000000202',
      versionHash: '2'.repeat(64)
    });
    const payload = basePayload({ ancillaryServiceElections: [occupationalAccident, fuelAdministration] });
    const evidence = expectedCanonicalPackageManifestEvidence(payload);
    expect(evidence.ancillary_election_evidence_hashes.map((entry) => entry.service_key)).toEqual(['fuel_administration', 'occupational_accident_insurance']);
    for (const entry of evidence.ancillary_election_evidence_hashes) {
      expect(entry.election_evidence_sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(entry.price_version_hash).toMatch(/^[0-9a-f]{64}$/);
      expect(entry.terms_disclosure_hash).toMatch(/^[0-9a-f]{64}$/);
      const sourceEvidence = payload.ancillaryElectionEvidence.find((row) => row.electionId === entry.election_id);
      expect(sourceEvidence).toBeTruthy();
      expect(entry.price_version_id).toBe(sourceEvidence!.priceVersionId);
      expect(entry.terms_disclosure_hash).toBe(sourceEvidence!.termsDisclosureHash);
    }
    expect(() => verifyCanonicalPackageManifestEvidence(evidence, payload, 'synthetic package')).not.toThrow();
    const tampered = { ...evidence, ancillary_election_evidence_hashes: evidence.ancillary_election_evidence_hashes.map((entry, index) => index === 0 ? { ...entry, terms_disclosure_hash: '0'.repeat(64) } : entry) };
    expect(() => verifyCanonicalPackageManifestEvidence(tampered, payload, 'synthetic package')).toThrow(/ancillary_election_evidence_hashes/);
  });

});
