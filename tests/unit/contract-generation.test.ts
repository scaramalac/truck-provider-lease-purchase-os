import '../load-env-helper';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import JSZip from 'jszip';
import { systemDb } from '@/lib/db';
import { readDocumentBytes } from '@/lib/storage';
import { validateContractTransactionPayload, type ContractTransactionPayload } from '@/lib/contracts/field-dictionary';
import { selectApplicableContractDocuments } from '@/lib/contracts/document-selection';
import { captureTemplateSnapshots, generatePopulatedContractPackage, saveTransactionInput } from '@/lib/contracts/generation';
import { compareAllRenditions, verifyZipArtifacts, validateApprovalExecutionStatusManifest } from '@/lib/legal-parity';

function basePayload(overrides: Partial<ContractTransactionPayload> = {}): ContractTransactionPayload {
  return {
    transactionType: 'accelerated_lease_purchase',
    effectiveDate: '2026-04-01',
    commencementDate: '2026-04-01',
    endDate: '2028-03-31',
    contractorLegalName: 'Synthetic Contractor One LLC',
    contractorEmail: 'contractor@example.invalid',
    contractorPhone: '(555) 010-0100',
    contractorStatus: 'active',
    carrierLegalName: 'Truck Provider LLC',
    carrierAddress: '601 N East St, Gardner, IL 60424',
    carrierEmail: 'info@truckprovider.com',
    carrierUsdot: 'SYNTHETIC-USDOT-000',
    carrierMc: 'SYNTHETIC-MC-000',
    lessorLegalName: 'Synthetic Independent Equipment Lessor LLC',
    lessorAddress: '100 Synthetic Lease Way, Joliet, IL 60435',
    lessorEmail: 'lessor@example.invalid',
    lessorIndependenceConfirmed: true,
    financingProviderType: 'independent_financing_provider', relatedPartyRelationshipSummary: 'Independent third-party financing provider; no Equipment Group affiliation represented in this synthetic input.', financingChargeCents: 2260100, nominalAnnualFinancingRatePercent: 43.5789, paymentContinuationIndependentOfCarrier: true,
    tractorUnitId: '00000000-0000-0000-0000-000000000101',
    tractorUnitNumber: 'T-101',
    tractorVin: 'SYNTHETICTRACTOR1',
    tractorYearMakeModel: '2021 Freightliner Cascadia',
    tractorOdometerMiles: 325000,
    trailerUnitId: '00000000-0000-0000-0000-000000000102',
    trailerUnitNumber: 'TR-101',
    trailerVin: 'SYNTHETICTRAILER1',
    trailerYearMakeModel: '2020 Utility Flatbed',
    purchasePriceCents: 4_500_000,
    downPaymentCents: 0,
    weeklyPaymentCents: 65_000,
    paymentTermMonths: 24,
    paymentTermWeeks: 104,
    startupDeferralWeeks: 2,
    purchaseOptionType: 'ownership completion purchase option',
    residualAmountCents: 100,
    businessConfigurationSnapshot: {
      configVersionId: '00000000-0000-0000-0000-000000000201',
      configVersion: 'synthetic-test-config',
      configHash: '0'.repeat(64),
      programCode: 'B_STANDARD',
      programLabel: 'Standard rental',
      contractorPercent: 77,
      grossPoolPercent: 23,
      weeklyTrailerRentCents: 35_000,
      ordinaryTrailerTiresIncluded: true,
      tractorTiresIncluded: false
    },
    compensationProgramCode: 'B_STANDARD',
    contractorPercent: 77,
    carrierPercent: 23,
    weeklyTrailerRentCents: 35_000,
    trailerRentalElection: true,
    insuranceElections: { tractorPhysicalDamage: true, trailerPhysicalDamage: true, occupationalAccident: true, nonTruckingLiability: true },
    escrowReserveElections: { maintenanceReserve: true, tireReserve: false, securityEscrow: true },
    operationalElections: { fuelCardTollAdvances: false },
    ancillaryServiceElections: [],
    applicableFees: [],
    noAdditionalFeesAttested: true,
    governingLaw: 'Illinois law, subject to mandatory federal law and non-waivable protections',
    jurisdiction: 'Illinois jurisdiction input pending counsel review',
    contractualDeadlines: [
      { key: 'payment_due', date: '2026-04-15', description: 'First regular weekly payment due after startup deferral' },
      { key: 'title_submission_deadline', date: '2028-04-15', description: 'Lessor-controlled title submission after cleared final payment' },
      { key: 'escrow_refund_deadline', date: '2028-05-15', description: 'Final escrow/refund accounting completion deadline' }
    ],
    equipmentPurchaseCharacterization: 'counsel_unresolved',
    ...overrides
  };
}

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
    expect(errors.join('\n')).toContain('weeklyPaymentCents must be between $500 and $750');
    expect(errors.join('\n')).toContain('paymentTermMonths must be 12, 18, 24, 30, or 36');
    expect(errors.join('\n')).toContain('tractorVin must be 8–32 characters');
    expect(errors.join('\n')).toContain('lessorIndependenceConfirmed');
    expect(errors.join('\n')).toContain('contractualDeadlines are required');
    const affiliatedErrors = validateContractTransactionPayload(basePayload({ financingProviderType: 'equipment_group_in_house', lessorIndependenceConfirmed: true, financingChargeCents: 0 }));
    expect(affiliatedErrors.join('\n')).toContain('Equipment Group LLC must not be represented as independent');
    expect(affiliatedErrors.join('\n')).toContain('financingChargeCents must reconcile exactly');
    expect(validateContractTransactionPayload(basePayload({ financingProviderType: 'equipment_group_in_house', lessorLegalName: 'Equipment Group LLC', lessorIndependenceConfirmed: false, relatedPartyRelationshipSummary: 'Synthetic common ownership/control matrix incomplete; execution blocked pending counsel.' }))).toEqual([]);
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
    expect(slugs).not.toContain('tire-reserve-agreement');
    expect(slugs).not.toContain('same-day-launch-readiness-checklist');
    expect(slugs).not.toContain('downtime-repair-market-hardship-policy');
    expect(slugs).not.toContain('indiana-relocation-governance-checklist');
    const walkaway = selectApplicableContractDocuments(basePayload({ transactionType: 'walkaway_lease', trailerRentalElection: false, weeklyTrailerRentCents: 0, insuranceElections: { tractorPhysicalDamage: false, trailerPhysicalDamage: false, occupationalAccident: false, nonTruckingLiability: false }, escrowReserveElections: { maintenanceReserve: false, tireReserve: false, securityEscrow: false } }));
    expect(walkaway.map((document) => document.slug)).not.toContain('lease-purchase-agreement');
    expect(walkaway.map((document) => document.slug)).toContain('walk-away-lease-option-addendum');
  });

  it('generates populated immutable agreements from preserved template snapshots and a verifiable ZIP manifest', async () => {
    const generatedResult = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(`select id,legal_name,email::text from contractors where organization_id=$1 and email is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const program = await db.query<{ id: string; code: string; contractor_percent: string; gross_pool_percent: string; weekly_trailer_rent_cents: number; config_version_id: string }>(`select id,code,contractor_percent::text,gross_pool_percent::text,weekly_trailer_rent_cents,config_version_id from program_options where organization_id=$1 and code='B_STANDARD' limit 1`, [org.rows[0]!.id]);
      const tractor = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='tractor' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
      const trailer = await db.query<{ id: string; unit_number: string; vin: string; model_year: number; make: string; model: string }>(`select id,unit_number,vin,model_year,make,model from equipment_units where organization_id=$1 and unit_type='trailer' and vin is not null order by created_at limit 1`, [org.rows[0]!.id]);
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
      expect(await captureTemplateSnapshots(db, org.rows[0]!.id, contractId, user.rows[0]!.id)).toBe(41);

      const firstTemplate = await db.query<{ template_id: string; version_id: string; version: string }>(`select template_id,version_id,version from contract_template_version_snapshots where organization_id=$1 and contract_instance_id=$2 and slug='lease-purchase-agreement'`, [org.rows[0]!.id, contractId]);
      const replacement = await db.query<{ id: string }>(
        `insert into legal_document_versions(organization_id,template_id,version,status,counsel_review_status,html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,source_sections,source_hash,immutable)
         select organization_id,template_id,version||'-replacement-'||gen_random_uuid()::text,'draft','pending',html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,source_sections,source_hash,immutable
           from legal_document_versions where organization_id=$1 and id=$2 returning id`,
        [org.rows[0]!.id, firstTemplate.rows[0]!.version_id]
      );
      await db.query(`update legal_document_templates set current_version_id=$1 where organization_id=$2 and id=$3`, [replacement.rows[0]!.id, org.rows[0]!.id, firstTemplate.rows[0]!.template_id]);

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
      const saved = await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.rows[0]!.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
      expect(saved.hash).toMatch(/^[0-9a-f]{64}$/);
      const generated = await generatePopulatedContractPackage(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, userId: user.rows[0]!.id });
      expect(generated.documentCount).toBeGreaterThanOrEqual(20);
      expect(generated.documentCount).toBeLessThan(41);
      const leaseDocument = generated.documents.find((document) => document.slug === 'lease-purchase-agreement')!;
      expect(leaseDocument.template_version).toBe(firstTemplate.rows[0]!.version);
      expect(generated.documents.some((document) => document.slug === 'same-day-launch-readiness-checklist')).toBe(false);

      const stored = await db.query<{ html_content: string; docx_bytes: Buffer; pdf_bytes: Buffer; populated_sections: { heading: string; body: string }[] }>(
        `select html_content,docx_bytes,pdf_bytes,populated_sections from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='lease-purchase-agreement'`,
        [org.rows[0]!.id, contractId]
      );
      expect(stored.rows[0]!.html_content).toContain(contractor.rows[0]!.legal_name);
      expect(stored.rows[0]!.html_content).toContain(tractor.rows[0]!.vin);
      expect(stored.rows[0]!.html_content).toContain('$45,000.00');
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
      expect(financialDisclosure.rows[0]!.html_content).toContain('Opening remaining purchase balance: $45,000.00');
      expect(financialDisclosure.rows[0]!.unresolved_fields.length).toBeGreaterThan(0);
      const trailerAddendum = await db.query<{ html_content: string }>(
        `select html_content from contract_generated_documents where organization_id=$1 and contract_instance_id=$2 and slug='trailer-interchange-lease-addendum'`,
        [org.rows[0]!.id, contractId]
      );
      expect(trailerAddendum.rows[0]!.html_content).toContain('Rental term: [week-to-week / fixed term ending ____]');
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
      expect(manifest.cross_document_consistency.validated).toBe(true);
      expect(manifest.structured_field_sources.some((field: { key: string; source: string }) => field.key === 'purchasePriceCents' && field.source === 'management_input')).toBe(true);
      expect(manifest.documents.find((document: { slug: string }) => document.slug === 'lease-purchase-agreement').structured_field_keys).toContain('purchasePriceCents');
      expect(manifest.source_record_references.programOptionId).toBeTruthy();
      expect(manifest.unresolved_field_summary.executionBlockers).toBeGreaterThan(0);
      expect(manifest.unresolved_field_summary.intentionalFutureEventBlanks).toBeGreaterThan(0);
      expect(manifest.documents.every((document: { approval_status?: string }) => /pending independent attorney and business approval/.test(document.approval_status ?? '') && /non-executable/.test(document.approval_status ?? ''))).toBe(true);
      expect(Object.keys(zip.files).filter((name) => name.endsWith('.html')).length).toBe(generated.documentCount);
      expect(await verifyZipArtifacts(zipBytes, manifest.documents)).toEqual([]);
      expect(validateApprovalExecutionStatusManifest(manifest)).toEqual([]);
      return { organizationId: org.rows[0]!.id, contractId, userId: user.rows[0]!.id, generated };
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
    await expect(systemDb(async (db) => db.query(`update contract_package_assemblies set manifest='{}'::jsonb where organization_id=$1 and id=$2`, [generatedResult.organizationId, generatedResult.generated.assemblyId]))).rejects.toThrow(/append-only|cannot be UPDATE/);
    await expect(systemDb(async (db) => db.query(`delete from contract_package_assemblies where organization_id=$1 and id=$2`, [generatedResult.organizationId, generatedResult.generated.assemblyId]))).rejects.toThrow(/append-only|cannot be DELETE/);
    await systemDb(async (db) => db.query(
      `insert into contract_generated_documents(organization_id,contract_instance_id,transaction_input_id,template_snapshot_id,package_assembly_id,document_identifier,slug,title,applicability_reason,populated_sections,html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,generated_by,unresolved_fields)
       select organization_id,contract_instance_id,transaction_input_id,template_snapshot_id,package_assembly_id,document_identifier || '-evidence-extra',slug || '-evidence-extra',title,applicability_reason,populated_sections,html_content,html_sha256,docx_bytes,docx_sha256,pdf_bytes,pdf_sha256,generated_by,unresolved_fields
         from contract_generated_documents
        where organization_id=$1 and contract_instance_id=$2 and package_assembly_id=$3
        limit 1`,
      [generatedResult.organizationId, generatedResult.contractId, generatedResult.generated.assemblyId]
    ));
    await expect(systemDb(async (db) => generatePopulatedContractPackage(db, { organizationId: generatedResult.organizationId, contractInstanceId: generatedResult.contractId, userId: generatedResult.userId }))).rejects.toThrow('generated package evidence integrity mismatch');
  }, 120_000);

  it('serializes concurrent package generation and returns the original assembly exactly once', async () => {
    const fixture = await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(`select id,legal_name,email::text from contractors where organization_id=$1 and email is not null order by created_at limit 1`, [org.rows[0]!.id]);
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
  }, 120_000);

  it('protects immutable legal version artifacts and append-only approval evidence', async () => {
    const fixture = await systemDb(async (db) => {
      const version = await db.query<{ id: string; template_id: string; organization_id: string }>(
        `select id,template_id,organization_id from legal_document_versions where immutable=true order by created_at limit 1`
      );
      const user = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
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
    await expect(systemDb(async (db) => db.query(`update legal_document_approvals set decision_text='mutated' where organization_id=$1 and id=$2`, [fixture.organizationId,fixture.approvalId]))).rejects.toThrow(/append-only|cannot be UPDATE/);
    await expect(systemDb(async (db) => db.query(`delete from legal_document_approvals where organization_id=$1 and id=$2`, [fixture.organizationId,fixture.approvalId]))).rejects.toThrow(/append-only|cannot be DELETE/);
    const migrationEvidence = await systemDb(async (db) => db.query<{ count: string }>(
      `select count(*)::text count from migration_data_evidence where migration_name='0140_legal_generation_immutability' and table_name='contract_package_assemblies'`
    ));
    expect(Number(migrationEvidence.rows[0]!.count)).toBeGreaterThanOrEqual(1);
    let deletionDenied = false;
    try {
      const deleted = await systemDb(async (db) => db.query(`delete from migration_data_evidence where migration_name='0140_legal_generation_immutability'`));
      deletionDenied = deleted.rowCount === 0;
    } catch (error) {
      deletionDenied = /append-only|update or delete|violates row-level security/.test((error as Error).message);
    }
    expect(deletionDenied).toBe(true);
  });

  it('uses fixed operator-safe generation error categories instead of reflected exception text', () => {
    const actions = readFileSync('lib/actions/contracts.ts', 'utf8');
    const page = readFileSync('app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx', 'utf8');
    expect(actions).toContain("failure = 'invalid-transaction-input'");
    expect(actions).toContain("failure = 'generation-failed'");
    expect(actions).not.toContain('error.message.slice');
    expect(page).toContain('errorMessage');
    expect(page).not.toContain('{query.error}</div>');
  });

  it('generates representative rendered packages for all four programs and the walk-away financing structure', async () => {
    await systemDb(async (db) => {
      const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
      const user = await db.query<{ id: string }>(`select id from users order by created_at limit 1`);
      const contractor = await db.query<{ id: string; legal_name: string; email: string | null }>(`select id,legal_name,email::text from contractors where organization_id=$1 and email is not null order by created_at limit 1`, [org.rows[0]!.id]);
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
        const payload = basePayload({
          transactionType: testCase.transactionType,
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
        await saveTransactionInput(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, contractorId: contractor.rows[0]!.id, programOptionId: program.id, tractorEquipmentUnitId: tractor.rows[0]!.id, trailerEquipmentUnitId: trailer.rows[0]!.id, payload, userId: user.rows[0]!.id });
        const generated = await generatePopulatedContractPackage(db, { organizationId: org.rows[0]!.id, contractInstanceId: contractId, userId: user.rows[0]!.id });
        const slugs = generated.documents.map((document) => document.slug);
        if (testCase.transactionType === 'accelerated_lease_purchase') expect(slugs).toContain('lease-purchase-agreement');
        else expect(slugs).not.toContain('lease-purchase-agreement');
        expect(slugs).toContain('walk-away-lease-option-addendum');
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
        expect(financingRendered.rows[0]!.html_content).toContain('$22,601.00');
        expect(financingRendered.rows[0]!.html_content).toContain('43.5789%');
        expect(financingRendered.rows[0]!.html_content).toContain('effective annual rate equivalent');
        expect(financingRendered.rows[0]!.html_content).toContain(relatedPartySummary);
      }
    });
  }, 180_000);

});
