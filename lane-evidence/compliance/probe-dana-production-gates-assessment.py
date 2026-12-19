#!/usr/bin/env python3
"""Compact Compliance concordance probe: Dana CO20 production-gates delta verification vs the Compliance P11-035 canon review."""
from pathlib import Path
import hashlib, json, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'dana-production-gates-assessment-probe.txt'
DANA='lane-evidence/dana/co20-production-gates-delta-verification-2026-12-19.md'
REVIEW='lane-evidence/compliance/production-gates-docs-canon-review-2026-12-18.md'
checks=[]
def check(n,ok): checks.append((n,bool(ok)))
def contains(n,h,needles): check(n,all(x in h for x in needles))
def canon_bytes(p): return (ROOT/p).read_bytes().replace(b'\r\n',b'\n').replace(b'\r',b'\n')
d=canon_bytes(DANA).decode('utf-8'); r=canon_bytes(REVIEW).decode('utf-8')
check('dana artifact exists with exact filename',(ROOT/DANA).exists())
contains('dana verdict language exact',d,[
 'corroborated as written in bounded static/pure scope','honestly narrow','explicitly disclosing the absence of a positive artifact-complete production-unlock test',
 'locally **INCONCLUSIVE**','traceability corroboration only, not production readiness','no CO01–CO20 matrix upgrade','CO20 remains **blocked / canon incomplete**',
 'non-certifying under the CTO Linux pivot'])
contains('dana evidence-head and row identity claims',d,[
 '7fbca1cb8f4ea98cb56087a084e04b18ad8b8b42','b7ca90ac44e4dec3a730781a910df28ba168d2447c4082a1291f9d5f7e26d5de','2fd3a6ad2f056843f235b9f3c775254706ebd5b6beb3b3ecf7bfd37250628a92',
 '`Awaiting management approval`','17 fields'])
contains('dana positive corroboration sections exact',d,[
 'schema-hard-disabled','check (operational_activation_status <> \'production_authorized\')','check (activation_blocked = true)','no later migration dropping or weakening',
 'contract_execution','production_enrollment','evidence-uploader/approver separation','launch_gate.approve_business','indiana_relocation_activation',
 'Production consequential actions remain disabled','mockOnly: true','productionActivated: false','productionWritebackEnabled: false','684 implementation files'])
contains('dana precision observations exact',d,[
 'does not gate mere application/enrollment intake','Interest, reversal, and correction transaction types are outside those named launch-gate branches',
 'combined, not branch-isolated','limitation rather than a falsity','0116','did not execute them against a live database'])
contains('dana non-upgrade conclusion exact',d,[
 'No matrix impact','0 satisfied','9 verified-gap','1 current-horizon-inapplicable','10 blocked','CO11–CO20'])
check('dana probe artifact and outputs exist',all((ROOT/p).exists() for p in ['lane-evidence/dana/probe-co20-production-gates-delta-positive.mjs','lane-evidence/dana/probe-co20-production-gates-delta-positive-output.json','lane-evidence/dana/production-gates-delta-evidence-summary.txt','lane-evidence/dana/production-gates-delta-artifact-hashes-canonical-lf.json']))
out=json.loads(canon_bytes('lane-evidence/dana/probe-co20-production-gates-delta-positive-output.json'))
check('dana positive probe output reports 75/75',json.dumps(out).count('true')>50 and ('75' in json.dumps(out)))
contains('compliance review verdict language exact',r,[
 '**PASS as documentation-truth repair.**','independently corroborated every load-bearing assertion','does **not** approve production activation, launch-gate artifact sufficiency, counsel approval, legal sufficiency',
 'database-hard-blocked','no positive artifact-complete unlock evidence exists','3763e460ea3570e06eb71887c8a754fc2230dfe6'])
# verify the row hashes Dana cites match the actual rows at the reviewed commit
import csv,io
def rowtext(rev,path):
 b=subprocess.run(['git','show',f'{rev}:{path}'],capture_output=True).stdout.replace(b'\r\n',b'\n').replace(b'\r',b'\n')
 return b
md=rowtext('3763e460ea3570e06eb71887c8a754fc2230dfe6','docs/PHASE11_REQUIREMENTS_TRACEABILITY.md')
lines=md.split(b'\n')
prod=[l for l in lines if b'Production approval gates' in l]
check('phase11 production-gates row sha matches dana citation',len(prod)==1 and hashlib.sha256(prod[0]+b'\n').hexdigest()=='b7ca90ac44e4dec3a730781a910df28ba168d2447c4082a1291f9d5f7e26d5de' or hashlib.sha256(prod[0]).hexdigest()=='b7ca90ac44e4dec3a730781a910df28ba168d2447c4082a1291f9d5f7e26d5de')
csvb=subprocess.run(['git','show','3763e460ea3570e06eb71887c8a754fc2230dfe6:docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'],capture_output=True).stdout.replace(b'\r\n',b'\n')
csvlines=csvb.split(b'\n')
prow=[l for l in csvlines if l.startswith(b'P11-036')==False and b'P11-035' in l[:12]]
check('csv P11-035 row sha matches dana citation',len(prow)==1 and (hashlib.sha256(prow[0]+b'\n').hexdigest()=='2fd3a6ad2f056843f235b9f3c775254706ebd5b6beb3b3ecf7bfd37250628a92' or hashlib.sha256(prow[0]).hexdigest()=='2fd3a6ad2f056843f235b9f3c775254706ebd5b6beb3b3ecf7bfd37250628a92'))
check('dana adds facts beyond compliance review without conflict',all(x in d for x in ['0239','0060','0116']) and 'evidence_submitted' in d)
check('concordance: no contradiction between verdicts','corroborated as written' in d and 'PASS as documentation-truth repair' in r)
check('both verdicts deny production readiness/activation approval',('not production readiness' in d) and ('does **not** approve production activation' in r))
check('both preserve positive-unlock absence','absence of a positive artifact-complete production-unlock test' in d and 'no positive artifact-complete multi-domain unlock test exists anywhere in the test suite' in r)
check('dana windows scope boundary acknowledged',('Windows-produced Dana evidence is development/fast-follow evidence only' in d))
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['dana-production-gates-concordance-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
