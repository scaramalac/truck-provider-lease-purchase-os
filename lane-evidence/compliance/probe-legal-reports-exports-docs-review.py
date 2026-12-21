#!/usr/bin/env python3
"""Compact Compliance canon probe for the legal reports/exports documentation semantics repair."""
from pathlib import Path
import csv, hashlib, io, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'legal-reports-exports-docs-canon-probe.txt'
COMMIT='1492b73a2a85d980cae8e16fadef8ff71dfd981c'
PARENT='615d00f9a6795c35b167388766e6daf065ed44d6'
ARTIFACT='lane-evidence/technical-writer/legal-reports-exports-semantics-repair-2026-12-18.md'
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
def row(rev): return next(r for r in rows(rev) if r['requirement_id']=='P11-036')
def counts(rev):
 rs=rows(rev); return (len(rs),sum(r['phase12_classification']=='Implemented but not independently verified' for r in rs),sum(r['phase12_classification']=='Partially implemented' for r in rs),sum(r['phase12_classification']=='Missing' for r in rs),sum(r['phase12_classification']=='Awaiting management approval' for r in rs))
ident=git(['show','-s','--format=%H%n%P%n%s',COMMIT]).stdout.decode().splitlines()
check('reviewed commit identity exact',ident==[COMMIT,PARENT,'docs(technical-writer): correct legal reports/exports semantics'])
changed=git(['diff-tree','--no-commit-id','--name-only','-r',COMMIT]).stdout.decode().splitlines()
check('commit changed exact documentation/evidence path set',changed==['docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',ARTIFACT])
controlled=('app/','lib/','db/','tests/','scripts/','legal-package/','docs/evidence/')
check('commit touched no controlled product/legal implementation surface',not any(p.startswith(controlled) for p in changed))
check('reviewed commit is ancestor of integration head',git(['merge-base','--is-ancestor',COMMIT,'HEAD'],check=False).returncode==0)
expected={
'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md':('706db014d9a67345a1a5fbe61a98b043df5d8a2ab0d223b2359329dc1a4cedd2',60246,66),
'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv':('77514c17465b66ed69c39b42b31a4fd7e908c71534133c76ce18ce350746a099',181744,176),
ARTIFACT:('cc924d85d9549f25af6ca1273ad6c17849ac59107ceb2bc246550f36972d9a71',4832,41)}
for p,(sha,size,lines) in expected.items():
 b=canon(blob(COMMIT,p)); check('exact canonical identity '+Path(p).name,hashlib.sha256(b).hexdigest()==sha and len(b)==size and b.count(b'\n')==lines)
mdraw=blob(COMMIT,'docs/PHASE11_REQUIREMENTS_TRACEABILITY.md'); csvraw=blob(COMMIT,'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'); artraw=blob(COMMIT,ARTIFACT)
check('committed Phase 11 blob LF-only',b'\r' not in mdraw)
check('committed artifact blob LF-only',b'\r' not in artraw)
check('committed Phase 12 CSV remains uniform CRLF',csvraw.count(b'\r\n')==176 and csvraw.count(b'\r')==176)
for label,raw in [('phase11',mdraw),('phase12',csvraw),('artifact',artraw)]: check(label+' valid UTF-8 without cp1252 bytes',raw.count(b'\x97')==0 and len(raw.decode('utf-8'))>0)
check('aggregate counts unchanged exact',counts(PARENT)==counts(COMMIT)==(175,84,54,5,1))
check('P11-036 row unchanged at reviewed head',row(COMMIT)==row('HEAD'))
check('no controlled implementation drift since reviewed commit',git(['diff','--name-only',COMMIT+'..HEAD','--','app','lib','db','tests','scripts','legal-package','docs/evidence']).stdout==b'')
numstat=git(['diff','--numstat',PARENT,COMMIT,'--','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md','docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv']).stdout.decode().splitlines()
check('diff confined to one row in each matrix',numstat==['1\t1\tdocs/PHASE11_REQUIREMENTS_TRACEABILITY.md','1\t1\tdocs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'])
r=row(COMMIT)
check('row classification posture exact',r['phase12_classification']=='Partially implemented' and r['release_candidate_blocker']=='yes' and r['required_management_approval']=='yes')
contains('row implementation needles exact',r['implementation_location'],[
 'both `legal.evidence.read` and `reports.export_scoped` management checks','migration `0237` SECURITY DEFINER actor-pinned rate-count function','runs before byte generation',
 'exact-byte SHA-256 content-hash evidence','Audit rows cover only `legal_workflow_events`','newest 5000 rows, 1000-character payload excerpts','fixed synthetic-nonproduction boundary column',
 'first 32 rows and first 7 fields','explicit truncation notice and a 2-megabyte output safety limit','CSV formula neutralization','attachment disposition with `private,no-store` and `nosniff` headers'])
check('row associated_tests exact six-file inventory',r['associated_tests']=='tests/unit/legal-reports.test.ts; tests/unit/export-governance.test.ts; tests/unit/export-governance-wiring.test.ts; tests/unit/controlled-export-rate-count.test.ts; tests/unit/secdef-controlled-export-rate-count.test.ts; tests/e2e/legal-workflows.spec.ts')
check('row associated_tests is not union-merged verification narrative','verify' not in r['associated_tests'] and 'covers' not in r['associated_tests'])
contains('row verification negative-space needles exact',r['verification_evidence'],[
 'No committed test proves route-level unauthenticated/permission denial','audit-export completeness beyond the bounded event-table slice','PDF completeness','simultaneous-request rate-count behavior'])
