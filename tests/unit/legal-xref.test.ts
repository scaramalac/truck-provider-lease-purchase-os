import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { validateLegalCrossReferences, type LegalXrefDocumentEntry, type LegalXrefInventoryEntry } from '@/lib/legal-xref';

function loadPackage() {
  const inventory = JSON.parse(fs.readFileSync('legal-package/document-inventory.json', 'utf8')) as LegalXrefInventoryEntry[];
  const documents = (JSON.parse(fs.readFileSync('legal-package/documents-data.json', 'utf8')) as { documents: LegalXrefDocumentEntry[] }).documents;
  return { inventory, documents };
}

function slugFor(inventory: LegalXrefInventoryEntry[], documentId: string) {
  const entry = inventory.find((item) => item.document_id === documentId);
  if (!entry) throw new Error(`missing test inventory entry ${documentId}`);
  return entry.slug;
}

function replaceInSection(args: {
  inventory: LegalXrefInventoryEntry[];
  documents: LegalXrefDocumentEntry[];
  documentId: string;
  heading: string;
  search: string;
  replacement: string;
}) {
  const copy = structuredClone(args.documents);
  const slug = slugFor(args.inventory, args.documentId);
  const document = copy.find((item) => item.slug === slug);
  const section = document?.sections.find((item) => item.heading === args.heading);
  if (!document || !section) throw new Error(`missing test section ${args.documentId} / ${args.heading}`);
  if (!section.body.includes(args.search)) throw new Error(`missing test search text in ${args.documentId} / ${args.heading}: ${args.search}`);
  section.body = section.body.replace(args.search, args.replacement);
  return copy;
}

function appendToSection(args: {
  inventory: LegalXrefInventoryEntry[];
  documents: LegalXrefDocumentEntry[];
  documentId: string;
  heading: string;
  addition: string;
}) {
  const copy = structuredClone(args.documents);
  const slug = slugFor(args.inventory, args.documentId);
  const document = copy.find((item) => item.slug === slug);
  const section = document?.sections.find((item) => item.heading === args.heading);
  if (!document || !section) throw new Error(`missing test section ${args.documentId} / ${args.heading}`);
  section.body = `${section.body}\n${args.addition}`;
  return copy;
}

