#!/usr/bin/env python3
"""Compact Compliance canon probe for the shared approval-event primitive supporting-control repair."""
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'approval-event-control-canon-probe.txt'
COMMIT='4208d7771a464d5fe256ca8dddf8e8728663d6ce'
ARTIFACT='lane-evidence/technical-writer/shared-approval-event-control-repair-2026-12-18.md'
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
check('reviewed commit identity exact',ident[0]==COMMIT and ident[2]=='docs(technical-writer): correct shared approval-event primitive semantics')
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact path set (matrix md + artifact only, no CSV)',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',ARTIFACT])
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
# adoption-count verification
anc=wt('lib/actions/ancillary.ts'); stl=wt('lib/actions/settlements.ts'); dt=wt('lib/integrations/datatruck-import.ts')
check('ancillary has exactly ONE recordApprovalEvent call site (artifact claims 2)',anc.count('recordApprovalEvent(db')==1)
check('settlements has exactly TWO recordApprovalEvent call sites (artifact claims 3)',stl.count('recordApprovalEvent(db')==2)
check('datatruck has exactly THREE recordApprovalEvent call sites at 422/499/536',dt.count('recordApprovalEvent(db')==3)
lines=dt.split('\n')
check('datatruck approved-stage call at line 536','recordApprovalEvent' in lines[535])
art=text(COMMIT,ARTIFACT)
check('artifact inventory claims exact counts 2/3 and omits approved-stage line 536',
      'ancillary.ts` (2 sites)' in art and 'settlements.ts` (3 sites' in art and '422/499' in art and '536' not in art)
# test-coverage claim verification
tst=wt('tests/unit/datatruck-import-state.test.ts')
check('committed datatruck batch test is master-data-only freightCount zero',
      'freightCount).toBe(0)' in tst and 'master-data-only' in tst)
check('test never exercises freight-row approval chain','freightCount).toBe(0)' in tst)
# migration-completeness verification
m158z=wt('db/migrations/0158z_approval_keying_lineage_bounds.sql')
check('0158z exists with operation-scoped keying enforcement','approval_events_idempotency_key_idx' in m158z and 'subject_type,subject_id,approval_scope,idempotency_key' in m158z)
m158=wt('db/migrations/0158_approval_evidence_type_relevance.sql')
check('0158 exists with scope-relevance validation trigger','validate_approval_evidence_relevance' in m158)
for m in ['0180_evidence_verification_actor_independence.sql','0196_immutable_financial_correction_evidence.sql','0199_reconciliation_artifact_approval_chain.sql']:
 check('later enforcement migration exists '+m.split('_')[0],(ROOT/'db/migrations'/m).exists())
md=text(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
rowline=[l for l in md.split('\n') if l.startswith('| Shared approval-event')]
check('exactly one approval-event supporting row',len(rowline)==1)
r=rowline[0]
check('row cites only 0144/0146/0149/0150/0152 migration layers','0158' not in r and '0180' not in r and '0196' not in r and '0199' not in r)
check('row migration mechanics needles accurate for cited layers',all(x in r for x in ['0144','0149','0150','0152','chain']))
check('row claims datatruck suites cover adoption chains','Datatruck import test suites cover the concrete adoption chains' in r or 'datatruck import test suites cover the concrete adoption chains' in r.lower())
check('row does mention datatruck three-stage lifecycle (row more accurate than artifact on this point)','submitted/reviewed/approved' in r)
# migration mechanics accurate for what IS cited
m149=wt('db/migrations/0149_approval_exact_stage_lineage.sql')
check('0149 exact-stage-lineage migration exists with stage machinery',(ROOT/'db/migrations/0149_approval_exact_stage_lineage.sql').exists())
m152=wt('db/migrations/0152_evidence_rls_approval_chain_serialization.sql')
check('0152 chain-serialization indexes exact','approval_events_single_root_idx' in m152 and 'approval_events_prior_event_consumed_idx' in m152)
head_md=text('origin/devin/phase11-ancillary-election-consent','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
head_row=[l for l in head_md.split('\n') if l.startswith('| Shared approval-event')]
check('row unchanged at integration head',len(head_row)==1 and head_row[0]==r)
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['approval-event-control-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
