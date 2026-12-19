#!/usr/bin/env python3
"""Positive probe for P11-022 executed document integrity dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

txt=Path('db/migrations/0106_legal_workflow_foundation.sql').read_text(encoding='utf-8')
lines=txt.splitlines()
cur=None
check_tables=[]
for i,l in enumerate(lines,1):
    m=re.match(r'create table (?:if not exists )?(\w+)',l.strip(),re.I)
    if m: cur=m.group(1)
    if 'check (nonbinding_synthetic = true)' in l: check_tables.append((i,cur))
ck('nonbinding CHECK on executed_legal_documents at 0106',any(t=='executed_legal_documents' for _,t in check_tables),str(check_tables))
ck('0135 single-active-envelope migration',Path('db/migrations/0135_single_active_signature_document_envelope.sql').exists())
ck('0137 parent-lock migration',Path('db/migrations/0137_signature_envelope_document_parent_lock.sql').exists())
ck('0155 immutability migration',Path('db/migrations/0155_signature_envelope_document_immutability.sql').exists())
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')
ck('electronic completion writes validated automatically',"'synthetic_simulation'" in ss and "'validated'" in ss)
lo=Path('lib/legal-workflow/lifecycle-operations.ts').read_text(encoding='utf-8')
ck('wet path distinct-user review throw','manual execution requires independent review by a different user' in lo)
ck('wet path writes validated after review',"'validated'" in lo and 'verifyManualExecution' in lo)
t=Path('tests/unit/legal-lifecycle-operations.test.ts').read_text(encoding='utf-8')
ck('unit test asserts validated for wet path',"execution_method: 'wet_signature', validated: 'validated'" in t)
ck('unit test asserts independent-review rejection','independent review' in t)
e=Path('tests/e2e/legal-signing.spec.ts').read_text(encoding='utf-8')
ck('e2e asserts 1/2-signer partial state','1/2 signers' in e)
ck('e2e asserts executed rows after countersignature',"executed: '1'" in e and 'executed_copy_delivered' in e)
# defect verification: validated status unasserted for electronic path anywhere
ck('DEFECT CONFIRMED: no validated assertion in e2e','validated' not in e)
synth_in_t=t.count('synthetic_simulation')
ck('DEFECT CONFIRMED: no electronic validated assertion in unit test',synth_in_t==0 and "execution_method: 'electronic" not in t,f'synth_sim mentions {synth_in_t}')

rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
r=[x for x in rows if x and x[0]=='P11-022'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
m=[l for l in mat if 'Executed document integrity' in l][0]
cells=[p.strip() for p in m.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 exact two-file inventory',r[6]=='tests/unit/legal-lifecycle-operations.test.ts; tests/e2e/legal-signing.spec.ts')
ck('col7 claims validated rows after countersignature (the defect)',"independent_validation_status='validated'" in r[7] and 'countersignature' in r[7])
ck('classification Partially implemented',r[9]=='Partially implemented')
art=Path('lane-evidence/technical-writer/executed-document-integrity-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','Classification unchanged: Partially implemented' in art and r[9]=='Partially implemented')
ck('artifact residual 4 rows','4 rows remain' in art)
ck('artifact residual enumeration exact','P11-023–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/executed-integrity-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
