#!/usr/bin/env python3
"""Positive probe for the P11-016/P11-017 dedup batch review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

# P11-016 facts
gen=Path('lib/contracts/generation.ts').read_text(encoding='utf-8')
ck('snapshot capture per-format hashes','html_sha256,docx_sha256,pdf_sha256' in gen)
ck('snapshot table insert','insert into contract_template_version_snapshots' in gen)
ck('locked-input throw exact','transaction input is locked by an existing generated package' in gen)
ck('migration 0140 exists',Path('db/migrations/0140_legal_generation_immutability.sql').exists())
gt=Path('tests/unit/contract-generation.test.ts').read_text(encoding='utf-8')
gtests=re.findall(r"(?:it|test)\('([^']+)'",gt)
ck('contract-generation suite has exactly 7 tests not 8',len(gtests)==7,f'actual {len(gtests)}')
ck('concurrent generation test present',any('serializes concurrent package generation' in x for x in gtests))
ck('immutable artifacts/approval evidence test present',any('protects immutable legal version artifacts' in x for x in gtests))
ck('walk-away/four-programs test present',any('all four programs and the walk-away' in x for x in gtests))

# P11-017 facts
mig=Path('db/migrations/0106_legal_workflow_foundation.sql').read_text(encoding='utf-8')
mig111=Path('db/migrations/0111_signature_operations_foundation.sql').read_text(encoding='utf-8')
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')
sp=Path('lib/legal-workflow/signature-provider.ts').read_text(encoding='utf-8')
ck('validation_status enum with overlaps_operative_text',"check (validation_status in ('pending_render_validation','validated','invalid','overlaps_operative_text'))" in mig)
ck('coordinate unit CHECK',"check (coordinate_unit in ('pdf_point','pixel'))" in mig111)
ck('coordinate origin CHECK',"check (coordinate_origin in ('bottom_left','top_left'))" in mig111)
ck('page rotation CHECK',"check (page_rotation in (0,90,180,270))" in mig111)
ck('service inserts pending_render_validation',"'pending_render_validation')" in ss)
ck('adapter unknown recipient rejection','signature field references unknown recipient' in sp)
ck('adapter unknown document rejection','signature field references unknown document' in sp)
ck('adapter positive dimensions validation','signature field dimensions must be positive' in sp)
# negative space: overlap state never exercised
overlap_use=[]
for p in list(Path('lib').rglob('*.ts'))+list(Path('app').rglob('*.ts*'))+list(Path('tests').rglob('*.ts')):
    if 'overlaps_operative_text' in p.read_text(encoding='utf-8',errors='ignore'):
        overlap_use.append(str(p))
ck('overlaps_operative_text never exercised outside schema',not overlap_use,str(overlap_use))
st=Path('tests/unit/signature-service.test.ts').read_text(encoding='utf-8')
spt=Path('tests/unit/signature-provider.test.ts').read_text(encoding='utf-8')
direct=[l for l in (st+spt).split('\n') if 'expect' in l and ('x_position' in l or 'page_number' in l or 'validation_status' in l)]
ck('no exact persisted-field assertions',not direct,str(direct[:2]))

# verbatim cells + classification for both
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
def rowpair(rid,prefix):
    csvrow=[r for r in rows if r and r[0]==rid][0]
    mrow=[l for l in mat if l.startswith(prefix)][0]
    return csvrow,[p.strip() for p in mrow.split('|')]
c16,m16=rowpair('P11-016','| Transaction-specific generation')
ck('P11-016 impl verbatim',m16[2]==c16[3])
ck('P11-016 evidence verbatim',m16[3]==c16[7])
ck('P11-016 status verbatim',m16[4]==c16[8])
ck('P11-016 row claims 8 tests (the defect)','(8 tests)' in c16[7])
ck('P11-016 actual classification Implemented-but-not-independently-verified',c16[9]=='Implemented but not independently verified')
art16=Path('lane-evidence/technical-writer/transaction-generation-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('P11-016 CL-DOC-R1 reverse recurrence','Classification unchanged: Partially implemented' in art16 and c16[9]!='Partially implemented')
ck('P11-016 9 rows remain','9 rows remain' in art16)

c17,m17=rowpair('P11-017','| Signature field mapping')
ck('P11-017 impl verbatim',m17[2]==c17[3])
ck('P11-017 evidence verbatim',m17[3]==c17[7])
ck('P11-017 status verbatim',m17[4]==c17[8])
ck('P11-017 classification Partially implemented',c17[9]=='Partially implemented')
ck('P11-017 col6 three files',c17[6].count('tests/unit/')==3)
art17=Path('lane-evidence/technical-writer/signature-field-mapping-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('P11-017 artifact narrative accurate','Classification unchanged: Partially implemented' in art17 and c17[9]=='Partially implemented')
ck('P11-017 8 rows remain','8 rows remain' in art17)
ck('P11-017 residual enumeration exact','P11-018–P11-020, P11-022–P11-025, P11-032' in art17)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/dedup-batch4-p11016-017-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