contains('row status/defects preserve bounded-export boundary',r['current_status']+'\n'+r['remaining_defects'],[
 'bounded legal-workflow-event excerpt rather than complete audit evidence','PDF is summary-only','deadline/completeness exports remain missing','simultaneous requests can both pass pre-generation rate counting',
 'Deadline and completeness evidence exports remain missing','row/payload limits','row/field-truncated summaries'])
check('row database dependencies exact',r['database_dependencies']=='0106-0110 legal workflow/reporting schema; 0237 controlled-export rate-count definer; 0036 contractor audit-insert parity')
route=wt('app/api/legal-workflows/[report]/[format]/route.ts')
contains('route exact shape verified',route,[
 "z.enum(['inventory','dependency_matrix','readiness','audit'])","z.enum(['csv','xlsx','pdf'])","await requireManagementContext('legal.evidence.read')","await requireManagementContext('reports.export_scoped')",
 'enforceControlledExportGuard','guard runs before byte generation','artifact hash binds','recordExportEvidence','fingerprintExportContent',"'cache-control': 'private,no-store'",'x-content-type-options','attachment; filename='])
check('route is 47 lines as artifact states',len(route.splitlines())==47)
check('route guard precedes generation and generation precedes evidence',route.index('const guard = await enforceControlledExportGuard')<route.index('if (format ===') and route.index('if (format ===')<route.index('await recordExportEvidence'))
rep=wt('lib/legal-workflow/reports.ts')
contains('reports module exact shape verified',rep,[
 'left(e.event_payload::text,1000)','from legal_workflow_events e','order by e.created_at desc,e.id desc limit 5000',
 "'synthetic nonproduction audit export; event presence does not prove legal approval' boundary",'rows.slice(0, 32)','keys.slice(0, 7)','2 * 1024 * 1024',
 'Additional rows omitted from PDF summary; use CSV/XLSX for the complete export','sharedCsvEscape'])
gov=wt('lib/export-governance.ts')
contains('export governance exact shape verified',gov,[
 'controlled_export_rate_count_scoped','migration 0237','only successful exports count against rate limits','simultaneous requests can both pass the guard'])
mig=wt('db/migrations/0237_controlled_export_rate_count_scoped.sql')
contains('migration 0237 exact definer shape verified',mig,[
 'security definer','controlled_export_rate_count_scoped','runtime_actor_role_policy',"lane='request_runtime'",'registered management or contractor request-runtime credential','set search_path = pg_catalog, public'])
check('migration 0036 contractor audit-insert parity exists',(ROOT/'db/migrations/0036_contractor_audit_insert.sql').exists())
lr=wt('tests/unit/legal-reports.test.ts')
contains('legal-reports test facts exact',lr,[
 'exports complete inventory and dependency rows with nonapproval boundaries','exports readiness and audit rows without silently omitting blocked states','serializes CSV safely and produces valid XLSX/PDF artifacts'])
eg=wt('tests/unit/export-governance.test.ts')
contains('export-governance test facts exact',eg,[
 'content fingerprints are sha256 of the exact exported bytes','contractors are forbidden organization-grain exports in every configuration','row scope caps bind per role and grain with exact boundaries',
 'rate limits bind at the role threshold with exact boundaries','non-integer or negative row counts fail closed','grain and scope guard evaluation precedes rate evaluation so capability violations are never masked'])
ew=wt('tests/unit/export-governance-wiring.test.ts')
contains('export-governance-wiring test facts exact',ew,[
 'guard evaluation is ordered before evidence recording in every controlled route','guard rejection returns before evidence can be recorded in every controlled route','guard evaluation is ordered before artifact byte generation in every controlled route','vacuity control'])
rc=wt('tests/unit/controlled-export-rate-count.test.ts'); sd=wt('tests/unit/secdef-controlled-export-rate-count.test.ts')
contains('rate-count definer test facts exact',rc+'\n'+sd,['pg_temp','lane'])
e2e=wt('tests/e2e/legal-workflows.spec.ts')
contains('e2e download test facts exact',e2e,[
 '/api/legal-workflows/inventory/csv?purpose=browser%20validation',"expect(inventoryCsv.status()).toBe(200)","legal_inventory.csv_exported","'/api/legal-workflows/readiness/xlsx'","expect(readinessXlsx.status()).toBe(200)"])
alltests='\n'.join([lr,eg,ew,rc,sd,e2e])
check('no route-level unauthenticated or permission-denial test exists',not any(x in alltests for x in ['unauthenticated','permission denial','permission-denial','401','denied at the route']))
check('no simultaneous-request rate-count test exists','simultaneous' not in alltests.lower() or 'can both pass' in alltests.lower())
a=text(COMMIT,ARTIFACT)
contains('artifact self-description needles exact',a,[
 'Legal Reports/Exports Semantics Repair','Partially implemented','controlled-export guard runs before byte generation','left(event_payload::text,1000)','limit 5000','controlled_export_rate_count_scoped','simultaneous','No route-level unauthenticated/permission-denial test exists'])
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['legal-reports-exports-docs-review-probe','commit='+COMMIT]+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
