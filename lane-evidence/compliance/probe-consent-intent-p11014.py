#!/usr/bin/env python3
"""Positive probe for the P11-014 E-SIGN consent and intent dedup review."""
import csv,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

mig=Path('db/migrations/0106_legal_workflow_foundation.sql').read_text(encoding='utf-8')
mig111=Path('db/migrations/0111_signature_operations_foundation.sql').read_text(encoding='utf-8')
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')

# 1. five-value consent CHECK exact
ck('five-value consent-type CHECK',"check (consent_type in ('electronic_transactions','electronic_communications','electronic_signatures','privacy_information_collection','screening_authorization'))" in mig)
# 2. append-only triggers both tables
ck('consent append-only trigger on update/delete','create trigger electronic_consent_records_append_only' in mig and 'before update or delete on electronic_consent_records' in mig)
ck('intent table in 0111','create table signature_package_intent_records' in mig111)
ck('intent append-only trigger in 0111','signature_package_intent_records_append_only' in mig111)
# 3. service mechanics exact
ck('consent insert electronic_signatures',"'electronic_signatures'" in ss and "insert into electronic_consent_records" in ss)
ck('method typed_name_plus_separate_checkboxes',"'typed_name_plus_separate_checkboxes'" in ss)
ck('electronic_consent_recorded event',"'electronic_consent_recorded'" in ss)
ck('envelope gating latest-row query','order by occurred_at desc,created_at desc limit 1' in ss)
ck('envelope gating throw exact','current affirmative electronic signature consent and intent are required before creating a signing envelope' in ss)
ck('gating checks granted and intent_confirmed',"consent.rows[0]?.action !== 'granted' || consent.rows[0]?.intent_confirmed !== true" in ss)

# 4. negative space: no contractor-facing withdrawal surface
found=[]
for root in ['app/portal','app/legal-workflows']:
    for p in Path(root).rglob('*.tsx'):
        t=p.read_text(encoding='utf-8',errors='ignore').lower()
        if 'withdraw' in t and 'consent' in t:
            found.append(str(p))
ck('no contractor-facing withdrawal surface',not found,str(found))

# 5. test claims
st=Path('tests/unit/signature-service.test.ts').read_text(encoding='utf-8')
ck('test-inserted withdrawn consent setup',"'withdrawn'" in st and 'test_setup_withdrawal' in st)
ls=Path('tests/e2e/legal-signing.spec.ts').read_text(encoding='utf-8')
ck('e2e distinct affirmative acts (package intent checkbox)','packageIntent' in ls or 'package_intent' in ls or 'completeAffirmativeForm' in ls)

# 6. verbatim cells + classification
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
csvrow=[r for r in rows if r and r[0]=='P11-014'][0]
mat=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| E-SIGN consent')][0]
parts=[p.strip() for p in mat.split('|')]
ck('impl verbatim',parts[2]==csvrow[3])
ck('evidence verbatim',parts[3]==csvrow[7])
ck('status verbatim',parts[4]==csvrow[8])
ck('classification Partially implemented',csvrow[9]=='Partially implemented')
ck('col6 two files exactly',csvrow[6]=='tests/unit/signature-service.test.ts; tests/e2e/legal-signing.spec.ts')

# 7. artifact claims
art=Path('lane-evidence/technical-writer/esign-consent-intent-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact classification narrative accurate','Classification unchanged: Partially implemented' in art and csvrow[9]=='Partially implemented')
ck('11 rows remain claim','11 rows remain' in art)
ck('residual enumeration exact','P11-015–P11-020, P11-022–P11-025, P11-032' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/consent-intent-p11014-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
