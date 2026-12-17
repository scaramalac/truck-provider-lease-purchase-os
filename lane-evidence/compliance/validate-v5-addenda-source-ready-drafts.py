from pathlib import Path
import hashlib, json, re, sys

PATH = Path('lane-evidence/compliance/v5-legal-addenda-source-ready-drafts-2026-12-17.json')
SOURCE = Path('lane-evidence/compliance/v5-legal-addenda-counsel-drafts-2026-12-17.md')
errors = []
warnings = []

if not PATH.exists():
    errors.append('source-ready draft JSON missing')
    data = {}
else:
    try:
        data = json.loads(PATH.read_text(encoding='utf-8'))
    except Exception as exc:
        errors.append(f'JSON parse failure: {exc}')
        data = {}

expected = {
    'customer-automation-authorization-schedule': ('TP-V5-AUTO-001', 'Customer Automation Authorization Schedule'),
    'usage-marketplace-order-schedule': ('TP-V5-ORDER-001', 'Usage and Marketplace Order Schedule'),
    'third-party-publisher-agreement-term-sheet': ('TP-V5-PUB-001', 'Third-Party Publisher Agreement Term Sheet'),
}
expected_purposes = {
    'customer-automation-authorization-schedule': 'Customer-controlled authorization schedule limiting automation to exactly approved recipes, connectors, data scope, recipients, limits, autonomy modes and expiry periods.',
    'usage-marketplace-order-schedule': 'Order-schedule framework for commercial entitlements, active power-unit counting, external-action metering, usage controls, marketplace add-ons, cancellation and export boundaries while confidential pricing remains a blocking input.',
    'third-party-publisher-agreement-term-sheet': 'Nonbinding counsel-framework term sheet for third-party recipe publication, security/data review, ownership, support, accounting, rollback and definitive-agreement requirements.'
}

if data.get('schema') != 'v5-legal-addenda-source-ready-proposal-v1':
    errors.append('schema mismatch')
if 'PROPOSAL-ONLY' not in data.get('status', ''):
    errors.append('top-level proposal-only status missing')
boundary = data.get('controlledFormatBoundary', {})
for key in ['documentsDataEntriesMatchLegalPackageShape', 'inventoryEntriesAreProposalsOnly', 'notCopiedIntoLegalPackage', 'temporaryIdentifiersMustBeReassignedBeforeCanonUse']:
    if boundary.get(key) is not True:
        errors.append(f'controlled format boundary {key} is not true')
if boundary.get('regenerationAuthorized') is not False:
    errors.append('regenerationAuthorized must be false')

source_info = data.get('source', {})
if SOURCE.exists():
    actual_source_sha = hashlib.sha256(SOURCE.read_text(encoding='utf-8').encode('utf-8')).hexdigest()
    if source_info.get('sha256') != actual_source_sha:
        errors.append('source markdown sha256 mismatch')
else:
    errors.append('source counsel-draft markdown missing')

documents = data.get('documentsDataEntries', [])
inventory = data.get('inventoryEntries', [])
if len(documents) != 3:
    errors.append(f'documentsDataEntries count {len(documents)}; expected 3')
if len(inventory) != 3:
    errors.append(f'inventoryEntries count {len(inventory)}; expected 3')

inv_by_slug = {entry.get('slug'): entry for entry in inventory}
all_text_parts = []

