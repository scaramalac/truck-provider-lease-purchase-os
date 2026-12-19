#!/usr/bin/env python3
"""Compact Compliance canon probe for the P11-021/P11-002 dedup-queue batch review."""
from pathlib import Path
import csv,re,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'dedup-queue-batch1-canon-probe.txt'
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
# commit identities
i1=git(['show','-s','--format=%H%n%s','e1ff9e80']).stdout.decode().splitlines()
check('P11-021 commit identity',i1[1]=='docs(technical-writer): repair signature status sync CSV dedup')
i2=git(['show','-s','--format=%H%n%s','9fef5403']).stdout.decode().splitlines()
check('P11-002 commit identity',i2[1]=='docs(technical-writer): repair machine-readable manifest row dedup')
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
for c in ['e1ff9e80','9fef5403']:
 changed=git(['diff-tree','--no-commit-id','--name-only','-r',c]).stdout.decode().splitlines()
 check('commit '+c[:8]+' touched no controlled surface',not any(p.startswith(controlled) for p in changed))
# current csv state
rows=list(csv.reader(open(ROOT/'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
md=wt('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
p021=[r for r in rows[1:] if r and r[0]=='P11-021'][0]
p002=[r for r in rows[1:] if r and r[0]=='P11-002'][0]
m021=[l for l in md.splitlines() if l.startswith('| Signature status synchronization')][0]
m002=[l for l in md.splitlines() if l.startswith('| Machine-readable manifest')][0]
c021=[x.strip() for x in m021.split('|')[1:-1]]
c002=[x.strip() for x in m002.split('|')[1:-1]]
# P11-021 PASS facts
check('P11-021 deduped',norm(p021[6])!=norm(p021[7]))
check('P11-021 col7 matrix-verbatim sync',c021[2]==p021[7])
check('P11-021 status verbatim sync',c021[3]==p021[8])
check('P11-021 col6 names exactly five test files',p021[6].count('tests/unit/')==5)
check('P11-021 csv col4 has compressed migration-range shorthand','0118-0123 webhook/reconciliation hardening' in p021[4])
check('0121 inside that range is unrelated manual-execution migration',(ROOT/'db/migrations/0121_manual_execution_independent_review.sql').exists())
check('0248 numbering collision exists (unrelated posting-batches rename)','posting_batches_source_unique_constraint_rename' in wt('db/migrations/0248_posting_batches_source_unique_constraint_rename.sql') or (ROOT/'db/migrations/0248_posting_batches_source_unique_constraint_rename.sql').exists())
# P11-002 FAIL facts
check('P11-002 deduped',norm(p002[6])!=norm(p002[7]))
check('P11-002 impl verbatim sync',c002[1]==p002[3])
check('P11-002 evidence verbatim sync',c002[2]==p002[7])
check('P11-002 status cells DIVERGE (artifact sync claim false)',c002[3]!=p002[8])
check('matrix status carries freshness trailing clause csv omits','automated regeneration/freshness verification' in c002[3] and 'automated regeneration/freshness verification' not in p002[8])
art2=text('9fef5403','lane-evidence/technical-writer/machine-manifest-dedup-repair-2026-12-19.md') if git(['cat-file','-e','9fef5403:lane-evidence/technical-writer/machine-manifest-dedup-repair-2026-12-19.md'],check=False).returncode==0 else ''
names=[n for n in git(['diff-tree','--no-commit-id','--name-only','-r','9fef5403']).stdout.decode().splitlines() if 'technical-writer' in n]
if names and not art2: art2=text('9fef5403',names[0])
check('P11-002 artifact claims matrix/CSV cell equality','cell equality' in art2 or 'normalized cell equality' in art2)
check('P11-002 col6 includes uncommitted manual procedure entry','manual regeneration comparison' in p002[6])
# queue state
dup=[r[0] for r in rows[1:] if len(r)>7 and r[0].startswith('P11-') and norm(r[6])==norm(r[7]) and norm(r[6])]
check('exactly 23 rows remain in dup queue at head',len(dup)==23)
check('P11-021 and P11-002 absent from residual queue','P11-021' not in dup and 'P11-002' not in dup)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['dedup-queue-batch1-review-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
