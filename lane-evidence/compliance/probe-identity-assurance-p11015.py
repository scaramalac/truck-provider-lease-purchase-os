#!/usr/bin/env python3
"""Positive probe for the P11-015 identity assurance dedup review."""
import csv,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

mig=Path('db/migrations/0106_legal_workflow_foundation.sql').read_text(encoding='utf-8')
mig111=Path('db/migrations/0111_signature_operations_foundation.sql').read_text(encoding='utf-8')
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')

# 1. dependency-attribution correction accurate
ck('authentication_level CHECK in 0106',"authentication_level text not null default 'standard' check (authentication_level in ('standard','enhanced','high'))" in mig)
ck('recipients table in 0106','create table signature_envelope_recipients' in mig)
ck('recipients table NOT created in 0111','create table signature_envelope_recipients' not in mig111)
ck('authentication_method free-text in 0111','authentication_method text not null,' in mig111)
ck('authentication_method has no CHECK constraint',"authentication_method text not null,\n" in mig111 and "check (authentication_method" not in mig111)

# 2. service mechanics exact
ck('labels in idempotency hash input','authenticationLevel: recipient.authenticationLevel' in ss)
ck('labels inserted verbatim into recipient rows','insert into signature_envelope_recipients' in ss and 'recipient.authenticationLevel' in ss)
ck('no transformation of authentication level','authenticationLevel.toUpperCase' not in ss and 'authenticationLevel.toLowerCase' not in ss)

# 3. negative space: no identity-proofing behavior in signature surfaces
proofing=[]
for p in list(Path('lib/legal-workflow').rglob('*.ts'))+list(Path('app').rglob('*.ts*')):
    t=p.read_text(encoding='utf-8',errors='ignore').lower()
    if 'identity-proofing' in t or 'identity proofing' in t or 'credential-analysis' in t or 'knowledge-based authentication' in t:
        proofing.append(str(p))
ck('zero identity-proofing surfaces',not proofing,str(proofing))

# 4. test evidence exact: fixtures supply labels, no direct persisted assertions
st=Path('tests/unit/signature-service.test.ts').read_text(encoding='utf-8')
sl=Path('tests/unit/signature-lifecycle.test.ts').read_text(encoding='utf-8')
ck('fixtures supply enhanced label',"authenticationLevel: 'enhanced' as const" in st)
ck('fixtures supply standard label',"authenticationLevel: 'standard' as const" in st and "authenticationLevel: 'standard' as const" in sl)
direct=[l for l in (st+sl).split('\n') if 'expect' in l and ('authentication_level' in l or 'authenticationLevel' in l or 'authentication_method' in l)]
ck('no direct persisted-value assertions',not direct,str(direct[:2]))

# 5. verbatim cells + classification
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
csvrow=[r for r in rows if r and r[0]=='P11-015'][0]
mat=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| Identity assurance')][0]
parts=[p.strip() for p in mat.split('|')]
ck('impl verbatim',parts[2]==csvrow[3])
ck('evidence verbatim',parts[3]==csvrow[7])
ck('status verbatim',parts[4]==csvrow[8])
ck('classification Partially implemented',csvrow[9]=='Partially implemented')
ck('col6 honest indirect-coverage annotation','indirect fixture coverage only' in csvrow[6])

# 6. artifact claims
art=Path('lane-evidence/technical-writer/identity-assurance-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','row remains Partially implemented' in art and csvrow[9]=='Partially implemented')
ck('artifact discloses dependency-attribution correction','DEPENDENCY-ATTRIBUTION CORRECTION' in art)
ck('10 rows remain claim','10 rows remain' in art)
ck('residual enumeration exact','P11-016–P11-020, P11-022–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/identity-assurance-p11015-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
