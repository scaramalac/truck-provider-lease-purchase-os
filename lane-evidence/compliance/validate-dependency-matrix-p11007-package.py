#!/usr/bin/env python3
from pathlib import Path
import sys
BASE=Path(__file__).resolve().parent
errors=[]
d=(BASE/'dependency-matrix-dedup-canon-review-2026-12-19.md').read_text(encoding='utf-8')
N=[
 'PASS as documentation-truth repair','2e376a52','P11-007','fourth consecutive clean row',
 'unique (organization_id, manifest_entry_id, depends_on_manifest_entry_id, dependency_type)',
 'is distinct from','execution_blocked_until_dependency_complete','exactly 82','uniformly `cross_reference`',
 'zero null referenced identifiers','if (!dependency.referencedDocumentId','synthetic nonproduction export; dependency presence does not prove execution readiness',
 'toBeGreaterThan(40)','Implemented but not independently verified','does not recur','18 rows remain',
 'dormant seed-path machinery','AP-DOC-R1','additive evidence-only','verbatim cell equality','legal_document_dependency_rules']
missing=[n for n in N if n not in d]
if missing: errors.append('missing needles: '+repr(missing))
if '\r' in d: errors.append('CR present')
probe=BASE/'dependency-matrix-p11007-probe.txt'
if not probe.exists(): errors.append('probe output missing')
elif '32/32 PASS' not in probe.read_text(encoding='utf-8'): errors.append('probe not all-pass')
print(f'validation {"ok" if not errors else "FAILED"}: dependency-matrix-p11007 errors={len(errors)} required_needles={len(N)}')
for e in errors: print('ERROR',e)
sys.exit(1 if errors else 0)
