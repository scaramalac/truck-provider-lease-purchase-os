#!/usr/bin/env python3
"""Structural validation for the Dana CO20 completeness-assessment evidence package."""
from pathlib import Path
import sys
base=Path(__file__).resolve().parent
review=base/'dana-co20-completeness-audit-assessment-2026-12-18.md'
probe=base/'probe-dana-co20-completeness-assessment.py'
out=base/'dana-co20-completeness-assessment-probe.txt'
stdout=base/'dana-co20-completeness-assessment-probe-run.stdout'
stderr=base/'dana-co20-completeness-assessment-probe-run.stderr'
exitf=base/'dana-co20-completeness-assessment-probe-exit.txt'
current=base/'dana-co20-completeness-assessment-currentness-2026-12-18.txt'
errors=[]
files=[review,probe,out,stdout,stderr,exitf,current]
for p in files:
 if not p.exists(): errors.append(f'missing required file: {p.name}')
needles=[]
if review.exists():
 r=review.read_text(encoding='utf-8')
 needles=[
 'Dana CO20 Completeness-Audit Delta Verification',
 '9a814a3f14f673b6583cef55dcc4ddd9c2c9733a',
 '0422df1a33ef5f4beac8d104b7e755493c565041fedae783969f8242f164a704',
 '85e2a3792e8e65e439f390680cc79c595f3edd5de608b6fbbbae3631b482786f',
 '**19/19 checks passed**, exit `0`',
 '**CONSISTENT WITH THE COMPLIANCE CANON REVIEW — no conflict requiring adjudication.**',
 'honest missing-status documentation',
 'continuous audit system and `legal_document_exceptions` writer/finding lifecycle remain absent',
 'no CO01–CO20 or release-candidate upgrade is justified',
 'corroborated as honest Missing-status traceability',
 'not an implementation pass',
 'PASS as documentation-truth repair',
 'Neither lane treats the row as implementation closure',
 '18,715 bytes, 147 lines',
 '15,588 bytes, 147 lines',
 'f8c0f1af72883ca65bd8326c47e93c41f78d297d',
 'touched zero controlled product/legal implementation surfaces',
 'Central absence boundary',
 'Exact occurrence boundary',
 'Manifest coverage boundary',
 'Adjacent-control boundary',
 'Non-upgrade boundary',
 'Runtime scope honesty',
 'Validation mutation honesty',
 'rewrote tracked `build/legal-validation.json` locally',
 '42/42 positive probe controls',
 '47/47-check probe',
 'complementary evidence classes',
 'boundedness',
 '`P11-033` remains `Missing` and release-candidate-blocking',
 'CO20 remains blocked/canon incomplete',
 'Windows-produced Dana evidence remains non-certifying',
 '19/19 checks passed**, exit code `0`',
 'does not authorize implementation, migration, audit activation',
 'does not close `P11-033`, CO20',
 ]
 for n in needles:
  if n not in r: errors.append('missing review needle: '+n)
for p in [out,stdout]:
 if p.exists() and 'checks_passed=19/19' not in p.read_text(encoding='utf-8'): errors.append('probe output missing 19/19')
if stderr.exists() and stderr.read_text(encoding='utf-8').strip(): errors.append('probe stderr not empty')
if exitf.exists() and exitf.read_text(encoding='utf-8').strip()!='0': errors.append('probe exit not zero')
for p in files:
 if p.exists() and b'\r' in p.read_bytes(): errors.append('CR byte present in '+p.name)
if errors:
 print('validation errors:')
 for e in errors: print('-',e)
 sys.exit(1)
print('validation ok: dana-co20-completeness-assessment errors=0 required_needles='+str(len(needles)))
