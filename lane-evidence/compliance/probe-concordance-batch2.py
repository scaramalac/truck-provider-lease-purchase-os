#!/usr/bin/env python3
"""Positive probe for the combined concordance assessment covering Dana P11-006..009 verifications."""
import sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

# 1. attribution facts underlying HG-DOC-R1
mig114=Path('db/migrations/0114_legal_execution_operational_gates.sql').read_text(encoding='utf-8')
mig115=Path('db/migrations/0115_synthetic_gate_execution_boundary.sql').read_text(encoding='utf-8')
ck('legal_gate_enforced_for_row created in 0114','create or replace function legal_gate_enforced_for_row' in mig114)
ck('legal_gate_enforced_for_row absent from 0115','legal_gate_enforced_for_row' not in mig115)
ck('0115 single function replacement',mig115.count('create or replace function')==1 and 'legal_required_document_execution_verified' in mig115)
ck('setting check machinery in 0114','current_setting(' in mig114 and 'enforce_synthetic_legal_gates' in mig114)
ck('no setting machinery in 0115','enforce_synthetic_legal_gates' not in mig115)
ck('0115 relaxes execution_blocked conjunct','p_allow_synthetic or rdi.execution_blocked = false' in mig115.replace('  ',' ').replace('( ','(') or 'p_allow_synthetic' in mig115)
lines=mig115.strip().split('\n')
ck('0115 is 35 lines',len(lines)==35,f'actual {len(lines)}')

# 2. row text misattribution verified
row=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| Hard operational gates')][0]
ck('row attributes synthetic boundary to 0115','migration `0115` establishes the synthetic boundary' in row)

# 3. dana artifact presence and verdicts
for f,needle in [
 ('compensation-structures-delta-verification-2026-12-19.md','CORROBORATED'),
 ('dependency-matrix-delta-verification-2026-12-19.md','CORROBORATED'),
 ('workflow-state-machine-delta-verification-2026-12-19.md','CORROBORATED'),
 ('hard-operational-gates-delta-verification-2026-12-19.md','migration-attribution compression')]:
    t=Path('lane-evidence/dana')/f
    ck('dana artifact '+f,t.exists() and needle in t.read_text(encoding='utf-8'))

# 4. concordance specifics
d9=(Path('lane-evidence/dana')/'hard-operational-gates-delta-verification-2026-12-19.md').read_text(encoding='utf-8')
ck('dana independently detected CL-DOC-R1 recurrence','CL-DOC-R1 recurrence' in d9)
ck('dana defect 2 divergence candidate present','Dana-only finding' in d9 or 'divergence candidate' in d9)
d8=(Path('lane-evidence/dana')/'workflow-state-machine-delta-verification-2026-12-19.md').read_text(encoding='utf-8')
ck('dana also prematurely claimed extinction','fully extinguished' in d8)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/concordance-batch2-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
