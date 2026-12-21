from pathlib import Path
import hashlib, json, re

SOURCE = Path('lane-evidence/compliance/v5-legal-addenda-counsel-drafts-2026-12-17.md')
OUT = Path('lane-evidence/compliance/v5-legal-addenda-source-ready-drafts-2026-12-17.json')

text = SOURCE.read_text(encoding='utf-8')
source_sha = hashlib.sha256(text.encode('utf-8')).hexdigest()
lines = text.splitlines()

def clean_inline(value: str) -> str:
    value = value.replace('**', '').replace('`', '')
    return value.strip()

def convert_table_or_text(block: str) -> str:
    output = []
    table_headers = None
    for raw in block.splitlines():
        line = raw.rstrip()
        stripped = line.strip()
        if not stripped:
            output.append('')
            continue
        if stripped == '---':
            output.append('')
            continue
        if stripped.startswith('|') and stripped.endswith('|'):
            cells = [clean_inline(cell) for cell in stripped.strip('|').split('|')]
            if all(set(cell) <= set('-: ') for cell in cells):
                continue
            if table_headers is None:
                table_headers = cells
                continue
            pairs = []
            for index, cell in enumerate(cells):
                label = table_headers[index] if index < len(table_headers) else f'column {index + 1}'
                pairs.append(f'{label}: {cell}')
            output.append('; '.join(pairs))
            continue
        table_headers = None
        output.append(clean_inline(line))
    # compact repeated blank lines while preserving paragraph separation
    result = []
    blank = False
    for line in output:
        if not line:
            if not blank:
                result.append('')
            blank = True
        else:
            result.append(line)
            blank = False
    return '\n'.join(result).strip()

# Split into the three draft regions. The final cross-addendum matrix remains outside
# individual documents and is represented as integration notes.
draft_matches = list(re.finditer(r'^# Draft (\d+) — (.+)$', text, flags=re.M))
if len(draft_matches) != 3:
    raise SystemExit(f'expected 3 draft headings, found {len(draft_matches)}')

category = 'V5 commercial SaaS addenda'
purpose_by_slug = {
    'customer-automation-authorization-schedule': 'Customer-controlled authorization schedule limiting automation to exactly approved recipes, connectors, data scope, recipients, limits, autonomy modes and expiry periods.',
    'usage-marketplace-order-schedule': 'Order-schedule framework for commercial entitlements, active power-unit counting, external-action metering, usage controls, marketplace add-ons, cancellation and export boundaries while confidential pricing remains a blocking input.',
    'third-party-publisher-agreement-term-sheet': 'Nonbinding counsel-framework term sheet for third-party recipe publication, security/data review, ownership, support, accounting, rollback and definitive-agreement requirements.'
}
documents = []
inventory = []
notes = []

