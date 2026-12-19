#!/usr/bin/env python3
"""Compact Compliance canon probe for the P11-003 missing-document-gaps dedup repair."""
from pathlib import Path
import csv,re,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'missing-gaps-dedup-canon-probe.txt'
checks=[]
def git(args,check=True):
 cp=subprocess.run(['git']+args,cwd=ROOT,capture_output=True)
 if check and cp.returncode: raise RuntimeError(cp.stderr.decode('utf-8','replace'))
 return cp
def wt(path): return (ROOT/path).read_text(encoding='utf-8')
def check(n,ok): checks.append((n,bool(ok)))
def norm(s): return re.sub(r'\s+',' ',s).strip().lower()
ident=git(['show','-s','--format=%H%n%s','9b06795b']).stdout.decode().splitlines()
check('commit identity',ident[1]=='docs(technical-writer): repair missing document gaps row dedup')
changed=git(['diff-tree','--no-commit-id','--name-only','-r','9b06795b']).stdout.decode().splitlines()
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled surface',not any(p.startswith(controlled) for p in changed))
rows=list(csv.reader(open(ROOT/'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
md=wt('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
p003=[r for r in rows[1:] if r and r[0]=='P11-003'][0]
mrow=[l for l in md.splitlines() if l.startswith('| Missing document gaps')][0]
cells=[x.strip() for x in mrow.split('|')[1:-1]]
check('impl verbatim sync',cells[1]==p003[3])
check('evidence verbatim sync',cells[2]==p003[7])
check('status verbatim sync',cells[3]==p003[8])
check('col6 exactly one file no duplication',p003[6].strip()=='tests/unit/phase11-legal-manifest.test.ts')
# defect 1: propagation IS tested
rules=wt('tests/unit/legal-workflow-rules.test.ts')
check('rules test asserts workflowBlockers propagation of GAP ids','workflowBlockers' in rules and 'arrayContaining' in rules and 'GAP-APPLICA' in rules)
pers=wt('tests/unit/legal-workflow-persistence.test.ts')
check('persistence test exact-count pins propagation length 5','workflowBlockers).toHaveLength(5)' in pers)
check('evidence cell contains the false no-propagation-test claim','no test verifies blocker propagation into rules-engine resolution output' in cells[2])
# defect 2: substitution half false
mt=wt('tests/unit/phase11-legal-manifest.test.ts')
check('array-containing assertion uses exact five-type membership','arrayContaining' in mt and 'electronic_signature_consent_and_esign_disclosure' in mt)
check('evidence cell contains the substitution claim','substituted gap record would not fail' in cells[2])
# defect 3: inventory omission
check('col6 omits the two propagation test files','legal-workflow-rules' not in p003[6] and 'legal-workflow-persistence' not in p003[6])
# gap inventory accurate
import json
man=json.load(open(ROOT/'legal-package/phase11-legal-document-manifest.json',encoding='utf-8'))
gaps=man.get('missingWorkflowDocumentTypes',[])
check('manifest carries exactly five gap records',len(gaps)==5)
check('gap identifiers exact',{'GAP-APPLICATION-001','GAP-PRIVACY-001'}<= {g.get('gapId') for g in gaps})
# queue state
dup=[r[0] for r in rows[1:] if len(r)>7 and r[0].startswith('P11-') and norm(r[6])==norm(r[7]) and norm(r[6])]
check('exactly 22 rows remain in dup queue at head',len(dup)==22)
check('P11-003 absent from residual queue','P11-003' not in dup)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['missing-gaps-dedup-review-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
