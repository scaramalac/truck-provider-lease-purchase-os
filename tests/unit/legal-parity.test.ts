import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { compareAllRenditions, compareLegalRendition, sha256, verifyZipArtifacts, validateApprovalExecutionStatusManifest } from '@/lib/legal-parity';
import { renderSectionsPdf } from '@/lib/pdf-renderer';

type DocumentDataEntry = { slug: string; title: string; document_id?: string; sections: { heading: string; body: string }[] };
const documents = (JSON.parse(fs.readFileSync('legal-package/documents-data.json', 'utf8')) as { documents: DocumentDataEntry[] }).documents;

function sourceText(sections: DocumentDataEntry['sections']) {
  return sections.map((section) => `${section.heading}\n${section.body}`).join('\n');
}

function signatureSectionBody(slug: string) {
  const document = documents.find((entry) => entry.slug === slug);
  if (!document) throw new Error(`missing document ${slug}`);
  const section = document.sections.find((entry) => entry.heading === 'Acknowledgment and signatures');
  if (!section) throw new Error(`missing acknowledgment and signatures section in ${slug}`);
  return section.body;
}

function sectionBody(slug: string, heading: string) {
  const document = documents.find((entry) => entry.slug === slug);
  if (!document) throw new Error(`missing document ${slug}`);
  const section = document.sections.find((entry) => entry.heading === heading);
  if (!section) throw new Error(`missing section ${heading} in ${slug}`);
  return section.body;
}

