from pathlib import Path
import subprocess, sys

errors=[]
report=Path('lane-evidence/compliance/signature-envelope-immutability-canon-review-2026-12-17.md')
text=report.read_text(encoding='utf-8')
required_phrases=[
 'SEM-R1 — Envelope-document hash binding is application-only, not database-enforced',
 'SEM-R2 — Recipient identity and field geometry remain mutable after send, breaking package-evidence congruence',
 'SEM-R3 — Existing negative test coverage is necessary but incomplete',
 'SIGENV-HASH-BIND',
 'SIGENV-RECIPIENT-IDENTITY-IMMUTABLE',
 'SIGENV-FIELD-GEOMETRY-IMMUTABLE',
 'SIGENV-IDEMPOTENCY-CONGRUENCE',
 'does **not** treat signature-envelope evidence immutability as canon-complete',
 'Legal redline regeneration: still prohibited'
]
for phrase in required_phrases:
    if phrase not in text: errors.append(f'missing report phrase: {phrase}')

checks=[
 ('db/migrations/0155_signature_envelope_document_immutability.sql','for update'),
 ('db/migrations/0155_signature_envelope_document_immutability.sql',"parent_status not in ('draft','created')"),
 ('db/migrations/0155_signature_envelope_document_immutability.sql','before insert or update or delete on signature_envelope_documents'),
 ('db/migrations/0136_legal_audit_export_event_index.sql','(organization_id, created_at desc, id desc)'),
 ('lib/legal-workflow/reports.ts','where e.organization_id=$1 order by e.created_at desc,e.id desc limit 5000'),
 ('lib/legal-workflow/signature-service.ts','const existingRequest = await db.query'),
 ('lib/legal-workflow/signature-service.ts',"update signature_envelopes set status='sent'"),
 ('lib/legal-workflow/signature-provider.ts','fieldCount: input.fields.length'),
 ('tests/unit/legal-lifecycle-operations.test.ts','locks envelope document membership and hashes after preparation and terminal outcomes'),
 ('tests/unit/legal-lifecycle-operations.test.ts',"repeat('f',64)"),
]
for file,needle in checks:
    if needle not in Path(file).read_text(encoding='utf-8',errors='replace'):
        errors.append(f'missing source needle {needle!r} in {file}')

status=subprocess.run(['git','status','--short','--','db','lib','app','scripts','tests','legal-package'],capture_output=True,text=True).stdout.strip()
if status:
    errors.append('product/db/test source tree has uncommitted modifications while validating evidence-only review')
currentness=Path('lane-evidence/compliance/signature-envelope-review-currentness-2026-12-17.txt')
if not currentness.exists():
    errors.append('missing signature-envelope currentness evidence artifact')
elif 'no path lines means no controlled contract-generation scope changes' not in currentness.read_text(encoding='utf-8',errors='replace'):
    errors.append('currentness artifact lacks contract-generation empty-diff sentinel')

print('signature envelope canon review validation')
print('errors:',len(errors))
for error in errors: print('ERROR',error)
sys.exit(1 if errors else 0)
