#!/usr/bin/env python3
"""Compact cross-review probe: Dana CO20 completeness-audit verification vs Compliance canon review."""
from pathlib import Path
import hashlib, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'dana-co20-completeness-assessment-probe.txt'
DANA='lane-evidence/dana/co20-completeness-audit-delta-verification-2026-12-18.md'
COMP='lane-evidence/compliance/completeness-audits-docs-canon-review-2026-12-18.md'
checks=[]
def read(p): return (ROOT/p).read_bytes().replace(b'\r\n',b'\n').replace(b'\r',b'\n').decode('utf-8')
def check(n,ok): checks.append((n,bool(ok)))
def contains(n,h,needles): check(n,all(x in h for x in needles))
def git(args): return subprocess.run(['git']+args,cwd=ROOT,capture_output=True,check=True).stdout
d=read(DANA); c=read(COMP)
for p,sha,size,lines in [(DANA,'0422df1a33ef5f4beac8d104b7e755493c565041fedae783969f8242f164a704',18715,147),(COMP,'85e2a3792e8e65e439f390680cc79c595f3edd5de608b6fbbbae3631b482786f',15588,147)]:
 b=(ROOT/p).read_bytes().replace(b'\r\n',b'\n').replace(b'\r',b'\n')
 check('exact canonical identity '+p,hashlib.sha256(b).hexdigest()==sha and len(b)==size and b.count(b'\n')==lines)
changed=git(['diff-tree','--no-commit-id','--name-only','-r','f8c0f1af72883ca65bd8326c47e93c41f78d297d']).decode().splitlines()
check('dana commit confined to lane evidence',changed and all(p.startswith('lane-evidence/dana/') for p in changed))
contains('dana verdict honest missing traceability not implementation pass',d,['corroborated as honest Missing-status traceability','not an implementation pass','no CO01–CO20 matrix upgrade','CO20 remains **blocked / canon incomplete**'])
contains('compliance verdict documentation pass not audit approval',c,['PASS as documentation-truth repair','does **not** approve or implement a completeness-audit system','row\'s `Missing` classification and release-blocking posture are correct'])
for label,h in [('dana',d),('compliance',c)]:
 contains(label+' central no-writer boundary',h,['legal_document_exceptions','no application writer' if label=='dana' else 'no ordinary application writer exists','continuous'])
 contains(label+' exact occurrence boundary',h,(['db/migrations/0106_legal_workflow_foundation.sql','db/migrations/0114_legal_execution_operational_gates.sql','app/(authenticated)/legal-workflows/page.tsx'] if label=='compliance' else ['migration `0106`','migration `0114`','command-center page']))
 contains(label+' manifest coverage boundary',h,['49','five missing' if label=='dana' else 'missing types are exactly'])
 contains(label+' adjacent controls not audit boundary',h,(['generation','preventive','release','not'] if label=='compliance' else ['generation','release-candidate audit','not continuous audit']))
check('both reject continuous audit implementation closure','No continuous per-contractor audit job exists' in d and 'CA-DOC-R1 — continuous audit execution absent' in c)
check('both preserve runtime/implementation non-upgrade','INCONCLUSIVE' in d and 'did not rerun database-backed unit tests' in c)
check('dana reports validate legal local mutation honestly','rewrote tracked `build/legal-validation.json` locally' in d and 'restored' in d)
check('dana pure evidence scope bounded','Pure Vitest PASS** means pure/mock/static scope only' in d)
check('no contradictory audit-present claim in dana','continuous completeness audit system is present' not in d and 'audit writer exists' not in d)
check('no contradictory audit-present claim in compliance','audit system approved' not in c and 'compliance audit complete' not in c)
passed=sum(ok for _,ok in checks)
lines=[f'dana-co20 completeness assessment compact probe\nchecks_passed={passed}/{len(checks)}']
failed=[(i+1,n) for i,(n,ok) in enumerate(checks) if not ok]
if failed:
 lines.append('failures:'); lines += [f'{i}. {n}' for n,i in failed]
OUT.write_text('\n'.join(lines)+'\n',encoding='utf-8',newline='\n')
print('\n'.join(lines))
raise SystemExit(0 if passed==len(checks) else 1)
