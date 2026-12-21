#!/usr/bin/env python3
"""Positive probe for the P11-012 real sandbox adapter dedup review."""
import csv,sys
from pathlib import Path
checks=[]
def ck(name,ok,detail=''):
    checks.append((name,bool(ok),detail))

sp=Path('lib/legal-workflow/signature-provider.ts').read_text(encoding='utf-8')
ss=Path('lib/legal-workflow/signature-service.ts').read_text(encoding='utf-8')

# 1. fail-closed boundary exact
ck('synthetic-only construction',"if (provider === 'synthetic') return new SyntheticSignatureProviderAdapter();" in sp)
ck('fail-closed throw exact','is not activated. Sandbox adapters fail closed until management authorizes a provider, supplies scoped sandbox credentials, and counsel/vendor review is recorded.' in sp)

# 2. test pin exact
t=Path('tests/unit/signature-provider.test.ts').read_text(encoding='utf-8')
ck('test pins esign_provider_a throw',"createSignatureProviderAdapter('esign_provider_a')).toThrow(/not activated/)" in t)
ck('test pins esign_provider_f throw',"createSignatureProviderAdapter('esign_provider_f')).toThrow(/not activated/)" in t)

# 3. adapter-credential negative space accurate
ck('no adapter credential storage in provider file','password' not in sp.lower() and 'api_key' not in sp.lower() and 'apikey' not in sp.lower())

# 4. overbroad-negative defect facts: webhook secret wiring exists
ck('webhook secret resolution machinery exists','resolveWebhookSecretReferences' in ss)
ck('per-provider env wiring for all union members',all(('esign_provider_'+x+': '+chr(39)+'ESIGN_PROVIDER_'+x.upper()+'_WEBHOOK_MASTER_SECRET') in ss for x in 'abcdef'))
ck('secret env indirection scheme','secret:env:' in ss)
ck('previous-secret rotation support','_PREVIOUS' in ss)
mig111=Path('db/migrations/0111_signature_operations_foundation.sql').read_text(encoding='utf-8')
ck('sandbox environment schema support',"environment in ('synthetic','sandbox')" in mig111)

# 5. verbatim cells + classification accurate
rows=list(csv.reader(open('docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv',encoding='utf-8')))
csvrow=[r for r in rows if r and r[0]=='P11-012'][0]
mat=[l for l in open('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md',encoding='utf-8') if l.startswith('| Real sandbox adapter')][0]
parts=[p.strip() for p in mat.split('|')]
ck('impl verbatim',parts[2]==csvrow[3])
ck('evidence verbatim',parts[3]==csvrow[7])
ck('status verbatim',parts[4]==csvrow[8])
ck('classification Blocked by external dependency',csvrow[9].startswith('Blocked by an external dependency'))
blocked=[r[0] for r in rows[1:] if len(r)>9 and r[9].startswith('Blocked by an external')]
ck('exactly 2 blocked rows total',len(blocked)==2,f'actual {len(blocked)}: {blocked}')
ck('no mock substitution claimed','mock or synthetic evidence cannot substitute' in csvrow[7])

# 6. artifact claims
art=Path('lane-evidence/technical-writer/real-sandbox-adapter-dedup-repair-2026-12-19.md').read_text(encoding='utf-8')
ck('artifact classification narrative ACCURATE','Classification unchanged: Blocked by an external dependency' in art and csvrow[9].startswith('Blocked by an external dependency'))
ck('13 rows remain claim','13 rows remain' in art)
ck('residual enumeration exact','P11-013–P11-020, P11-022–P11-025, P11-032' in art)
ck('artifact discloses validation-evidence inversion correction','framing inversion' in art)

passed=sum(1 for _,ok,_ in checks if ok)
out=[]
for n,ok,d in checks: out.append(('PASS' if ok else 'FAIL')+' '+n+((' — '+d) if d and not ok else ''))
out.append(str(passed)+'/'+str(len(checks))+' PASS')
res='\n'.join(out)+'\n'
Path('lane-evidence/compliance/sandbox-adapter-p11012-probe.txt').write_bytes(res.encode())
print(res,end='')
sys.exit(0 if passed==len(checks) else 1)