describe('legal cross-reference consistency validation', () => {
  it('passes the current package with zero blocking discrepancies while preserving a report-mode decision inventory', () => {
    const { inventory, documents } = loadPackage();
    const result = validateLegalCrossReferences(inventory, documents);

    expect(result.scanned_document_count).toBe(41);
    expect(result.valid_controlled_id_reference_count).toBeGreaterThanOrEqual(40);
    expect(result.exact_title_reference_count).toBeGreaterThan(0);
    expect(result.blocking_discrepancy_count).toBe(0);
    expect(result.discrepancies.filter((item) => item.blocking)).toEqual([]);
    expect(result.report_discrepancy_count).toBeGreaterThan(0);

    const references = result.discrepancies.map((item) => `${item.document_id}|${item.section_heading}|${item.reference_text}`);
    expect(references).toContain('TP-LP-025|3. Required driver-facing documents complete|program-option agreement');
    expect(references).toContain('TP-LP-025|3. Required driver-facing documents complete|reserve agreements');
    expect(references).toContain('TP-LP-025|3. Required driver-facing documents complete|inspection forms');
    expect(references).toContain('TP-LP-025|3. Required driver-facing documents complete|exit forms');
    expect(references).toContain('TP-LP-021|8. Questions acknowledgement|sample settlement');
    expect(references).toContain('TP-LP-028|8. Repossession and disposition controls|direct equipment agreement');
    expect(references).toContain('TP-LP-006|10. Rate changes and audit|deduction schedule');
    expect(references).toContain('TP-LP-028|10. Required attachments|contractor equipment-source selection acknowledgment');
    expect(references).toContain('TP-LP-038|3. Payment, ownership and payoff|transaction-specific schedule');
    expect(references).toContain('TP-LP-040|1. Financing election|transaction-specific document');
    expect(references).toContain('TP-LP-003|Default, cure, repossession and disposition controls|transaction-specific default procedure');
    expect(references).toContain('TP-LP-003|1. Parties and relationship disclosure|independence/affiliation representation schedule');
    expect(references).toContain('TP-LP-004|6. Purchase-option disclosure|purchase-option schedule');
    expect(references).toContain('TP-LP-003|5. Weekly payment and startup deferral|written deferral confirmation');
    expect(references).toContain('TP-LP-008|6. Preventive maintenance schedule|preventive-maintenance schedule');
    expect(result.discrepancies.some((item) => item.document_id === 'TP-LP-001' && item.section_heading === '1. Parties and independent-business relationship' && item.reference_text.toLowerCase() === 'insurance elections')).toBe(false);

    const programOption = result.discrepancies.find((item) => item.reference_text === 'program-option agreement');
    expect(programOption).toMatchObject({ blocking: false, enforcement: 'report', validation_status: 'fail', resolution: 'ambiguous' });
    const sampleSettlement = result.discrepancies.find((item) => item.reference_text === 'sample settlement');
    expect(sampleSettlement).toMatchObject({ blocking: false, enforcement: 'report', validation_status: 'fail', resolution: 'unresolved', candidate_document_ids: [] });
    const descriptiveEquipmentLease = result.discrepancies.find((item) => item.document_id === 'TP-LP-003' && item.section_heading === '13. Defined default' && item.reference_text === 'equipment lease');
    expect(descriptiveEquipmentLease).toMatchObject({ blocking: false, enforcement: 'report', validation_status: 'review_required' });
    const h6EquipmentSchedule = result.discrepancies.find((item) => item.document_id === 'TP-LP-002' && item.section_heading === '1. Parties, equipment, and duration' && item.reference_text === 'Equipment Schedule');
    expect(h6EquipmentSchedule).toMatchObject({ blocking: false, enforcement: 'report', validation_status: 'review_required', resolution: 'resolved', kind: 'decision_dependent_target_role_mismatch' });
    expect(result.discrepancies.filter((item) => item.document_id === 'TP-LP-003' && item.kind === 'decision_dependent_financing_chain_gap')).toHaveLength(2);

    const scheduleAHeading = result.discrepancies.find((item) => item.document_id === 'TP-LP-002' && item.location === 'heading' && item.reference_text === 'Schedule A');
    expect(scheduleAHeading).toMatchObject({ blocking: false, enforcement: 'report', validation_status: 'fail', target_document_id: 'TP-LP-030' });
  });

  it('fails validation for an explicit controlled-document ID that does not resolve to the registry', () => {
    const { inventory, documents } = loadPackage();
    const changed = appendToSection({
      inventory,
      documents,
      documentId: 'TP-LP-001',
      heading: '1. Parties and independent-business relationship',
      addition: 'Test unresolved reference: TP-LP-999 Missing Document.'
    });
    const result = validateLegalCrossReferences(inventory, changed);
    const issue = result.discrepancies.find((item) => item.kind === 'unknown_document_id' && item.reference_text === 'TP-LP-999');
    expect(issue).toMatchObject({ blocking: true, validation_status: 'fail', resolution: 'unresolved' });
    expect(result.blocking_discrepancy_count).toBeGreaterThan(0);
  });

  it('fails validation when an explicit controlled-document ID is followed by the wrong title', () => {
    const { inventory, documents } = loadPackage();
    const changed = appendToSection({
      inventory,
      documents,
      documentId: 'TP-LP-001',
      heading: '1. Parties and independent-business relationship',
      addition: 'Test wrong title reference: TP-LP-011 Settlement Dispute Form.'
    });
    const result = validateLegalCrossReferences(inventory, changed);
    const issue = result.discrepancies.find((item) => item.kind === 'controlled_id_title_mismatch' && item.reference_text === 'TP-LP-011');
    expect(issue).toMatchObject({
      blocking: true,
      validation_status: 'fail',
      target_document_id: 'TP-LP-011',
      expected_controlled_reference: 'TP-LP-011 Insurance Elections and Certificates'
    });
  });

  it.each([
    ['Insurance Election Form', 'TP-LP-011'],
    ['Settlement Dispute Procedure', 'TP-LP-023'],
    ['return condition report', 'TP-LP-018'],
    ['Delivery Condition Report', 'TP-LP-014'],
    ['Equipment Group Tri-Party Lease Consent', 'TP-LP-028']
  ])('fails wave-2a stale-title regression %s', (reference, targetDocumentId) => {
    const { inventory, documents } = loadPackage();
    const changed = appendToSection({
      inventory,
      documents,
      documentId: 'TP-LP-001',
      heading: '1. Parties and independent-business relationship',
      addition: `Regression probe: ${reference}.`
    });
    const result = validateLegalCrossReferences(inventory, changed);
    const issue = result.discrepancies.find((item) => item.reference_text === reference);
    expect(issue).toMatchObject({ blocking: true, validation_status: 'fail', target_document_id: targetDocumentId, resolution: 'resolved' });
  });

  it('does not accept a controlled title with malformed trailing text as an exact title match', () => {
    const { inventory, documents } = loadPackage();
    const changed = appendToSection({
      inventory,
      documents,
      documentId: 'TP-LP-001',
      heading: '1. Parties and independent-business relationship',
      addition: 'Malformed probe: TP-LP-005 Equipment ScheduleX.'
    });
    const result = validateLegalCrossReferences(inventory, changed);
    const issue = result.discrepancies.find((item) => item.kind === 'controlled_id_title_mismatch' && item.reference_text === 'TP-LP-005');
    expect(issue).toMatchObject({ blocking: true, validation_status: 'fail', target_document_id: 'TP-LP-005' });
  });

  it('fails wave-2b deduction-authorization shorthand regressions', () => {
    const { inventory, documents } = loadPackage();
    const changed = replaceInSection({
      inventory,
      documents,
      documentId: 'TP-LP-019',
      heading: '3. Deduction summary',
      search: 'TP-LP-007 Settlement Deduction and Charge-Back Authorization',
      replacement: 'deduction authorization'
    });
    const result = validateLegalCrossReferences(inventory, changed);
    const issue = result.discrepancies.find((item) => item.document_id === 'TP-LP-019' && item.reference_text === 'deduction authorization');
    expect(issue).toMatchObject({ blocking: true, validation_status: 'fail', target_document_id: 'TP-LP-007' });
  });

  it('fails wave-2b checklist shorthand regressions in TP-LP-025', () => {
    const { inventory, documents } = loadPackage();
    let changed = replaceInSection({
      inventory,
      documents,
      documentId: 'TP-LP-025',
      heading: '3. Required driver-facing documents complete',
      search: 'TP-LP-012 Fuel Card, Toll, and Cash Advance Agreement',
      replacement: 'fuel/toll agreement'
    });
    changed = replaceInSection({
      inventory,
      documents: changed,
      documentId: 'TP-LP-025',
      heading: '3. Required driver-facing documents complete',
      search: 'TP-LP-023 Settlement Dispute Form',
      replacement: 'dispute form'
    });
    const result = validateLegalCrossReferences(inventory, changed);
    expect(result.discrepancies.find((item) => item.reference_text === 'fuel/toll agreement')).toMatchObject({ blocking: true, target_document_id: 'TP-LP-012' });
    expect(result.discrepancies.find((item) => item.reference_text === 'dispute form')).toMatchObject({ blocking: true, target_document_id: 'TP-LP-023' });
  });

  it('fails scoped operating-agreement, equipment-schedule, and trailer-selection shorthand regressions', () => {
    const { inventory, documents } = loadPackage();
    let changed = replaceInSection({
      inventory,
      documents,
      documentId: 'TP-LP-003',
      heading: '1. Parties and relationship disclosure',
      search: 'TP-LP-001 Independent Contractor Operating Agreement',
      replacement: 'operating agreement'
    });
    changed = replaceInSection({
      inventory,
      documents: changed,
      documentId: 'TP-LP-021',
      heading: '8. Questions acknowledgement',
      search: 'TP-LP-005 Equipment Schedule',
      replacement: 'equipment schedule'
    });
    changed = replaceInSection({
      inventory,
      documents: changed,
      documentId: 'TP-LP-013',
      heading: 'Trailer program economic limits',
      search: 'TP-LP-031 Trailer Program Selection and Cost Disclosure',
      replacement: 'selection disclosure'
    });
    const result = validateLegalCrossReferences(inventory, changed);
    expect(result.discrepancies.find((item) => item.document_id === 'TP-LP-003' && item.reference_text === 'operating agreement')).toMatchObject({ blocking: true, target_document_id: 'TP-LP-001' });
    expect(result.discrepancies.find((item) => item.document_id === 'TP-LP-021' && item.reference_text === 'equipment schedule')).toMatchObject({ blocking: true, target_document_id: 'TP-LP-005' });
    expect(result.discrepancies.find((item) => item.document_id === 'TP-LP-013' && item.reference_text === 'selection disclosure')).toMatchObject({ blocking: true, target_document_id: 'TP-LP-031' });
  });

  it('fails representative wave-2b equipment, Schedule A, onboarding, and ancillary shorthand regressions', () => {
    const { inventory, documents } = loadPackage();
    const probes = [
      {
        documentId: 'TP-LP-001',
        heading: '12. Term and termination',
        search: 'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        replacement: 'carrier equipment lease',
        referenceText: 'carrier equipment lease',
        targetDocumentId: 'TP-LP-002'
      },
      {
        documentId: 'TP-LP-002',
        heading: '6. Responsibility allocation',
        search: 'TP-LP-030 Part 376 Schedule A — Operating Cost and Revenue Allocation',
        replacement: 'Schedule A',
        referenceText: 'Schedule A',
        targetDocumentId: 'TP-LP-030'
      },
      {
        documentId: 'TP-LP-025',
        heading: '3. Required driver-facing documents complete',
        search: 'TP-LP-001 Independent Contractor Operating Agreement',
        replacement: 'Operating Agreement',
        referenceText: 'Operating Agreement',
        targetDocumentId: 'TP-LP-001'
      },
      {
        documentId: 'TP-LP-025',
        heading: '3. Required driver-facing documents complete',
        search: 'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        replacement: 'Part 376 Lease Addendum',
        referenceText: 'Part 376 Lease Addendum',
        targetDocumentId: 'TP-LP-002'
      },
      {
        documentId: 'TP-LP-027',
        heading: '2. Required onboarding records',
        search: 'TP-LP-011 Insurance Elections and Certificates',
        replacement: 'insurance elections/certificates',
        referenceText: 'insurance elections/certificates',
        targetDocumentId: 'TP-LP-011'
      },
      {
        documentId: 'TP-LP-026',
        heading: '9. Illinois go/no-go representation',
        search: 'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        replacement: 'Contractor-to-Truck Provider carrier equipment lease',
        referenceText: 'Contractor-to-Truck Provider carrier equipment lease',
        targetDocumentId: 'TP-LP-002'
      },
      {
        documentId: 'TP-LP-028',
        heading: '1. Parties and structural chain',
        search: 'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        replacement: '49 CFR Part 376 equipment lease',
        referenceText: '49 CFR Part 376 equipment lease',
        targetDocumentId: 'TP-LP-002'
      },
      {
        documentId: 'TP-LP-036',
        heading: '1. Voluntary election, affirmative consent, and non-retaliation',
        search: 'TP-LP-001 Independent Contractor Operating Agreement',
        replacement: 'operating agreement',
        referenceText: 'operating agreement',
        targetDocumentId: 'TP-LP-001'
      },
      {
        documentId: 'TP-LP-001',
        heading: '20. Entire agreement, severability, and electronic signatures',
        search: 'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        replacement: 'Equipment Lease',
        referenceText: 'Equipment Lease',
        targetDocumentId: 'TP-LP-002'
      }
    ] as const;

    for (const probe of probes) {
      const changed = replaceInSection({
        inventory,
        documents,
        documentId: probe.documentId,
        heading: probe.heading,
        search: probe.search,
        replacement: probe.replacement
      });
      const result = validateLegalCrossReferences(inventory, changed);
      const issue = result.discrepancies.find((item) => item.document_id === probe.documentId && item.section_heading === probe.heading && item.reference_text === probe.referenceText);
      expect(issue, `${probe.documentId} ${probe.heading} ${probe.referenceText}`).toMatchObject({
        blocking: true,
        enforcement: 'blocking',
        validation_status: 'fail',
        resolution: 'resolved',
        target_document_id: probe.targetDocumentId
      });
    }
  });

  it('keeps exact controlled titles non-blocking when they already match the registry title', () => {
    const { inventory, documents } = loadPackage();
    const result = validateLegalCrossReferences(inventory, documents);
    expect(result.exact_title_reference_count).toBeGreaterThan(0);
    expect(result.discrepancies.some((item) => item.reference_text === 'Insurance Elections and Certificates')).toBe(false);
    expect(result.discrepancies.some((item) => item.reference_text === 'Equipment Return Checklist')).toBe(false);
  });
});
