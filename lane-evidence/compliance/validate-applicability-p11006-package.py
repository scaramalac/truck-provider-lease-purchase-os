#!/usr/bin/env python3
"""Structural validator for the P11-005 divergence assessment + P11-006 review package."""
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d1=(BASE/'applicability-enumeration-divergence-assessment-2026-12-19.md').read_text(encoding='utf-8')
d2=(BASE/'four-compensation-dedup-canon-review-2026-12-19.md').read_text(encoding='utf-8')
N1=[
 'DIVERGENCE ADOPTED','AP-DOC-R1','maintenance_reserve_required','tire_reserve_required','security_escrow_required',
 'maintenanceReserveRequired','lines 145','TP-LP-008','TP-LP-043','Exactly five manifest documents','additive narrowing',
 'RE-DOC-R1','UE-DOC-R1','TE-DOC-R1','enumeration completeness','mechanically diffed','documentation-truth obligation',
 'applicability-engine-delta-verification-2026-12-19.md','dedup-queue-batch2-canon-review-2026-12-19.md']
N2=[
 'PASS as documentation-truth repair','fd369081','P11-006',"check (code in ('A_OWNER','B_STANDARD','C_NEWER','D_INCLUSIVE'))",
 'check (contractor_percent + gross_pool_percent = 100)','check (tractor_tires_included = false)','line 228','line 239',
 '0041','program_option_code','approved program option code','awaiting_information','weekly_trailer_rent_cents',
 'business_config_versions','Implemented but not independently verified','CL-DOC-R1','does not recur','19 rows',
 'Three consecutive clean rows','not yet dual-verified','additive evidence only','verbatim']
for doc,needles,name in [(d1,N1,'divergence'),(d2,N2,'p11006')]:
 missing=[n for n in needles if n not in doc]
 if missing: errors.append(f'{name} missing needles: '+repr(missing))
 if '\r' in doc: errors.append(name+' contains CR')
probe=BASE/'applicability-divergence-p11006-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '18/18 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe output not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: applicability-p11006-package errors={len(errors)} required_needles={len(N1)+len(N2)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
