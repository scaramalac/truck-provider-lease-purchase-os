#!/usr/bin/env python3
"""Compact Compliance canon probe for the batch-3 documentation semantics repairs:
manual execution method scope (P11-025), synthetic demonstration scope (P11-034, superseded),
embedded signing mode (P11-013), performance scorecard integration (P11-029), amendments/version control (P11-026)."""
from pathlib import Path
import csv, hashlib, io, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'docs-semantics-batch3-canon-probe.txt'
COMMITS={
 'P11-025':('490192a33dbd97faee203ec9ba27730a06d85a0e','a299ce20baf9b9ae8c0bdc18436f6995ab54f10a','docs(technical-writer): correct manual execution method scope semantics','manual-execution-method-scope-semantics-repair-2026-12-18.md',('28a1b968dfc7135547017633462ea7ada4eee3b07384831972ddb701a974f562',34120),('873d546aa4ad486bce2214bdc3e682e6f34a1b0527ff9285a85cbd80783a4749',146313),('5f976bf5c15304f178cd71c82f15793961dde83ca441885c15d54bb6eba40781',6366)),
 'P11-034':('5dca2278fee22540c736cb4ffdbb03a20409dc77','205bd6b5b34cf04d77690e4be2d10608a575fe94','docs(technical-writer): correct synthetic demonstration scope semantics','synthetic-demonstration-transactions-semantics-repair-2026-12-18.md',('92a534f08594ff104bb87a0679c1826974979dcfcf85048d1b3fbd96892002bb',32974),('7af44cc54c2a00472c40d9fe6c54202bfdd9a1609214fc67d2c2ca2b33e85f02',144619),('03362555952956201655e067b3bedd61552922d07d1d1c959653f90bc70c6a0d',7581)),
 'P11-013':('73dea675dae96039c81e909a80f6a1eb8a8765fe','a6dbe62f49ae6832ac6a512b6acde65022c77321','docs(technical-writer): correct embedded signing mode semantics','embedded-remote-mobile-signing-semantics-repair-2026-12-18.md',('b34894494f7cbe30546d44814c241c46f4c86369bfa8ab212dedf1fff2636dea',30627),('7c36df503ee08a9681f156cb0acfce5e74c4d8bb687e980d39826bdc8f26ccd8',140687),('04051612057412cb4216d4b357d2c33932958a372764646756b06ba7c33813de',6989)),
 'P11-029':('60b694459ae1305142a257483eee764209d1f03e','e3b75aa300ac8e90b7fecdac6229a7f1c936dd00','docs(technical-writer): correct performance scorecard boundary semantics','performance-scorecard-integration-semantics-repair-2026-12-18.md',('0712d29132b4d39ef997a12548bcf84959642db0e24512de42ae892c06807de2',43540),('ebe2ab096e3578ac3c4db133b602c369e47ef76e8ad0b4a1eb986530db912ac1',159706),('53796669e422a902afe3649c8e03b4f6cf177fd33425165ae1506613ae2e2689',9191)),
 'P11-026':('94a6c465c9e4870a321e8b26b7f1623b6d6d0c66','2b888fd27a813ce1f9ada9a832d2e394bdf4d3fe','docs(technical-writer): correct amendment version-control semantics','amendments-version-control-semantics-repair-2026-12-18.md',('d50f8a7265aa16c7cfaa41eada93958fd402281100f0b669d914055388743441',37872),('a3aa0f759f02f9cd58fa3427896f33121e175e706460a4620f81ff1902909171',152169),('4eef10d7352cfd4edb9302f5183c2cd3f8ffc8b0f6b27c14ae9dc40b3dbc87b5',7276)),
}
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
def row(rev,rid): return next(r for r in rows(rev) if r['requirement_id']==rid)
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
for rid,(c,parent,subj,art,(mdsha,mdsz),(csvsha,csvsz),(artsha,artsz)) in COMMITS.items():
 ident=git(['show','-s','--format=%H%n%P%n%s',c]).stdout.decode().splitlines()
 check(f'{rid} commit identity exact',ident==[c,parent,subj])
 changed=git(['diff-tree','--no-commit-id','--name-only','-r',c]).stdout.decode().splitlines()
 check(f'{rid} commit exact path set',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv','lane-evidence/technical-writer/'+art])
 check(f'{rid} commit no controlled surface',not any(p.startswith(controlled) for p in changed))
 for key,p,sha,sz in [('md','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',mdsha,mdsz),('csv','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',csvsha,csvsz),('art','lane-evidence/technical-writer/'+art,artsha,artsz)]:
  b=canon(blob(c,p)); check(f'{rid} {key} canonical identity exact',hashlib.sha256(b).hexdigest()==sha and len(b)==sz)
 check(f'{rid} matrix md LF-only / csv CRLF',b'\r' not in blob(c,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md') and blob(c,'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv').count(b'\r\n')==176)
check('all five commits ancestors of integration head',all(git(['merge-base','--is-ancestor',v[0],'origin/devin/phase11-ancillary-election-consent'],check=False).returncode==0 for v in COMMITS.values()))
head_rows=rows('origin/devin/phase11-ancillary-election-consent')
for rid in ['P11-025','P11-013','P11-029','P11-026']:
 check(f'{rid} row unchanged at integration head',row(COMMITS[rid][0],rid)==next(r for r in head_rows if r['requirement_id']==rid))
check('P11-034 row superseded at integration head by precision repair',row(COMMITS['P11-034'][0],'P11-034')!=next(r for r in head_rows if r['requirement_id']=='P11-034'))
r25=row(COMMITS['P11-025'][0],'P11-025')
contains('P11-025 row needles exact',r25['implementation_location']+'\n'+r25['verification_evidence']+'\n'+r25['remaining_defects'],[
 'legal.signature.manage','recordManualExecution','pending-review','awaiting_wet_signature','awaiting_notarization','awaiting_provider_verification','immutable',
 'notarized` and `government_form` are only method labels','no notary/seal/jurisdiction evidence','wet','rejection'])
check('P11-025 classification exact',r25['phase12_classification']=='Partially implemented' and r25['release_candidate_blocker']=='yes')
r34=row(COMMITS['P11-034'][0],'P11-034')
contains('P11-034 scope-repair row needles exact',r34['implementation_location']+'\n'+r34['verification_evidence'],[
 'spanning all four program codes','contractInstanceId: null','checklist fact variations','B_STANDARD accelerated lease-purchase TP-LP-001','walk-away financing structure'])
check('P11-034 scope row classification exact',r34['phase12_classification']=='Partially implemented' and r34['release_candidate_blocker']=='yes')
r13=row(COMMITS['P11-013'][0],'P11-013')
contains('P11-013 row needles exact',r13['implementation_location']+'\n'+r13['verification_evidence']+'\n'+r13['remaining_defects'],[
 '/portal/agreements/sign/[sessionId]','/legal-workflows/sign/[sessionId]',"signingMode='embedded'",'mobile-first','no separate provider mobile channel exists','remote notification/delivery','mobile-width sig'])
check('P11-013 classification exact',r13['phase12_classification']=='Partially implemented')
r29=row(COMMITS['P11-029'][0],'P11-029')
contains('P11-029 row needles exact',r29['implementation_location']+'\n'+r29['verification_evidence']+'\n'+r29['remaining_defects'],[
 'production_authorized','driverStructure',"status <> 'inactive'",'provenance-only and unused by applicability rules','no repository-wide negative test','prohibited-use rules are visible policy/explanation metadata','adverse'])
r26=row(COMMITS['P11-026'][0],'P11-026')
contains('P11-026 row needles exact',r26['implementation_location']+'\n'+r26['verification_evidence']+'\n'+r26['remaining_defects'],[
 '0029','0030','0140','superseded_at','signature_amendment_records','32 documents as superseding unversioned','snapshot','redline','no controlled operator workflow creates or supersedes','no controlled amendment/reissue workflow exists'])
# implementation source facts
act=wt('lib/actions/legal-workflow.ts')
contains('P11-025 action facts exact',act,["z.enum(['wet_signature','notarized','government_form'])","requirePermission('legal.signature.manage')"])
lc=wt('lib/legal-workflow/lifecycle-operations.ts')
contains('P11-025 lifecycle facts exact',lc,[
 "input.executionMethod === 'notarized' ? 'awaiting_notarization'","manual_execution_received_pending_review",'verifyManualExecution','immutable_executed=true'])
check('P11-025 no notarization_records anywhere',not subprocess.run(['grep','-rl','notarization_records','db/migrations','lib','app','tests'],cwd=ROOT,capture_output=True).stdout)
check('P11-025 migrations 0121/0124 hardening exist',(ROOT/'db/migrations/0121_manual_execution_independent_review.sql').exists() and (ROOT/'db/migrations/0124_manual_actor_and_invitation_status_hardening.sql').exists())
sig=wt('lib/legal-workflow/signature-service.ts'); prov=wt('lib/legal-workflow/signature-provider.ts')
contains('P11-013 signing mode facts exact',sig+'\n'+act,["signingMode: 'embedded' | 'remote'","provider: 'synthetic'","signingMode: 'embedded'",'embedded sessions are implemented only for the nonproduction synthetic provider'])
check('P11-013 both ceremony routes exist',(ROOT/'app/portal/agreements/sign/[sessionId]/page.tsx').exists() and (ROOT/'app/(authenticated)/legal-workflows/sign/[sessionId]/page.tsx').exists())
pg=wt('app/portal/agreements/sign/[sessionId]/page.tsx')
contains('P11-013 mobile-first label exact',pg,['mobile-first','not production execution, not provider evidence and not legal approval'])
e2e=wt('tests/e2e/phase12-functional-assurance.spec.ts')
import re as _re
v390=[e2e[m.start():m.start()+600] for m in _re.finditer(r'setViewportSize\(\{ width: 390',e2e)]
check('P11-013 390px viewport coverage is workflow detail not ceremony',len(v390)>=1 and all('sign/' not in seg for seg in v390) and any('/legal-workflows/' in seg for seg in v390))
fd=wt('lib/legal-workflow/fact-derivation.ts')
contains('P11-029 fact-derivation facts exact',fd,[
 "status <> 'inactive'","facts.driverStructure = Number(driverCount.rows[0]?.count ?? 0) > 1 ? 'multi_driver' : 'single_driver'",'performance_drivers'])
m98=wt('db/migrations/0098_performance_intelligence_foundation.sql')
contains('P11-029 migration 0098 facts exact',m98,["check (operational_activation_status <> 'production_authorized')",'prohibited_use_rules jsonb not null'])
gen=wt('lib/contracts/generation.ts')
contains('P11-026 generation snapshot facts exact',gen,['contract_template_version_snapshots','snapshot_html_sha256'])
import json as _json
inv=_json.load(open(ROOT/'legal-package/document-inventory.json'))
docs=inv['documents'] if isinstance(inv,dict) and 'documents' in inv else inv
sup=[d for d in docs if 'unversioned' in str(d.get('supersedes_version'))]
check('P11-026 exactly 32 superseding / 17 none-valued inventory entries',len(sup)==32 and len(docs)-len(sup)==17)
m111=wt('db/migrations/0111_signature_operations_foundation.sql')
check('P11-026 signature_amendment_records exists in schema but unused in app/lib','create table signature_amendment_records' in m111 and not subprocess.run(['grep','-l','signature_amendment_records','lib','app'],cwd=ROOT,capture_output=True).stdout)
check('P11-026 no contract_amendments table exists',not subprocess.run(['grep','-l','contract_amendments','db/migrations'],cwd=ROOT,capture_output=True).stdout)
check('P11-026 redlines directory exists',(ROOT/'legal-package/redlines').is_dir())
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['docs-semantics-batch3-review-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
