export type LegalXrefInventoryEntry = {
  document_id: string;
  slug: string;
  title: string;
};

export type LegalXrefDocumentEntry = {
  slug: string;
  sections: { heading: string; body: string }[];
};

export type LegalXrefDiscrepancy = {
  kind: string;
  blocking: boolean;
  enforcement: 'blocking' | 'report';
  validation_status: 'fail' | 'review_required';
  resolution: 'resolved' | 'ambiguous' | 'unresolved';
  document_id: string;
  slug: string;
  section_heading: string;
  location: 'body' | 'heading';
  line: number;
  reference_text: string;
  context: string;
  target_document_id: string | null;
  candidate_document_ids: string[];
  expected_controlled_reference: string | null;
  message: string;
};

export type LegalXrefValidationResult = {
  mode: 'report_plus_completed_reference_class_enforcement';
  scanned_document_count: number;
  reference_count: number;
  valid_controlled_id_reference_count: number;
  exact_title_reference_count: number;
  discrepancy_count: number;
  blocking_discrepancy_count: number;
  report_discrepancy_count: number;
  failing_reference_count: number;
  review_required_reference_count: number;
  discrepancies: LegalXrefDiscrepancy[];
};

type Scope = { documentId: string; heading: string };

type AliasDefinition = {
  alias: string;
  targetDocumentId: string | null;
  candidateDocumentIds: string[];
  kind: string;
  confidence: 'certain' | 'context-dependent' | 'ambiguous';
  enforcement: 'fail' | 'report';
  caseInsensitive?: boolean;
  enforcementScopes?: Scope[];
  ignoreLinePatterns?: RegExp[];
};

const scope = (documentId: string, heading: string): Scope => ({ documentId, heading });

type ExactTitleReportScope = Scope & {
  targetDocumentId: string;
  kind: string;
  message: string;
};

const exactTitleReportScopes: ExactTitleReportScope[] = [
  {
    ...scope('TP-LP-002', '1. Parties, equipment, and duration'),
    targetDocumentId: 'TP-LP-005',
    kind: 'decision_dependent_target_role_mismatch',
    message: 'Decision-dependent report row: the carrier-lease Equipment Schedule reference resolves, but TP-LP-005 is primarily a financing/program-economics schedule and does not cleanly supply carrier-lease start/end, possession-transfer, and receipt linkage.'
  },
  {
    ...scope('TP-LP-003', 'Financing cost disclosure'),
    targetDocumentId: 'TP-LP-005',
    kind: 'decision_dependent_financing_chain_gap',
    message: 'Decision-dependent report row: the older Equipment Schedule financing-chain reference resolves, but the financing architecture does not integrate the TP-LP-038/039/040/041 chain.'
  },
  {
    ...scope('TP-LP-003', 'Financing cost, rate and payment allocation controls'),
    targetDocumentId: 'TP-LP-005',
    kind: 'decision_dependent_financing_chain_gap',
    message: 'Decision-dependent report row: the older Equipment Schedule financing-control reference resolves, but the financing architecture does not integrate the TP-LP-038/039/040/041 chain.'
  }
];

