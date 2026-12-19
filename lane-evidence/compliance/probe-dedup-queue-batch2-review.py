#!/usr/bin/env python3
"""Compact Compliance canon probe for the P11-004/P11-005 dedup-queue batch-2 review."""
from pathlib import Path
import csv,re,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'dedup-queue-batch2-canon-probe.txt'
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
def norm(s): return re.sub(r'\s+',' ',s).strip().lower()
for c,msg in [('12443e1b','docs(technical-writer): repair legal research register row dedup'),('e2d6f76a','docs(technical-writer): repair applicability rules engine row dedup')]:
 ident=git(['show','-s','--format=%H%n%s',c]).stdout.decode().splitlines()
 check('commit identity '+c[:8],ident[1]==msg)
 changed=git(['diff-tree','--no-commit-id','--name-only','-r',c]).stdout.decode().splitlines()
 controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
 check('commit '+c[:8]+' no controlled surface',not any(p.startswith(controlled) for p in changed))
rows=list(csv.reader(open(ROOT/'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
md=wt('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
# P11-004 facts
p004=[r for r in rows[1:] if r and r[0]=='P11-004'][0]
m004=[l for l in md.splitlines() if l.startswith('| Legal/regulatory research matrix')][0]
c4=[x.strip() for x in m004.split('|')[1:-1]]
check('P11-004 all three cells verbatim sync',c4[1]==p004[3] and c4[2]==p004[7] and c4[3]==p004[8])
check('P11-004 deduped',norm(p004[6])!=norm(p004[7]))
check('P11-004 classification is Partially implemented',p004[9]=='Partially implemented')
art4=text('12443e1b','lane-evidence/technical-writer/legal-research-register-dedup-repair-2026-12-19.md') if git(['cat-file','-e','12443e1b:lane-evidence/technical-writer/legal-research-register-dedup-repair-2026-12-19.md'],check=False).returncode==0 else ''
names4=[n for n in git(['diff-tree','--no-commit-id','--name-only','-r','12443e1b']).stdout.decode().splitlines() if 'technical-writer' in n]
if names4 and not art4: art4=text('12443e1b',names4[0])
check('P11-004 artifact mislabels classification','Implemented but not independently verified' in art4)
check('P11-004 col6 negative declaration','no automated coverage' in p004[6])
import json
assess=json.load(open(ROOT/'legal-package/legal-document-assessments.json',encoding='utf-8'))
check('assessments exactly 32 rows sequential TP-LP',len(assess)==32 and assess[0].get('document_id','').startswith('TP-LP'))
# P11-005 facts
p005=[r for r in rows[1:] if r and r[0]=='P11-005'][0]
m005=[l for l in md.splitlines() if l.startswith('| Applicability rules engine')][0]
c5=[x.strip() for x in m005.split('|')[1:-1]]
check('P11-005 all three cells verbatim sync',c5[1]==p005[3] and c5[2]==p005[7] and c5[3]==p005[8])
check('P11-005 deduped',norm(p005[6])!=norm(p005[7]))
check('P11-005 classification is Partially implemented',p005[9]=='Partially implemented')
art5=text('e2d6f76a','lane-evidence/technical-writer/applicability-rules-engine-dedup-repair-2026-12-19.md')
check('P11-005 artifact mislabels classification','Implemented but not independently verified' in art5)
check('P11-005 col6 exactly two test files',p005[6].count('tests/unit/')==2)
rt=wt('tests/unit/legal-workflow-rules.test.ts'); ft=wt('tests/unit/legal-fact-derivation.test.ts')
check('rules test exactly 10 tests',len(re.findall(r'^  it\(|^    it\(',rt,re.M))==10)
check('fact-derivation test exactly 5 tests',len(re.findall(r'^  it\(|^    it\(',ft,re.M))==5)
re_src=wt('lib/legal-workflow/rules-engine.ts')
check('rules-engine fail-safe semantics exact',all(x in re_src for x in ['awaiting_information','not_yet_applicable','contradictory authoritative facts']))
fd=wt('lib/legal-workflow/fact-derivation.ts')
check('company-driver unimplemented acknowledgment exact','company-driver population remains a separate unimplemented document family' in fd)
check('legalResolutionHash and checklist_resolved machinery exists','legalResolutionHash' in wt('lib/legal-workflow/persistence.ts'))
dup=[r[0] for r in rows[1:] if len(r)>7 and r[0].startswith('P11-') and norm(r[6])==norm(r[7]) and norm(r[6])]
check('exactly 20 rows remain in dup queue',len(dup)==20)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['dedup-queue-batch2-review-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
