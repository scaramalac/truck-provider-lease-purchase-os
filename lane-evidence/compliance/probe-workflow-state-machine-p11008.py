#!/usr/bin/env python3
"""Positive probe for the P11-008 workflow state machine dedup review."""
import csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

# 1. migration range 0106-0113 exists and foundation schema objects present
mig=Path('db/migrations/0106_legal_workflow_foundation.sql').read_text(encoding='utf-8')
for t in ['legal_workflow_definitions','legal_workflow_versions','legal_workflow_instances','legal_workflow_stage_instances','legal_required_document_instances','legal_document_manifest_entries','legal_document_dependency_rules','legal_document_exceptions','legal_signatories','electronic_consent_records','signature_requests','signature_envelopes']:
    ck(f'0106 table {t}',f'create table {t} (' in mig)
ck('immutable mutation prevention function','prevent_immutable_legal_workflow_version_mutation' in mig)
import glob
names=[Path(p).name for p in glob.glob('db/migrations/*.sql')]
for pref in ['0106','0107','0108','0109','0110','0111','0112','0113','0121','0124','0125','0126','0150','0151','0152','0153','0154','0155']:
    ck(f'migration {pref} exists',any(n.startswith(pref) for n in names))

# 2. lifecycle operations surface
lo=Path('lib/legal-workflow/lifecycle-operations.ts').read_text(encoding='utf-8')
ck('lifecycle-operations.ts exists',len(lo)>1000)
ck('decline terminal outcome','decline' in lo and 'terminal' in lo)
ck('cancellation preserving evidence','cancel' in lo.lower())
ck('embedded session expiry conditional','expire' in lo.lower() or 'expiry' in lo.lower())

# 3. test inventories exact 8+8
pt=Path('tests/unit/legal-workflow-persistence.test.ts').read_text(encoding='utf-8')
lt=Path('tests/unit/legal-lifecycle-operations.test.ts').read_text(encoding='utf-8')
ptests=re.findall(r"it\('([^']+)'",pt); ltests=re.findall(r"it\('([^']+)'",lt)
ck('persistence exactly 8 tests',len(ptests)==8,f'actual {len(ptests)}')
ck('lifecycle exactly 8 tests',len(ltests)==8,f'actual {len(ltests)}')
pinmap=[
 ('exactly-once loading','exactly once per version',ptests),
 ('re-resolution not mutation','re-resolves rather than mutating',ptests),
 ('provenance-derived facts','provenance instead of trusting caller-supplied',ptests),
 ('lifecycle preservation','preserves lifecycle execution state',ptests),
 ('production-request db blocking','blocks production signature requests',ptests),
 ('contractor immutability','prevents contractor database-context mutation',ptests),
 ('append-only events','append-only',ptests),
 ('terminal decline','decline as an explicit terminal',ltests),
 ('membership/hash locking','locks envelope document membership and hashes',ltests),
 ('cancellation preserving completed evidence','without touching completed evidence',ltests),
 ('conditional expiry','only when no active recipients remain',ltests),
 ('wet/manual verification separation','verifies wet/manual execution separately',ltests),
 ('terminal-after-session blocking','terminal after a session was issued',ltests),
 ('concurrency serialization','serializes concurrent decline and completion',ltests),
 ('terminal regression prevention','regress a terminal envelope',ltests)]
for label,needle,arr in pinmap:
    ck(f'pinned behavior: {label}',any(needle in x for x in arr),needle)

# 4. negative-space: no generalized event-driven transition service
found=[]
for p in Path('lib').rglob('*.ts'):
    t=p.read_text(encoding='utf-8',errors='ignore').lower()
    if 'transition service' in t or 'statemachine' in t.replace('-','').replace('_',''):
        found.append(str(p))
ck('no generalized transition service exists',not found,str(found))

# 5. verbatim cell equality + classification
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
csvrow=[r for r in rows if r and r[0]=='P11-008'][0]
mat=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| Workflow state machine')][0]
parts=[p.strip() for p in mat.split('|')]
ck('impl cell verbatim-equal',parts[2]==csvrow[3])
ck('evidence cell verbatim-equal',parts[3]==csvrow[7])
ck('status cell verbatim-equal',parts[4]==csvrow[8])
ck('classification Partially implemented',csvrow[9]=='Partially implemented')
ck('col6 exactly two files',csvrow[6]=='tests/unit/legal-workflow-persistence.test.ts; tests/unit/legal-lifecycle-operations.test.ts')
ck('no col6 duplication',csvrow[6].count('legal-workflow-persistence')==1)

# 6. artifact claims
art=Path('lane-evidence/technical-writer/workflow-state-machine-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact claims 17 rows remain','17 rows remain' in art)
ck('artifact classification claim accurate','Classification unchanged: Partially implemented' in art and csvrow[9]=='Partially implemented')
ck('residual enumeration exact','P11-009–P11-020, P11-022–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(f'{passed}/{len(checks)} PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/workflow-state-machine-p11008-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