const aliasDefinitions: AliasDefinition[] = [
  { alias: 'Insurance Election Form', targetDocumentId: 'TP-LP-011', candidateDocumentIds: ['TP-LP-011'], kind: 'stale_title_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'Settlement Dispute Procedure', targetDocumentId: 'TP-LP-023', candidateDocumentIds: ['TP-LP-023'], kind: 'stale_title_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'return condition report', targetDocumentId: 'TP-LP-018', candidateDocumentIds: ['TP-LP-018'], kind: 'stale_title_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'Delivery Condition Report', targetDocumentId: 'TP-LP-014', candidateDocumentIds: ['TP-LP-014'], kind: 'stale_title_reference', confidence: 'certain', enforcement: 'fail' },
  { alias: 'Equipment Group Tri-Party Lease Consent', targetDocumentId: 'TP-LP-028', candidateDocumentIds: ['TP-LP-028'], kind: 'stale_title_reference', confidence: 'certain', enforcement: 'fail' },
  { alias: 'Compensation Addendum', targetDocumentId: 'TP-LP-006', candidateDocumentIds: ['TP-LP-006'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail' },
  { alias: 'deduction authorization', targetDocumentId: 'TP-LP-007', candidateDocumentIds: ['TP-LP-007'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'fuel/toll agreement', targetDocumentId: 'TP-LP-012', candidateDocumentIds: ['TP-LP-012'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'insurance elections/certificates', targetDocumentId: 'TP-LP-011', candidateDocumentIds: ['TP-LP-011'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'dispute form', targetDocumentId: 'TP-LP-023', candidateDocumentIds: ['TP-LP-023'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'flatbed inventory', targetDocumentId: 'TP-LP-015', candidateDocumentIds: ['TP-LP-015'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'Illinois Compliance Addendum', targetDocumentId: 'TP-LP-026', candidateDocumentIds: ['TP-LP-026'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail' },
  { alias: 'Independent Contractor/1099 Onboarding Certification', targetDocumentId: 'TP-LP-027', candidateDocumentIds: ['TP-LP-027'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail' },
  { alias: 'Downtime/Repair/Market-Hardship Policy', targetDocumentId: 'TP-LP-029', candidateDocumentIds: ['TP-LP-029'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail' },
  { alias: 'Driver-facing total-cost disclosure', targetDocumentId: 'TP-LP-021', candidateDocumentIds: ['TP-LP-021'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail', caseInsensitive: true },
  { alias: 'Schedule A', targetDocumentId: 'TP-LP-030', candidateDocumentIds: ['TP-LP-030'], kind: 'shorthand_reference', confidence: 'certain', enforcement: 'fail' },
  {
    alias: 'insurance elections',
    targetDocumentId: 'TP-LP-011',
    candidateDocumentIds: ['TP-LP-011'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [
      scope('TP-LP-001', '20. Entire agreement, severability, and electronic signatures'),
      scope('TP-LP-021', '8. Questions acknowledgement'),
      scope('TP-LP-025', '3. Required driver-facing documents complete'),
      scope('TP-LP-027', '2. Required onboarding records')
    ],
    ignoreLinePatterns: [/taxes,\s*business expenses,\s*workers,\s*insurance elections,\s*equipment obligations/i]
  },
  {
    alias: 'equipment schedule',
    targetDocumentId: 'TP-LP-005',
    candidateDocumentIds: ['TP-LP-005'],
    kind: 'context_dependent_shorthand',
    confidence: 'context-dependent',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [scope('TP-LP-021', '8. Questions acknowledgement')]
  },
  {
    alias: 'operating agreement',
    targetDocumentId: 'TP-LP-001',
    candidateDocumentIds: ['TP-LP-001'],
    kind: 'context_dependent_shorthand',
    confidence: 'context-dependent',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [
      scope('TP-LP-003', 'In-house financing characterization and contractor choice'),
      scope('TP-LP-003', '1. Parties and relationship disclosure'),
      scope('TP-LP-025', '3. Required driver-facing documents complete'),
      scope('TP-LP-027', '2. Required onboarding records'),
      scope('TP-LP-028', '7. Default separation and no freight leverage'),
      scope('TP-LP-036', '1. Voluntary election, affirmative consent, and non-retaliation'),
      scope('TP-LP-037', '1. Schedule scope, precedence, and jurisdictional applicability')
    ]
  },
  {
    alias: 'equipment lease',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002', 'TP-LP-003', 'TP-LP-038'],
    kind: 'context_dependent_shorthand',
    confidence: 'context-dependent',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [scope('TP-LP-001', '20. Entire agreement, severability, and electronic signatures')]
  },
  {
    alias: 'carrier equipment lease',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [
      scope('TP-LP-001', '12. Term and termination'),
      scope('TP-LP-003', '10. Use, exclusive possession rights, maintenance, and inspection'),
      scope('TP-LP-026', '1. Illinois truck owner-operator structural rule')
    ]
  },
  {
    alias: 'Contractor-to-Carrier Part 376 equipment lease',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [scope('TP-LP-001', '18. Assignment and amendment')]
  },
  {
    alias: 'Contractor-to-Truck Provider carrier equipment lease',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [
      scope('TP-LP-025', '1. Entity, licensing, and financing structure'),
      scope('TP-LP-026', '9. Illinois go/no-go representation'),
      scope('TP-LP-027', '3. Illinois independence certification')
    ]
  },
  {
    alias: '49 CFR Part 376 equipment lease',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [
      scope('TP-LP-003', '1. Parties and relationship disclosure'),
      scope('TP-LP-028', '1. Parties and structural chain')
    ]
  },
  {
    alias: 'Part 376 Lease Addendum',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [scope('TP-LP-025', '3. Required driver-facing documents complete')]
  },
  {
    alias: 'Part 376 lease',
    targetDocumentId: 'TP-LP-002',
    candidateDocumentIds: ['TP-LP-002'],
    kind: 'shorthand_reference',
    confidence: 'certain',
    enforcement: 'fail',
    enforcementScopes: [scope('TP-LP-030', '1. Mandatory completion warning')]
  },
  {
    alias: 'selection disclosure',
    targetDocumentId: 'TP-LP-031',
    candidateDocumentIds: ['TP-LP-031'],
    kind: 'context_dependent_shorthand',
    confidence: 'context-dependent',
    enforcement: 'fail',
    caseInsensitive: true,
    enforcementScopes: [scope('TP-LP-013', 'Trailer program economic limits')]
  },
  { alias: 'Lease-Purchase Agreement', targetDocumentId: 'TP-LP-003', candidateDocumentIds: ['TP-LP-003', 'TP-LP-038'], kind: 'ambiguous_legacy_title', confidence: 'ambiguous', enforcement: 'report' },
  { alias: 'contractor equipment-source selection acknowledgment', targetDocumentId: null, candidateDocumentIds: ['TP-LP-040'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'transaction-specific schedule', targetDocumentId: null, candidateDocumentIds: ['TP-LP-005', 'TP-LP-032', 'TP-LP-039'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'payment schedule attachment', targetDocumentId: null, candidateDocumentIds: ['TP-LP-005', 'TP-LP-032', 'TP-LP-039'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'complete payment schedule', targetDocumentId: null, candidateDocumentIds: ['TP-LP-005', 'TP-LP-032', 'TP-LP-039'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'transaction-specific document', targetDocumentId: null, candidateDocumentIds: ['TP-LP-040'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'transaction-specific default procedure', targetDocumentId: null, candidateDocumentIds: ['TP-LP-041'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'independence/affiliation representation schedule', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'independence representation schedule', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'ownership/control/conflict matrix', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'ownership/control matrix', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'decision-independence matrix', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'purchase-option schedule', targetDocumentId: null, candidateDocumentIds: ['TP-LP-005'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'written deferral confirmation', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'preventive-maintenance schedule', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: '30-day inspection form', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'PM schedule', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'service-specific election', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'service-specific pricing version', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'pricing versions', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'pricing version', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'payment continuation instructions', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'settlement-deduction revocation or continuation election', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'program-option agreement', targetDocumentId: null, candidateDocumentIds: ['TP-LP-003', 'TP-LP-004', 'TP-LP-031'], kind: 'ambiguous_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'inspection forms', targetDocumentId: null, candidateDocumentIds: ['TP-LP-014', 'TP-LP-015', 'TP-LP-018'], kind: 'ambiguous_plural_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'exit forms', targetDocumentId: null, candidateDocumentIds: ['TP-LP-017', 'TP-LP-018', 'TP-LP-019'], kind: 'ambiguous_plural_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'reserve agreements', targetDocumentId: null, candidateDocumentIds: ['TP-LP-008', 'TP-LP-009', 'TP-LP-010'], kind: 'ambiguous_plural_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'reserve agreement', targetDocumentId: null, candidateDocumentIds: ['TP-LP-008', 'TP-LP-009', 'TP-LP-010'], kind: 'ambiguous_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'equipment financing documents', targetDocumentId: null, candidateDocumentIds: ['TP-LP-003', 'TP-LP-005', 'TP-LP-032', 'TP-LP-038', 'TP-LP-039', 'TP-LP-040', 'TP-LP-041'], kind: 'ambiguous_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'direct equipment agreement', targetDocumentId: null, candidateDocumentIds: ['TP-LP-003', 'TP-LP-038', 'TP-LP-040', 'TP-LP-041'], kind: 'ambiguous_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'independent equipment agreement', targetDocumentId: null, candidateDocumentIds: ['TP-LP-003', 'TP-LP-038', 'TP-LP-040', 'TP-LP-041'], kind: 'ambiguous_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'final settlement', targetDocumentId: 'TP-LP-019', candidateDocumentIds: ['TP-LP-019'], kind: 'context_dependent_shorthand', confidence: 'context-dependent', enforcement: 'report', caseInsensitive: true },
  { alias: 'written walk-away or termination procedure', targetDocumentId: null, candidateDocumentIds: ['TP-LP-004', 'TP-LP-017'], kind: 'ambiguous_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'equipment condition report', targetDocumentId: null, candidateDocumentIds: ['TP-LP-014'], kind: 'missing_or_ambiguous_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'return checklist', targetDocumentId: 'TP-LP-018', candidateDocumentIds: ['TP-LP-018'], kind: 'context_dependent_shorthand', confidence: 'context-dependent', enforcement: 'report', caseInsensitive: true },
  { alias: 'trailer inspection report', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'sample settlement', targetDocumentId: null, candidateDocumentIds: [], kind: 'missing_artifact_reference', confidence: 'ambiguous', enforcement: 'report', caseInsensitive: true },
  { alias: 'charge-back packet', targetDocumentId: 'TP-LP-016', candidateDocumentIds: ['TP-LP-016'], kind: 'context_dependent_shorthand', confidence: 'context-dependent', enforcement: 'report', caseInsensitive: true },
  { alias: 'deduction schedule', targetDocumentId: 'TP-LP-007', candidateDocumentIds: ['TP-LP-007'], kind: 'context_dependent_shorthand', confidence: 'context-dependent', enforcement: 'report', caseInsensitive: true },
  { alias: 'trailer rental agreement', targetDocumentId: 'TP-LP-013', candidateDocumentIds: ['TP-LP-013'], kind: 'context_dependent_shorthand', confidence: 'context-dependent', enforcement: 'report', caseInsensitive: true }
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function overlaps(spans: { start: number; end: number }[], start: number, end: number) {
  return spans.some((span) => start < span.end && end > span.start);
}

function lineInfo(text: string, index: number) {
  const line = text.slice(0, index).split('\n').length;
  const start = text.lastIndexOf('\n', index) + 1;
  const endIndex = text.indexOf('\n', index);
  const end = endIndex === -1 ? text.length : endIndex;
  return { line, context: text.slice(start, end).trim() };
}

function aliasPattern(alias: string, caseInsensitive?: boolean) {
  return new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(alias)}(?![A-Za-z0-9])`, caseInsensitive ? 'gi' : 'g');
}

function inEnforcementScope(scopes: Scope[] | undefined, documentId: string, heading: string) {
  return !scopes || scopes.some((item) => item.documentId === documentId && item.heading === heading);
}

function controlledReference(target: LegalXrefInventoryEntry) {
  return `${target.document_id} ${target.title}`;
}

export function validateLegalCrossReferences(inventory: LegalXrefInventoryEntry[], documents: LegalXrefDocumentEntry[]): LegalXrefValidationResult {
  const inventoryById = new Map(inventory.map((entry) => [entry.document_id, entry]));
  const inventoryBySlug = new Map(inventory.map((entry) => [entry.slug, entry]));
  const exactTitleTargets = [...inventory].sort((a, b) => b.title.length - a.title.length);
  const sortedAliases = [...aliasDefinitions].sort((a, b) => b.alias.length - a.alias.length);
  const discrepancies: LegalXrefDiscrepancy[] = [];
  let referenceCount = 0;
  let validControlledIdReferenceCount = 0;
  let exactTitleReferenceCount = 0;
  let scannedDocumentCount = 0;

  const scanText = (args: {
    text: string;
    source: LegalXrefInventoryEntry;
    sectionHeading: string;
    location: 'body' | 'heading';
  }) => {
    const { text, source, sectionHeading, location } = args;
    const spans: { start: number; end: number }[] = [];
    const pushDiscrepancy = (item: LegalXrefDiscrepancy) => discrepancies.push(item);

    for (const match of text.matchAll(/TP-LP-\d{3}/g)) {
      const index = match.index;
      const documentId = match[0];
      if (sectionHeading === 'Document control' && documentId === source.document_id) continue;
      const target = inventoryById.get(documentId);
      const { line, context } = lineInfo(text, index);
      referenceCount += 1;
      if (!target) {
        spans.push({ start: index, end: index + documentId.length });
        pushDiscrepancy({
          kind: 'unknown_document_id',
          blocking: true,
          enforcement: 'blocking',
          validation_status: 'fail',
          resolution: 'unresolved',
          document_id: source.document_id,
          slug: source.slug,
          section_heading: sectionHeading,
          location,
          line,
          reference_text: documentId,
          context,
          target_document_id: null,
          candidate_document_ids: [],
          expected_controlled_reference: null,
          message: `Explicit controlled-document ID ${documentId} does not resolve to a registered document.`
        });
        continue;
      }
      const afterId = index + documentId.length;
      const whitespace = /^\s+/.exec(text.slice(afterId));
      const titleStart = afterId + (whitespace?.[0].length ?? 0);
      const titleEnd = titleStart + target.title.length;
      const titleBoundaryOk = titleEnd >= text.length || !/[A-Za-z0-9]/.test(text[titleEnd]!);
      if (whitespace && text.startsWith(target.title, titleStart) && titleBoundaryOk) {
        validControlledIdReferenceCount += 1;
        spans.push({ start: index, end: titleEnd });
      } else {
        spans.push({ start: index, end: afterId });
        pushDiscrepancy({
          kind: 'controlled_id_title_mismatch',
          blocking: true,
          enforcement: 'blocking',
          validation_status: 'fail',
          resolution: 'resolved',
          document_id: source.document_id,
          slug: source.slug,
          section_heading: sectionHeading,
          location,
          line,
          reference_text: documentId,
          context,
          target_document_id: target.document_id,
          candidate_document_ids: [target.document_id],
          expected_controlled_reference: controlledReference(target),
          message: `Explicit controlled-document ID ${documentId} is not immediately followed by exact controlled title "${target.title}".`
        });
      }
    }

    for (const target of exactTitleTargets) {
      if (target.document_id === source.document_id) continue;
      const pattern = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(target.title)}(?![A-Za-z0-9])`, 'g');
      for (const match of text.matchAll(pattern)) {
        const index = match.index;
        const end = index + target.title.length;
        if (overlaps(spans, index, end)) continue;
        exactTitleReferenceCount += 1;
        referenceCount += 1;
        spans.push({ start: index, end });
        const reportScope = exactTitleReportScopes.find((item) => item.documentId === source.document_id && item.heading === sectionHeading && item.targetDocumentId === target.document_id);
        if (reportScope && location === 'body') {
          const { line, context } = lineInfo(text, index);
          pushDiscrepancy({
            kind: reportScope.kind,
            blocking: false,
            enforcement: 'report',
            validation_status: 'review_required',
            resolution: 'resolved',
            document_id: source.document_id,
            slug: source.slug,
            section_heading: sectionHeading,
            location,
            line,
            reference_text: target.title,
            context,
            target_document_id: target.document_id,
            candidate_document_ids: [target.document_id],
            expected_controlled_reference: controlledReference(target),
            message: reportScope.message
          });
        }
      }
    }

    for (const definition of sortedAliases) {
      if (definition.targetDocumentId === source.document_id) continue;
      if (location === 'heading' && definition.confidence === 'context-dependent') continue;
      const pattern = aliasPattern(definition.alias, definition.caseInsensitive);
      for (const match of text.matchAll(pattern)) {
        const index = match.index;
        const referenceText = match[0];
        const end = index + referenceText.length;
        if (overlaps(spans, index, end)) continue;
        const { line, context } = lineInfo(text, index);
        if (definition.ignoreLinePatterns?.some((ignore) => ignore.test(context))) continue;
        referenceCount += 1;
        spans.push({ start: index, end });
        const target = definition.targetDocumentId ? inventoryById.get(definition.targetDocumentId) : undefined;
        const scopeMatches = inEnforcementScope(definition.enforcementScopes, source.document_id, sectionHeading);
        const enforced = location === 'body'
          && definition.enforcement === 'fail'
          && scopeMatches;
        const validationStatus = enforced || (definition.confidence !== 'context-dependent' && scopeMatches) ? 'fail' : 'review_required';
        const resolution = !definition.targetDocumentId
          ? (definition.candidateDocumentIds.length ? 'ambiguous' : 'unresolved')
          : enforced || (definition.confidence === 'certain' && scopeMatches)
            ? 'resolved'
            : 'ambiguous';
        const candidateIds = definition.candidateDocumentIds.length
          ? definition.candidateDocumentIds
          : definition.targetDocumentId
            ? [definition.targetDocumentId]
            : [];
        pushDiscrepancy({
          kind: definition.kind,
          blocking: enforced,
          enforcement: enforced ? 'blocking' : 'report',
          validation_status: validationStatus,
          resolution,
          document_id: source.document_id,
          slug: source.slug,
          section_heading: sectionHeading,
          location,
          line,
          reference_text: referenceText,
          context,
          target_document_id: definition.targetDocumentId,
          candidate_document_ids: candidateIds,
          expected_controlled_reference: target ? controlledReference(target) : null,
          message: target
            ? `Reference "${referenceText}" is not in controlled ID-plus-exact-title form; candidate target is ${controlledReference(target)}.`
            : `Reference "${referenceText}" is unresolved or ambiguous; candidate targets: ${candidateIds.join(', ') || 'none registered'}.`
        });
      }
    }
  };

  for (const document of documents) {
    const source = inventoryBySlug.get(document.slug);
    if (!source) continue;
    scannedDocumentCount += 1;
    for (const section of document.sections) {
      scanText({ text: section.body, source, sectionHeading: section.heading, location: 'body' });
      scanText({ text: section.heading, source, sectionHeading: section.heading, location: 'heading' });
    }
  }

  const blockingCount = discrepancies.filter((item) => item.blocking).length;
  return {
    mode: 'report_plus_completed_reference_class_enforcement',
    scanned_document_count: scannedDocumentCount,
    reference_count: referenceCount,
    valid_controlled_id_reference_count: validControlledIdReferenceCount,
    exact_title_reference_count: exactTitleReferenceCount,
    discrepancy_count: discrepancies.length,
    blocking_discrepancy_count: blockingCount,
    report_discrepancy_count: discrepancies.length - blockingCount,
    failing_reference_count: discrepancies.filter((item) => item.validation_status === 'fail').length,
    review_required_reference_count: discrepancies.filter((item) => item.validation_status === 'review_required').length,
    discrepancies
  };
}
