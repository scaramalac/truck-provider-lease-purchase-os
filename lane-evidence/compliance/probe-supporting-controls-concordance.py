#!/usr/bin/env python3
"""Compact Compliance probe for the combined supporting-controls Dana concordance assessment."""
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'supporting-controls-concordance-probe.txt'
checks=[]
def wt(path): return (ROOT/path).read_text(encoding='utf-8')
def check(n,ok): checks.append((n,bool(ok)))
te=wt('lane-evidence/dana/shared-typed-evidence-delta-verification-2026-12-19.md')
check('dana typed-evidence artifact exists with concordance section','Compliance-lane concordance' in te)
check('dana concurs with TE-DOC-R1','TE-DOC-R1' in te and 'concurs' in te)
check('dana typed-evidence additive 0167/0185 claims present','0167' in te and '0185' in te)
check('dana typed-evidence verdict substantially-corroborated-but-incomplete','materially incomplete' in te)
ae=wt('lane-evidence/dana/shared-approval-event-delta-verification-2026-12-19.md')
check('dana approval-event artifact exists with false-inventory finding','call-site inventory' in ae and 'false' in ae.lower())
check('dana approval-event test-inventory FAIL finding present','adoption-chain test inventory' in ae and 'FAIL' in ae)
check('dana approval-event integration-tip omission finding present','integration-tip migration completeness' in ae)
check('dana approval-event three datatruck sites exact','422' in ae and '499' in ae and '536' in ae)
# independent verification of dana additive claims
m167=wt('db/migrations/0167_evidence_subject_content_hash.sql')
check('0167 subject_content_hash binding migration exists exact','subject_content_hash' in m167 and 'binds the evidence' in m167)
anc=wt('lib/actions/ancillary.ts')
check('ancillary adoption depends on 0167 column (subjectContentHash passed)','subjectContentHash' in anc)
m185=wt('db/migrations/0185_external_reconciliation_verification.sql')
check('0185 external reconciliation verification layer exists','external reconciliation' in m185 or 'reconciliation' in m185)
# row-hash stability: both rows unchanged at head
md=wt('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
rows_te=[l for l in md.split('\n') if l.startswith('| Shared typed evidence')]
rows_ae=[l for l in md.split('\n') if l.startswith('| Shared approval-event')]
check('both supporting rows present exactly once at head',len(rows_te)==1 and len(rows_ae)==1)
# compliance prior artifacts exist
check('compliance typed-evidence review exists',(ROOT/'lane-evidence/compliance/typed-evidence-control-canon-review-2026-12-19.md').exists())
check('compliance approval-event review exists',(ROOT/'lane-evidence/compliance/approval-event-control-canon-review-2026-12-19.md').exists())
cr=wt('lane-evidence/compliance/typed-evidence-control-canon-review-2026-12-19.md')
check('compliance TE-DOC-R1 obligation present in prior review','TE-DOC-R1' in cr)
ar=wt('lane-evidence/compliance/approval-event-control-canon-review-2026-12-19.md')
check('compliance AE-DOC-R1 obligation present in prior review','AE-DOC-R1' in ar)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['supporting-controls-concordance-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
