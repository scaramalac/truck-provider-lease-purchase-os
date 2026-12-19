#!/usr/bin/env python3
"""Positive probe for P11-025 wet signatures/notarization/government forms dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

lo=Path('lib/legal-workflow/lifecycle-operations.ts').read_text(encoding='utf-8')
ck('method-keyed states exact',"input.executionMethod === 'notarized' ? 'awaiting_notarization' : input.executionMethod === 'wet_signature' ? 'awaiting_wet_signature' : 'awaiting_provider_verification'" in lo)
ck('scan gating clean-or-not-required throw','clean or not-required scan' in lo)
ck('evidence JSON notElectronicCompletion','notElectronicCompletion: true' in lo)
m=Path('db/migrations/0124_manual_actor_and_invitation_status_hardening.sql').read_text(encoding='utf-8')
ck('0124 active-member submitter enforcement','manual execution submitter must be an active member' in m)
ck('0124 independent reviewer enforcement','manual execution verification requires a different independent reviewer' in m)
ck('0124 active-member reviewer enforcement','manual execution reviewer must be an active member' in m)
hits=[]
for f in list(Path('db/migrations').glob('*.sql'))+list(Path('lib').rglob('*.ts'))+list(Path('app').rglob('*.ts*')):
    if 'notarization_records' in f.read_text(encoding='utf-8',errors='ignore'): hits.append(str(f))
ck('no notarization_records implementation exists',not hits,str(hits[:3]))
ck('notarized/government_form are method labels',"'notarized'" in lo or 'notarization' in lo.lower())
t=Path('tests/unit/legal-lifecycle-operations.test.ts').read_text(encoding='utf-8')
ck('unit test exercises wet_signature only',"'wet_signature'" in t and t.count("executionMethod: 'notarized'")==0)
ck('test self-review denial pinned','independent review' in t)
ck('test distinct-reviewer verification',"execution_method: 'wet_signature', validated: 'validated'" in t)
t3=Path('tests/unit/legal-management-rls.test.ts').read_text(encoding='utf-8')
ck('rls test tenant-scoped manual verification','manual execution evidence' in t3 or 'manual execution' in t3.lower())

rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
r=[x for x in rows if x and x[0]=='P11-025'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
mrow=[l for l in mat if 'Wet signatures' in l][0]
cells=[p.strip() for p in mrow.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 exact three-file inventory',r[6]=='tests/unit/legal-lifecycle-operations.test.ts; tests/e2e/legal-signing.spec.ts; tests/unit/legal-management-rls.test.ts')
ck('col7 discloses uncovered method paths','notarized' in r[7] and 'government_form' in r[7] and 'no committed test' in r[7])
ck('impl discloses label-only methods','only method labels' in r[3])
ck('classification Partially implemented',r[9]=='Partially implemented')
art=Path('lane-evidence/technical-writer/wet-signature-notarization-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','Classification unchanged: Partially implemented' in art and r[9]=='Partially implemented')
ck('artifact residual 1 row','1 row remains' in art)
ck('artifact residual enumeration exact','P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/wet-notarization-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