for idx, match in enumerate(draft_matches):
    start = match.end()
    end = draft_matches[idx + 1].start() if idx + 1 < len(draft_matches) else text.index('# Cross-addendum counsel decision matrix required before use')
    chunk = text[start:end]
    title = match.group(2).strip()

    control_match = re.search(r'^## Document control\n\n(.*?)(?=^## )', chunk, flags=re.M | re.S)
    if not control_match:
        raise SystemExit(f'{title}: missing document control')
    metadata = {}
    for line in control_match.group(1).splitlines():
        m = re.match(r'- \*\*(.+?):\*\* `?([^`]+?)`?\s*$', line.strip())
        if m:
            metadata[m.group(1).strip().lower()] = clean_inline(m.group(2))

    slug = metadata.get('proposed slug')
    document_id = metadata.get('proposed document id')
    version = metadata.get('proposed version')
    status = metadata.get('status')
    document_type = metadata.get('document type')
    execution_scope = metadata.get('execution scope', '')
    parties = metadata.get('parties', '')
    counsel_status = metadata.get('counsel-review status', 'COUNSEL REVIEW REQUIRED')
    execution_approval = metadata.get('execution approval', '')
    if not all([slug, document_id, version, status, document_type]):
        raise SystemExit(f'{title}: incomplete control metadata {metadata}')

    control_body = '\n'.join([
        f'STATUS BANNER: {status}',
        'PROPOSAL-ONLY COUNSEL DRAFT — NOT AUTHORITATIVE LEGAL SOURCE — NOT FOR SIGNATURE — NOT CUSTOMER TERMS — NOT MARKETPLACE ACTIVATION.',
        f'Document ID: {document_id}',
        f'Version: {version}',
        f'Status: {status}',
        f'Document type: {document_type}',
        'Effective date: BLOCKING INPUT',
        'Last reviewed date: 2026-12-17',
        'Owner: HaulStrata/legal document owner pending authoritative assignment',
        f'Counsel-review status: {counsel_status}',
        'Supersedes version: none — initial counsel draft proposal',
        f'Parties: {parties}',
        'Acknowledging parties: to be determined by counsel',
        f'Execution scope: {execution_scope}',
        f'Execution approval: {execution_approval}'
    ])

    sections = [{'heading': 'Document control', 'body': control_body}]

    # Capture purpose/preamble sections before operative provisions, then operative sections.
    heading_matches = list(re.finditer(r'^(##|###) (.+)$', chunk, flags=re.M))
    for hidx, heading in enumerate(heading_matches):
        level, name = heading.group(1), heading.group(2).strip()
        if name == 'Document control':
            continue
        hstart = heading.end()
        hend = heading_matches[hidx + 1].start() if hidx + 1 < len(heading_matches) else len(chunk)
        body = chunk[hstart:hend].strip()
        if name == 'Draft operative provisions for counsel adaptation':
            continue
        if level == '##' and name.startswith('Draft ') and 'provisions' in name:
            continue
        converted = convert_table_or_text(body)
        if converted:
            sections.append({'heading': name, 'body': converted})

    purpose = purpose_by_slug.get(slug)
    if not purpose:
        raise SystemExit(f'{title}: no controlled purpose text for slug {slug}')
    documents.append({
        'slug': slug,
        'title': title,
        'category': category,
        'purpose': purpose,
        'sections': sections
    })
    inventory.append({
        'document_id': document_id,
        'slug': slug,
        'title': title,
        'category': category,
        'source_path': 'lane-evidence/compliance/v5-legal-addenda-source-ready-drafts-2026-12-17.json (proposal-only; not authoritative legal source)',
        'generated_html_path': f'documents/{slug}.html',
        'downloadable_docx_path': f'documents/{slug}.docx',
        'version': version,
        'status': status,
        'effective_date': 'BLOCKING INPUT',
        'last_reviewed_date': '2026-12-17',
        'owner': 'HaulStrata/legal document owner pending authoritative assignment',
        'counsel_review_status': counsel_status,
        'supersedes_version': 'none — initial counsel draft proposal',
        'incorporated_exhibits': [],
        'cross_references': [],
        'execution_scope': execution_scope,
        'parties': parties,
        'acknowledging_parties': 'to be determined by counsel',
        'internal_approver': 'BLOCKING INPUT — authoritative legal/document owner assignment required',
        'document_type': document_type,
        'proposal_only': True,
        'generation_authorized': False
    })
    notes.append({
        'slug': slug,
        'integration_blockers': [
            'licensed counsel review and revision',
            'authoritative TP document identifier assignment; temporary TP-V5 identifier must not collide with TP-LP-042 through TP-LP-049',
            'management/counsel completion of bracketed commercial, party, tax, privacy, security and effective-date inputs',
            'authoritative inventory/manifest placement decision',
            'product-engineer canon-compliance repair before any regeneration of Illinois/V5 operative legal artifacts'
        ]
    })

matrix_start = text.index('# Cross-addendum counsel decision matrix required before use')
matrix_body = convert_table_or_text(text[matrix_start:].split('\n', 1)[1])

output = {
    'schema': 'v5-legal-addenda-source-ready-proposal-v1',
    'prepared': '2026-12-17',
    'lane': 'compliance',
    'status': 'PROPOSAL-ONLY COUNSEL DRAFTS — NOT AUTHORITATIVE LEGAL SOURCE — NOT FOR SIGNATURE — NOT CUSTOMER TERMS — NOT MARKETPLACE ACTIVATION',
    'source': {
        'path': str(SOURCE),
        'sha256': source_sha,
        'conversion': 'deterministic structural conversion; markdown emphasis removed; table rows rendered as labeled text; no confidential commercial values copied'
    },
    'controlledFormatBoundary': {
        'documentsDataEntriesMatchLegalPackageShape': True,
        'inventoryEntriesAreProposalsOnly': True,
        'notCopiedIntoLegalPackage': True,
        'regenerationAuthorized': False,
        'temporaryIdentifiersMustBeReassignedBeforeCanonUse': True
    },
    'documentsDataEntries': documents,
    'inventoryEntries': inventory,
    'integrationNotes': notes,
    'crossAddendumCounselDecisionMatrix': matrix_body
}

OUT.write_text(json.dumps(output, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(f'wrote {OUT} documents={len(documents)} source_sha256={source_sha}')
