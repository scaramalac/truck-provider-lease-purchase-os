#!/usr/bin/env python3
"""Compact Compliance canon probe for the shared typed evidence primitive supporting-control repair."""
from pathlib import Path
import hashlib, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'typed-evidence-control-canon-probe.txt'
COMMIT='2ae3fc25c420356d6ab29ab42680e478edb498b1'
ARTIFACT='lane-evidence/technical-writer/shared-typed-evidence-control-repair-2026-12-18.md'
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
check('reviewed commit identity exact',ident[0]==COMMIT and ident[2]=='docs(technical-writer): correct shared typed evidence primitive semantics')
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact path set (matrix md + artifact only, no CSV)',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',ARTIFACT])
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
# migration mechanics corroboration
m144=wt('db/migrations/0144_evidence_approval_primitives.sql')
check('migration 0144 uniqueness/hash/append-only claims exact',all(x in m144 for x in [
 'unique (organization_id, evidence_type, source_system, external_reference, revision_identifier)',
 "evidence_hash text not null check (evidence_hash ~ '^[0-9a-f]{64}$')",
 'evidence_references_append_only']))
check('migration 0144 validation trigger rejection classes exact',all(x in m144 for x in [
 'typed evidence requires an explicit purpose','typed evidence submitter must be an active organization member',
 'typed evidence document must belong to the same organization','typed evidence hash does not match the referenced document',
 'quarantined or suspicious documents cannot satisfy typed evidence','typed evidence document contractor lineage mismatch']))
for m in ['0145_evidence_approval_source_requirements.sql','0147_controlled_actor_context_binding.sql','0148_controlled_actor_function_resolution.sql','0151_contractor_evidence_submitter_validation.sql','0152_evidence_rls_approval_chain_serialization.sql','0153_internal_act_evidence_validation.sql','0154_contractor_evidence_context_validation.sql']:
 check('hardening migration exists '+m.split('_')[0],(ROOT/'db/migrations'/m).exists())
# THE DEFECT: adoption inventory
at_commit=text(COMMIT,'lib/integrations/datatruck-import.ts')
check('datatruck-import contains recordEvidenceReference call site AT the reviewed commit','recordEvidenceReference' in at_commit)
cur=wt('lib/integrations/datatruck-import.ts')
check('datatruck-import call site still present at head','await recordEvidenceReference(db' in cur)
check('datatruck adoption is synthetic-purpose',"evidenceType: 'delivery_document'" in cur and 'Synthetic Datatruck' in cur)
anc=wt('lib/actions/ancillary.ts'); stl=wt('lib/actions/settlements.ts')
check('ancillary has exactly three call sites',anc.count('recordEvidenceReference(db')==3)
check('settlements has one call site',stl.count('recordEvidenceReference(db')>=1)
art=text(COMMIT,ARTIFACT)
check('artifact makes the false ONLY claim','call sites exist only in' in art and 'datatruck' not in art.lower())
md=text(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
rowline=[l for l in md.split('\n') if l.startswith('| Shared typed evidence')]
check('exactly one shared-typed-evidence supporting row',len(rowline)==1)
check('row omits datatruck adoption entirely','datatruck' not in rowline[0].lower() and 'integrations' not in rowline[0].lower())
check('row migration-mechanics needles accurate',all(x in rowline[0] for x in [
 'migration `0144`','revision-scoped uniqueness','append-only triggers','0145','0147`/`0148','0151','0152','0153`/`0154']))
# validation evidence truthfulness
tst=wt('tests/unit/evidence-approval-primitives.test.ts')
check('test file exists with pinned coverage areas',all(x in tst for x in ['retry','contractor','approval']))
head_md=text('origin/devin/phase11-ancillary-election-consent','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
head_row=[l for l in head_md.split('\n') if l.startswith('| Shared typed evidence')]
check('row unchanged at integration head',len(head_row)==1 and head_row[0]==rowline[0])
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['typed-evidence-control-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