describe('comprehensive substantive legal parity validation', () => {
  it('verifies every substantive paragraph, heading, amount, deadline, right, remedy, signature line and exhibit text across HTML, DOCX and PDF for all 49 documents', async () => {
    expect(documents).toHaveLength(49);
    const failures: string[] = [];
    for (const document of documents) {
      const html = fs.readFileSync(path.join('legal-package/documents', `${document.slug}.html`), 'utf8');
      const docx = fs.readFileSync(path.join('legal-package/documents', `${document.slug}.docx`));
      const pdf = await renderSectionsPdf(document.title, document.sections);
      const issues = await compareAllRenditions({ slug: document.slug, title: document.title, sections: document.sections, html, docx, pdf });
      failures.push(...issues.map((issue) => issue.detail));
    }
    expect(failures).toEqual([]);
  }, 180_000);

  it('detects deliberate amount, provision-deletion, conflicting-language, deadline, and archived-substitution mutations', async () => {
    const document = documents.find((entry) => entry.slug === 'lease-purchase-agreement')!;
    const base = sourceText(document.sections);
    const compare = (renditionText: string) => compareLegalRendition({ slug: document.slug, title: document.title, renditionKind: 'html', renditionText, sections: document.sections });
    expect(compare(base)).toEqual([]);

    const lines = base.split('\n');
    const financialMutation = base.replace('$[500–750]', '$[500–751]');
    expect(compare(financialMutation).some((issue) => issue.kind === 'missing' || issue.kind === 'extra')).toBe(true);

    const deletion = lines.filter((_, index) => index !== 8).join('\n');
    expect(compare(deletion).some((issue) => issue.kind === 'missing')).toBe(true);

    const conflicting = `${base}\nContractor unconditionally waives every escrow refund, inspection right, dispute right, and legal remedy.`;
    expect(compare(conflicting).some((issue) => issue.kind === 'extra')).toBe(true);

    const deadlineMutation = base.replace(/ten business days/i, 'twenty business days');
    expect(deadlineMutation).not.toBe(base);
    expect(compare(deadlineMutation).some((issue) => issue.kind === 'missing' || issue.kind === 'extra')).toBe(true);

    const archived = documents.find((entry) => entry.slug === 'security-escrow-agreement')!;
    expect(compare(sourceText(archived.sections)).length).toBeGreaterThan(10);
  });


  it('detects semantic currency, decimal, percentage, sign, and numerical-range mutations', () => {
    const semanticDocument = {
      slug: 'semantic-mutation-test',
      title: 'Semantic Mutation Test',
      sections: [{ heading: '1. Payment terms', body: 'The contractor charge is $30.00. The rate is 1.5%. The signed adjustment is -$100. The cure period is 2–5 days.' }]
    };
    const base = sourceText(semanticDocument.sections);
    const compare = (renditionText: string) => compareLegalRendition({ slug: semanticDocument.slug, title: semanticDocument.title, renditionKind: 'html', renditionText, sections: semanticDocument.sections });
    expect(compare(base)).toEqual([]);
    const mutations: Array<[string, string]> = [
      ['$30.00', '$3,000'],
      ['1.5%', '15%'],
      ['-$100', '+$100'],
      ['2–5 days', '25 days']
    ];
    for (const [original, mutated] of mutations) {
      const changed = base.replace(original, mutated);
      expect(changed).not.toBe(base);
      const issues = compare(changed);
      expect(issues.some((issue) => issue.kind === 'missing' || issue.kind === 'extra'), `${original} versus ${mutated}`).toBe(true);
    }
  });


  it('classifies operative agreements, disclosures, forms, and internal policies and rejects software implementation language outside internal policies', () => {
    const expected = new Map([
      ['ifta-administration-service-addendum', 'operative legal agreement'],
      ['supplemental-insurance-participation-disclosure', 'contractor disclosure'],
      ['indiana-relocation-governance-checklist', 'internal policy or checklist'],
      ['optional-services-election-disclosure', 'contractor disclosure'],
      ['ancillary-tax-permit-maintenance-rental-terms', 'operative legal agreement schedule']
    ]);
    for (const document of documents) {
      const text = sourceText(document.sections);
      const type = text.match(/Document type: ([^.]+)\./)?.[1];
      expect(type, `${document.slug} missing document type`).toBeTruthy();
      if (expected.has(document.slug)) expect(type).toBe(expected.get(document.slug));
      if (!/internal policy or checklist/.test(type!)) {
        expect(text).not.toMatch(/execution generation disabled|internal approver|software catalog|the system must|workflow controls|database migration|application module/i);
      }
    }
    const ancillary = documents.find((entry) => entry.slug === 'ancillary-tax-permit-maintenance-rental-terms')!;
    const ancillaryText = sourceText(ancillary.sections);
    for (const required of ['$30 contractor charge', '$10 stated processing cost', '$20 gross contribution', '200% markup', '66.67% gross margin', 'Form 2290', 'Kentucky KYU', 'Oregon weight-mile']) {
      expect(ancillaryText).toContain(required);
    }
    const optional = documents.find((entry) => entry.slug === 'optional-services-election-disclosure')!;
    expect(sourceText(optional.sections)).toMatch(/decline or cancel an optional service without retaliation/i);
  });

  it('verifies ZIP members against artifact hashes and detects missing or substituted members', async () => {
    const html = '<html>operative text</html>';
    const docx = Buffer.from('docx bytes');
    const pdf = Buffer.from('pdf bytes');
    const manifestDocument = {
      document_identifier: 'TP-LP-999',
      slug: 'mutation-test-document',
      html_sha256: sha256(html),
      docx_sha256: sha256(docx),
      pdf_sha256: sha256(pdf)
    };
    const zip = new JSZip();
    zip.file('TP-LP-999-mutation-test-document.html', html);
    zip.file('TP-LP-999-mutation-test-document.docx', docx);
    zip.file('TP-LP-999-mutation-test-document.pdf', pdf);
    const valid = await zip.generateAsync({ type: 'nodebuffer' });
    expect(await verifyZipArtifacts(valid, [manifestDocument])).toEqual([]);

    const substituted = new JSZip();
    substituted.file('TP-LP-999-mutation-test-document.html', '<html>archived conflicting text</html>');
    substituted.file('TP-LP-999-mutation-test-document.docx', docx);
    substituted.file('TP-LP-999-mutation-test-document.pdf', pdf);
    const substitutedBytes = await substituted.generateAsync({ type: 'nodebuffer' });
    const substitutionIssues = await verifyZipArtifacts(substitutedBytes, [manifestDocument]);
    expect(substitutionIssues.some((issue) => issue.kind === 'hash')).toBe(true);

    const missing = new JSZip();
    missing.file('TP-LP-999-mutation-test-document.html', html);
    const missingBytes = await missing.generateAsync({ type: 'nodebuffer' });
    const missingIssues = await verifyZipArtifacts(missingBytes, [manifestDocument]);
    expect(missingIssues.filter((issue) => issue.kind === 'structure')).toHaveLength(2);
  });

  it('preserves and detects mutations to approval and execution status semantics', () => {
    const manifest = {
      executable: false,
      not_for_signature: true,
      independent_attorney_approval_required: true,
      documents: [{ slug: 'status-test', approval_status: 'pending independent attorney and business approval; synthetic; not for signature; non-executable' }]
    };
    expect(validateApprovalExecutionStatusManifest(manifest)).toEqual([]);
    expect(validateApprovalExecutionStatusManifest({ ...manifest, executable: true }).length).toBeGreaterThan(0);
    expect(validateApprovalExecutionStatusManifest({ ...manifest, not_for_signature: false }).length).toBeGreaterThan(0);
    expect(validateApprovalExecutionStatusManifest({ ...manifest, independent_attorney_approval_required: false }).length).toBeGreaterThan(0);
    expect(validateApprovalExecutionStatusManifest({ ...manifest, documents: [{ slug: 'status-test', approval_status: 'approved for execution' }] }).length).toBeGreaterThan(0);
  });

  it('COORD-W1-3 replaces aggregate deduction blanks with itemized deduction grid rows', () => {
    const gridForms = [
      'cargo-property-damage-chargeback-packet',
      'equipment-return-checklist',
      'final-settlement-statement'
    ];
    const header = 'Item | evidence ref | estimate/invoice | causal analysis | disputed amount | final determination';

    for (const slug of gridForms) {
      const text = sourceText(documents.find((entry) => entry.slug === slug)!.sections);
      expect(text, `${slug} missing itemized deduction grid introduction`).toContain('Itemized deduction grid');
      expect(text, `${slug} missing required deduction grid fields`).toContain(header);
      for (const row of ['Row 1', 'Row 2', 'Row 3']) {
        expect(text, `${slug} missing ${row}`).toContain(`${row}: [____] | [____] | [____] | [____] | $[____] | [____]`);
      }
    }

    const returnChecklist = sourceText(documents.find((entry) => entry.slug === 'equipment-return-checklist')!.sections);
    expect(returnChecklist).not.toContain('Preliminary damage or missing-item deductions, if any: $[____].');
    expect(returnChecklist).toContain('Preliminary deduction total supported by the itemized rows');

    const chargebackPacket = sourceText(documents.find((entry) => entry.slug === 'cargo-property-damage-chargeback-packet')!.sections);
    expect(chargebackPacket).toContain('Final deduction total supported by the itemized deduction grid');
  });

  it('COORD-W1-2 places receipt-only no-waiver statements before evidentiary-form contractor signatures', () => {
    const evidentiaryForms = [
      'equipment-delivery-condition-report',
      'flatbed-equipment-inventory',
      'cargo-property-damage-chargeback-packet',
      'equipment-return-checklist',
      'final-settlement-statement',
      'business-training-acknowledgment'
    ];

    for (const slug of evidentiaryForms) {
      const body = signatureSectionBody(slug);
      const contractorSignature = body.indexOf('Signature: [________________________________]');
      const statement = body.match(/(?:Receipt|Receipt\/inspection|Training-receipt)-only acknowledgment; no waiver: [^\n]+/);
      expect(statement, `${slug} missing limited receipt/no-waiver statement`).toBeTruthy();
      expect(statement![0], `${slug} missing non-waiver rights preservation`).toContain('does not waive any dispute right, defect claim, legal right, defense, or remedy');
      expect(statement!.index, `${slug} statement is not before contractor signature`).toBeLessThan(contractorSignature);
    }
  });

  it('GINO-B2/COORD-W1-1 removes the ambiguous Contractor/lessee inversion and uses document-role capacity labels', () => {
    for (const document of documents) {
      expect(sourceText(document.sections), `${document.slug} retains ambiguous Contractor/lessee label`).not.toContain('Contractor/lessee');
    }

    const expectedLabels = new Map<string, string>([
      ['independent-contractor-operating-agreement', 'Contractor legal name'],
      ['equipment-lease-part-376-addendum', 'Contractor (equipment owner/lessor) legal name'],
      ['lease-purchase-agreement', 'Contractor (equipment lessee) legal name'],
      ['walk-away-lease-option-addendum', 'Contractor (equipment lessee) legal name'],
      ['equipment-schedule', 'Contractor (equipment lessee) legal name'],
      ['equipment-purchase-financial-disclosure', 'Contractor (equipment lessee) legal name'],
      ['compensation-accessorial-addendum', 'Contractor (equipment owner/lessor) legal name'],
      ['settlement-deduction-chargeback-authorization', 'Contractor (equipment owner/lessor) legal name'],
      ['maintenance-reserve-agreement', 'Contractor legal name'],
      ['tire-reserve-agreement', 'Contractor legal name'],
      ['security-escrow-agreement', 'Contractor (equipment owner/lessor) legal name'],
      ['insurance-elections-certificates', 'Contractor legal name'],
      ['fuel-card-toll-advance-agreement', 'Contractor legal name'],
      ['trailer-interchange-lease-addendum', 'Contractor (trailer lessee) legal name'],
      ['equipment-delivery-condition-report', 'Contractor legal name'],
      ['flatbed-equipment-inventory', 'Contractor legal name'],
      ['cargo-property-damage-chargeback-packet', 'Contractor legal name'],
      ['walk-away-voluntary-termination-notice', 'Contractor legal name'],
      ['equipment-return-checklist', 'Contractor legal name'],
      ['final-settlement-statement', 'Contractor legal name'],
      ['title-transfer-bill-sale-lien-release', 'Contractor (buyer/transferee) legal name'],
      ['driver-facing-total-cost-disclosure', 'Contractor legal name'],
      ['business-training-acknowledgment', 'Contractor legal name'],
      ['settlement-dispute-form', 'Contractor legal name'],
      ['security-interest-ucc-authorization', 'Contractor (debtor) legal name'],
      ['illinois-compliance-structural-addendum', 'Contractor legal name'],
      ['independent-contractor-1099-onboarding-certification', 'Contractor legal name'],
      ['equipment-group-tri-party-lease-consent', 'Contractor (equipment lessee under the direct equipment agreement and equipment owner/lessor to Carrier) legal name'],
      ['downtime-repair-market-hardship-policy', 'Contractor legal name'],
      ['part-376-schedule-a-operating-cost-allocation', 'Contractor (equipment owner/lessor) legal name'],
      ['trailer-program-selection-cost-disclosure', 'Contractor legal name'],
      ['equipment-purchase-agreement', 'Contractor (equipment financing obligor) legal name'],
      ['equipment-financing-cost-payment-disclosure', 'Contractor (equipment financing disclosure recipient) legal name'],
      ['contractor-equipment-financing-election-acknowledgment', 'Contractor (equipment financing election declarant) legal name'],
      ['equipment-default-cure-repossession-disposition-procedure', 'Contractor (equipment financing obligor) legal name']
    ]);

    for (const [slug, label] of expectedLabels) {
      expect(signatureSectionBody(slug), `${slug} missing expected signer capacity`).toContain(`${label}: [`);
    }
  });

  it('COORD-W2A corrects wrong-title references and uses controlled IDs in TP-LP-025', () => {
    const exactTitleExpectations: Array<[string, string, string]> = [
      ['independent-contractor-operating-agreement', '9. Insurance', 'Insurance Elections and Certificates'],
      ['lease-purchase-agreement', '11. Insurance', 'Insurance Elections and Certificates'],
      ['equipment-group-tri-party-lease-consent', '6. Insurance and loss-payee allocation', 'Insurance Elections and Certificates'],
      ['independent-contractor-operating-agreement', '16. Dispute resolution', 'Settlement Dispute Form'],
      ['walk-away-lease-option-addendum', '9. Final accounting', 'Settlement Dispute Form'],
      ['ifta-administration-service-addendum', '6. Exceptions, remedies, and no activation', 'Settlement Dispute Form'],
      ['supplemental-insurance-participation-disclosure', '5. Licensing, approval gate, exceptions, and remedies', 'Settlement Dispute Form'],
      ['optional-services-election-disclosure', '5. No double charging, included-service protection, and remedies', 'Settlement Dispute Form'],
      ['ancillary-tax-permit-maintenance-rental-terms', '7. Cancellation, refund, records, disputes, and activation restriction', 'Settlement Dispute Form'],
      ['walk-away-lease-option-addendum', '8. Return procedure', 'signed Equipment Return Checklist'],
      ['equipment-return-checklist', '2. Joint condition inspection', 'Equipment Delivery and Condition Report']
    ];

    for (const [slug, heading, expected] of exactTitleExpectations) {
      expect(sectionBody(slug, heading), `${slug} ${heading} missing ${expected}`).toContain(expected);
    }

    const allSource = documents.map((document) => sourceText(document.sections)).join('\n');
    for (const stale of [
      'Insurance Election Form',
      'Settlement Dispute Procedure',
      'settlement dispute procedure',
      'return condition report',
      'Equipment Group Tri-Party Lease Consent'
    ]) {
      expect(allSource, `stale wrong-title reference remains: ${stale}`).not.toContain(stale);
    }
    expect(sectionBody('equipment-return-checklist', '2. Joint condition inspection')).not.toContain('as the Delivery Condition Report:');

    const launchChecklist = sectionBody('same-day-launch-readiness-checklist', '3. Required driver-facing documents complete');
    for (const controlled of [
      'TP-LP-006 Compensation and Accessorial Addendum',
      'TP-LP-007 Settlement Deduction and Charge-Back Authorization',
      'TP-LP-011 Insurance Elections and Certificates',
      'TP-LP-028 Equipment Financing Election, Related-Party Disclosure and Carrier Consent'
    ]) {
      expect(launchChecklist, `TP-LP-025 missing controlled reference ${controlled}`).toContain(controlled);
    }
  });

  it('COORD-W2B applies controlled IDs to unique shorthand references and preserves excluded ambiguous references', () => {
    const controlledExpectations: Array<[string, string, string[]]> = [
      ['independent-contractor-operating-agreement', '12. Term and termination', ['governed by TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum']],
      ['independent-contractor-operating-agreement', '18. Assignment and amendment', ['rights under TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum']],
      ['independent-contractor-operating-agreement', '20. Entire agreement, severability, and electronic signatures', [
        'TP-LP-006 Compensation and Accessorial Addendum',
        'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        'TP-LP-007 Settlement Deduction and Charge-Back Authorization',
        'TP-LP-011 Insurance Elections and Certificates'
      ]],
      ['equipment-lease-part-376-addendum', '6. Responsibility allocation', ['attached as TP-LP-030 Part 376 Schedule A — Operating Cost and Revenue Allocation']],
      ['equipment-lease-part-376-addendum', '14. Lease copies and equipment carriage', ['or TP-LP-030 Part 376 Schedule A — Operating Cost and Revenue Allocation affecting']],
      ['lease-purchase-agreement', 'In-house financing characterization and contractor choice', ['separate from TP-LP-001 Independent Contractor Operating Agreement']],
      ['lease-purchase-agreement', '1. Parties and relationship disclosure', ['separate TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum and TP-LP-001 Independent Contractor Operating Agreement']],
      ['lease-purchase-agreement', '10. Use and possession priority, maintenance, and inspection', ['only to TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum']],
      ['trailer-interchange-lease-addendum', 'Trailer program economic limits', ['completed TP-LP-031 Trailer Program Selection and Cost Disclosure']],
      ['final-settlement-statement', '3. Deduction summary', ['signed TP-LP-007 Settlement Deduction and Charge-Back Authorization']],
      ['driver-facing-total-cost-disclosure', '8. Questions acknowledgement', [
        'TP-LP-005 Equipment Schedule',
        'TP-LP-007 Settlement Deduction and Charge-Back Authorization',
        'TP-LP-011 Insurance Elections and Certificates'
      ]],
      ['same-day-launch-readiness-checklist', '1. Entity, licensing, and financing structure', ['before the TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum is signed']],
      ['same-day-launch-readiness-checklist', '3. Required driver-facing documents complete', [
        'TP-LP-001 Independent Contractor Operating Agreement',
        'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
        'TP-LP-012 Fuel Card, Toll, and Cash Advance Agreement',
        'TP-LP-015 Flatbed Equipment Inventory',
        'TP-LP-023 Settlement Dispute Form',
        'TP-LP-026 Illinois Compliance and Structural Addendum',
        'TP-LP-027 Independent Contractor and 1099 Onboarding Certification',
        'TP-LP-029 Downtime, Repair, and Market-Hardship Policy',
        'TP-LP-021 Driver-Facing Total Cost Disclosure'
      ]],
      ['same-day-launch-readiness-checklist', '5. Insurance and safety readiness', ['TP-LP-015 Flatbed Equipment Inventory is photographed and signed']],
      ['illinois-compliance-structural-addendum', '1. Illinois truck owner-operator structural rule', ['under the separate TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum']],
      ['illinois-compliance-structural-addendum', '9. Illinois go/no-go representation', ['TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum signed']],
      ['independent-contractor-1099-onboarding-certification', '2. Required onboarding records', [
        'TP-LP-011 Insurance Elections and Certificates',
        'signed TP-LP-001 Independent Contractor Operating Agreement'
      ]],
      ['independent-contractor-1099-onboarding-certification', '3. Illinois independence certification', ['separate TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum']],
      ['equipment-group-tri-party-lease-consent', '1. Parties and structural chain', ['separate TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum and Independent Contractor Operating Agreement']],
      ['equipment-group-tri-party-lease-consent', '7. Default separation and no freight leverage', ['terminating TP-LP-001 Independent Contractor Operating Agreement']],
      ['part-376-schedule-a-operating-cost-allocation', '1. Mandatory completion warning', ['and TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum control']],
      ['optional-services-election-disclosure', '1. Voluntary election, affirmative consent, and non-retaliation', ['under TP-LP-001 Independent Contractor Operating Agreement']],
      ['ancillary-tax-permit-maintenance-rental-terms', '1. Schedule scope, precedence, and jurisdictional applicability', ['with TP-LP-001 Independent Contractor Operating Agreement']]
    ];

    for (const [slug, heading, expectedValues] of controlledExpectations) {
      const body = sectionBody(slug, heading);
      for (const expected of expectedValues) {
        expect(body, `${slug} ${heading} missing ${expected}`).toContain(expected);
      }
    }

    const scheduleASection = sectionBody('equipment-lease-part-376-addendum', 'Schedule A required before first dispatch');
    expect(scheduleASection.split('TP-LP-030 Part 376 Schedule A — Operating Cost and Revenue Allocation')).toHaveLength(3);

    const negativeExpectations: Array<[string, string, string[]]> = [
      ['independent-contractor-operating-agreement', '12. Term and termination', ['carrier equipment lease']],
      ['independent-contractor-operating-agreement', '18. Assignment and amendment', ['Contractor-to-Carrier Part 376 equipment lease']],
      ['independent-contractor-operating-agreement', '20. Entire agreement, severability, and electronic signatures', ['Compensation Addendum', 'deduction authorization', 'insurance elections']],
      ['equipment-lease-part-376-addendum', '6. Responsibility allocation', ['as Schedule A']],
      ['lease-purchase-agreement', '1. Parties and relationship disclosure', ['49 CFR Part 376 equipment lease and operating agreement']],
      ['driver-facing-total-cost-disclosure', '8. Questions acknowledgement', ['equipment schedule', 'deduction authorization', 'insurance elections']],
      ['same-day-launch-readiness-checklist', '3. Required driver-facing documents complete', [
        'fuel/toll agreement',
        'flatbed inventory',
        'dispute form',
        'Illinois Compliance Addendum',
        'Independent Contractor/1099 Onboarding Certification',
        'Downtime/Repair/Market-Hardship Policy',
        'Driver-facing total-cost disclosure'
      ]],
      ['independent-contractor-1099-onboarding-certification', '2. Required onboarding records', ['insurance elections/certificates']],
      ['optional-services-election-disclosure', '1. Voluntary election, affirmative consent, and non-retaliation', ['operating agreement']],
      ['ancillary-tax-permit-maintenance-rental-terms', '1. Schedule scope, precedence, and jurisdictional applicability', ['operating agreement']]
    ];

    for (const [slug, heading, staleValues] of negativeExpectations) {
      const body = sectionBody(slug, heading);
      for (const stale of staleValues) {
        expect(body, `${slug} ${heading} retains shorthand ${stale}`).not.toContain(stale);
      }
    }

    expect(sectionBody('driver-facing-total-cost-disclosure', '8. Questions acknowledgement')).toContain('sample settlement');
    expect(sectionBody('equipment-lease-part-376-addendum', '1. Parties, equipment, and duration')).toContain('attached TP-LP-005 Equipment Schedule');
    expect(sectionBody('equipment-lease-part-376-addendum', '13. Identification devices and termination receipt')).not.toContain('TP-LP-018 Equipment Return Checklist');
    expect(sectionBody('trailer-interchange-lease-addendum', '1. Trailer identification and possession')).not.toContain('attached trailer inspection report');
  });

  it('COORD-W3 applies register mechanical corrections RR-044/046/049/059/036/029', () => {
    // RR-044 remaining stale self-title in TP-LP-028 section 1.
    expect(sectionBody('equipment-group-tri-party-lease-consent', '1. Parties and structural chain')).toContain('This Equipment Financing Election, Related-Party Disclosure and Carrier Consent is entered into by');
    const allSource = documents.map((document) => sourceText(document.sections)).join('\n');
    expect(allSource).not.toContain('Tri-Party Lease Consent and Acknowledgment');

    // RR-046 launch-checklist controlled aliases with exact candidate IDs.
    const launchChecklist = sectionBody('same-day-launch-readiness-checklist', '3. Required driver-facing documents complete');
    for (const controlled of [
      'TP-LP-003 Accelerated Lease-Purchase Agreement',
      'TP-LP-004 Walk-Away Lease Option Addendum',
      'TP-LP-031 Trailer Program Selection and Cost Disclosure',
      'TP-LP-005 Equipment Schedule',
      'TP-LP-008 Maintenance Reserve Agreement',
      'TP-LP-009 Tire Reserve Agreement',
      'TP-LP-010 Security Escrow Agreement',
      'TP-LP-014 Equipment Delivery and Condition Report',
      'TP-LP-018 Equipment Return Checklist',
      'TP-LP-017 Walk-Away / Voluntary Termination Notice',
      'TP-LP-019 Final Settlement Statement'
    ]) {
      expect(launchChecklist, `TP-LP-025 missing controlled candidate ${controlled}`).toContain(controlled);
    }
    for (const ambiguous of ['program-option agreement', 'reserve agreements', 'inspection forms', 'exit forms']) {
      expect(launchChecklist, `ambiguous TP-LP-025 reference remains: ${ambiguous}`).not.toContain(ambiguous);
    }

    // RR-049 financing-chain integration across the stale lease-purchase-only references.
    const operatingRelationship = sectionBody('independent-contractor-operating-agreement', '10. Equipment lease-purchase relationship');
    expect(operatingRelationship).toContain('TP-LP-003 Accelerated Lease-Purchase Agreement or TP-LP-038 Equipment Purchase Agreement');
    expect(operatingRelationship).toContain('TP-LP-039 Equipment Financing Cost and Payment Schedule Disclosure');
    expect(operatingRelationship).not.toContain('separate Lease-Purchase Agreement and Equipment Schedule');
    for (const heading of ['3. Bill of sale language', '4. Lien release']) {
      expect(sectionBody('title-transfer-bill-sale-lien-release', heading)).toContain('TP-LP-003 Accelerated Lease-Purchase Agreement or TP-LP-038 Equipment Purchase Agreement');
    }
    const securityInterest = sectionBody('security-interest-ucc-authorization', '2. Security interest granted');
    expect(securityInterest).toContain('TP-LP-003 Accelerated Lease-Purchase Agreement or TP-LP-038 Equipment Purchase Agreement');
    expect(securityInterest).not.toContain('Lease-Purchase Agreement and Equipment Schedule');
    for (const heading of ['Financing cost disclosure', 'Financing cost, rate and payment allocation controls']) {
      const body = sectionBody('lease-purchase-agreement', heading);
      expect(body).toContain('TP-LP-005 Equipment Schedule');
      expect(body).toContain('TP-LP-032 Equipment Purchase and Financial Disclosure or TP-LP-039 Equipment Financing Cost and Payment Schedule Disclosure');
    }
    const attachments = sectionBody('equipment-group-tri-party-lease-consent', '10. Required attachments');
    for (const controlled of [
      'TP-LP-003 Accelerated Lease-Purchase Agreement or TP-LP-038 Equipment Purchase Agreement',
      'TP-LP-005 Equipment Schedule',
      'TP-LP-039 Equipment Financing Cost and Payment Schedule Disclosure',
      'TP-LP-041 Equipment Default, Cure, Repossession and Disposition Procedure',
      'TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum',
      'TP-LP-040 Contractor Equipment Financing Election and Related-Party Acknowledgment'
    ]) {
      expect(attachments, `TP-LP-028 attachments missing ${controlled}`).toContain(controlled);
    }
    expect(attachments).not.toContain('contractor equipment-source selection acknowledgment');
    expect(attachments).not.toContain('Equipment Schedule; carrier equipment lease');

    // RR-059 controlled-alias definitions and exact IDs.
    const entireAgreement = sectionBody('independent-contractor-operating-agreement', '20. Entire agreement, severability, and electronic signatures');
    expect(entireAgreement).toContain('TP-LP-038 Equipment Purchase Agreement');
    expect(entireAgreement).toContain('TP-LP-040 Contractor Equipment Financing Election and Related-Party Acknowledgment');
    expect(entireAgreement).not.toContain('equipment financing documents');
    expect(sectionBody('independent-contractor-operating-agreement', '12. Term and termination')).not.toContain('independent equipment agreement');
    expect(sectionBody('independent-contractor-operating-agreement', '12. Term and termination')).toContain('TP-LP-003 Accelerated Lease-Purchase Agreement or TP-LP-038 Equipment Purchase Agreement');
    expect(sectionBody('independent-contractor-operating-agreement', '18. Assignment and amendment')).not.toContain('independent equipment financing agreement');
    for (const [slug, heading] of [
      ['compensation-accessorial-addendum', '6. Weekly settlement comparison'],
      ['walk-away-voluntary-termination-notice', '6. Final settlement and refunds'],
      ['driver-facing-total-cost-disclosure', '6. Walk-away and exit disclosure']
    ] as Array<[string, string]>) {
      const body = sectionBody(slug, heading);
      expect(body, `${slug} ${heading} missing reserve controlled alias`).toContain('TP-LP-008 Maintenance Reserve Agreement, TP-LP-009 Tire Reserve Agreement, or TP-LP-010 Security Escrow Agreement');
    }
    const questionsAck = sectionBody('driver-facing-total-cost-disclosure', '8. Questions acknowledgement');
    expect(questionsAck).toContain('TP-LP-008 Maintenance Reserve Agreement, TP-LP-009 Tire Reserve Agreement, and TP-LP-010 Security Escrow Agreement');
    expect(questionsAck).not.toContain('reserve agreements');
    expect(sectionBody('walk-away-lease-option-addendum', '9. Final accounting')).toContain('provide the completed TP-LP-019 Final Settlement Statement showing');
    expect(sectionBody('security-escrow-agreement', '5. Return conditions')).toContain('Not used — the program does not use a security escrow');
    expect(sectionBody('equipment-group-tri-party-lease-consent', '9. Termination coordination')).toContain('completion of the TP-LP-019 Final Settlement Statement');
    expect(sectionBody('driver-facing-total-cost-disclosure', '6. Walk-away and exit disclosure')).toContain('the written procedure in TP-LP-004 Walk-Away Lease Option Addendum and TP-LP-017 Walk-Away / Voluntary Termination Notice, as applicable');
    expect(sectionBody('downtime-repair-market-hardship-policy', '9. Exit protection')).toContain('the written procedure in TP-LP-004 Walk-Away Lease Option Addendum and TP-LP-017 Walk-Away / Voluntary Termination Notice, as applicable');
    expect(allSource).not.toContain('written walk-away or termination procedure');
    expect(sectionBody('equipment-schedule', '1. Equipment identification')).toContain('TP-LP-014 Equipment Delivery and Condition Report date');
    expect(sectionBody('equipment-purchase-financial-disclosure', '1. Equipment and transaction identification')).toContain('TP-LP-014 Equipment Delivery and Condition Report date');
    expect(sectionBody('equipment-schedule', '6. Warranty and maintenance baseline')).toContain('position-by-position tire section of TP-LP-014 Equipment Delivery and Condition Report');
    expect(allSource).not.toContain('Equipment condition report date');
    expect(sectionBody('equipment-group-tri-party-lease-consent', '8. Repossession and disposition controls')).not.toContain('the direct equipment agreement,');
    expect(sectionBody('equipment-group-tri-party-lease-consent', '9. Termination coordination')).toContain('that controlled equipment-financing agreement terminates');

    // RR-036 tax-calendar wording corrections.
    const taxBaselines = sectionBody('ancillary-tax-permit-maintenance-rental-terms', '2. Tax and registration filing services');
    for (const required of [
      'reclassification to monthly filing when prior-calendar-year HUT liability exceeds $12,000',
      'annual filing when prior-calendar-year HUT liability is $1,200 or less and the carrier was subject to HUT for the entire preceding calendar year',
      'Kentucky KYU quarterly filing even when zero miles were traveled',
      'electronic filing required when tax is paid for two or more trucks',
      'Oregon weight-mile monthly reporting by default',
      'quarterly reporting available only through an approved ODOT election or designation'
    ]) {
      expect(taxBaselines, `tax baselines missing ${required}`).toContain(required);
    }
    expect(taxBaselines).not.toContain('including zero-mile filing, New Mexico weight-distance quarterly due the last day of the following month and electronic filing requirements, and Oregon weight-mile reports subject to ODOT filing frequency and due-date rules');

    // RR-029 stress-test assumption labels; published arithmetic must remain byte-identical.
    const stressTest = sectionBody('downtime-repair-market-hardship-policy', '7. Market downturn, $3-per-mile downturn, and $2-per-mile stress test');
    for (const required of [
      '$4/net-gallon fuel sensitivity input',
      '$5.091 effective fuel input used in TP-LP-006 Compensation and Accessorial Addendum',
      'fixed 77% contractor share with no compensation-percentage escalation',
      'independent-lessor obligation payable directly by default rather than a presumed carrier settlement deduction',
      '16.5% deadhead',
      'approximately $1,954 before tax',
      'approximately $2,645 before tax',
      'approximately $3,681 before tax',
      'approximately $29 before tax',
      'approximately $335 before tax',
      'approximately $793 before tax'
    ]) {
      expect(stressTest, `stress test missing ${required}`).toContain(required);
    }
    expect(stressTest).not.toContain('same baseline assumptions as the program examples');
    expect(stressTest).not.toContain('77% start share');
  });

  it('COORD-ART creates artifact-creation rows RR-037/039/045/053/054/058 against Gino specs', () => {
    // RR-039 TP-LP-020 enumerated lists + filing block close the open-ended carve-outs.
    const lienRelease = sectionBody('title-transfer-bill-sale-lien-release', '4. Lien release');
    expect(lienRelease).toContain('Surviving-obligations list');
    expect(lienRelease).toContain('No other obligations survive completion');
    expect(lienRelease).toContain('NO obligations survive completion');
    expect(lienRelease).toContain('UCC termination and lien-release filing block');
    expect(lienRelease).toContain('Payoff-ledger hash cross-reference');
    expect(lienRelease).not.toContain('except obligations expressly stated as surviving completion');
    expect(lienRelease).not.toContain('including but not limited to');
    const titleDeadline = sectionBody('title-transfer-bill-sale-lien-release', '5. Title delivery deadline');
    expect(titleDeadline).toContain('Purchase-obligations list');
    expect(titleDeadline).toContain('every obligation enumerated in the purchase-obligations list');
    expect(titleDeadline).not.toContain('specifically listed purchase obligations');
    expect(sectionBody('title-transfer-bill-sale-lien-release', 'Title completion process')).toContain('every obligation enumerated in the purchase-obligations list in sec.5');
    expect(sectionBody('title-transfer-bill-sale-lien-release', 'Title completion process')).not.toContain('specifically listed purchase obligations');
    expect(sectionBody('title-transfer-bill-sale-lien-release', 'Acknowledgment and signatures')).toContain('receipt-only');

    // RR-045 TP-LP-005 sec.9 carrier-lease facts and allocations + TP-LP-002 exact xref.
    const carrierFacts = sectionBody('equipment-schedule', '9. Carrier-Lease Facts and Allocations');
    for (const label of ['Carrier-lease start date and time', 'Carrier-lease end date and time or circumstance', 'Possession-transfer date and time of day', 'Sales/use tax, if applicable', 'Title and registration fees', 'Periodic inspection responsibility', 'IRP/plate treatment', '2290 responsibility', 'Refund or credit for unused prepaid items', 'Security-interest scope cross-reference']) {
      expect(carrierFacts, `TP-LP-005 sec.9 missing ${label}`).toContain(label);
    }
    expect(carrierFacts).toContain('TP-LP-002 sec.1 <-> TP-LP-005 sec.9');
    expect(sectionBody('equipment-lease-part-376-addendum', '1. Parties, equipment, and duration')).toContain('TP-LP-005 sec.9');

    // RR-053 TP-LP-042 startup-deferral confirmation with verbatim fixed statements and both citing agreements.
    const deferral = sectionBody('startup-deferral-confirmation', '1. Fixed deferral confirmation statements');
    expect(deferral).toContain('deferred, not waived');
    expect(deferral).toContain('startup-deferred payments');
    expect(deferral).toContain('does not modify any other payment');
    expect(sectionBody('startup-deferral-confirmation', '4. Signatures')).toContain('receipt-only');
    expect(sectionBody('lease-purchase-agreement', '5. Weekly payment and startup deferral')).toContain('TP-LP-042 Startup-Deferral Confirmation');
    expect(sectionBody('walk-away-lease-option-addendum', '2. Equipment and lease economics')).toContain('TP-LP-042 Startup-Deferral Confirmation');

    // RR-054 TP-LP-043/044/045 maintenance artifacts.
    const pmSchedule = sourceText(documents.find((document) => document.slug === 'preventive-maintenance-schedule')?.sections ?? []);
    for (const label of ['PM-A safety inspection interval', 'PM-B oil/filter and chassis service interval', 'PM-C annual or deep inspection interval', 'Federally required periodic inspection interval', 'Brakes', 'Tires', 'Alignment', 'Aftertreatment/DEF', 'Cooling system', 'Fifth wheel', 'Lights', 'Mudflaps', 'Whether maintenance-account funds may be used', 'included in the lease payment']) {
      expect(pmSchedule, `TP-LP-043 missing ${label}`).toContain(label);
    }
    expect(pmSchedule).toContain('receipt-only');
    const inspectionForm = sourceText(documents.find((document) => document.slug === 'thirty-day-inspection-form')?.sections ?? []);
    for (const label of ['Inspection date', 'Odometer', 'Trailer number', 'Defects found', 'Repairs required', 'Next PM due date/mileage', 'Priority-service status', 'at least every 30 days']) {
      expect(inspectionForm, `TP-LP-044 missing ${label}`).toContain(label);
    }
    const gfsDoc = sourceText(documents.find((document) => document.slug === 'gfs-service-documentation')?.sections ?? []);
    for (const label of ['service-shop address', 'Inspection cost allocation', 'Priority-service arrangement', 'Escalation process', 'before first dispatch']) {
      expect(gfsDoc, `TP-LP-045 missing ${label}`).toContain(label);
    }

    // RR-058 TP-LP-046 trailer inspection report + TP-LP-013 resolution.
    const trailerReport = sourceText(documents.find((document) => document.slug === 'trailer-inspection-report')?.sections ?? []);
    for (const label of ['Trailer VIN', 'Axle configuration', 'Possession-transfer date and time of day', 'tread depth and age', 'Road-hazard damage notation', 'Securement equipment inventory', 'Conspicuity tape', 'Pre-existing damage lines', 'receipt-and-condition-agreement']) {
      expect(trailerReport, `TP-LP-046 missing ${label}`).toContain(label);
    }
    expect(sectionBody('trailer-interchange-lease-addendum', '1. Trailer identification and possession')).toContain('TP-LP-046 Trailer Inspection Report');

    // RR-037 TP-LP-047 six-artifact Indiana evidence set.
    const indianaSet = sourceText(documents.find((document) => document.slug === 'indiana-relocation-evidence-artifact-set')?.sections ?? []);
    for (const label of ['TP-LP-047-A', 'TP-LP-047-B', 'TP-LP-047-C', 'TP-LP-047-D', 'TP-LP-047-E', 'TP-LP-047-F', 'evidence source', 'affected provisions', 'consent required', 'rollback', 'parallel', 'approver name', 'Artifact hash', 'activation']) {
      expect(indianaSet, `TP-LP-047 missing ${label}`).toContain(label);
    }
    expect(indianaSet).toContain('never grant activation approval');
  });



  it('COORD-W2 RR-001 conforms accelerated ownership track to fixed lease-to-own conditional-sale character', () => {
    const ownershipSlugs = [
      'lease-purchase-agreement',
      'equipment-purchase-agreement',
      'equipment-financing-cost-payment-disclosure',
      'equipment-schedule',
      'equipment-purchase-financial-disclosure',
      'security-interest-ucc-authorization'
    ];
    const ownershipSource = documents
      .filter((document) => ownershipSlugs.includes(document.slug))
      .map((document) => sourceText(document.sections))
      .join('\n');

    // Spec VERIFY: zero residual characterization hedges in ownership-track operative documents.
    for (const hedge of [
      'rather than a true lease',
      'If the transaction is treated',
      'If the structure is financed',
      'zero-interest or interest-bearing characterization',
      'total financing charge or zero-interest characterization',
      'pending characterization'
    ]) {
      expect(ownershipSource, `ownership-track hedge persists: ${hedge}`).not.toContain(hedge);
    }

    // Fixed characterization statements present.
    expect(sectionBody('lease-purchase-agreement', 'In-house financing characterization and contractor choice')).toContain('lease-to-own conditional-sale ownership path');
    expect(sectionBody('equipment-purchase-agreement', '1. Parties, election and characterization warning')).toContain('lease-to-own conditional-sale ownership path');
    expect(sectionBody('lease-purchase-agreement', '5. Weekly payment and startup deferral')).toContain('counts toward ownership of the equipment');
    expect(sectionBody('lease-purchase-agreement', '7. Purchase credit and payment allocation')).toContain('principal-equivalent credit applied and the remaining balance');

    // TP-LP-024 security interest unconditional; TP-LP-039 finance-charge disclosure mandatory fill-in.
    expect(sectionBody('security-interest-ucc-authorization', '2. Security interest granted')).toContain('Contractor grants Lessor a security interest');
    expect(sectionBody('equipment-financing-cost-payment-disclosure', '1. Required financing disclosures')).toContain('mandatory fill-in fields');
    expect(sectionBody('equipment-financing-cost-payment-disclosure', '1. Required financing disclosures')).toContain('execution blocker');

    // Track separation: TP-LP-001 entire-agreement clause enumerates track-specific documents exactly.
    const entireAgreement = sectionBody('independent-contractor-operating-agreement', '20. Entire agreement, severability, and electronic signatures');
    expect(entireAgreement).toContain('for the accelerated ownership track');
    expect(entireAgreement).toContain('for the walk-away lease track');
    expect(entireAgreement).toContain('TP-LP-004 Walk-Away Lease Option Addendum');
    expect(entireAgreement).toContain('mutually exclusive');

    // Spec VERIFY: walk-away track contains no ownership credit.
    const walkAway = documents.find((document) => document.slug === 'walk-away-lease-option-addendum');
    if (!walkAway) throw new Error('missing walk-away-lease-option-addendum');
    const walkAwaySource = sourceText(walkAway.sections);
    expect(walkAwaySource).not.toContain('counts toward ownership');
    expect(walkAwaySource).toContain('do not create equity');

    // TP-LP-004 exact-ID separation, no ambiguous shared lease reference.
    expect(sectionBody('walk-away-lease-option-addendum', '1. Option selection and controlling documents')).toContain('TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum');
  });


  it('COORD-W2 RR-009 activates conditional-sale default/cure/repossession/disposition machinery', () => {
    const procedure = documents.find((document) => document.slug === 'equipment-default-cure-repossession-disposition-procedure');
    if (!procedure) throw new Error('missing equipment-default-cure-repossession-disposition-procedure');
    const procedureSource = sourceText(procedure.sections);

    // Spec VERIFY: grep-zero 'pending characterization' in TP-LP-041; machinery activated.
    expect(procedureSource).not.toContain('pending characterization');
    expect(sectionBody('equipment-default-cure-repossession-disposition-procedure', '1. Execution blocker')).toContain('fixed default, cure, repossession, disposition, surplus, deficiency, redemption and reinstatement machinery');

    // Fixed default events + notice/cure chain.
    const defaultCure = sectionBody('equipment-default-cure-repossession-disposition-procedure', '2. Default events, notice and cure');
    for (const required of [
      'payment default',
      'lapse of required insurance',
      'unauthorized use or sublease',
      'abandonment',
      'fraud or material misrepresentation',
      'written default notice',
      'deemed received',
      'at least 10 days',
      'at least 15 days',
      'cure and reinstate',
      'no reinstatement fee'
    ]) {
      expect(defaultCure, `TP-LP-041 sec.2 missing ${required}`).toContain(required);
    }

    // Peaceful repossession + inventory/condition report + personal property return.
    const repossession = sectionBody('equipment-default-cure-repossession-disposition-procedure', '3. Repossession and recovery controls');
    expect(repossession).toContain('without breach of the peace');
    expect(repossession).toContain('inventory and condition report');
    expect(repossession).toContain('returned to Contractor');

    // UCC Art.9 disposition machinery: notice, commercial reasonableness, proceeds order, surplus 30 days, redemption, no double recovery.
    const disposition = sectionBody('equipment-default-cure-repossession-disposition-procedure', '4. Disposition, surplus, deficiency and redemption');
    for (const required of [
      'written notice of disposition',
      'commercially reasonable',
      'costs of repossession and disposition',
      'arrears due',
      'remaining conditional-sale balance',
      'within 30 days',
      'no prepayment penalty',
      'no double recovery'
    ]) {
      expect(disposition, `TP-LP-041 sec.4 missing ${required}`).toContain(required);
    }

    // TP-LP-003 default sections reference the fixed TP-LP-041 machinery; TP-LP-024 unconditional.
    expect(sectionBody('lease-purchase-agreement', '13. Defined default')).toContain('TP-LP-041 Equipment Default, Cure, Repossession and Disposition Procedure');
    expect(sectionBody('lease-purchase-agreement', '14. Remedies and mitigation')).toContain('within 30 days');
    expect(sectionBody('security-interest-ucc-authorization', 'UCC default, cure, repossession and disposition limits')).not.toContain('If the transaction is a conditional sale');
  });


  it('COORD-W2 RR-004 fixes purchase-credit forfeiture text and dollar-exact exit accounting', () => {
    // Spec VERIFY: identical forfeiture text at every exit path.
    const canon = 'Purchase-credit forfeiture on early exit: if the transaction ends before completion by walk-away, voluntary termination, or uncured default, all accrued purchase credits are forfeited in full. Completion of the purchase or early payoff never causes forfeiture.';
    const fullCanon = canon + ' This forfeiture is the loss of ownership-path credit only; it is not liquidated damages, not a penalty, and not an additional charge, and it does not reduce or eliminate any surplus, redemption, or other non-waivable right in any disposition. Escrow and reserve balances are contractor funds, are never forfeited, and are accounted and refunded separately under the applicable reserve/escrow controlled agreement.';
    for (const slug of [
      'walk-away-voluntary-termination-notice',
      'final-settlement-statement',
      'lease-purchase-agreement',
      'equipment-purchase-agreement',
      'driver-facing-total-cost-disclosure',
      'equipment-schedule'
    ]) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      expect(sourceText(document.sections), `${slug} missing identical forfeiture text`).toContain(fullCanon);
    }

    // Dollar-exact exit-accounting lines in TP-LP-019; canonical case computable (both lines shown).
    const settlement = sectionBody('final-settlement-statement', '4. Lease payoff or balance');
    for (const line of [
      'Payments made toward equipment',
      'Purchase credit accrued from payments made',
      'Purchase credit forfeited on early exit',
      'Purchase credit applied at completion or early payoff',
      'silent stranding of accrued credit is prohibited'
    ]) {
      expect(settlement, `TP-LP-019 missing ${line}`).toContain(line);
    }
    expect(settlement).not.toContain('Initial equity credit');

    // Pre-signing conspicuous dollars-at-risk disclosure in TP-LP-021/005.
    expect(sectionBody('driver-facing-total-cost-disclosure', '6. Walk-away and exit disclosure')).toContain('dollars-at-risk terms using your own figures');
    expect(sectionBody('equipment-schedule', '4. Early-equity disclosure')).toContain('dollars-at-risk terms using the contractor-specific figures');

    // Zero-prepayment hedge tails conformed to fixed term (same class as RR-001).
    const allSource = documents.map((document) => sourceText(document.sections)).join('\n');
    expect(allSource).not.toContain('subject to counsel approval and transaction characterization before execution');
    expect(allSource).not.toContain('subject to counsel approval and transaction characterization.');
  });


  it('COORD-W2 RR-016 fixes escrow characterization and reserve mechanics', () => {
    const allSource = documents.map((document) => sourceText(document.sections)).join('\n');

    // Spec VERIFY: grep-zero 'not escrow' framing package-wide.
    for (const probe of ['not an escrow', 'not a carrier security escrow', 'not a security escrow', 'non-refundable reserve']) {
      expect(allSource, `escrow-disclaimer persists: ${probe}`).not.toContain(probe);
    }

    // Fixed characterization: contractor-funded carrier-held reserves are escrows under 376.12(d).
    expect(sectionBody('maintenance-reserve-agreement', '1. Optional or required status')).toContain('escrow fund for purposes of 49 CFR 376.12(d) regardless of label');
    expect(sectionBody('tire-reserve-agreement', '1. Contribution')).toContain('escrow fund for purposes of 49 CFR 376.12(d) regardless of label');

    // Pinned rate basis: per total mile; tire reserve separate sub-account with no cross-use.
    expect(sectionBody('maintenance-reserve-agreement', '2. Contribution')).toContain('per total mile');
    expect(sectionBody('tire-reserve-agreement', '1. Contribution')).toContain('per total mile');
    expect(sectionBody('tire-reserve-agreement', '1. Contribution')).toContain('separate ledger sub-account');
    expect(sectionBody('tire-reserve-agreement', '1. Contribution')).toContain('no cross-use');

    // No-negative-balance / no-carryforward-debt skip rule in all three reserve documents.
    expect(sectionBody('maintenance-reserve-agreement', '2. Contribution')).toContain('never create a negative settlement balance');
    expect(sectionBody('tire-reserve-agreement', '5. Accounting and refund')).toContain('never create a negative settlement balance');
    expect(sectionBody('security-escrow-agreement', '3. Accounting')).toContain('never operative in the program');

    // No commingling / no operating-capital use.
    expect(sectionBody('maintenance-reserve-agreement', '3. Ownership of funds')).toContain('shall not be commingled');
    expect(sectionBody('security-escrow-agreement', '1. Escrow amount')).toContain('NOT USED — the program does not use a security escrow');

    // Quarterly interest unconditional in maintenance reserve; tire reserve T-bill machinery present.
    expect(sectionBody('maintenance-reserve-agreement', '9. Accounting and interest')).toContain('interest shall be paid at least quarterly.');
    expect(sectionBody('tire-reserve-agreement', '5. Accounting and refund')).toContain('91-day/13-week Treasury bills');
  });


  it('COORD-W2 RR-008 fixes startup deferred-payment early-exit treatment verbatim across five documents', () => {
    const canon = 'Startup-deferred payment treatment: the startup-deferred payments are a fixed schedule of actual dollar deferrals disclosed before signing with a running total. At early exit by walk-away, termination, or default, any unpaid deferred balance becomes due as an itemized final-accounting line, never exceeding the sum of the actual deferrals, with no interest, penalty, or acceleration premium. At completion or early payoff, the deferred amounts have already been paid according to the payment schedule and no balloon payment results. Collection of any deferred balance occurs only through final settlement netting, not by separate demand.';
    for (const slug of [
      'lease-purchase-agreement',
      'walk-away-lease-option-addendum',
      'equipment-schedule',
      'walk-away-voluntary-termination-notice',
      'final-settlement-statement'
    ]) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      expect(sourceText(document.sections), `${slug} missing deferral canon`).toContain(canon);
    }

    // Spec VERIFY: worst-case early-exit deferred balance computable pre-signing from TP-LP-005 alone.
    const schedule = sectionBody('equipment-schedule', '3. Payment compatibility table');
    expect(schedule).toContain('Running total of deferred amounts');
    expect(schedule).toContain('worst-case early-exit deferred balance');
    expect(schedule).toContain('computable from this schedule alone before signing');
  });


  it('COORD-W2 RR-022 makes final settlement enforceable: 45-day deadline, receipt-only caption, no signature-conditioned payment', () => {
    const statement = documents.find((entry) => entry.slug === 'final-settlement-statement');
    if (!statement) throw new Error('missing final-settlement-statement');
    const full = sourceText(statement.sections);

    // (a) enforceable 45-day issuance deadline aligned to 376.12(d)(4).
    expect(full).toContain('within 45 days after termination of the lease or return of the equipment');
    expect(full).toContain('376.12(d)(4)');

    // (b) exact receipt-only caption.
    expect(full).toContain(
      'RECEIPT ONLY — signature acknowledges receipt, not agreement; dispute rights per Settlement Dispute Form unaffected'
    );

    // (c) signing is not a condition of payment; disputed portions frozen, not forfeited.
    expect(full).toContain('Signing this statement is not a condition of payment');
    expect(full).toContain('undisputed amounts must be paid when due regardless of whether the Contractor signs');
    expect(full).toContain('frozen pending resolution');

    // (e) mandatory exit-accounting lines per RR-004.
    expect(full).toContain('Purchase credit accrued from payments made');
    expect(full).toContain('Purchase credit forfeited on early exit');
    expect(full).toContain('Final net amount due Contractor');

    // (d) deferred-startup inclusion per RR-008.
    expect(full).toContain('Startup-deferred first two truck payments remaining');
  });


  it('COORD-W2 RR-034 makes walk-away notice machinery operative end-to-end', () => {
    const notice = documents.find((entry) => entry.slug === 'walk-away-voluntary-termination-notice');
    const addendum = documents.find((entry) => entry.slug === 'walk-away-lease-option-addendum');
    if (!notice || !addendum) throw new Error('missing walk-away documents');
    const n = sourceText(notice.sections);
    const a = sourceText(addendum.sections);

    // (a) exact eligibility window + good-standing definition in both documents.
    for (const full of [n, a]) {
      expect(full).toContain('program menu of 12, 18, 24, 30, or 36 months');
      expect(full).toContain('no uncured default');
      // (f) unconditional continuation during notice period; no carrier discretion.
      expect(full).toContain('no discretion to refuse, condition, or delay');
      expect(full).toContain('receipt-only');
      // (b) amounts-due limited to arrears + itemized chargebacks.
      expect(full).toContain('never amounts due at notice');
    }

    // (e) enforceable 45-day final accounting deadline aligned to 376.12(d)(4).
    expect(n).toContain('must be completed within 45 days after equipment return');
    expect(n).toContain('376.12(d)(4)');
    expect(a).toContain('shall pay all refundable reserve and escrow balances within that same 45-day deadline');

    // Evidence: notice pinned by content hash; no conditional framing survives.
    expect(n).toContain('pinned by content hash');
    expect(n).not.toContain('Subject to the written lease terms');

    // (c)+(d) RR-008 deferral canon and RR-004 forfeiture canon present in notice.
    expect(n).toContain('Startup-deferred payment treatment');
    expect(n).toContain('accrued purchase credits are forfeited in full');
  });


  it('COORD-W2 RR-048/050 make financing election operative and independence representations factual', () => {
    // RR-048: mutually exclusive checkbox election, exactly 3 options, validation gate, hash pin.
    const election = documents.find((entry) => entry.slug === 'contractor-equipment-financing-election-acknowledgment');
    if (!election) throw new Error('missing election document');
    const e = sourceText(election.sections);
    expect(e).toContain('Exactly one box MUST be checked');
    expect(e).toContain('No box is pre-selected');
    expect(e).toContain('[ ] OPTION A — Contractor-owned equipment');
    expect(e).toContain('[ ] OPTION B — Independent third-party equipment financing');
    expect(e).toContain('[ ] OPTION C — Equipment Group LLC in-house financing');
    expect(e).toContain('pinned by content hash');
    expect(e).toContain('may never be conditioned on which option is elected');

    // RR-050: per-item factual representation schedule, both managers, truthfully answerable.
    const consent = documents.find((entry) => entry.slug === 'equipment-group-tri-party-lease-consent');
    if (!consent) throw new Error('missing tri-party consent');
    const c = sourceText(consent.sections);
    expect(c).toContain('owner-verified facts true as of signing');
    expect(c).toContain('not certifications by the Contractor');
    expect(c).toContain('each acting through its own manager');
    expect(c).toContain('(a) Equipment Group LLC ownership chain');
    expect(c).toContain('(b) Shared members or owners');
    expect(c).toContain('(c) Shared officers or managers');
    expect(c).toContain('(d) Shared directors or equivalent control persons');
    expect(c).toContain('(g) Common-control statement');
    expect(c).toContain('(h) Arms-length pricing representation');
    expect(c).toContain('affiliation is the expected fact pattern');
    expect(c).not.toContain('represent that they are not owned, controlled, operated, or commonly controlled');

    // TP-LP-003 requires the completed schedule attached before signing.
    const lp = documents.find((entry) => entry.slug === 'lease-purchase-agreement');
    if (!lp) throw new Error('missing lease-purchase agreement');
    expect(sourceText(lp.sections)).toContain('must be attached to this lease package before signing');
  });


  it('COORD-W2 RR-002/012 conform independence facts and order possession priority without conflicting exclusive grants', () => {
    // RR-012: express priority ordering in TP-LP-028 and residual-ownership rewording.
    const consent = documents.find((entry) => entry.slug === 'equipment-group-tri-party-lease-consent');
    if (!consent) throw new Error('missing tri-party consent');
    const c = sourceText(consent.sections);
    expect(c).toContain('as a residual ownership right');
    expect(c).toContain('Possession priority is expressly ordered');
    expect(c).toContain('No document grants exclusive possession or exclusive use to two parties over the same period');

    // TP-LP-002: contractor use rights residual, subordinated to carrier possession.
    const lease = documents.find((entry) => entry.slug === 'equipment-lease-part-376-addendum');
    if (!lease) throw new Error('missing 376 addendum');
    const l = sourceText(lease.sections);
    expect(l).toContain('Contractor use rights are residual ownership rights subject to Carrier exclusive possession');
    expect(l).not.toContain('holds the right to exclusive use and lease/sublease');

    // TP-LP-003: no contradictory simultaneous exclusive-use grant survives.
    const lp = documents.find((entry) => entry.slug === 'lease-purchase-agreement');
    if (!lp) throw new Error('missing lease-purchase agreement');
    const lpText = sourceText(lp.sections);
    expect(lpText).not.toContain('right to exclusive use of the equipment');
    expect(lpText).toContain('residual ownership right');

    // RR-002: Indiana relocation never represented as curing common control.
    const indiana = documents.find((entry) => entry.slug === 'indiana-relocation-governance-checklist');
    if (!indiana) throw new Error('missing indiana checklist');
    expect(sourceText(indiana.sections)).toContain('never represented as curing common control');

    // RR-002: 212.1 independence facts established by owner-verified evidence only.
    const illinois = documents.find((entry) => entry.slug === 'illinois-compliance-structural-addendum');
    if (!illinois) throw new Error('missing illinois addendum');
    expect(sourceText(illinois.sections)).toContain('established only by owner-verified evidence');
  });


  it('COORD-W2 RR-014 makes tire reserve always-on with exclusive-or double-charge controls', () => {
    // Always-on, not elective, $0.018 per total mile (C3 pin).
    const tire = documents.find((entry) => entry.slug === 'tire-reserve-agreement');
    if (!tire) throw new Error('missing tire reserve agreement');
    const tr = sourceText(tire.sections);
    expect(tr).toContain('$0.018 per total mile');
    expect(tr).toContain('always-on as a program structure, not elective');
    expect(tr).not.toContain('If elected or required');

    // TP-LP-007 election matrix with exclusive-or controls.
    const auth = documents.find((entry) => entry.slug === 'settlement-deduction-chargeback-authorization');
    if (!auth) throw new Error('missing deduction authorization');
    const a = sourceText(auth.sections);
    expect(a).toContain('Reserve and deduction election matrix');
    expect(a).toContain('no tire expense may be charged to the maintenance reserve or vice versa');
    expect(a).toContain('exactly one of Options A/B/C/D');
    expect(a).not.toContain('Where a tire reserve is elected or required');

    // TP-LP-008 maintenance coverage excludes tires.
    const maint = documents.find((entry) => entry.slug === 'maintenance-reserve-agreement');
    if (!maint) throw new Error('missing maintenance reserve agreement');
    const m = sourceText(maint.sections);
    expect(m).toContain('Tire expenses are never charged to the maintenance reserve');
    expect(m).toContain('no maintenance expense may be charged to the tire reserve');

    // TP-LP-013 Option D exclusive-or: no reserve charging while all-inclusive elected.
    const trailer = documents.find((entry) => entry.slug === 'trailer-interchange-lease-addendum');
    if (!trailer) throw new Error('missing trailer interchange');
    expect(sourceText(trailer.sections)).toContain('including from any reserve or escrow account');
  });


  it('COORD-W2 RR-013 closes chargeback enumerations with amendment-only expansion', () => {
    const addendum = documents.find((entry) => entry.slug === 'walk-away-lease-option-addendum');
    const auth = documents.find((entry) => entry.slug === 'settlement-deduction-chargeback-authorization');
    if (!addendum || !auth) throw new Error('missing chargeback documents');
    const wa = sourceText(addendum.sections);
    const au = sourceText(auth.sections);

    // TP-LP-004 sec.4: exhaustive closed contractor-paid enumeration with P0-7 classification.
    expect(wa).toContain('exhaustively enumerated items and no others');
    expect(wa).toContain('classified per the binding P0-7 deduction-cap framework');
    expect(wa).not.toContain('authorized items such as');

    // TP-LP-007 sec.6: closed six-category chargeback list; amendment-only expansion.
    expect(au).toContain('exhaustively enumerated categories');
    expect(au).toContain('(6) customer deductions caused by Contractor');
    expect(au).toContain('written amendment signed by both parties, never by unilateral schedule');
    expect(au).not.toContain('Examples include');

    // TP-LP-007 sec.7: prohibited items absolute — open exception deleted.
    expect(au).toContain('prohibited in all cases, and no signature, schedule, or amendment may authorize them');
    expect(au).not.toContain('Unless specifically signed');
  });


  it('COORD-W2 RR-015 fixes total-mile measurement mechanics reproducible from ELD export', () => {
    const canon = 'Total-mile measurement mechanics: the mileage base is total miles, meaning all miles the unit is operated including loaded, deadhead, repositioning, and empty miles, with no exclusion.';
    for (const slug of [
      'settlement-deduction-chargeback-authorization',
      'maintenance-reserve-agreement',
      'driver-facing-total-cost-disclosure',
      'compensation-accessorial-addendum'
    ]) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      const full = sourceText(document.sections);
      expect(full, `${slug} missing measurement canon`).toContain(canon);
      expect(full).toContain('primary mileage source is the ELD odometer record');
      expect(full).toContain('hubodometer reading is the fallback source');
      expect(full).toContain('reconciled monthly in a documented reconciliation statement');
      expect(full).toContain('rounded to the nearest whole mile');
      expect(full).toContain('no monthly truncation');
      expect(full).toContain('within 30 days with supporting documentation');
      expect(full).toContain('reproducible from the ELD export alone');
    }
  });


  it('COORD-W2 RR-020 fixes compensation revenue definition, nonpayment risk, and freight-bill delivery', () => {
    const nonpay = 'Customer nonpayment, short-payment, or insolvency is Carrier credit risk and never reduces, delays, or claws back contractor compensation.';
    const freight = '49 CFR 376.12(g)';
    for (const slug of ['compensation-accessorial-addendum', 'part-376-schedule-a-operating-cost-allocation', 'final-settlement-statement']) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      const full = sourceText(document.sections);
      expect(full, `${slug} missing nonpayment canon`).toContain(nonpay);
      expect(full, `${slug} missing freight-bill delivery`).toContain(freight);
    }

    // Compensation base = amounts received, not billed.
    const comp = documents.find((entry) => entry.slug === 'compensation-accessorial-addendum');
    if (!comp) throw new Error('missing compensation addendum');
    const c = sourceText(comp.sections);
    expect(c).toContain('amounts actually received, not merely billed');
    expect(c).not.toContain('amount billed or received');

    // Accessorials closed-list in both compensation documents; no open other-election.
    expect(c).toContain('exhaustively enumerated types: tarp, extra-stop, detention, layover, and lumper service');
    expect(c).not.toContain('and similar accessorials');
    const sched = documents.find((entry) => entry.slug === 'part-376-schedule-a-operating-cost-allocation');
    if (!sched) throw new Error('missing schedule a');
    const s = sourceText(sched.sections);
    expect(s).not.toContain('Layover and other accessorial services');
  });


  it('COORD-W2 RR-010 makes acquisition-cost disclosure mandatory with visible markup line', () => {
    // TP-LP-005: mandatory pre-signing fill-in fields.
    const schedule = documents.find((entry) => entry.slug === 'equipment-schedule');
    if (!schedule) throw new Error('missing equipment schedule');
    const s = sourceText(schedule.sections);
    expect(s).toContain('Lessor acquisition cost: $[____]');
    expect(s).toContain('mandatory pre-signing disclosure to Contractor');
    expect(s).toContain('Markup or margin over acquisition cost: $[____], stated as a distinct visible line item');
    expect(s).toContain('disclosed-profit item under the P0-7 deduction-cap framework');

    // TP-LP-032/038: confidential framings deleted — disclosure mandatory.
    for (const slug of ['equipment-purchase-financial-disclosure', 'equipment-purchase-agreement']) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      const full = sourceText(document.sections);
      expect(full, `${slug} still confidential`).toContain('never confidential as against Contractor');
      expect(full).not.toContain('confidential internal economics');
    }
    const disclosure = documents.find((entry) => entry.slug === 'equipment-purchase-financial-disclosure');
    if (!disclosure) throw new Error('missing financial disclosure');
    expect(sourceText(disclosure.sections)).not.toContain('confidential management economics');
  });


  it('COORD-W2 RR-005/018/056/041 complete exit-machinery conformance', () => {
    // RR-005: $0 prepayment penalty is a binding fixed term, no conditional hedge.
    const lp = documents.find((entry) => entry.slug === 'lease-purchase-agreement');
    if (!lp) throw new Error('missing lease-purchase agreement');
    const lptext = sourceText(lp.sections);
    expect(lptext).toContain('$0 prepayment penalty as a binding fixed term');
    expect(lptext).not.toContain('prepayment penalty subject to final legal approval');

    // RR-018: undisputed escrow excess returned regardless of disputes; no circular retention.
    const escrow = documents.find((entry) => entry.slug === 'security-escrow-agreement');
    if (!escrow) throw new Error('missing security escrow agreement');
    const es = sourceText(escrow.sections);
    expect(es).toContain('within 45 days after termination regardless of any pending dispute');
    expect(es).toContain('retain only the specific disputed amount, itemized with evidence');
    expect(es).toContain('circular retention of any amount merely because any item is disputed is prohibited');
    const maint018 = documents.find((entry) => entry.slug === 'maintenance-reserve-agreement');
    if (!maint018) throw new Error('missing maintenance reserve agreement');
    const m018 = sourceText(maint018.sections);
    expect(m018).toContain('within 45 days after termination regardless of any pending dispute');
    expect(m018).toContain('circular retention of any amount merely because any item is disputed is prohibited');
    const tire018 = documents.find((entry) => entry.slug === 'tire-reserve-agreement');
    if (!tire018) throw new Error('missing tire reserve agreement');
    const t018 = sourceText(tire018.sections);
    expect(t018).toContain('within 45 days after termination regardless of any pending dispute');
    expect(t018).toContain('circular retention of any amount merely because any item is disputed is prohibited');

    // RR-056: affirmative per-deduction continuation elections; no default continuation.
    const notice = documents.find((entry) => entry.slug === 'walk-away-voluntary-termination-notice');
    if (!notice) throw new Error('missing walk-away notice');
    const n = sourceText(notice.sections);
    expect(n).toContain('no deduction continues by default');
    expect(n).toContain('Equipment payment direct continuation: [continue / revoke]');
    expect(n).toContain('Every unchecked or blank election is treated as revoked');
    expect(n).toContain('pinned by content hash');

    // RR-041: bidirectional incorporation of the walk-away addendum in TP-LP-002.
    const lease = documents.find((entry) => entry.slug === 'equipment-lease-part-376-addendum');
    if (!lease) throw new Error('missing 376 addendum');
    const l = sourceText(lease.sections);
    expect(l).toContain('TP-LP-004 Walk-Away Lease Option Addendum is attached to and incorporated into this lease');
    expect(l).toContain('the incorporation is bidirectional');
    expect(l).not.toContain('This Equipment Lease is made between');
  });


  it('COORD-W2 RR-028/035/055 complete hardship, IFTA, and ancillary election machinery', () => {
    // RR-028: TP-LP-029 reclassified operative; abatement spans all fixed deductions with exact machinery.
    const hardship = documents.find((entry) => entry.slug === 'downtime-repair-market-hardship-policy');
    if (!hardship) throw new Error('missing hardship policy');
    const h = sourceText(hardship.sections);
    expect(h).toContain('Document type: operative legal agreement');
    expect(h).not.toContain('Document type: internal policy or checklist');
    expect(h).toContain('applies to all fixed deductions allocated to the downtime period');
    expect(h).toContain('daily rate for any fixed weekly deduction is exactly the weekly amount divided by 7');
    expect(h).toContain('named program decision-maker');
    expect(h).toContain('5 business days after complete evidence submission');
    expect(h).toContain('downtime abatement and the protected settlement floor operate independently');

    // RR-035: fixed IFTA allocation terms.
    const ifta = documents.find((entry) => entry.slug === 'ifta-administration-service-addendum');
    if (!ifta) throw new Error('missing ifta addendum');
    const i = sourceText(ifta.sections);
    expect(i).toContain('IFTA licensee and account holder is named here');
    expect(i).toContain('at Carrier cost');
    expect(i).toContain('retained exactly 4 years or longer where law requires');
    expect(i).toContain('recipient of every charge disclosed');

    // RR-055: affirmative election artifact rows; never preselected; xref in all four docs.
    const optional = documents.find((entry) => entry.slug === 'optional-services-election-disclosure');
    if (!optional) throw new Error('missing optional services disclosure');
    const o = sourceText(optional.sections);
    expect(o).toContain('no row is ever preselected or pre-marked');
    expect(o).toContain('elected: [yes / no]');
    expect(o).toContain('pricing-version reference');
    for (const slug of ['ifta-administration-service-addendum', 'supplemental-insurance-participation-disclosure', 'ancillary-tax-permit-maintenance-rental-terms']) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      expect(sourceText(document.sections)).toContain('TP-LP-036 Optional Services Election');
    }
  });


  it('COORD-W2-LOW1 prepay-hedge conformance: binding fixed-term language replaces counsel-approval hedges', () => {
    const fixed = 'binding fixed term of the accelerated ownership track';
    for (const slug of ['equipment-purchase-agreement', 'equipment-financing-cost-payment-disclosure']) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      const t = sourceText(document.sections);
      expect(t).toContain(`Early payoff penalty is $0 as a ${fixed}`);
      expect(t).not.toContain('subject to final legal approval');
    }
    const efd = documents.find((entry) => entry.slug === 'equipment-financing-cost-payment-disclosure');
    if (!efd) throw new Error('missing equipment-financing-cost-payment-disclosure');
    expect(sourceText(efd.sections)).toContain('Hidden yield maintenance and unearned remaining payments are prohibited.');
    expect(sourceText(efd.sections)).not.toContain('unless counsel expressly determines');
    const t20 = documents.find((entry) => entry.slug === 'title-transfer-bill-sale-lien-release');
    if (!t20) throw new Error('missing title transfer doc');
    const t = sourceText(t20.sections);
    expect(t).toContain('prepayment-penalty treatment as a binding fixed term');
    expect(t).not.toContain('subject to counsel approval');
    // package-wide: no remaining prepay-hedge class
    for (const document of documents) {
      expect(sourceText(document.sections)).not.toMatch(/prepay[a-z -]*subject to (final )?(legal|counsel) approval/i);
    }
  });


  it('COORD-W2 RR-051 creates the related-party disclosure attachment + internal control inventory pair with exact-title resolution', () => {
    // (a) TP-LP-048 contractor-facing, execution-blocking, fact-neutral.
    const rpa = documents.find((entry) => entry.slug === 'related-party-disclosure-attachment');
    if (!rpa) throw new Error('missing related-party disclosure attachment');
    expect(rpa.document_id).toBe('TP-LP-048');
    const r = sourceText(rpa.sections);
    expect(r).toContain('Document type: contractor disclosure');
    expect(r).toContain('execution of the referencing documents is blocked');
    expect(r).toContain('states verified facts only');
    expect(r).toContain('never asserts independence');
    expect(r).toContain('TP-LP-028 Equipment Financing Election, Related-Party Disclosure and Carrier Consent');
    expect(r).toContain('TP-LP-040 Contractor Equipment Financing Election and Related-Party Acknowledgment');
    expect(r).toContain('Contractor receipt acknowledgment — receipt only, no waiver of any right');

    // (b) TP-LP-049 internal-only control inventory feeding the counsel matrix.
    const ici = documents.find((entry) => entry.slug === 'internal-control-inventory');
    if (!ici) throw new Error('missing internal control inventory');
    expect(ici.document_id).toBe('TP-LP-049');
    const i49 = sourceText(ici.sections);
    expect(i49).toContain('NOT CONTRACTOR-FACING');
    expect(i49).toContain('Document type: internal policy or checklist');
    expect(i49).toContain('feeds the counsel');
    expect(i49).toContain('TP-LP-048 Related-Party Disclosure Attachment');
    expect(i49).toContain('new controlled version');

    // X-5: referencing docs resolve to the exact TP-LP-048 title.
    for (const slug of ['equipment-group-tri-party-lease-consent', 'contractor-equipment-financing-election-acknowledgment']) {
      const document = documents.find((entry) => entry.slug === slug);
      if (!document) throw new Error(`missing ${slug}`);
      expect(sourceText(document.sections)).toContain('TP-LP-048 Related-Party Disclosure Attachment');
    }
  });


  it('COORD-W2 X-4/X-5 residuals: reserve-election traceability and representation-schedule exact-title resolution', () => {
    // X-4: TP-LP-008 optional reserve election must be recorded on a signed TP-LP-036 election row.
    const mr = documents.find((entry) => entry.slug === 'maintenance-reserve-agreement');
    if (!mr) throw new Error('missing maintenance reserve agreement');
    const m = sourceText(mr.sections);
    expect(m).toContain('signed affirmative election row under TP-LP-036 Optional Services Election');
    expect(m).toContain('no reserve charge may be imposed');

    // X-5: TP-LP-003 resolves the representation schedule to the exact TP-LP-028 sec.4 title.
    const lp = documents.find((entry) => entry.slug === 'lease-purchase-agreement');
    if (!lp) throw new Error('missing lease-purchase agreement');
    expect(sourceText(lp.sections)).toContain('TP-LP-028 Equipment Financing Election, Related-Party Disclosure and Carrier Consent sec.4 Independence representation');
  });

  it('COORD-W3 C1 RR-060 master pattern closes TP-LP-030 Schedule A rule-bearing blanks', () => {
    // RR-060/030/052/057/003/025: every rule-bearing free-text blank in Schedule A is fixed canon;
    // blanks may capture values but never rules.
    const sched = documents.find((entry) => entry.slug === 'part-376-schedule-a-operating-cost-allocation');
    if (!sched) throw new Error('missing Schedule A');
    const s = sourceText(sched.sections);

    // Escape valves eliminated.
    expect(s).not.toContain('other approved written rate');
    expect(s).not.toContain('other ____');
    expect(s).toContain('[77% under Option A/B/C / 70% under Option D]');

    // FSC conformance to package canon.
    expect(s).toContain('The program does not use a separate fuel-surcharge line.');
    expect(s).not.toContain('if any separate FSC program is ever used');

    // Accessorial rule blanks closed to fixed text.
    expect(s).toContain('as stated in the Compensation and Accessorial Addendum');
    expect(s).not.toContain('customer nonpayment rule: [____]');
    expect(s).not.toContain('rate and proof: [____]');

    // Operating-cost canons present.
    expect(s).toContain('charged at actual documented cost per jurisdiction-mile data');
    expect(s).toContain('reconciled quarterly against filed IFTA returns');
    expect(s).toContain('never estimated or flat-rated while actual cost is ascertainable');
    expect(s).toContain('no separate charge to Contractor unless a written election artifact signed before the first dispatch');
    expect(s).toContain('never reduces Contractor compensation below the revenue percentage');
    expect(s).toContain('prorated weekly for mid-term start or end');
    expect(s).toContain('Tolls: Contractor actual documented cost less any passed-through discount.');
    expect(s).toContain('the anti-shift rule of this section applies to every fine type without exception');
    expect(s).toContain('no later than 45 days after termination or the end of the prepayment coverage period');
    expect(s).toContain('Unused prepaid amounts are contractor funds and are never forfeited');
    expect(s).toContain('Carrier never retains any portion of a rebate generated by Contractor-purchased gallons');
    expect(s).toContain('pro-rata by gallons purchased in the rebate period');

    // Elections reference artifact machinery.
    expect(s).toContain('election recorded in the election artifact');

    // No rule-bearing blank remains anywhere in the document.
    expect(s).not.toMatch(/method: \[____\]/);
    expect(s).not.toMatch(/allocation ____\]/);
  });

  it('COORD-W3 C2 RR-011 purchase-option rule canon fixes amount at signing with mathematical consistency', () => {
    // RR-011: the purchase-option amount was a free blank with no governing rule;
    // the rule is now fixed program text while the value remains fill-in pending P0-3.
    const walk = documents.find((entry) => entry.slug === 'walk-away-lease-option-addendum');

    // Canon lives verbatim in TP-LP-005 Equipment Schedule.
    const eqs = documents.find((entry) => entry.slug === 'equipment-schedule');
    if (!eqs) throw new Error('missing equipment schedule');
    const e = sourceText(eqs.sections);
    expect(e).toContain('The purchase-option amount is fixed before signing in this schedule and may never increase during the term.');
    expect(e).toContain('the total cost to own equals the sum of all scheduled payments plus the purchase-option amount plus any disclosed initial contribution exactly');
    expect(e).toContain('no other amount is required to acquire title except itemized government charges');
    expect(e).toContain('closed-form arithmetic expression of inputs disclosed in this same schedule, reproducible by Contractor without carrier-side information');

    // Walk-away addendum TP-LP-004 cross-references the fixed-before-signing rule.
    if (!walk) throw new Error('missing walk-away addendum');
    const w = sourceText(walk.sections);
    expect(w).toContain('fixed before signing and never increased during the term, mathematically consistent with the payment-allocation schedule per the Equipment Schedule rule');
  });

  it('COORD-W3 C3 RR-021/047 term-menu conformance and rollup computation rule', () => {
    // RR-021: canonical menu 12/18/24/30/36 package-wide with concept labeling (binding ruling).
    const eqs = documents.find((entry) => entry.slug === 'equipment-schedule');
    if (!eqs) throw new Error('missing equipment schedule');
    const e = sourceText(eqs.sections);
    expect(e).toContain('Maximum accelerated ownership term selected (accelerated-ownership track term selection): [12 / 18 / 24 / 30 / 36] months.');
    expect(e).not.toContain('[12 / 18 / 24 / 30] months');
    expect(e).not.toContain('exceeds a 30-month cap');
    expect(e).toContain('where a price and payment combination would exceed the maximum term, a higher payment, transparent purchase-option residual, or lower truck price is required');

    const disc = documents.find((entry) => entry.slug === 'driver-facing-total-cost-disclosure');
    if (!disc) throw new Error('missing driver-facing disclosure');
    const d = sourceText(disc.sections);
    expect(d).toContain('Maximum program term (both the accelerated ownership track and the walk-away lease track): [12/18/24/30/36] months.');

    // RR-047: rollup computation rule fixed.
    expect(d).toContain('The total fixed weekly cost equals the exact arithmetic sum of the component lines stated in this section');
    expect(d).toContain('the total is recomputed and restated whenever any component changes during the term');
  });

  it('COORD-W3 C4 RR-006/007 escrow funding constraints and reserve cap-overflow election mechanics', () => {
    // RR-006 superseded by binding P0-3 owner matrix decision 3: the program does not use a
    // security escrow. TP-LP-010 is a not-used controlled form; the funding mechanics are moot
    // and the section asserts the fixed not-used position instead.
    const escrow = documents.find((entry) => entry.slug === 'security-escrow-agreement');
    if (!escrow) throw new Error('missing security escrow agreement');
    const es = sourceText(escrow.sections);
    expect(es).toContain('NOT USED');
    expect(es).toContain('No security escrow is required, collected, funded, or held');
    expect(es).toContain('no security-escrow deduction of any kind appears in any settlement');
    expect(es).not.toContain('Escrow amount: $[____]');

    // RR-007: cap-overflow election has RR-048-grade mechanics; no silent forfeiture.
    const maint = documents.find((entry) => entry.slug === 'maintenance-reserve-agreement');
    if (!maint) throw new Error('missing maintenance reserve agreement');
    const m = sourceText(maint.sections);
    expect(m).toContain('signed election artifact recorded with the equipment file');
    expect(m).toContain('revocable prospectively by written notice effective on the next settlement');
    expect(m).toContain('Absent a recorded election, amounts that would exceed the cap are never deducted');
    expect(m).toContain('any amount deducted in excess of the cap is refunded in the next settlement with itemization');
    expect(m).not.toContain('pause at the cap unless Contractor elects otherwise');
  });

  it('COORD-W3 C5 residual census closes deductible, IRP/plate, and inspection-cost rule blanks', () => {
    // Security-reviewer residual note: rule-shaped blanks outside the first batch scope.
    // Master pattern applied uniformly across the TP-LP-005 sec.11 allocations block.
    const eqs = documents.find((entry) => entry.slug === 'equipment-schedule');
    if (!eqs) throw new Error('missing equipment schedule');
    const e = sourceText(eqs.sections);
    expect(e).not.toContain('Periodic inspection responsibility: [____]');
    expect(e).not.toContain('IRP/plate treatment: [____]');
    expect(e).not.toContain('2290 responsibility: [____]');
    expect(e).not.toContain('Title and registration fees: [____]');
    expect(e).not.toContain('Sales/use tax, if applicable: [____].');
    expect(e).not.toContain('Refund or credit for unused prepaid items: [____].');
    expect(e).toContain('election recorded in the election artifact');
    expect(e).toContain('49 CFR 396.17');
    expect(e).toContain('fixed $65/week program charge');
    expect(e).toContain('no plate-related charge exceeds documented cost with no markup');
    expect(e).toContain('governed by the Schedule A unused-prepaid-amounts rule');
    expect(e).toContain('no later than 45 days after termination or the end of the coverage period');

    // TP-LP-011 cargo/deductible allocation closed against the pinned margin position.
    const ins = documents.find((entry) => entry.slug === 'insurance-elections-certificates');
    if (!ins) throw new Error('missing insurance election disclosure');
    const i = sourceText(ins.sections);
    expect(i).not.toContain('Cargo liability responsibility or deductible allocation: [____]');
    expect(i).toContain('cargo liability is included in Carrier margin under the program structure');
    expect(i).toContain('pre-printed as an exact dollar amount in this schedule');
    expect(i).toContain('no allocation term is drafted at signing');

    // TP-LP-045 inspection cost allocation closed.
    const vendor = documents.find((entry) => entry.slug === 'gfs-service-documentation');
    if (!vendor) throw new Error('missing vendor inspection documentation');
    const v = sourceText(vendor.sections);
    expect(v).not.toContain('Inspection cost allocation: [____]');
    expect(v).toContain('vendor documented rate with no markup, itemized by inspection type and date');
  });

  it('COORD-W4 C1 ships RR-017 Variant A zero-charge amortization and purchase-option $0', () => {
    // Binding P0-3 owner matrix: purchase-option $0 fully amortized, zero finance charge.
    const eqs = documents.find((entry) => entry.slug === 'equipment-schedule');
    if (!eqs) throw new Error('missing equipment schedule');
    const e = sourceText(eqs.sections);
    expect(e).toContain('Purchase-option amount at completion: $0');
    expect(e).toContain('fully amortized through the scheduled payments');
    expect(e).toContain('Finance-charge equivalent: $0');
    expect(e).toContain('zero-charge pure amortization');
    expect(e).not.toContain('Finance-charge equivalent, if any: $[____]');
    expect(e).not.toContain('Implicit annualized cost estimate, if any: [____%]');

    // Variant A canon verbatim in TP-LP-003.
    const accel = documents.find((entry) => entry.slug === 'lease-purchase-agreement');
    if (!accel) throw new Error('missing accelerated ownership agreement');
    const a = sourceText(accel.sections);
    expect(a).toContain('the entire remainder is principal-equivalent purchase credit');
    expect(a).toContain('No interest, finance charge, rent, or time-price differential accrues at any time');
    expect(a).toContain('disclosed entirely within the cash price as the itemized markup over acquisition cost');
    expect(a).not.toContain('Where any financing charge, interest, or lease cost forms part of the transaction economics');

    // TP-LP-032 conditional finance blanks resolved to fixed zero-charge positions.
    const fin = documents.find((entry) => entry.slug === 'equipment-purchase-financial-disclosure');
    if (!fin) throw new Error('missing financial disclosure');
    const f = sourceText(fin.sections);
    expect(f).not.toContain('Stated interest or finance charge, if any');
    expect(f).not.toContain('Residual or balloon payment, if any: $[____]');
    expect(f).not.toContain('Purchase-option price: $[____]');
    expect(f).toContain('Purchase-option price: $0');
    expect(f).toContain('Total finance-charge equivalent: $0');
    expect(f).toContain('never applicable');
  });

  it('COORD-W4 C2 converts TP-LP-010 to a not-used controlled form (no security escrow)', () => {
    // Binding P0-3 owner matrix decision 3: the program does not use a security escrow.
    const esc = documents.find((entry) => entry.slug === 'security-escrow-agreement');
    if (!esc) throw new Error('missing security escrow agreement');
    const s = sourceText(esc.sections);
    expect(s).toContain('NOT USED');
    expect(s).toContain('the program does not use a security escrow');
    expect(s).toContain('No security escrow is required, collected, funded, or held');
    expect(s).toContain('no security-escrow deduction of any kind appears in any settlement');
    expect(s).toContain('reissued under version control');
    expect(s).not.toContain('Escrow amount: $[____]');
    expect(s).not.toContain('specifically listed obligations: [____]');
    expect(s).not.toContain('If weekly-deduction funding is used');

    // TP-LP-002 sec.12 framework keyed to the not-used position, machinery retained.
    const lease = documents.find((entry) => entry.slug === 'equipment-lease-part-376-addendum');
    if (!lease) throw new Error('missing equipment lease addendum');
    const l = sourceText(lease.sections);
    expect(l).toContain('No security escrow is used in the program');
    expect(l).toContain('regulatory-required framework of 49 CFR 376.12(k)');
    expect(l).toContain('91-day, 13-week Treasury bills');

    // Election-matrix and final-settlement conformance.
    const ded = documents.find((entry) => entry.slug === 'settlement-deduction-chargeback-authorization');
    if (!ded) throw new Error('missing settlement deduction authorization');
    const d = sourceText(ded.sections);
    expect(d).toContain('security escrow');
    expect(d).toContain('not used; the program does not use a security escrow');

    const fin = documents.find((entry) => entry.slug === 'final-settlement-statement');
    if (!fin) throw new Error('missing final settlement statement');
    const f = sourceText(fin.sections);
    expect(f).toContain('Security escrow: not used');
    expect(f).not.toContain('Security escrow same.');
  });

  it('COORD-W4 C3 ratifies maintenance and tire reserve values as fixed program terms', () => {
    // Binding P0-3 owner matrix decision 4: $0.12/total-mile, $10,000 cap, tire $0.018/total-mile ratified.
    const maint = documents.find((entry) => entry.slug === 'maintenance-reserve-agreement');
    if (!maint) throw new Error('missing maintenance reserve agreement');
    const m = sourceText(maint.sections);
    expect(m).toContain('fixed program terms, ratified as the actual program numbers');
    expect(m).toContain('not a representation that the balance will cover catastrophic or all other repairs');
    expect(m).not.toContain('program modeling assumptions');
    expect(m).not.toContain('$[0.12]');
    expect(m).toContain('Contractor contributes $0.12 per total mile');
    expect(m).toContain('The reserve cap is $10,000.');
    expect(m).not.toContain('$[10,000]');

    const walk = documents.find((entry) => entry.slug === 'walk-away-lease-option-addendum');
    if (!walk) throw new Error('missing walk-away addendum');
    expect(sourceText(walk.sections)).not.toContain('$[0.12]');

    const tire = documents.find((entry) => entry.slug === 'tire-reserve-agreement');
    if (!tire) throw new Error('missing tire reserve agreement');
    const t = sourceText(tire.sections);
    expect(t).not.toContain('$[0.018]');
    expect(t).toContain('Contractor contributes $0.018 per total mile');

    const ded = documents.find((entry) => entry.slug === 'settlement-deduction-chargeback-authorization');
    if (!ded) throw new Error('missing settlement deduction authorization');
    expect(sourceText(ded.sections)).not.toContain('$[0.018]');
  });

  it('COORD-W4 C4 fixes accessorial compensation to pass-through-only', () => {
    // Binding P0-3 owner matrix decision 6: no minimum accessorial pay schedule.
    const comp = documents.find((entry) => entry.slug === 'compensation-accessorial-addendum');
    if (!comp) throw new Error('missing compensation addendum');
    const c = sourceText(comp.sections);
    expect(c).toContain('passed through at 100% when customer-billed');
    expect(c).toContain('pass-through-only accessorial compensation');
    expect(c).toContain('no minimum accessorial pay schedule exists');
    expect(c).toContain('accessorials are paid only as documented and customer-billed');
    expect(c).not.toContain('state it here: tarp');
    expect(c).not.toContain('tarp $[____]');
    expect(c).not.toContain('[100]%');
  });


  it('COORD-W4 C5 conforms payment brackets, Indiana not-used forms, completion statistics, and zero-charge keying', () => {
    const ded = documents.find((entry) => entry.slug === 'settlement-deduction-chargeback-authorization');
    if (!ded) throw new Error('missing settlement deduction authorization');
    const d = sourceText(ded.sections);
    expect(d).toContain('walk-away lease payment: $[500–850] weekly');
    expect(d).not.toContain('$[750–850]');
    const walkaway = sourceText(documents.find((entry) => entry.slug === 'walk-away-lease-option-addendum')!.sections);
    expect(walkaway).toContain('Weekly walk-away lease payment: $[500–850 modeled range]');
    expect(JSON.stringify(documents)).not.toContain('750–850');

    const cost = sectionBody('driver-facing-total-cost-disclosure', '2. Truck cost disclosure');
    expect(cost).toContain('accelerated ownership track $[500–750] or walk-away lease track $[500–850]');
    expect(cost).toContain('Purchase option: $0 under the accelerated ownership track');
    expect(cost).toContain('Finance-charge equivalent: $0');
    expect(cost).not.toContain('Purchase option: $[____]');
    expect(cost).not.toContain('Finance-charge equivalent: $[____]');

    const driver = documents.find((entry) => entry.slug === 'driver-facing-total-cost-disclosure');
    if (!driver) throw new Error('missing driver-facing disclosure');
    const outcome = sectionBody('driver-facing-total-cost-disclosure', '7. Company outcome disclosure');
    expect(outcome).toContain('not applicable — no mature cohort data exists');
    expect(outcome).toContain('No completion history exists yet');
    expect(outcome).toContain('must not be filled with estimates, projections, or selectively observed short-term outcomes');
    expect(outcome).not.toContain('[____%]');

    for (const slug of ['indiana-relocation-governance-checklist', 'indiana-relocation-evidence-artifact-set']) {
      const controlled = documents.find((entry) => entry.slug === slug);
      if (!controlled) throw new Error(`missing ${slug}`);
      const text = sourceText(controlled.sections);
      expect(text).toContain('NOT USED — Illinois is permanent under the owner decision');
      expect(text).toContain('inactive version-controlled machinery');
      expect(text).toContain('must not be populated, activated, relied on, or represented as a pending relocation plan');
    }
    const artifacts = sourceText(documents.find((entry) => entry.slug === 'indiana-relocation-evidence-artifact-set')!.sections);
    for (const label of ['TP-LP-047-A', 'TP-LP-047-B', 'TP-LP-047-C', 'TP-LP-047-D', 'TP-LP-047-E', 'TP-LP-047-F']) expect(artifacts).toContain(label);

    const illinois = sectionBody('illinois-compliance-structural-addendum', '8. Illinois prepayment-charge control');
    expect(illinois).toContain('unearned finance-charge equivalent where applicable (never applicable — no finance charge exists under zero-charge pure amortization)');
    const accelerated = sectionBody('lease-purchase-agreement', '5. Weekly payment and startup deferral');
    expect(accelerated).toContain('mandatory financing-cost disclosure before signing (never applicable — no finance charge exists under zero-charge pure amortization)');
  });


  it('COORD-W4 C6 fixes the 25 percent documented-acquisition-cost markup canon without deleting transaction blanks', () => {
    const fixedRule = 'The cash price equals the documented acquisition cost plus the fixed program markup of exactly 25 percent, never more. Documented acquisition cost means the sum of the documented vehicle purchase cost and documented pre-sale reconditioning cost, each evidenced by invoices or equivalent records retained in the transaction file. The markup percentage is a fixed program term and is not negotiable per transaction; the per-transaction dollar amount of the markup remains a mandatory visible itemized line calculated as exactly 25 percent of the documented acquisition-cost basis.';

    const schedule = sectionBody('equipment-schedule', '2. Price and term selection');
    expect(schedule).toContain('Lessor acquisition cost: $[____]');
    expect(schedule).toContain('Markup or margin over acquisition cost: $[____], stated as a distinct visible line item');
    expect(schedule).toContain(fixedRule);
    expect(schedule.indexOf('Markup or margin over acquisition cost: $[____]')).toBeLessThan(schedule.indexOf(fixedRule));

    const scheduleCost = sectionBody('equipment-schedule', '5. Cost and financing disclosure');
    expect(scheduleCost).toContain('itemized markup of exactly 25 percent over documented acquisition cost');
    expect(scheduleCost).not.toContain('itemized markup over acquisition cost.');

    const valuation = sectionBody('equipment-purchase-financial-disclosure', '2. Valuation and price disclosure');
    expect(valuation).toContain('Lessor acquisition cost, if required for review: $[____]');
    expect(valuation).toContain('Documented reconditioning cost included in price: $[____]');
    expect(valuation).toContain('itemized markup of exactly 25 percent over documented acquisition cost');

    const inHouse = sectionBody('equipment-purchase-financial-disclosure', 'In-house financing cost disclosure');
    expect(inHouse).toContain('itemized markup of exactly 25 percent over documented acquisition cost');
    const financingCost = sectionBody('equipment-purchase-financial-disclosure', '4. Financing charge and total cost');
    expect(financingCost).toContain('the itemized markup of exactly 25 percent over documented acquisition cost disclosed in the Equipment Schedule as a distinct visible line item');

    const accelerated = sectionBody('lease-purchase-agreement', 'Financing cost disclosure');
    expect(accelerated).toContain('For the current program, that financing return is the fixed 25-percent markup over documented acquisition cost disclosed in the TP-LP-005 Equipment Schedule.');
    expect(accelerated).toContain('The parties shall not describe the transaction as zero-interest merely because no stated interest rate appears');

    const prohibited = sectionBody('settlement-deduction-chargeback-authorization', '7. Prohibited deductions');
    expect(prohibited).toContain('markup on insurance or carrier services');
  });

});
