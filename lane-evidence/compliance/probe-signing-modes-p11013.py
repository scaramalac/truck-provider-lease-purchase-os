#!/usr/bin/env python3
"""Positive probe for the P11-013 embedded/remote/mobile signing dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

# 1. hard-code location exact
lw=Path('lib/actions/legal-workflow.ts').read_text(encoding='utf-8')
lines=lw.split('\n')
ck('signingMode embedded hard-coded at line 136',lines[135].strip()=="signingMode: 'embedded'," if len(lines)>135 else False,repr(lines[135].strip()) if len(lines)>135 else 'short file')

# 2. banner exact
page=Path('app/portal/agreements/sign/[sessionId]/page.tsx').read_text(encoding='utf-8')
ck('banner synthetic nonbinding simulation','synthetic nonbinding signing simulation' in page)
ck('banner lifecycle evidence only','validates lifecycle evidence only' in page)
ck('banner triple denial','not production execution, not provider evidence and not legal approval' in page)

# 3. remote is type label only
sp=Path('lib/legal-workflow/signature-provider.ts').read_text(encoding='utf-8')
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')
ck('remote in type union',"signingMode: 'embedded' | 'remote'" in sp or "signingMode: 'embedded' | 'remote'" in ss)
branches=re.findall(r"signingMode\s*===?\s*'remote'",ss+sp)
ck('zero remote behavior branches',len(branches)==0,f'actual {len(branches)}')
notif=[l for l in (ss+sp).split('\n') if 'remote' in l.lower() and ('notif' in l.lower() or 'email' in l.lower() or 'deliver' in l.lower())]
ck('zero remote notification/delivery lines',len(notif)==0,f'actual {len(notif)}')

# 4. test inventory
ck('e2e legal-signing spec exists',Path('tests/e2e/legal-signing.spec.ts').exists())
ck('contractor-signing-isolation exists',Path('tests/unit/contractor-signing-isolation.test.ts').exists())
fa=Path('tests/e2e/phase12-functional-assurance.spec.ts').read_text(encoding='utf-8')
ck('route-assurance malformed mgmt session test exists','management signing session route rejects malformed or unknown session identifiers' in fa)
ck('route-assurance malformed contractor session test exists','contractor embedded signing session route rejects malformed or unknown session identifiers' in fa)
# mobile-width signing ceremony negative space
i=fa.find('contractor embedded signing session route rejects')
body=fa[i:i+400]
ck('signing rejection tests do not render ceremony at mobile width','setViewportSize' not in body)
ls=Path('tests/e2e/legal-signing.spec.ts').read_text(encoding='utf-8')
ck('no viewport usage in legal-signing spec','setViewportSize' not in ls and 'viewport' not in ls.lower())
# isolation coverage pins
iso=Path('tests/unit/contractor-signing-isolation.test.ts').read_text(encoding='utf-8')
itests=re.findall(r"it\('([^']+)'",iso)
ck('isolation 7 tests cover claimed pins',len(itests)==7,f'actual {len(itests)}')

# 5. verbatim cells + classification
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
csvrow=[r for r in rows if r and r[0]=='P11-013'][0]
mat=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| Embedded/remote/mobile signing')][0]
parts=[p.strip() for p in mat.split('|')]
ck('impl verbatim',parts[2]==csvrow[3])
ck('evidence verbatim',parts[3]==csvrow[7])
ck('status verbatim',parts[4]==csvrow[8])
ck('classification Partially implemented',csvrow[9]=='Partially implemented')
ck('status cell honest remote framing','only a recordable mode label with no operational flow' in csvrow[8])

# 6. artifact claims
art=Path('lane-evidence/technical-writer/embedded-remote-mobile-signing-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact classification narrative accurate','Classification unchanged: Partially implemented' in art and csvrow[9]=='Partially implemented')
ck('12 rows remain claim','12 rows remain' in art)
ck('residual enumeration exact','P11-014–P11-020, P11-022–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/signing-modes-p11013-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
