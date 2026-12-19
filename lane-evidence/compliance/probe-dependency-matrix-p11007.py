#!/usr/bin/env python3
"""Positive probe for the P11-007 document dependency matrix dedup review."""
import json,csv,re,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

# 1. migration 0106 schema constraints
mig=Path('db/migrations/0106_legal_workflow_foundation.sql').read_text(encoding='utf-8')
ck('composite uniqueness','unique (organization_id, manifest_entry_id, depends_on_manifest_entry_id, dependency_type)' in mig)
ck('self-reference prohibition check','check (manifest_entry_id is distinct from depends_on_manifest_entry_id)' in mig)
ck('either/or inclusive-or check','check (depends_on_manifest_entry_id is not null or external_reference is not null)' in mig)
ck('blocking effect default',"blocking_effect text not null default 'execution_blocked_until_dependency_complete'" in mig)

# 2. persistence mechanics
pers=Path('lib/legal-workflow/persistence.ts').read_text(encoding='utf-8')
ck('insert into dependency_rules','insert into legal_document_dependency_rules' in pers)
ck('idempotent on conflict do nothing','on conflict(organization_id,manifest_entry_id,depends_on_manifest_entry_id,dependency_type) do nothing' in pers)
ck('skip null/unresolvable referenced','if (!dependency.referencedDocumentId || !documentById.has(dependency.referencedDocumentId)) continue;' in pers)
ck('blocking effect persisted literal',"'execution_blocked_until_dependency_complete'" in pers)

# 3. manifest quantification
m=json.loads(Path('legal-package/phase11-legal-document-manifest.json').read_text(encoding='utf-8'))
docs=m.get('documents',[])
total=0;types=set();bad=0
ids={d.get('documentId') for d in docs}
for d in docs:
    for dep in d.get('dependencies',[]):
        total+=1;types.add(dep.get('dependencyType'))
        rid=dep.get('referencedDocumentId')
        if not rid or rid not in ids: bad+=1
ck('exactly 82 manifest dependencies',total==82,f'actual {total}')
ck('uniformly cross_reference',types=={'cross_reference'},str(types))
ck('zero null/unresolvable deps',bad==0,f'bad {bad}')

# 4. report surface
rep=Path('lib/legal-workflow/reports.ts').read_text(encoding='utf-8')
ck('dependency_matrix report type',"'dependency_matrix'" in rep or "dependency_matrix:" in rep)
ck('exact boundary string','synthetic nonproduction export; dependency presence does not prove execution readiness' in rep)
ck('joins rules to manifest entries','from legal_document_dependency_rules dr' in rep)

# 5. test claims
mt=Path('tests/unit/phase11-legal-manifest.test.ts').read_text(encoding='utf-8')
ck('manifest test TP-LP identifier assertion','expect(dependency.referencedDocumentId).toMatch(/^TP-LP-/)' in mt)
pt=Path('tests/unit/legal-workflow-persistence.test.ts').read_text(encoding='utf-8')
ck('persistence test counts dependency rows','from legal_document_dependency_rules where organization_id=$1' in pt)
rt=Path('tests/unit/legal-reports.test.ts').read_text(encoding='utf-8')
ck('reports test dependency_matrix rows',"getLegalReportRows(db, organizationId, 'dependency_matrix')" in rt)
ck('reports test boundary assertion',"'does not prove execution readiness'" in rt)
ck('serializer csv test','legalRowsToCsv(rows)' in rt)
ck('serializer xlsx test','legalRowsToXlsx(rows' in rt)

# 6. negative space
ck('no unresolved-skip test coverage','referencedDocumentId' not in pt and 'unresolvable' not in rt.lower() and 'skip' not in rt.lower())
allt=mt+pt+rt
ck('no exact-pair completeness test','82' not in rt and 'exact' not in rt.lower().replace('exactly',''))

# 7. verbatim cell equality
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
csvrow=[r for r in rows if r and r[0]=='P11-007'][0]
mat=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| Document dependency matrix')][0]
parts=[p.strip() for p in mat.split('|')]
ck('impl cell verbatim-equal',parts[2]==csvrow[3])
ck('evidence cell verbatim-equal',parts[3]==csvrow[7])
ck('status cell verbatim-equal',parts[4]==csvrow[8])
ck('classification Implemented but not independently verified',csvrow[9]=='Implemented but not independently verified')

# 8. legacy seed-only observation
lp=Path('lib/legal-package.ts').read_text(encoding='utf-8')
ck('legacy 0029 path insert exists','insert into legal_document_dependencies' in lp)
seed=Path('scripts/seed.ts').read_text(encoding='utf-8')
ck('legacy path seed-only','importLegalPackage' in seed)
appimport=False
for p in Path('app').rglob('*.ts*'):
    try:
        if 'importLegalPackage' in p.read_text(encoding='utf-8',errors='ignore'): appimport=True
    except: pass
ck('no app-route caller of legacy import',not appimport)

# 9. residual queue exactness
art=Path('lane-evidence/technical-writer/document-dependency-matrix-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact claims 18 rows remain','18 rows remain' in art)
expect=['P11-%03d'%i for i in list(range(8,21))+[22,23,24,25,32]]
ck('residual queue enumeration exact','P11-008–P11-020, P11-022–P11-025, P11-032' in art and len(expect)==18)
ck('artifact classification claim accurate','Implemented but not independently verified' in art and csvrow[9]=='Implemented but not independently verified')

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(f'{passed}/{len(checks)} PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/dependency-matrix-p11007-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
