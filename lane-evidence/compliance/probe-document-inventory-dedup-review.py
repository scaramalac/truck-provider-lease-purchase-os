#!/usr/bin/env python3
"""Compact Compliance canon probe for the P11-001 document inventory dedup repair."""
from pathlib import Path
import json,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'document-inventory-dedup-canon-probe.txt'
COMMIT='7b67aa2b4d779e336545b532a2d3b19f170ee9cf'
ARTIFACT='lane-evidence/technical-writer/document-inventory-dedup-repair-2026-12-19.md'
checks=[]
def git(args,check=True):
 cp=subprocess.run(['git']+args,cwd=ROOT,capture_output=True)
 if check and cp.returncode: raise RuntimeError(cp.stderr.decode('utf-8','replace'))
 return cp
def blob(rev,path): return git(['show',f'{rev}:{path}']).stdout
def canon(b): return b.replace(b'\r\n',b'\n').replace(b'\r',b'\n')
def text(rev,path): return canon(blob(rev,path)).decode('utf-8')
def wt(path): return (ROOT/path).read_text(encoding='utf-8')
def check(n,ok): checks.append((n,bool(ok)))
ident=git(['show','-s','--format=%H%n%P%n%s',COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact',ident[0]==COMMIT and ident[2]=='docs(technical-writer): repair document inventory row dedup')
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact path set (md + csv + artifact)',sorted(changed)==sorted(['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',ARTIFACT]))
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
# mechanical dedup accurate
import csv,re
rows=list(csv.reader(open(ROOT/'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
def norm(s): return re.sub(r'\s+',' ',s).strip().lower()
dup=[r[0] for r in rows[1:] if len(r)>7 and r[0].startswith('P11-') and norm(r[6])==norm(r[7]) and norm(r[6])]
check('exactly 24 rows remain in col6==col7 residual queue',len(dup)==24)
check('residual queue membership exact',sorted(dup)==sorted(['P11-002','P11-003','P11-004','P11-005','P11-006','P11-007','P11-008','P11-009','P11-010','P11-011','P11-012','P11-013','P11-014','P11-015','P11-016','P11-017','P11-018','P11-019','P11-020','P11-022','P11-023','P11-024','P11-025','P11-032']))
p001=[r for r in rows[1:] if r and r[0]=='P11-001'][0]
check('P11-001 deduped (col6 != col7)',norm(p001[6])!=norm(p001[7]))
# inventory facts
inv=json.load(open(ROOT/'legal-package/document-inventory.json',encoding='utf-8'))
check('inventory exactly 49 entries uniform keys',len(inv)==49 and len({tuple(sorted(d.keys())) for d in inv})==1)
check('inventory has 21 uniform keys including source_path','source_path' in inv[0] and len(inv[0])==21)
art=text(COMMIT,ARTIFACT)
check('artifact key list omits source_path (incomplete field surface)','source_path' not in art)
# generator/validator production role
gen=wt('scripts/generate-phase11-legal-manifest.ts')
val=wt('scripts/validate-legal-package.ts')
check('validator writes only build/legal-validation.json not the manifest','build' in val and 'legal-validation.json' in val and 'phase11-legal-document-manifest' not in val)
md=text(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
rowline=[l for l in md.split('\n') if l.startswith('| Complete legal document inventory')]
check('exactly one inventory row',len(rowline)==1)
r=rowline[0]
check('row contains the false "which together produce" phrasing','which together produce' in r)
check('row evidence cell names purpose/dependency test coverage','purpose' in r.lower())
# test-evidence overstated
tst=wt('tests/unit/phase11-legal-manifest.test.ts')
i=tst.index('accountable purpose'); seg=tst[i:i+900]
check('purpose test title exists but assertions lack any purpose field check','legalPurpose' not in seg and '.purpose' not in seg)
j=tst.index('unresolved dependency'); seg2=tst[j:j+800]
check('dependency test title exists but body checks only resolved dependencies',"resolved_in_inventory" in seg2 and 'unresolved_external_or_missing_reference' not in seg2)
# line citation imprecision
lines=gen.split('\n')
check('generator line 414 constructs path; line 416 is the parse','inventoryPath = path.join' in lines[413] and 'JSON.parse' in lines[415])
check('artifact cites 414/464 not the parse line 416','414/464' in art)
head_md=text('origin/devin/phase11-ancillary-election-consent','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
head_row=[l for l in head_md.split('\n') if l.startswith('| Complete legal document inventory')]
check('row unchanged at integration head',len(head_row)==1 and head_row[0]==r)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines2=['document-inventory-dedup-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines2)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
