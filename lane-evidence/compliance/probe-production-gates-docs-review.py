#!/usr/bin/env python3
"""Compact Compliance canon probe for the production-approval-gates documentation semantics repair."""
from pathlib import Path
import csv, hashlib, io, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'production-gates-docs-canon-probe.txt'
COMMIT='3763e460ea3570e06eb71887c8a754fc2230dfe6'
PARENT='18e632b8c9d6455dd646f379631e3f203821afec'
ARTIFACT='lane-evidence/technical-writer/production-approval-gates-semantics-repair-2026-12-18.md'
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
def contains(n,h,needles): check(n,all(x in h for x in needles))
def rows(rev): return list(csv.DictReader(io.StringIO(text(rev,'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'))))
def row(rev): return next(r for r in rows(rev) if r['requirement_id']=='P11-035')
def counts(rev):
 rs=rows(rev); return (len(rs),sum(r['phase12_classification']=='Implemented but not independently verified' for r in rs),sum(r['phase12_classification']=='Partially implemented' for r in rs),sum(r['phase12_classification']=='Missing' for r in rs),sum(r['phase12_classification']=='Awaiting management approval' for r in rs))
ident=git(['show','-s','--format=%H%n%P%n%s',COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact',ident==[COMMIT,PARENT,'docs(technical-writer): correct production approval gate semantics'])
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',ARTIFACT])
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head',git(['merge-base','--is-ancestor',COMMIT,'HEAD'],check=False).returncode==0)
expected={
'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md':('f79b25a67935a94c130f8b5b5e82b9b4bc01d9b3510e7227e66f1c28a3c498b0',59544,66),
'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv':('76b01481196f24e28553929685c7428db52601b1486bca4aa70bb5ccd991b3f4',181359,176),
ARTIFACT:('e68645a7828bee51d1d66acd26eb1c507bc40295ee711b7fed4976a2544a5396',5606,45)}
for p,(sha,size,lines) in expected.items():
 b=canon(blob(COMMIT,p)); check('exact canonical identity '+Path(p).name,hashlib.sha256(b).hexdigest()==sha and len(b)==size and b.count(b'\n')==lines)
mdraw=blob(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md'); csvraw=blob(COMMIT,'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'); artraw=blob(COMMIT,ARTIFACT)
check('committed Phase 11 blob LF-only',b'\r' not in mdraw)
check('committed artifact blob LF-only',b'\r' not in artraw)
check('committed Phase 12 CSV remains uniform CRLF',csvraw.count(b'\r\n')==176 and csvraw.count(b'\r')==176)
for label,raw in [('phase11',mdraw),('phase12',csvraw),('artifact',artraw)]: check(label+' valid UTF-8 without cp1252/replacement corruption',raw.count(b'\x97')==0 and '\ufffd'.encode() not in raw and len(raw.decode('utf-8'))>0)
check('aggregate counts unchanged exact',counts(PARENT)==counts(COMMIT)==(175,84,54,5,1))
check('P11-035 row unchanged at reviewed head',row(COMMIT)==row('HEAD'))
check('no controlled implementation drift since reviewed commit',git(['diff','--name-only',COMMIT+'..HEAD','--','app','lib','db','tests','scripts','legal-package','docs/evidence']).stdout==b'')
numstat=git(['diff','--numstat',PARENT,COMMIT,'--','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv']).stdout.decode().splitlines()
check('diff confined to one row in each matrix',numstat==['1\t1\tdocs/PHASE11_REQUIREMENTS_TRACEABILITY.md','1\t1\tdocs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'])
r=row(COMMIT)
check('row classification and approval posture exact',r['phase12_classification']=='Awaiting management approval' and r['release_candidate_blocker']=='no' and r['required_management_approval']=='yes')
contains('row implementation hard-block and gate inventory needles',r['implementation_location'],[
 "operational_activation_status <> 'production_authorized'",'activation_blocked = true','cannot be unlocked by artifacts alone without a schema migration',
 'migrations `0007`-`0009`, `0038`, `0067`','contract execution, contractor enrollment, escrow contributions/disbursements, bank/purchase payments, settlement posting, title transfer, and purchase-schedule activation',
 'migration `0114` additionally gates equipment assignment, settlement deduction lines, and ancillary charge activation',
 'production enrollment requires approved legal/financial/technical/business artifacts','evidence document or artifact hash','uploader/approver separation of duties','unexpired status',
 '/compliance` exposes permission-separated domain approval actions','exact-retry idempotency','production consequential actions remain disabled','no artifact-backed production-provider activation or production-deployment activation implementation exists'])
contains('row evidence preserves negative/no-positive boundary',r['verification_evidence'],[
 'tests/unit/database-foundation.test.ts','denial of non-synthetic contractor activation, contract execution, settlement posting, and escrow movement','rejection of single-domain settlement approval',
 'tests/unit/auth-production-isolation.test.ts','synthetic authentication fail-closed behavior in production','tests/unit/integration-provider-contracts.test.ts','mock-only/no-writeback provider capabilities','fail-closed behavior outside synthetic development use',
 'tests/unit/lifecycle-state-idempotency.test.ts','exact-retry deduplication and monotonic gate status','No positive test proves that artifact-complete multi-domain approval unlocks','no provider/security-specific approval-artifact path or end-to-end artifact-complete activation evidence exists'])
contains('row status/defects preserve approval-pending boundary',r['current_status']+'\n'+r['remaining_defects'],['database-hard-disabled rather than artifact-unlockable','no positive artifact-complete unlock is evidenced','required counsel/management/security/provider approval artifacts remain pending','financial/technical/business approval artifacts remain pending','no positive artifact-complete activation test exists'])
m106=wt('db/migrations/0106_legal_workflow_foundation.sql')
contains('migration 0106 exact legal production hard blocks',m106,[
 "operational_activation_status text not null default 'blocked_not_approved'","check (operational_activation_status <> 'production_authorized')",'activation_blocked boolean not null default true','check (activation_blocked = true)'])
later='\n'.join((ROOT/'db/migrations').glob('*.sql') and [p.read_text(encoding='utf-8') for p in sorted((ROOT/'db/migrations').glob('*.sql')) if p.name>'0106_legal_workflow_foundation.sql'])
check('no later migration drops legal production hard checks','production_authorized' not in later.replace('0098_performance_intelligence_foundation.sql','') or ('check (operational_activation_status <> \'production_authorized\')' in later))
check('no later migration sets legal activation unblocked','activation_blocked = false' not in later and 'activation_blocked=false' not in later)
m9=wt('db/migrations/0009_multi_domain_launch_approvals.sql')
contains('migration 0009 exact domain arrays',m9,[
 "when 'contract_execution' then array['legal','business']","when 'settlement_posting' then array['financial','business']","when 'escrow_contributions' then array['legal','financial']","when 'escrow_disbursements' then array['financial','business']","when 'bank_payments' then array['financial','technical']","when 'title_transfer' then array['legal','financial']","when 'production_enrollment' then array['legal','financial','technical','business']"])
contains('migration 0009 approval evidence/unexpired/separation logic',m9,[
 "lga.status = 'approved'","(lga.expires_at is null or lga.expires_at > now())","(lga.evidence_document_id is not null or lga.artifact_hash is not null)",'separation of duties violation: evidence uploader cannot approve the same launch gate evidence'])
m7=wt('db/migrations/0007_production_activation_gates.sql')
contains('migration 0007 non-synthetic consequential gates exact',m7,[
 "NEW.status = 'active' and NEW.synthetic = false","production_enrollment","NEW.transaction_type in ('contribution','deposit')","escrow_contributions","NEW.transaction_type in ('authorized_deduction','maintenance_disbursement','refund','withdrawal')","escrow_disbursements","bank_payments"])
m8=wt('db/migrations/0008_evidence_backed_gate_checks.sql')
contains('migration 0008 contract/settlement gate exact',m8,[
 "NEW.status = 'executed' and NEW.synthetic = false",'counsel_approval_reference is null or NEW.executable = false','contract_execution',"NEW.status = 'posted' and NEW.synthetic = false",'settlement_posting'])
m38=wt('db/migrations/0038_purchase_title_launch_gates.sql'); m67=wt('db/migrations/0067_synthetic_purchase_activation_controls.sql')
contains('purchase/title activation gates exact',m38+'\n'+m67,[
 'enforce_purchase_schedule_activation_gate','transaction characterization requires counsel approval',"launch_gate_approved(NEW.organization_id, 'contract_execution')",'enforce_title_transfer_gate',"launch_gate_approved(NEW.organization_id, 'title_transfer')",'production purchase schedule activation blocked by contract execution launch gate'])
m114=wt('db/migrations/0114_legal_execution_operational_gates.sql')
contains('migration 0114 legal execution operational gate coverage exact',m114,[
 'legal_stage_execution_complete','enforce_equipment_assignment_legal_gate','equipment activation blocked until binding and delivery/possession legal documents are verified','settlement deduction blocked until executed legal deduction authority is verified','ancillary charge authorization blocked until executed optional-service legal authorization is verified'])
act=wt('lib/actions/launch-gates.ts')
contains('launch-gate action evidence/separation/idempotency facts exact',act,[
 "business: 'launch_gate.approve_business'","financial: 'launch_gate.approve_financial'","legal: 'launch_gate.approve_legal'","technical: 'launch_gate.approve_technical'",
 "if (!evidenceDocumentId) throw new Error('Evidence document is required')",'evidence.rows[0].sha256 !== artifactHash.toLowerCase()',
 "'/compliance?error=indiana-relocation-not-used-illinois-permanent'","launch_gate_approved($1,$2) approved","exactRetry","'/compliance?error=duplicate-launch-gate-approval'","'launch_gate.approval_submitted'"])
page=wt('app/(authenticated)/compliance/page.tsx')
contains('compliance surface facts exact',page,[
 "Production consequential actions remain disabled","gate.code !== 'indiana_relocation_activation'",'Evidence-backed launch-gate approval recorded'])
dbt=wt('tests/unit/database-foundation.test.ts')
contains('database-foundation negative-gate test facts exact',dbt,[
 'blocks production settlement posting without launch-gate approval','blocks production contract execution without counsel approval and launch-gate evidence',
 'blocks production contractor activation and escrow movement without evidence-backed launch gates','does not unlock settlement posting from only one required approval domain',
 "'financial','approved'",'/blocked by launch gate/'])
auth=wt('tests/unit/auth-production-isolation.test.ts')
contains('auth production isolation test facts exact',auth,[
 'rejects inherited preview exceptions and synthetic seed users in production',"process.env.APP_ENV = 'production'",'/production authentication isolation check failed/'])
prov=wt('tests/unit/integration-provider-contracts.test.ts')
contains('provider mock-only fail-closed test facts exact',prov,[
 'declares mock-only capabilities without production activation or writeback','adapter.capabilities.mockOnly).toBe(true)','adapter.capabilities.productionActivated).toBe(false)','adapter.capabilities.productionWritebackEnabled).toBe(false)',
 'fails closed outside synthetic development use',"environment: 'production'",'(await adapter.health(\'production\')).status).toBe(\'disabled\')'])
life=wt('tests/unit/lifecycle-state-idempotency.test.ts')
contains('lifecycle launch-gate idempotency test facts exact',life,[
 'deduplicates exact double-submit approval identity and keeps gate status monotonic','duplicate active launch gate approval identity','launch_gate.approval_submitted'])
mp=wt('lib/integrations/mock-providers.ts')
contains('mock provider source fail-closed facts',mp,['mockOnly','productionActivated','productionWritebackEnabled'])
check('no positive artifact-complete multi-domain unlock test exists',not any(('unlock' in t.lower() and 'artifact' in t.lower() and 'multi' in t.lower() and 'approve' in t.lower()) for t in [dbt,auth,prov,life]))
check('no production deployment/provider activation implementation surface',not any(x in mp for x in ['productionActivated: true','productionWritebackEnabled: true','mockOnly: false']))
a=text(COMMIT,ARTIFACT)
contains('artifact self-description needles exact',a,[
 'Production Approval Gates','Awaiting management approval','evidence document or artifact hash','separation of duties','single-domain insufficiency','No positive artifact-complete multi-domain unlock test exists','Production consequential actions remain disabled'])
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['production-gates-docs-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
