#!/usr/bin/env python3
"""Positive probe for P11-024 executed-copy delivery dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')
lo=Path('lib/legal-workflow/lifecycle-operations.ts').read_text(encoding='utf-8')
ck('electronic path synthetic_portal_record method',"'synthetic_portal_record'" in ss)
ck('manual path synthetic_manual_record method',"'synthetic_manual_record'" in lo)
ck('contractor_portal recipient identifier','contractor_portal' in ss)
ck('legal_command_center recipient identifier','legal_command_center' in ss or 'legal_command_center' in lo)
ck('carrier_internal recipient type',"'carrier_internal'" in ss or "'carrier_internal'" in lo)
ck('evidence JSON synthetic+nonbinding electronic','syntheticSimulation: true, nonbinding: true' in ss)
ck('evidence JSON synthetic+nonbinding manual','nonbinding: true' in lo)
g=Path('db/migrations/0115_synthetic_gate_execution_boundary.sql').read_text(encoding='utf-8')
ck('gate requires exists-delivered-record','legal_document_delivery_records' in g and "status = 'delivered'" in g)
ck('gate has NO recipient constraint','recipient_type' not in g and 'recipient_identifier' not in g)
t=Path('tests/unit/legal-lifecycle-operations.test.ts').read_text(encoding='utf-8')
ck('test asserts two delivered records',"delivered: '2'" in t)
ck('test does NOT assert recipient pairs (disclosure accurate)','recipient_type' not in t and 'recipient_identifier' not in t)

rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
r=[x for x in rows if x and x[0]=='P11-024'][0]
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
m=[l for l in mat if 'xecuted-copy delivery' in l][0]
cells=[p.strip() for p in m.split('|')]
ck('impl verbatim matrix==csv',cells[2]==r[3])
ck('evidence verbatim matrix==csv',cells[3]==r[7])
ck('status verbatim matrix==csv',cells[4]==r[8])
ck('col6 exact single-file inventory',r[6]=='tests/unit/legal-lifecycle-operations.test.ts')
ck('impl discloses enforcement boundary','application-level convention rather than database enforcement' in r[3])
ck('col7 discloses non-asserted recipient pairs','do not assert recipient type/identifier pairs' in r[7])
ck('classification Partially implemented',r[9]=='Partially implemented')
art=Path('lane-evidence/technical-writer/executed-copy-delivery-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact narrative accurate','Classification unchanged: Partially implemented' in art and r[9]=='Partially implemented')
ck('artifact residual 2 rows','2 rows remain' in art)
ck('artifact residual enumeration exact','P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d2 in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d2) if d2 and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/executed-delivery-dedup-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
