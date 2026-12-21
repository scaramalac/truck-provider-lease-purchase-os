#!/usr/bin/env python3
"""Positive probe for the P11-010/P11-011 dedup batch review."""
import csv,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

# P11-010 architecture facts
sp=Path('lib/legal-workflow/signature-provider.ts').read_text(encoding='utf-8')
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')
ck('seven-name provider union',"export type SignatureProviderName = 'synthetic' | 'esign_provider_a' | 'esign_provider_b' | 'esign_provider_c' | 'esign_provider_d' | 'esign_provider_e' | 'esign_provider_f'" in sp)
ck('webhook-auth capability typed on adapter interface',"webhookAuthentication: 'hmac_sha256' | 'synthetic_hmac_sha256' | 'unavailable'" in sp)
ck('synthetic adapter declares synthetic_hmac_sha256',"webhookAuthentication: 'synthetic_hmac_sha256' as const" in sp)
ck('deterministic envelope-id from idempotency key','synthetic-${sha256Hex(input.idempotencyKey).slice(0, 24)}' in sp)
ck('process-local Map storage','syntheticEnvelopeStore = new Map' in sp and 'private envelopes = new Map' in sp)
ck('service envelope creation surface','createEnvelope' in ss)
ck('service embedded sessions surface','embedded' in ss.lower())
ck('service webhook intake surface','webhook' in ss.lower())
ck('service tamper quarantine surface','quarantine' in ss.lower() or 'tamper' in ss.lower())
ck('service reconciliation evidence','requiresDirectProviderReconciliation' in ss)
import glob
names=[Path(p).name for p in glob.glob('db/migrations/*.sql')]
for pref in ['0111','0112','0113','0117','0135','0137','0155']:
    ck('migration '+pref+' exists',any(n.startswith(pref) for n in names))
ck('webhook entrypoint exists',Path('app/api/webhooks/signature/[provider]/[organizationId]/route.ts').exists())

# P11-010 test inventory + evidence pins
for f in ['signature-provider','signature-service','signature-webhook-control-plane','signature-webhook-hardening','legal-lifecycle-operations']:
    ck('test file exists: '+f,Path('tests/unit/'+f+'.test.ts').exists())
lt=Path('tests/unit/legal-lifecycle-operations.test.ts').read_text(encoding='utf-8')
ck('terminal regression prevention test credited','regress a terminal envelope' in lt)

# P11-011 register facts
reg=Path('docs/PHASE11_SIGNATURE_PROVIDER_REGISTER.md').read_text(encoding='utf-8')
for prov in ['BoldSign','Dropbox Sign','SignNow','PandaDoc','DocuSign','Adobe Acrobat Sign']:
    ck('register provider '+prov,prov in reg)
ck('register dated 2026-12-12','2026-12-12' in reg)
ck('BoldSign transparent candidate caveat','Best transparent cost/capability candidate' in reg)
ck('PandaDoc webhook retry limitation','retry limitations' in reg)
ck('DocuSign custom pricing flag','custom-priced' in reg)
ck('seven decision controls','Packaging is a legal decision' in reg and 'Retries must not duplicate envelopes' in reg and 'fail closed' in reg)
ck('no automated register coverage in tests',not any('SIGNATURE_PROVIDER_REGISTER' in p.read_text(encoding='utf-8',errors='ignore') for p in Path('tests').rglob('*.ts')))

# verbatim cells + classification recurrence detection
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
mat=open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8').read().splitlines()
def rowpair(rid,prefix):
    csvrow=[r for r in rows if r and r[0]==rid][0]
    mrow=[l for l in mat if l.startswith(prefix)][0]
    return csvrow,[p.strip() for p in mrow.split('|')]
c10,m10=rowpair('P11-010','| Provider-neutral')
ck('P11-010 impl verbatim',m10[2]==c10[3])
ck('P11-010 evidence verbatim',m10[3]==c10[7])
ck('P11-010 status verbatim',m10[4]==c10[8])
ck('P11-010 col6 five files exactly',c10[6].count('tests/unit/')==5 and 'legal-lifecycle-operations.test.ts' in c10[6])
ck('P11-010 actual classification Implemented-but-not-independently-verified',c10[9]=='Implemented but not independently verified')
art10=Path('lane-evidence/technical-writer/esignature-architecture-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('P11-010 CL-DOC-R1 reverse recurrence','Classification unchanged: Partially implemented' in art10 and c10[9]!='Partially implemented')

c11,m11=rowpair('P11-011','| Provider research')
ck('P11-011 impl verbatim',m11[2]==c11[3])
ck('P11-011 evidence verbatim',m11[3]==c11[7])
ck('P11-011 status verbatim',m11[4]==c11[8])
ck('P11-011 col6 honest zero-coverage entry','no automated coverage' in c11[6])
ck('P11-011 actual classification Partially implemented',c11[9]=='Partially implemented')
art11=Path('lane-evidence/technical-writer/provider-research-register-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('P11-011 CL-DOC-R1 forward recurrence','Classification unchanged: Implemented but not independently verified' in art11 and c11[9]!='Implemented but not independently verified')
ck('P11-011 residual 14 rows','14 rows remain' in art11)
ck('P11-011 residual enumeration exact','P11-012–P11-020, P11-022–P11-025, P11-032' in art11)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/dedup-batch3-p11010-011-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
