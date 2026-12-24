#!/usr/bin/env python3
"""Positive probe for P11-020 contractor legal profile dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

cands=list(Path('app/(authenticated)/contractors').rglob('*.tsx'))
src=''
for f in cands: src+=f.read_text(encoding='utf-8',errors='ignore')
ck('contractor detail legal tab present','legal' in src.lower())
ck('ten workflow cap via limit 10',bool(re.search(r'limit\s+10',src,re.I)))
ck('workflow-detail links present','legal-workflows' in src)
ck('permission gating present','permission' in src.lower() or 'can(' in src or 'hasPermission' in src)
portals=list(Path('app').rglob('portal/page.tsx'))
ps=''
for f in portals:
    try: ps+=f.read_text(encoding='utf-8',errors='ignore')
    except: pass
ck('agreements quick action present in portal','agreements' in ps.lower())
ck('quick action is navigation link (href)','href' in ps.lower() and 'agreements' in ps.lower())
t=Path('tests/unit/legal-workflow-rls.test.ts').read_text(encoding='utf-8')
tests=re.findall(r"(?:it|test)\((?:`([^`]+)`|'([^']+)')",t)
names=[(a or b) for a,b in tests]
ck('rls suite single comprehensive test',len(names)==1,f'actual {len(names)}')
ck('internal-only hiding asserted','internalManifest).toBe(0)' in t)
ck('other-contractor workflow hiding asserted','otherWorkflows).toBe(0)' in t)
ck('direct write denial asserted via rejects.toThrow','rejects.toThrow' in t and 'legal_workflow_events' in t)
e=Path('tests/e2e/legal-workflows.spec.ts').read_text(encoding='utf-8')
ck('e2e internal-only hiding coverage','internal' in e.lower())
ck('e2e portal agreements link coverage','portal' in e.lower() and 'agreements' in e.lower())
ck('e2e blocked-signing visibility','blocked' in e.lower())
ck('e2e management profile linkage','profile' in e.lower() or 'contractor' in e.lower())

rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
r=[x for x in rows if x and x[0]=='P11-020'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
m=[l for l in mat if 'Contractor legal profile' in l][0]
cells=[p.strip() for p in m.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 exact two-file inventory',r[6]=='tests/e2e/legal-workflows.spec.ts; tests/unit/legal-workflow-rls.test.ts')
ck('col7 discloses multi-workflow/selection/denial gaps','management denial' in r[7] and 'workflow-selection' in r[7])
ck('classification Implemented-but-not-independently-verified',r[9]=='Implemented but not independently verified')
art=Path('lane-evidence/technical-writer/contractor-legal-profile-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','Classification unchanged: Implemented but not independently verified' in art and r[9]=='Implemented but not independently verified')
ck('artifact cycle-62 lesson applied','cycle-62 lesson' in art)
ck('artifact residual 5 rows','5 rows remain' in art)
ck('artifact residual enumeration exact','P11-022–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/contractor-profile-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
