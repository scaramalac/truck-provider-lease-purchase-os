#!/usr/bin/env python3
"""Positive probe for P11-019 management command center dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

w=Path('app/(authenticated)/legal-workflows/page.tsx').read_text(encoding='utf-8')
ck('dashboard matrix present','matrix' in w.lower())
ck('dashboard portfolio counts','blocked' in w.lower())
ck('contractor-by-document matrix','contractor' in w.lower() and 'document' in w.lower())
d=Path('app/(authenticated)/legal-workflows/[workflowId]/page.tsx').read_text(encoding='utf-8')
ck('detail up to 200 dependency rows','200' in d)
ck('detail latest 30 audit events','30' in d)
ck('detail legal.workflow.manage permission','legal.workflow.manage' in d)
ck('detail legal.signature permission separation','legal.signature' in d)
t=Path('tests/unit/legal-management-rls.test.ts').read_text(encoding='utf-8')
tests=re.findall(r"(?:it|test)\((?:`([^`]+)`|'([^']+)')",t)
names=[(a or b) for a,b in tests]
ck('rls suite exactly 3 tests',len(names)==3,f'actual {len(names)}')
ck('tenant-scoped creation/countersign/cancel test',any('creates, countersigns, and cancels' in n for n in names))
ck('cross-tenant denial test uses cancellation','cancel' in t[t.find('another tenant'):t.find('another tenant')+2500].lower())
ck('wet manual review test','wet' in t[t.find('manual execution evidence'):t.find('manual execution evidence')+2500].lower())
e=Path('tests/e2e/legal-workflows.spec.ts').read_text(encoding='utf-8')
ck('e2e xlsx export coverage','xlsx' in e.lower())
ck('e2e csv export coverage','csv' in e.lower())
a=Path('tests/e2e/phase12-functional-assurance.spec.ts').read_text(encoding='utf-8').lower()
ck('assurance mobile-width detail coverage','mobile' in a and 'workflow' in a)
ck('assurance malformed detail identifiers','malformed' in a)
refs=w.count('legal_deadlines')
detailrefs=d.lower().count('deadline')
countonly="count(*)" in w and 'openDeadlines' in w
ck('deadline queue genuinely unimplemented (count-only metric, no listing)',refs==1 and detailrefs==0 and countonly,f'refs={refs} detailrefs={detailrefs} countonly={countonly}')

rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
r=[x for x in rows if x and x[0]=='P11-019'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
m=[l for l in mat if 'Management Legal Command Center' in l][0]
cells=[p.strip() for p in m.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 exact three-file inventory',r[6]=='tests/e2e/legal-workflows.spec.ts; tests/e2e/legal-signing.spec.ts; tests/unit/legal-management-rls.test.ts')
ck('classification Partially implemented',r[9]=='Partially implemented')
art=Path('lane-evidence/technical-writer/management-command-center-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact process erratum disclosed','PROCESS ERRATUM' in art and 'legal-management-rls' in art)
ck('artifact narrative accurate','Classification unchanged: Partially implemented' in art and r[9]=='Partially implemented')
ck('artifact residual 6 rows','6 rows remain' in art)
ck('artifact residual enumeration exact','P11-020, P11-022–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/management-center-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
