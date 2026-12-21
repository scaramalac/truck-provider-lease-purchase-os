#!/usr/bin/env python3
"""Compact Compliance concordance probe: Dana CO20 reports/exports delta verification vs the Compliance P11-036 canon review."""
from pathlib import Path
import hashlib, json, subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'dana-reports-exports-assessment-probe.txt'
DANA='lane-evidence/dana/co20-reports-exports-delta-verification-2026-12-19.md'
REVIEW='lane-evidence/compliance/legal-reports-exports-docs-canon-review-2026-12-18.md'
checks=[]
def check(n,ok): checks.append((n,bool(ok)))
def contains(n,h,needles): check(n,all(x in h for x in needles))
def canon_bytes(p): return (ROOT/p).read_bytes().replace(b'\r\n',b'\n').replace(b'\r',b'\n')
d=canon_bytes(DANA).decode('utf-8'); r=canon_bytes(REVIEW).decode('utf-8')
check('dana artifact exists with exact filename',(ROOT/DANA).exists())
contains('dana verdict language exact',d,[
 'substantially corroborated in bounded static/pure scope, but not fully corroborated as written',
 'One narrow documentation-truth defect remains','PDF truncation-notice sentence is overbroad','only a conditional additional-rows notice','no field/column-specific notice for the first-7-fields truncation',
 'locally **INCONCLUSIVE**','no CO01–CO20 matrix upgrade','CO20 remains **blocked / canon incomplete**','non-certifying under the CTO Linux pivot'])
contains('dana evidence-head and row identity claims',d,[
 '67004bc37607e7984f1c2c475a699fec6659f27d','b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8','6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf',
 '`Partially implemented`','17 fields'])
contains('dana positive corroboration sections exact',d,[
 'inventory','dependency_matrix','readiness','audit','legal.evidence.read','reports.export_scoped','exact-byte SHA-256 evidence-binding','left(...,1000)','does not read generic `audit_events`',
 'csvEscape','spreadsheetSafeText','rows.slice(0, 32)','keys.slice(0, 7)','2 * 1024 * 1024','controlled_export_rate_count_scoped','security definer'])
contains('dana precision observations exact',d,[
 'queried before the guard because the guard needs `rows.length`','runs before **byte generation**, not before data query','seven-field cap materially truncates inventory/readiness rows'])
check('dana probe artifact and outputs exist',all((ROOT/p).exists() for p in ['lane-evidence/dana/probe-co20-reports-exports-delta-positive.mjs','lane-evidence/dana/probe-co20-reports-exports-delta-positive-output.json','lane-evidence/dana/reports-exports-delta-evidence-summary.txt','lane-evidence/dana/reports-exports-delta-artifact-hashes-canonical-lf.json']))
contains('compliance review verdict language exact',r,[
 '**PASS as documentation-truth repair.**','independently corroborated every load-bearing assertion','1492b73a2a85d980cae8e16fadef8ff71dfd981c'])
# independently verify Dana's defect finding against implementation
src=(ROOT/'lib/legal-workflow/reports.ts').read_text(encoding='utf-8')
check('implementation: rows notice is conditional on rows.length > 32',"if (rows.length > 32) doc.text('Additional rows omitted from PDF summary; use CSV/XLSX for the complete export.')" in src)
seg=src[src.index('keys.slice'):src.index('doc.end()')]
check('implementation: no field/column truncation notice exists in render segment','omit' not in seg.replace('Additional rows omitted','') and 'truncat' not in seg)
check('implementation: inventory exceeds seven fields materially','inventory' in src and src.index('async function inventoryRows')>0)
inv=src[src.index('async function inventoryRows'):src.index('async function dependencyRows')]
invselect=inv.split('select',1)[1].split('from',1)[0]
check('inventory select list materially exceeds seven fields',invselect.count(',')+1>7)
rdy=src[src.index('async function readinessRows'):src.index('async function auditRows')]
rdyselect=rdy.split('select',1)[1].split('from',1)[0]
check('readiness select list materially exceeds seven fields',rdyselect.count(',')+1>7)
# verify row hashes Dana cites match rows at reviewed commit
mdb=subprocess.run(['git','show','1492b73a2a85d980cae8e16fadef8ff71dfd981c:docs/PHASE11_REQUIREMENTS_TRACEABILITY.md'],capture_output=True).stdout.replace(b'\r\n',b'\n')
mline=[l for l in mdb.split(b'\n') if b'Reports/exports' in l]
check('phase11 reports/exports row sha matches dana citation',len(mline)==1 and (hashlib.sha256(mline[0]+b'\n').hexdigest()=='b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8' or hashlib.sha256(mline[0]).hexdigest()=='b484dcada615503cb59d5eace7aa1d8a31c3e39d220cfc8331488762fa02c3a8'))
csvb=subprocess.run(['git','show','1492b73a2a85d980cae8e16fadef8ff71dfd981c:docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv'],capture_output=True).stdout.replace(b'\r\n',b'\n')
cline=[l for l in csvb.split(b'\n') if l.startswith(b'P11-036,')]
check('csv P11-036 row sha matches dana citation',len(cline)==1 and (hashlib.sha256(cline[0]+b'\n').hexdigest()=='6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf' or hashlib.sha256(cline[0]).hexdigest()=='6cebc79aae30233d4dbb2fbbbb319a4e30dc3c19332e941165cb5359f4718ddf'))
check('row truncation-notice sentence present in reviewed row',b'explicit truncation notice' in cline[0])
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['dana-reports-exports-concordance-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
