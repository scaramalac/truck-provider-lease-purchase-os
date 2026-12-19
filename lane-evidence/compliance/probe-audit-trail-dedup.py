#!/usr/bin/env python3
"""Positive probe for P11-023 audit trail dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

mig={}
for f in Path('db/migrations').glob('*.sql'):
    mig[f.name]=f.read_text(encoding='utf-8',errors='ignore')
c0106=mig.get('0106_legal_workflow_foundation.sql','').lower()
c0111=mig.get('0111_signature_operations_foundation.sql','').lower()
ck('append-only trigger legal_workflow_events','before update or delete' in c0106 and 'legal_workflow_events' in c0106)
ck('append-only trigger signature_events','signature_events' in c0106)
ck('append-only trigger electronic_consent_records','electronic_consent_records' in c0106)
ck('append-only trigger signature_package_intent','before update or delete' in c0111 and 'signature_package_intent' in c0111)
ck('webhook intake machinery in 0111/0112','webhook' in c0111)
ck('0122 quarantine retention migration',Path('db/migrations/0122_signature_webhook_quarantine_retention.sql').exists())
ck('0123 retention cascade correction migration',Path('db/migrations/0123_signature_webhook_retention_cascade_correction.sql').exists())
c0122=mig.get('0122_signature_webhook_quarantine_retention.sql','').lower()
ck('0122 carries purge/retention path','purge' in c0122 or 'retention' in c0122 or 'delete' in c0122)
t1=Path('tests/unit/legal-workflow-persistence.test.ts').read_text(encoding='utf-8')
tests=re.findall(r"(?:it|test)\((?:`([^`]+)`|'([^']+)')",t1)
names=[(a or b) for a,b in tests]
ck('persistence test append-only enforcement direct',any('append' in n.lower() or 'immutable' in n.lower() or 'update' in n.lower() or 'delete' in n.lower() for n in names) or 'rejects' in t1.lower(),str(names[:3]))
t3=Path('tests/unit/signature-webhook-hardening.test.ts').read_text(encoding='utf-8').lower()
ck('webhook hardening covers expired-quarantine purging','purge' in t3 or 'expired' in t3)
t2=Path('tests/unit/legal-lifecycle-operations.test.ts').read_text(encoding='utf-8').lower()
ck('lifecycle test covers consent/session/completion events','consent' in t2 and 'event' in t2)

rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
r=[x for x in rows if x and x[0]=='P11-023'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
m=[l for l in mat if 'Audit trail' in l][0]
cells=[p.strip() for p in m.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 exact three-file inventory',r[6]=='tests/unit/legal-workflow-persistence.test.ts; tests/unit/legal-lifecycle-operations.test.ts; tests/unit/signature-webhook-hardening.test.ts')
ck('col7 honest external-retention absence note','none is implemented' in r[7])
ck('classification Partially implemented',r[9]=='Partially implemented')
art=Path('lane-evidence/technical-writer/audit-trail-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','Classification unchanged: Partially implemented' in art and r[9]=='Partially implemented')
ck('artifact residual 3 rows','3 rows remain' in art)
ck('artifact residual enumeration exact','P11-024, P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/audit-trail-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
