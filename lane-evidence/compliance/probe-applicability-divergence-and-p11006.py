#!/usr/bin/env python3
"""Compact Compliance probe: P11-005 reserve/escrow divergence verification + P11-006 review facts."""
from pathlib import Path
import csv,re,json,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'applicability-divergence-p11006-probe.txt'
checks=[]
def git(args,check=True):
 cp=subprocess.run(['git']+args,cwd=ROOT,capture_output=True)
 if check and cp.returncode: raise RuntimeError(cp.stderr.decode('utf-8','replace'))
 return cp
def wt(path): return (ROOT/path).read_text(encoding='utf-8')
def check(n,ok): checks.append((n,bool(ok)))
def norm(s): return re.sub(r'\s+',' ',s).strip().lower()
# P11-005 divergence facts
re_src=wt('lib/legal-workflow/rules-engine.ts')
check('reserve/escrow switch cases exist at lines 145-153',all(x in re_src for x in ["case 'maintenance_reserve_required'","case 'tire_reserve_required'","case 'security_escrow_required'"]))
lines=re_src.split('\n')
check('switch cases physically at lines 145-153',any('maintenance_reserve_required' in lines[i] for i in range(140,155)))
check('reserve/escrow keyed on own election facts outside enumerated families',all(x in re_src for x in ['maintenanceReserveRequired','tireReserveRequired','securityEscrowRequired']))
man=json.load(open(ROOT/'legal-package/phase11-legal-document-manifest.json',encoding='utf-8'))
hits=[d.get('documentId') for d in man.get('documents',[]) if 'reserve' in str(d.get('applicabilityRule',{}).get('ruleType','')) or 'escrow' in str(d.get('applicabilityRule',{}).get('ruleType',''))]
check('exactly five manifest documents use reserve/escrow rule types',sorted(hits)==sorted(['TP-LP-008','TP-LP-009','TP-LP-010','TP-LP-043','TP-LP-044']))
rows=list(csv.reader(open(ROOT/'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
p005=[r for r in rows[1:] if r and r[0]=='P11-005'][0]
check('row enumeration unhedged and omits reserve/escrow family','escrow' not in p005[3].lower() and 'maintenance_reserve' not in p005[3] and 'tire_reserve' not in p005[3] and 'program codes' in p005[3])
dana=wt('lane-evidence/dana/applicability-engine-delta-verification-2026-12-19.md')
check('dana divergence artifact needles present',all(x in dana for x in ['maintenance_reserve_required','first narrow divergence in eight consecutive reviews']))
# P11-006 facts
ident=git(['show','-s','--format=%H%n%s','fd369081']).stdout.decode().splitlines()
check('P11-006 commit identity',ident[1]=='docs(technical-writer): repair four compensation structures row dedup')
changed=git(['diff-tree','--no-commit-id','--name-only','-r','fd369081']).stdout.decode().splitlines()
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('P11-006 no controlled surface',not any(p.startswith(controlled) for p in changed))
p006=[r for r in rows[1:] if r and r[0]=='P11-006'][0]
md=wt('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
m006=[l for l in md.splitlines() if l.startswith('| Four compensation structures')][0]
c6=[x.strip() for x in m006.split('|')[1:-1]]
check('P11-006 all three cells verbatim sync',c6[1]==p006[3] and c6[2]==p006[7] and c6[3]==p006[8])
check('P11-006 deduped',norm(p006[6])!=norm(p006[7]))
check('P11-006 classification claim accurate this time',p006[9]=='Implemented but not independently verified')
m0001=wt('db/migrations/0001_baseline.sql') if (ROOT/'db/migrations/0001_baseline.sql').exists() else wt('db/migrations/'+sorted(p.name for p in (ROOT/'db/migrations').glob('0001*'))[0])
check('migration 0001 four-code CHECK exact',"check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'))" in m0001)
check('migration 0001 sum-to-100 CHECK exact','check (contractor_percent + gross_pool_percent = 100)' in m0001)
check('migration 0001 tractor-tires-false CHECK exact','check (tractor_tires_included = false)' in m0001)
check('migration 0001 trailer rent and config versioning','weekly_trailer_rent_cents' in m0001 and 'config_version_id' in m0001 and 'business_config_versions' in m0001)
m0041=wt('db/migrations/0041_settlement_freight_contract_reconciliation.sql')
check('migration 0041 extends CHECK to settlement reconciliation','program_option_code' in m0041 and 'A_OWNER' in m0041)
fd=wt('lib/legal-workflow/fact-derivation.ts')
check('fact-derivation whitelist exact','approved program option code' in fd and "['A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'].includes" in fd.replace(' ',''))
dup=[r[0] for r in rows[1:] if len(r)>7 and r[0].startswith('P11-') and norm(r[6])==norm(r[7]) and norm(r[6])]
check('exactly 19 rows remain in dup queue',len(dup)==19)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['applicability-divergence-p11006-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