for slug, (expected_id, expected_title) in expected.items():
    doc = next((entry for entry in documents if entry.get('slug') == slug), None)
    if doc is None:
        errors.append(f'{slug}: missing documents-data entry')
        continue
    if doc.get('title') != expected_title:
        errors.append(f'{slug}: title mismatch')
    if doc.get('purpose') != expected_purposes[slug]:
        errors.append(f'{slug}: controlled purpose text mismatch')
    for key in ['slug', 'title', 'category', 'purpose', 'sections']:
        if key not in doc:
            errors.append(f'{slug}: missing documents-data key {key}')
    sections = doc.get('sections', [])
    if not isinstance(sections, list) or len(sections) < 8:
        errors.append(f'{slug}: insufficient section count {len(sections) if isinstance(sections, list) else "not-list"}')
        continue
    for index, section in enumerate(sections):
        if set(section.keys()) != {'heading', 'body'}:
            errors.append(f'{slug}: section {index} keys differ from controlled documents-data shape')
        if not str(section.get('heading', '')).strip() or not str(section.get('body', '')).strip():
            errors.append(f'{slug}: section {index} empty heading/body')
        all_text_parts.append(str(section.get('heading', '')) + '\n' + str(section.get('body', '')))
    if sections[0].get('heading') != 'Document control':
        errors.append(f'{slug}: first section is not Document control')
    control = sections[0].get('body', '')
    inv = inv_by_slug.get(slug)
    if inv is None:
        errors.append(f'{slug}: missing inventory proposal')
        continue
    if inv.get('document_id') != expected_id:
        errors.append(f'{slug}: inventory document_id {inv.get("document_id")}; expected {expected_id}')
    if re.fullmatch(r'TP-LP-04[2-9]', str(inv.get('document_id', ''))):
        errors.append(f'{slug}: temporary ID collides with existing TP-LP-042..049 range')
    if inv.get('proposal_only') is not True or inv.get('generation_authorized') is not False:
        errors.append(f'{slug}: inventory proposal/generation flags incorrect')
    for label, key in [
        ('Document ID', 'document_id'),
        ('Version', 'version'),
        ('Status', 'status'),
        ('Document type', 'document_type'),
        ('Effective date', 'effective_date'),
        ('Counsel-review status', 'counsel_review_status'),
        ('Parties', 'parties'),
    ]:
        expected_value = str(inv.get(key, ''))
        if not expected_value:
            errors.append(f'{slug}: inventory metadata {key} missing')
        elif f'{label}: {expected_value}' not in control:
            errors.append(f'{slug}: document-control {label} does not match inventory proposal')
    if 'NOT AUTHORITATIVE LEGAL SOURCE' not in control or 'NOT FOR SIGNATURE' not in control:
        errors.append(f'{slug}: proposal-only/execution blocking banner absent')

all_text = '\n'.join(all_text_parts)
banned_patterns = [
    (r'\bAFC Transport\b', 'competitor name AFC Transport'),
    (r'\bHirschbach\b', 'competitor name Hirschbach'),
    (r'\bChatGPT\b', 'AI drafting provenance term ChatGPT'),
    (r'\bOpenAI\b', 'AI drafting provenance term OpenAI'),
    (r'\bAI-generated\b', 'AI-generated label'),
    (r'\bdrafting note\b', 'drafting note label'),
    (r'\brecommended alternative\b', 'recommended alternative label'),
    (r'\bsuggested revision\b', 'suggested revision label'),
    (r'\bTODO\b', 'TODO marker'),
]
for pattern, label in banned_patterns:
    if re.search(pattern, all_text, flags=re.I):
        errors.append(f'banned pattern present: {label}')
if re.search(r'\$\s*\d[\d,.]*', all_text):
    errors.append('concrete dollar amount copied into proposal JSON; commercial values must remain private/blocking inputs')
if re.search(r'(?<![\w\[])(\d+(?:\.\d+)?)%', all_text):
    errors.append('concrete percentage copied into proposal JSON; commercial values must remain private/blocking inputs')
if PATH.exists() and 'regenerationAuthorized": true' in PATH.read_text(encoding='utf-8'):
    errors.append('regeneration authorized flag literal detected')

report_path = Path('lane-evidence/compliance/v5-addenda-source-ready-conversion-review-2026-12-17.md')
if not report_path.exists():
    errors.append('source-ready conversion review report missing')
else:
    report_text = report_path.read_text(encoding='utf-8')
    for needle in [
        'no product implementation',
        'not regeneration',
        'controlled legal-package source of truth is structured JSON',
        'redline/document regeneration prohibition remains active',
        'licensed counsel review and revision',
        'product-engineer completion of C-1/C-2/C-2A/H-0 canon-compliance repair'
    ]:
        if needle not in report_text:
            errors.append(f'conversion review report missing required boundary statement: {needle}')

notes = data.get('integrationNotes', [])
if len(notes) != 3:
    errors.append(f'integrationNotes count {len(notes)}; expected 3')
for note in notes:
    blockers = note.get('integration_blockers', [])
    if not any('product-engineer canon-compliance repair' in item for item in blockers):
        errors.append(f'{note.get("slug", "unknown")}: missing canon-repair integration blocker')
if 'customer automation prohibited-write list' not in data.get('crossAddendumCounselDecisionMatrix', ''):
    errors.append('cross-addendum counsel decision matrix missing prohibited-write-list decision')

print(f'v5 source-ready addenda validation: errors={len(errors)} warnings={len(warnings)} documents={len(documents)} inventory={len(inventory)}')
for warning in warnings:
    print('WARNING:', warning)
if errors:
    for error in errors:
        print('ERROR:', error)
    sys.exit(1)
print('PASS: proposal-only controlled-format structural validation passed')
