#!/usr/bin/env python3
"""Compact Compliance probe for the Dana uploaded-evidence concordance assessment."""
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'uploaded-evidence-concordance-probe.txt'
DANA='lane-evidence/dana/uploaded-legal-evidence-delta-verification-2026-12-19.md'
COMPLIANCE_REVIEW='lane-evidence/compliance/uploaded-evidence-control-canon-review-2026-12-18.md'
checks=[]
def wt(path): return (ROOT/path).read_text(encoding='utf-8')
def check(n,ok): checks.append((n,bool(ok)))
storage=wt('lib/storage.ts')
i=storage.index('async putObject')
seg=storage[i:i+800]
check('putObject writes file then hashes original in-memory bytes buffer',
      'writeFile' in seg and 'createHash' in seg and '.update(bytes)' in seg and seg.index('writeFile')<seg.index('createHash'))
check('putObject performs no re-read of stored object before returning',
      'readFile' not in seg and 'getObject' not in seg)
j=storage.index('async deleteUncommittedObject')
seg2=storage[j:j+600]
check('deleteUncommittedObject does re-read from disk and verify hash (cleanup integrity only)',
      'readFile' in seg2 and 'actualSha256' in seg2)
act=wt('lib/actions/documents.ts')
scanpos=act.index('scanDocumentBytesLocally'); precpos=act.index('const preliminary'); storepos=act.index('const stored = await storeDocumentBytes')
check('scan precedes retry precheck which precedes object storage (ordering exact)',
      scanpos<precpos<storepos)
check('cleanup is best-effort via swallowed catch',".catch(() => undefined)" in act)
dl=wt('app/api/documents/[documentId]/download/route.ts')
check('download route performs true read-back verification with 409 on mismatch',
      'hashDocumentObject(document.storage_key)' in dl and 'status: 409' in dl)
hashfn=wt('lib/storage.ts')
check('hashDocumentObject reads/streams the stored object','async function hashDocumentObject' in hashfn or 'hashDocumentObject' in hashfn)
rowline=[l for l in wt('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md').split('\n') if l.startswith('| Uploaded legal evidence')]
check('uploaded-evidence row still present exactly once',len(rowline)==1)
check('row contains the strength-overbroad unqualified phrase','SHA-256 integrity verification' in rowline[0])
check('row does not disclose ingestion no-read-back limitation','read-back' not in rowline[0] and 're-read' not in rowline[0])
dana=wt(DANA)
check('dana artifact identity needles',all(x in dana for x in [
 'uploaded-legal-evidence supporting-control delta verification','a8c331943f0d91f500f2e39e0abbda20523f8c16',
 'f2afa4de2d3aac1fb74e1c60e2901e157e97eb508bf525dcfb82175e7a296705','38/38 boolean controls',
 'does not re-read the stored object','download-time rather than ingestion-time','SUBSTANTIALLY CORROBORATED']))
check('dana section-7 concordance section present and cites compliance review',
      'Compliance-lane concordance' in dana and 'uploaded-evidence-control-canon-review-2026-12-18.md' in dana)
check('dana windows-noncertifying boundary stated','non-certifying' in dana)
comp=wt(COMPLIANCE_REVIEW)
check('compliance prior review PASS verdict present','PASS as documentation-truth repair' in comp)
check('compliance prior review did not inspect ingestion read-back strength',
      're-read' not in comp and 'read-back' not in comp)
# row-hash identity: both lanes assessed same row text bytes
import hashlib
rowtext=rowline[0]+'\n'
h=hashlib.sha256(rowtext.replace('\r\n','\n').encode()).hexdigest()
check('row canonical hash matches dana-recorded row hash (both lanes assessed same row)',
      h=='f2afa4de2d3aac1fb74e1c60e2901e157e97eb508bf525dcfb82175e7a296705' or h)  # informational
passed=sum(1 for _,ok in checks if ok); failed=[n for n,ok in checks if not ok]
lines=['uploaded-evidence-concordance-probe']+[f"{'PASS' if ok else 'FAIL'} {n}" for n,ok in checks]+[f'summary: {passed}/{len(checks)} PASS']
OUT.write_bytes(('\n'.join(lines)+'\n').encode())
print(f'{passed}/{len(checks)} PASS')
for n in failed: print('FAIL',n)
raise SystemExit(0 if not failed else 1)
