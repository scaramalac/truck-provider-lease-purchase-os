#!/usr/bin/env python3
"""Positive probe for P11-032 security/RLS/RBAC dedup review — final queue row."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

files=['runtime-actor-identity','auth-control-plane-foundation','cut-core-auth-conformance','admin-users-cut-conformance','auth-security','contractor-signing-isolation','legal-workflow-rls','legal-management-rls','document-access-boundary','document-security','document-upload-idempotency','signature-webhook-control-plane','request-system-credential-inventory']
missing=[f for f in files if not Path(f'tests/unit/{f}.test.ts').exists()]
ck('all 13 inventory test files exist',not missing,str(missing))
# milestone: zero col6==col7 rows across all 37 P11 rows
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
p11=[r for r in rows if r and r[0].startswith('P11-')]
dupes=[r[0] for r in p11 if len(r)>7 and r[6].strip() and r[6].strip()==r[7].strip()]
ck('MILESTONE: zero col6==col7 rows across 37 P11 rows',len(p11)==37 and not dupes,f'{len(p11)} rows, dupes {dupes}')
t=Path('tests/unit/request-system-credential-inventory.test.ts').read_text(encoding='utf-8')
ck('ratcheted inventory test exact','ratchets the approved post-CUT-core request-path systemDb inventory exactly' in t)
db=Path('lib/db.ts').read_text(encoding='utf-8',errors='ignore')
ck('fail-closed system credential startup','DATABASE_URL_SYSTEM is required' in db)
# expiry enforcement gap: zero invocations outside definition/tests
inv=[]
for f in list(Path('app').rglob('*.ts*'))+list(Path('scripts').rglob('*.ts'))+list(Path('scripts').rglob('*.mjs')):
    if 'expireEmbeddedSigningSessions' in f.read_text(encoding='utf-8',errors='ignore'): inv.append(str(f))
ck('expiry machinery never invoked by scheduler/route (gap accurate)',not inv,str(inv))
ck('expiry machinery defined in lifecycle-operations','expireEmbeddedSigningSessions' in Path('lib/legal-workflow/lifecycle-operations.ts').read_text(encoding='utf-8'))
route=Path('app/api/webhooks/signature/[provider]/[organizationId]/route.ts').read_text(encoding='utf-8')
ck('webhook rate limiting via governed function','signature_webhook_consume_rate_limit' in route)
m224=Path('db/migrations/0224_contractor_signature_write_isolation.sql').exists()
ck('migration 0224 write isolation exists',m224)

r=[x for x in rows if x and x[0]=='P11-032'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
m=[l for l in mat if 'Security/RLS/RBAC' in l][0]
cells=[p.strip() for p in m.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 13-file inventory plus browser',r[6].count('tests/unit/')==13 and 'browser shell/administration security tests' in r[6])
ck('col7 discloses production-layer absences','No committed test proves production object storage' in r[7])
ck('classification Partially implemented',r[9]=='Partially implemented')
art=Path('lane-evidence/technical-writer/security-rls-rbac-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','Classification unchanged: Partially implemented' in art and r[9]=='Partially implemented')
ck('artifact declares queue completion','dedup queue exhausted' in art.lower() or 'DEDUP QUEUE COMPLETE' in art)
ck('artifact pure-split zero-loss claim','zero information loss' in art)
ck('artifact subsequent-mission framing','continuous drift re-verification' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/security-rls-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
