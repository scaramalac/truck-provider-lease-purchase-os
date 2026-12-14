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

});
