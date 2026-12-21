#!/usr/bin/env python3
"""Compact Compliance canon probe for the final restrictions documentation semantics repair."""
from pathlib import Path
import csv, hashlib, io, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'final-restrictions-docs-canon-probe.txt'
COMMIT='a695c2d020a4d131d49542429081b981fbde5348'
PARENT='2d6a9b3b855f90e3a999fbbf0d92ea0081a3d6b4'
ARTIFACT='lane-evidence/technical-writer/final-restrictions-semantics-repair-2026-12-18.md'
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
def row(rev): return next(r for r in rows(rev) if r['requirement_id']=='P11-037')
def counts(rev):
 rs=rows(rev); return (len(rs),sum(r['phase12_classification']=='Implemented but not independently verified' for r in rs),sum(r['phase12_classification']=='Partially implemented' for r in rs),sum(r['phase12_classification']=='Missing' for r in rs),sum(r['phase12_classification']=='Awaiting management approval' for r in rs))
ident=git(['show','-s','--format=%H%n%P%n%s',COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact',ident==[COMMIT,PARENT,'docs(technical-writer): correct final restrictions semantics'])
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',ARTIFACT])
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head',git(['merge-base','--is-ancestor',COMMIT,'HEAD'],check=False).returncode==0)
expected={
'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md':('68fa95e5c5c86a315362e7c12939c310f70f6dfb75f11bc50870aa0b42d12409',62089,66),
'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv':('39fad002e21b02453c7380988537bb7bc68fe429c38b592df3a568fb7fc18ded',183799,176),
ARTIFACT:('21c9ae488578eac1dc2992826e13f4b8747fd4860bbc3906efe372d015690562',5416,46)}
for p,(sha,size,lines) in expected.items():
 b=canon(blob(COMMIT,p)); check('exact canonical identity '+Path(p).name,hashlib.sha256(b).hexdigest()==sha and len(b)==size and b.count(b'\n')==lines)
mdraw=blob(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md'); csvraw=blob(COMMIT,'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'); artraw=blob(COMMIT,ARTIFACT)
check('committed Phase 11 blob LF-only',b'\r' not in mdraw)
check('committed artifact blob LF-only',b'\r' not in artraw)
check('committed Phase 12 CSV remains uniform CRLF',csvraw.count(b'\r\n')==176 and csvraw.count(b'\r')==176)
for label,raw in [('phase11',mdraw),('phase12',csvraw),('artifact',artraw)]: check(label+' valid UTF-8 without cp1252 bytes',raw.count(b'\x97')==0 and len(raw.decode('utf-8'))>0)
check('aggregate counts unchanged exact',counts(PARENT)==counts(COMMIT)==(175,84,54,5,1))
check('P11-037 row unchanged at reviewed head',row(COMMIT)==row('HEAD'))
check('no controlled implementation drift since reviewed commit',git(['diff','--name-only',COMMIT+'..HEAD','--','app','lib','db','tests','scripts','legal-package','docs/evidence']).stdout==b'')
numstat=git(['diff','--numstat',PARENT,COMMIT,'--','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv']).stdout.decode().splitlines()
check('diff confined to one row in each matrix',numstat==['1\t1\tdocs/PHASE11_REQUIREMENTS_TRACEABILITY.md','1\t1\tdocs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'])
r=row(COMMIT)
check('row classification posture exact',r['phase12_classification']=='Implemented but not independently verified' and r['release_candidate_blocker']=='no' and r['required_management_approval']=='yes')
contains('row implementation needles exact',r['implementation_location'],[
 'launch-gate/legal hard-block machinery (migrations `0007`-`0009`, `0106`, `0114`)','mock-only capabilities without production activation or write-back and fail closed outside synthetic development use',
 'migration `0225` SECURITY DEFINER `auth_assert_production_isolation`','`@example.invalid` email or `synthetic` full-name prefix','runs at login and session establishment and is registered as a server startup dependency','preview-demo MFA bypass throws in production',
 'Reset paths fail closed by absent delivery channel rather than explicit guard','reset URLs are exposed only outside production','production email delivery is unconfigured','public reset request is a non-creating no-op',
 'clearly synthetic names/emails/identifiers','`docs/PRODUCTION_READINESS.md` prohibits real enrollment, execution, financial movement, title transfer, filing, and production write-back',
 'no comprehensive technical data-classification control can detect or prevent it'])
check('row associated_tests exact eight-file inventory',r['associated_tests']=='tests/unit/scrub-inventory-scan.test.ts; tests/unit/auth-production-isolation.test.ts; tests/unit/auth-control-plane-foundation.test.ts; tests/unit/database-foundation.test.ts; tests/unit/legal-execution-gates.test.ts; tests/unit/integration-provider-contracts.test.ts; tests/unit/nonproduction-fixture-db.test.ts; tests/e2e/uat.spec.ts')
check('row associated_tests is not union-merged verification narrative','covers' not in r['associated_tests'] and 'verify' not in r['associated_tests'])
contains('row verification negative-space needles exact',r['verification_evidence'],[
 'No committed evidence shows comprehensive real-world data-entry prevention or technical data-classification enforcement','isolation-probe positive/negative controls','credential-source instructions and the absence of secret leakage'])
contains('row status/defects preserve partial-control boundary',r['current_status']+'\n'+r['remaining_defects'],[
 'policy plus partial technical controls, not comprehensive enforcement','not comprehensively enforced by technical data-classification controls'])
mig=wt('db/migrations/0225_auth_control_plane_foundation.sql')
contains('migration 0225 attestation exact shape',mig,[
 'create or replace function auth_assert_production_isolation()','security definer',"users.status='active'","users.email ilike '%@example.invalid'","lower(users.full_name) like 'synthetic %'",'production authentication isolation check failed'])
pi=wt('lib/auth/production-isolation.ts')
contains('production-isolation module exact shape',pi,[
 "env.APP_ENV !== 'production'",'production authentication fail-closed: preview demo MFA bypass is enabled','select auth_assert_production_isolation()','PREVIEW_DEMO_OWNER_EMAIL'])
check('assertion invoked at login',"await assertProductionAuthenticationIsolation()" in wt('lib/actions/auth.ts'))
check('assertion invoked at session establishment',"await assertProductionAuthenticationIsolation()" in wt('lib/auth/session.ts'))
check('startup dependency registration in instrumentation.ts','assertProductionAuthenticationIsolation' in wt('instrumentation.ts'))
adm=wt('lib/actions/admin-users.ts')
contains('admin reset surface exact shape',adm,[
 "getEnv().APP_ENV !== 'production'",'Production email delivery is not configured.','resetUrl','requestPublicPasswordResetAction','must not create or revoke tokens until authenticated email delivery exists'])
uat=wt('app/(authenticated)/uat/page.tsx')
contains('uat surface synthetic-fixture facts exact',uat,['syntheticExample','No real contractor enrollment is authorized','UAT Synthetic Carrier 101 LLC','example.invalid'])
pr=wt('docs/PRODUCTION_READINESS.md')
contains('production readiness prohibition exact',pr,['No real contractor enrollment, contract execution, financial movement, title transfer, filing, permit issuance, insurance purchase, or production Datatruck write-back is authorized'])
scrub=wt('tests/unit/scrub-inventory-scan.test.ts'); acpf=wt('tests/unit/auth-control-plane-foundation.test.ts'); nfdb=wt('tests/unit/nonproduction-fixture-db.test.ts'); uspec=wt('tests/e2e/uat.spec.ts')
contains('scrub/auth-control-plane/fixture-db/uat test facts exact',scrub+'\n'+acpf+'\n'+nfdb+'\n'+uspec,[
 'rejects production use','rejects migration credentials that reuse any configured runtime database role','SEED_OWNER_PASSWORD','/tmp/lpos-test-owner-password'])
check('isolation-probe positive/negative controls exist in auth-control-plane tests','example.invalid' in acpf)
check('no comprehensive data-classification enforcement implementation surface',not any((ROOT/p).exists() for p in [Path('lib/data-classification.ts'),Path('lib/security/data-classification.ts')]))
a=text(COMMIT,ARTIFACT)
contains('artifact self-description needles exact',a,[
 'Final Restrictions Semantics Repair','Implemented but not independently verified','fail closed by absent delivery channel','union-merge artifact','eight-file test inventory','no comprehensive technical data-classification control'])
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['final-restrictions-docs-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
