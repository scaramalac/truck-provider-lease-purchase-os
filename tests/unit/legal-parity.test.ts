import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { compareAllRenditions, compareLegalRendition, sha256, verifyZipArtifacts, validateApprovalExecutionStatusManifest } from '@/lib/legal-parity';
import { renderSectionsPdf } from '@/lib/pdf-renderer';

type DocumentDataEntry = { slug: string; title: string; sections: { heading: string; body: string }[] };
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
  it('verifies every substantive paragraph, heading, amount, deadline, right, remedy, signature line and exhibit text across HTML, DOCX and PDF for all 41 documents', async () => {
    expect(documents).toHaveLength(41);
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
      ['lease-purchase-agreement', '10. Use, exclusive possession rights, maintenance, and inspection', ['subject only to TP-LP-002 Equipment Lease and 49 CFR Part 376 Addendum']],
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

    const launchChecklist = sectionBody('same-day-launch-readiness-checklist', '3. Required driver-facing documents complete');
    for (const ambiguous of ['program-option agreement', 'reserve agreements', 'inspection forms', 'exit forms']) {
      expect(launchChecklist, `ambiguous TP-LP-025 reference was changed: ${ambiguous}`).toContain(ambiguous);
    }
    expect(sectionBody('independent-contractor-operating-agreement', '20. Entire agreement, severability, and electronic signatures')).toContain('equipment financing documents');
    expect(sectionBody('independent-contractor-operating-agreement', '12. Term and termination')).toContain('independent equipment agreement');
    expect(sectionBody('driver-facing-total-cost-disclosure', '8. Questions acknowledgement')).toContain('reserve agreements');
    expect(sectionBody('driver-facing-total-cost-disclosure', '8. Questions acknowledgement')).toContain('sample settlement');
    expect(sectionBody('independent-contractor-operating-agreement', '10. Equipment lease-purchase relationship')).toContain('separate Lease-Purchase Agreement and Equipment Schedule');
    expect(sectionBody('equipment-lease-part-376-addendum', '1. Parties, equipment, and duration')).toContain('attached Equipment Schedule');
    expect(sectionBody('equipment-lease-part-376-addendum', '13. Identification devices and termination receipt')).not.toContain('TP-LP-018 Equipment Return Checklist');
    expect(sectionBody('trailer-interchange-lease-addendum', '1. Trailer identification and possession')).toContain('attached trailer inspection report');
    expect(sectionBody('equipment-group-tri-party-lease-consent', '10. Required attachments')).toContain('Equipment Schedule; carrier equipment lease');
    expect(sectionBody('equipment-group-tri-party-lease-consent', '10. Required attachments')).toContain('contractor equipment-source selection acknowledgment');
    expect(sectionBody('lease-purchase-agreement', 'Financing cost disclosure')).toContain('Equipment Schedule and Equipment Purchase and Financial Disclosure');
    expect(sectionBody('security-interest-ucc-authorization', '2. Security interest granted')).toContain('Lease-Purchase Agreement and Equipment Schedule');
  });

});
