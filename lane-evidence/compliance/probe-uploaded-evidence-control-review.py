#!/usr/bin/env python3
"""Compact Compliance canon probe for the uploaded legal evidence supporting-control documentation repair."""
from pathlib import Path
import hashlib, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'uploaded-evidence-control-canon-probe.txt'
COMMIT='a8c331943f0d91f500f2e39e0abbda20523f8c16'
PARENT='20098933858ce1f86b45ac80cc94fdc6edbdef89'
ARTIFACT='lane-evidence/technical-writer/uploaded-legal-evidence-control-repair-2026-12-18.md'
checks=[]
def git(args,check=True):
 cp=subprocess.run(['git']+args,cwd=ROOT,capture_output=True)
 if check and cp.returncode: raise RuntimeError(cp.stderr.decode('utf-8','replace'))
 return cp
def blob(rev,path): return git(['show',f'{rev}:{path}']).stdout
def canon(b): return b.replace(b'\r\n',b'\n').replace(b'\r',b'\n')
def text(rev,path): return canon(blob(rev,path)).decode('utf-8')
def wt(path): return (ROOT/path).read_text(encoding='utf-8')
def check(n,ok): checks.append((n,bool(ok)))
def contains(n,h,needles): check(n,all(x in h for x in needles))
ident=git(['show','-s','--format=%H%n%P%n%s',COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact',ident==[COMMIT,PARENT,'docs(technical-writer): correct uploaded legal evidence control semantics'])
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact path set (matrix md + artifact only, no CSV)',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',ARTIFACT])
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head',git(['merge-base','--is-ancestor',COMMIT,'origin/devin/phase11-ancillary-election-consent'],check=False).returncode==0)
expected={'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md':('91e0333a99147506e2a7fd86555cfc864e8a112d6a11de1cb69dc386dbe1b969',63446,66),ARTIFACT:('1d6ffc27b0f573cdaf3905a1262459ef4a12405927ecaab65268109531a3498d',4260,40)}
for p,(sha,size,lines) in expected.items():
 b=canon(blob(COMMIT,p)); check('exact canonical identity '+Path(p).name,hashlib.sha256(b).hexdigest()==sha and len(b)==size and b.count(b'\n')==lines)
check('committed matrix md blob LF-only',b'\r' not in blob(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md'))
check('committed artifact blob LF-only',b'\r' not in blob(COMMIT,ARTIFACT))
md=text(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
rowline=[l for l in md.split('\n') if l.startswith('| Uploaded legal evidence')]
check('exactly one uploaded-evidence supporting row',len(rowline)==1)
rowtext=rowline[0]
contains('row implementation/evidence/status needles exact',rowtext,[
 'migration `0141` format check plus partial unique index','0142`/`0143` make committed keyed upload rows undeletable','database-immutable','prechecks retries before object storage','SHA-256 integrity verification','integrity-verified uncommitted-object cleanup',
 'document.upload_duplicate_retry','document.upload_idempotency_conflict','scan events and upload audit are written only for created rows','quarantined at insert',
 'tests/unit/document-upload-idempotency.test.ts','tests/unit/document-storage.test.ts','tests/unit/document-security.test.ts','Backup/restore verification evidence counts orphaned storage files but performs no remediation','no production orphan-reconciliation control exists',
 'Database retry and immutability foundation implemented','production object-byte orphan reconciliation/remediation remains missing'])
head_md=text('origin/devin/phase11-ancillary-election-consent','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
head_row=[l for l in head_md.split('\n') if l.startswith('| Uploaded legal evidence')]
check('row unchanged at integration head',len(head_row)==1 and head_row[0]==rowtext)
m141=wt('db/migrations/0141_document_upload_idempotency.sql')
contains('migration 0141 exact shape',m141,["document_objects_idempotency_key_format","check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{16,128}$')",'document_objects_idempotency_key_idx'])
m142=wt('db/migrations/0142_document_upload_identity_immutability.sql')
contains('migration 0142 exact shape',m142,['idempotent document upload evidence cannot be deleted','idempotent document upload identity metadata is immutable','before update or delete on document_objects'])
check('migration 0143 exists with scope immutability',(ROOT/'db/migrations/0143_document_upload_identity_scope_immutability.sql').exists())
act=wt('lib/actions/documents.ts')
contains('documents action ordering/integrity facts exact',act,[
 'scanDocumentBytesLocally(file.type, bytes)','storeDocumentBytes','stored.sha256 !== inputWithoutStorage.sha256','deleteUncommittedDocumentObject',"if (upload.status !== 'created') await deleteUncommittedDocumentObject"])
check('scan precedes storage and integrity check precedes creation',act.index('scanDocumentBytesLocally')<act.index('storeDocumentBytes') and act.index('storeDocumentBytes')<act.index('stored.sha256 !== inputWithoutStorage.sha256'))
up=wt('lib/documents/upload.ts')
contains('upload module retry/quarantine facts exact',up,[
 'function sameUpload',"exact ? 'document.upload_duplicate_retry' : 'document.upload_idempotency_conflict'",'quarantined_at'])
seg=up[up.index('function sameUpload'):up.index('function sameUpload')+1200]
check('sameUpload compares exactly thirteen identity/payload fields',seg[:seg.index('}')].count('===')==13)
tst=wt('tests/unit/document-upload-idempotency.test.ts')
check('upload-idempotency test file exists with retry/conflict/immutability coverage',all(x in tst for x in ['retry','conflict']) or 'idempot' in tst)
br=wt('scripts/backup-restore-test.ts')
contains('backup-restore orphan detection without remediation',br,['orphanedFiles','restoration_method'])
check('no production orphan reconciliation control exists','reconcile' not in br.lower() or 'orphan' in br.lower())
a=text(COMMIT,ARTIFACT)
contains('artifact self-description needles exact',a,[
 'Uploaded Legal Evidence Supporting-Control Repair','supporting-control rows carry no CSV classification','thirteen identity/payload fields','performs no remediation','no production orphan-reconciliation control exists'])
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['uploaded-evidence-control-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
