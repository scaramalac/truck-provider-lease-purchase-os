# Devin Coach fleet analysis 6 — mechanical reproduction appendix

This appendix preserves compact command/output evidence for `fleet-analysis-6.md`. Git commands were read-only. GitHub API queries were unauthenticated read-only REST requests with a `User-Agent` header. Mutable API state is timestamped; exact queue/PR/CI state is not expected to remain stable.

## 1. Observation anchors and commit-window measurement

Command shape:

```bash
python - <<'PY'
import subprocess,datetime,collections,re
print('MEASUREMENT_TIME_UTC',datetime.datetime.now(datetime.UTC).isoformat())
print('HEAD',subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip())
print('HEAD_SUBJECT',subprocess.check_output(['git','log','-1','--format=%h %cI %s'],text=True).strip())
print('MAIN',subprocess.check_output(['git','rev-parse','origin/main'],text=True).strip())
# count commits since cycle-5 publication commit 230e1b2
PY
```

Recorded output at the primary measurement point:

```text
MEASUREMENT_TIME_UTC 2026-12-17T05:10:58.090487+00:00
HEAD 7e471693fcb125267fbbefb7db7d19d7ec82a339
HEAD_SUBJECT 7e47169 2026-12-17T05:08:05Z lane-evidence(pluto): corroborate signature evidence residuals
MAIN f1ee1337501dbfedb87116c0111a8ea04c7d33d0
```

After two additional evidence-only fast-forwards, the intermediate report anchor became:

```text
head 731d0c1 2026-12-17T05:11:16Z lane-evidence(pluto): reprobe integrated collector closure
count 57
counts {'pluto': 17, 'unprefixed-or-product': 15, 'noe': 6, 'atlas': 4, 'data-analyst': 3, 'alva': 2, 'cto': 2, 'pat': 2, 'gino': 2, 'compliance': 1, 'viktor': 1, 'avatar': 1, 'metric': 1}
window 2026-12-17T04:21:53+00:00 2026-12-17T05:11:16+00:00
```

Publication-window extension after material heavy/dispatch/settlement-patch evidence landed:

```text
head 0e04de3 2026-12-16T21:19:09-08:00 lane-evidence(alva): ci-truth matrix addendum — dispatch correction accepted, a0f1b66 heavy green verified, window ledger
count 66
counts {'pluto': 20, 'unprefixed-or-product': 17, 'noe': 9, 'atlas': 4, 'alva': 3, 'data-analyst': 3, 'cto': 2, 'pat': 2, 'gino': 2, 'compliance': 1, 'viktor': 1, 'avatar': 1, 'metric': 1}
window 2026-12-17T04:21:53+00:00 2026-12-17T05:19:09+00:00
```

The exact commit-time display for `0e04de3` is `-08:00`; in UTC it is `2026-12-17T05:19:09Z`.

Bounded publication-window supplement through `9fff9ec` (`2026-12-17T06:13:36Z`), measured after fetch before publication:

```text
HEAD 9fff9ec
count 97
subject_counts {'release-tester': 3, 'noe': 19, 'unprefixed-or-product': 11, 'angel': 3, 'pat': 2, 'pluto': 31, 'gino': 4, 'metric': 4, 'alva': 5, 'atlas': 4, 'avatar': 1, 'data-analyst': 3, 'viktor': 2, 'cto': 3, 'escalation': 1, 'compliance': 1}
lane_counts {'release-tester': 3, 'noe': 19, 'angel': 3, 'pat': 2, 'pluto': 31, 'gino': 4, 'metric': 4, 'arsen': 5, 'alva': 5, 'atlas': 4, 'avatar': 1, 'data-analyst': 3, 'viktor': 2, 'cto': 3, 'code-health': 1, 'compliance': 1}
product_only 6
evidence 91
mixed_product_evidence ['4136a7d1', '4ce7e702', '6ac16f72']
pluto_share 34.1
new_since_0e04 31
```

Interpretation: the supplement does not replace the primary 66-commit measurement; it shows that reviewer concentration remains high even as additional lanes contribute. The three mixed product/evidence commits also corroborate the separation finding.

A second classification used actual `lane-evidence/<lane>/` paths rather than commit-subject prefixes. Recorded output at the intermediate `731d0c1` anchor:

```text
COMMIT_ACTIVITY_BY_EVIDENCE_LANE_OR_PRODUCT
pluto 17
noe 6
product-only 6
atlas 4
release-tester 3
data-analyst 3
arsen 3
alva 2
cto 2
pat 2
gino 2
angel 2
compliance 1
code-health 1
viktor 1
avatar 1
metric 1
TOTAL 57 MIXED []
PLUTO_SHARE_OF_LANE_EVIDENCE_COMMITS 33.3
```

Equivalent single-pass `git log --name-only` classification at the final `0e04de3` anchor:

```text
TOTAL 66
pluto 20
noe 9
product-only 6
arsen 5
atlas 4
alva 3
release-tester 3
data-analyst 3
cto 2
pat 2
gino 2
angel 2
compliance 1
code-health 1
viktor 1
avatar 1
metric 1
LANE_EVIDENCE_COMMITS 60 PLUTO_SHARE 33.3
```

## 2. Freeze-window file-surface classification

Command shape:

```bash
python - <<'PY'
import subprocess,datetime
product_prefixes=('app/','lib/','db/','tests/','scripts/','.github/','package.json','package-lock.json')
out=subprocess.check_output(['git','log','5faea29..HEAD','--format=%H%x09%ct%x09%s','--reverse'],text=True)
for line in out.splitlines():
 h,ct,s=line.split('\t',2)
 files=subprocess.check_output(['git','diff-tree','--no-commit-id','--name-only','-r',h],text=True).splitlines()
 prod=[f for f in files if f.startswith(product_prefixes)]
 evid=[f for f in files if f.startswith('lane-evidence/')]
 print(datetime.datetime.fromtimestamp(int(ct),datetime.UTC).strftime('%H:%M:%S'),h[:8],'PRODUCT' if prod else 'EVIDENCE_ONLY',len(prod),len(evid),s[:90])
 if prod: print('  PRODUCT_PATHS','|'.join(prod))
PY
```

Recorded output while measuring at `7e47169`; subsequent commits through the final `0e04de3` anchor are evidence-only and therefore do not alter the product-surface ledger:

```text
FREEZE_WINDOW_COMMITS_SINCE_5faea29
04:53:54 66507a88 EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(pluto): probe boundary scan traversal
04:54:56 2dcd6e96 EVIDENCE_ONLY product_files=0 evidence_files=1 angel: pluto staleness correction verified; CI-truth deepening — validate-skipped at tip, heavy prerequisite unsatisfied
04:55:32 614c9a8d EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(pluto): urgent repin staleness correction
04:57:24 efb16112 EVIDENCE_ONLY product_files=0 evidence_files=1 escalation: 0155 renumber vs monotonic rail — machine-verified steward analysis
04:57:55 277f1530 PRODUCT product_files=4 evidence_files=0 test(evidence): enforce dependency scanner in validation
  PRODUCT_PATHS .github/workflows/ci.yml|package.json|scripts/evidence-dependency-scan.ts|tests/unit/evidence-dependency-scan.test.ts
05:00:03 7835cdfa EVIDENCE_ONLY product_files=0 evidence_files=2 lane-evidence(gino): probe-matrix stem-identity rule for renumbering; PF-RES window confirmation
05:00:38 4ce7e702 PRODUCT product_files=2 evidence_files=2 fix(gate-c): close GM-R1/GM-R2 — scope-aware mutation-aware const resolution, escape scan, dynamic-code prohibition (pluto residuals)
  PRODUCT_PATHS scripts/gate-c-parameter-matrix-scan.ts|tests/unit/gate-c-parameter-matrix.test.ts
05:01:07 fe19f62c EVIDENCE_ONLY product_files=0 evidence_files=2 lane-evidence(pluto): verify scanner enforcement and e0c heavy
05:02:57 a5c405aa EVIDENCE_ONLY product_files=0 evidence_files=2 lane-evidence(noe): correct repin freeze posture
05:03:11 ef421883 EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(pluto): reprobe gate-c mutation closure
05:04:27 545e603f EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(pat): V5 conformance delta 4 — heavy green at repair tip, 29 landings CONFORMANT
05:05:29 501a8a23 EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(cto): ratify scanner freeze-exemption, 0136 train-window reprovision doctrine
05:06:09 9a81712c EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(pluto): analyze heavy test overlap failure
05:06:22 453866a4 EVIDENCE_ONLY product_files=0 evidence_files=10 lane-evidence(compliance): review signature envelope evidence immutability
05:07:10 de440874 EVIDENCE_ONLY product_files=0 evidence_files=5 lane-evidence(data-analyst): cutoff-pin baseline canon corrections
05:07:35 6ac16f72 PRODUCT product_files=6 evidence_files=1 release-tester: repair pluto collector residuals IVC-R1..R4 — containment, authority/matrix binding, shallow refusal, output boundary
  PRODUCT_PATHS lib/integrated-validation-collector.ts|lib/integrated-validation-gate.ts|scripts/integrated-validation-collect.ts|scripts/validate-integrated-validation-pack.ts|tests/unit/integrated-validation-collector.test.ts|tests/unit/integrated-validation-gate.test.ts
05:07:36 a5592a36 EVIDENCE_ONLY product_files=0 evidence_files=1 release-tester: IVC-R1..R4 residual closure evidence
05:08:05 7e471693 EVIDENCE_ONLY product_files=0 evidence_files=1 lane-evidence(pluto): corroborate signature evidence residuals
```

## 3. Registry uniqueness check

Command shape:

```bash
python - <<'PY'
import re,collections
s=open('scripts/gate-c-evidence-registry.ts',encoding='utf-8').read()
ids=re.findall(r'id:\s*["\'](scan-\d+)["\']',s)
c=collections.Counter(ids)
print('scan_ids',len(ids),'unique',len(c),'duplicates',sum(1 for v in c.values() if v>1))
print([(k,v) for k,v in c.items() if v>1][:20])
PY
```

Recorded output at the report anchor worktree:

```text
scan_ids 366 unique 366 duplicates 0
[]
```

## 4. Migration-chain/tree facts

Command shape:

```bash
python - <<'PY'
import subprocess
for ref in ['0abe692','19f022b','e0c1fe1','HEAD']:
 files=subprocess.check_output(['git','ls-tree','--name-only',ref+':db/migrations'],text=True).splitlines()
 print('MIGRATIONS',ref,'count',len(files),
       'has0136legal',any(f.startswith('0136_legal_audit') for f in files),
       'has0155sig',any(f.startswith('0155_signature') for f in files),
       'has0248',any(f.startswith('0248_') for f in files))
PY
```

Recorded output:

```text
MIGRATIONS 0abe692 count 242 has0136legal False has0155sig False has0248 True
MIGRATIONS 19f022b count 244 has0136legal True has0155sig True has0248 True
MIGRATIONS e0c1fe1 count 244 has0136legal True has0155sig True has0248 True
MIGRATIONS HEAD count 244 has0136legal True has0155sig True has0248 True
```

## 5. Open-PR inventory

Command shape:

```bash
python - <<'PY'
import json,urllib.request
repo='scaramalac/truck-provider-lease-purchase-os'
req=urllib.request.Request(f'https://api.github.com/repos/{repo}/pulls?state=open&per_page=100',headers={'Accept':'application/vnd.github+json','User-Agent':'devin-coach-cycle6'})
prs=json.load(urllib.request.urlopen(req,timeout=30))
print('OPEN_PR_COUNT',len(prs))
for p in prs: print('PR',p['number'],p['head']['ref'],p['updated_at'])
PY
```

Recorded output during the measurement script that began at `2026-12-17T05:10:58Z` and whose API page extended through `05:11:19Z`:

```text
OPEN_PR_COUNT 10
PR 136 devin/1797165369-runtime-conformance-correction-local 2026-12-13T19:49:00Z
PR 132 devin/1797165369-runtime-conformance-harness 2026-12-13T15:27:34Z
PR 114 devin/1797161066-auth-rls-prerequisite 2026-12-13T12:26:38Z
PR 105 devin/1797238860-auth-admin-console-projection 2026-12-13T09:35:58Z
PR 77 devin/1797128862-performance-scale-fixture 2026-12-13T05:06:06Z
PR 72 devin/1797150000-pilot-rollout-drill 2026-12-13T04:56:06Z
PR 55 devin/1797109185-independent-assurance-register 2026-12-12T21:33:41Z
PR 44 devin/1797102253-phase12-portfolio-snapshot 2026-12-13T00:07:33Z
PR 42 devin/phase12-release-audit 2026-12-13T01:52:09Z
PR 41 devin/phase11-ancillary-election-consent 2026-12-17T05:11:18Z
```

## 6. Selected workflow-run truth

Command shape:

```bash
python - <<'PY'
import json,urllib.request
repo='scaramalac/truck-provider-lease-purchase-os'
for runid in [49977765198,49978795207,49979794056,49980175392]:
 req=urllib.request.Request(f'https://api.github.com/repos/{repo}/actions/runs/{runid}',headers={'Accept':'application/vnd.github+json','User-Agent':'devin-coach-cycle6'})
 r=json.load(urllib.request.urlopen(req,timeout=30))
 print('RUN',runid,r['head_sha'][:8],r['status'],r['conclusion'],r['created_at'],r['updated_at'])
PY
```

Recorded output:

```text
RUN 49977765198 e0c1fe11 completed success 2026-12-17T04:42:14Z 2026-12-17T04:58:32Z
RUN 49978795207 a0f1b662 in_progress None 2026-12-17T04:50:09Z 2026-12-17T04:50:24Z
RUN 49979794056 277f1530 completed failure 2026-12-17T04:57:58Z 2026-12-17T05:03:54Z
RUN 49980175392 4ce7e702 in_progress None 2026-12-17T05:00:53Z 2026-12-17T05:01:13Z
```

Job-level spot checks already recorded in this lane's session:

```text
run 49975984238 aa70d348 validate completed success 2026-12-17T04:29:05Z 2026-12-17T04:47:53Z
run 49975190393 19f022bb validate completed failure 2026-12-17T04:22:56Z 2026-12-17T04:28:00Z; failed step included pinned Gate-C scan
run 49979794056 277f1530 validate completed failure 2026-12-17T04:58:13Z 2026-12-17T05:03:53Z; failed step Run npm run test
```

Post-anchor run-status check at approximately `2026-12-17T05:23:33Z`:

```text
49980175392 4ce7e702 completed success 2026-12-17T05:00:53Z 2026-12-17T05:21:16Z
49978795207 a0f1b662 completed success 2026-12-17T04:50:09Z 2026-12-17T05:12:18Z
```

The `4ce7e70` run's roughly twenty-minute duration is consistent with a full validate execution rather than an evidence-only skip; the earlier jobs-page snapshot had shown validate in progress. A later attempt to enumerate its steps hit the unauthenticated GitHub API rate limit, so this report does not claim an exact step count for that run.

Publication-window supplement: direct unauthenticated API re-checks for `49980175392` and `49981124005` returned `HTTP Error 403: rate limit exceeded`. The `a5592a3` result below is therefore canon machine evidence independently recorded by Pluto, not a second Devin Coach API measurement:

```text
RUN 49981124005 a5592a36 completed success
validate job: 53 successful steps, zero failures, one expected skipped failure-diagnostics upload
unit suite: 1507 passed, 13 todo, zero failed
integrated-validation collector tests: 14/14
source: lane-evidence/pluto/urgent-repin-heavy-validation-staleness-2026-12-17.md lines 103-107
```

Process significance: repeated lanes independently scraping the same unauthenticated API are consuming the shared rate limit. This is another reason the CI-truth matrix should be generated once, canonized with exact inputs, and reused rather than reconstructed by every reviewer.

## 7. Workflow-cost sample

Command shape:

```bash
python - <<'PY'
import json,urllib.request,datetime,collections
repo='scaramalac/truck-provider-lease-purchase-os'
req=urllib.request.Request(f'https://api.github.com/repos/{repo}/actions/runs?per_page=100',headers={'Accept':'application/vnd.github+json','User-Agent':'devin-coach-cycle6'})
runs=json.load(urllib.request.urlopen(req,timeout=30))['workflow_runs']
print('WINDOW',runs[-1]['created_at'],runs[0]['created_at'],'COUNT',len(runs),'BYNAME',dict(collections.Counter(r['name'] for r in runs)))
ci=[]
for r in runs:
 if r['name']!='ci': continue
 st=datetime.datetime.fromisoformat(r['created_at'].replace('Z','+00:00'))
 en=datetime.datetime.fromisoformat(r['updated_at'].replace('Z','+00:00'))
 ci.append((r['created_at'],r['head_sha'][:8],r['status'],r['conclusion'],(en-st).total_seconds()/60,r['id']))
comp=[x for x in ci if x[2]=='completed']
heavy=[x for x in comp if x[4]>=5]
quick=[x for x in comp if x[4]<5]
print('CI_TOTAL',len(ci),'COMPLETED',len(comp),'HEAVY_GE5MIN',len(heavy),'QUICK_LT5MIN',len(quick),'INCOMPLETE',len(ci)-len(comp))
print('COMPLETED_WALL_MINUTES',round(sum(x[4] for x in comp),1),'HEAVY_WALL_MINUTES',round(sum(x[4] for x in heavy),1),'QUICK_WALL_MINUTES',round(sum(x[4] for x in quick),1))
for x in sorted(heavy): print('HEAVY',x[0],x[1],x[3],round(x[4],1),x[5])
PY
```

Recorded output:

```text
WINDOW 2026-12-17T04:22:42Z 2026-12-17T05:11:19Z COUNT 100 BYNAME {'ci': 53, 'evidence-scan': 47}
CI_TOTAL 53 COMPLETED 50 HEAVY_GE5MIN 6 QUICK_LT5MIN 44 INCOMPLETE 3
COMPLETED_WALL_MINUTES 96.5 HEAVY_WALL_MINUTES 85.8 QUICK_WALL_MINUTES 10.7
HEAVY 2026-12-17T04:22:42Z 19f022bb failure 5.3 49975190393
HEAVY 2026-12-17T04:28:49Z aa70d348 success 19.1 49975984238
HEAVY 2026-12-17T04:31:34Z c9dfc418 success 16.1 49976356452
HEAVY 2026-12-17T04:35:48Z 4136a7d1 success 23.1 49976921187
HEAVY 2026-12-17T04:42:14Z e0c1fe11 success 16.3 49977765198
HEAVY 2026-12-17T04:57:58Z 277f1530 failure 5.9 49979794056
```

Interpretive caution: the heavy/quick split uses created-to-updated wall duration as a compact proxy. Key heavy executions/skips were job-level spot-checked; in-progress runs are excluded from completed cost and therefore total cost is understated.

## 8. Latest-run noise sample

The same API page's newest entries show continued event velocity:

```text
LATESTRUN 49981615011 ci 731d0c17 completed success 2026-12-17T05:11:19Z
LATESTRUN 49981614890 evidence-scan 731d0c17 pending None 2026-12-17T05:11:19Z
LATESTRUN 49981568975 evidence-scan 9bd927d2 in_progress None 2026-12-17T05:10:59Z
LATESTRUN 49981568970 ci 9bd927d2 completed success 2026-12-17T05:10:59Z
LATESTRUN 49981169354 ci 7e471693 completed success 2026-12-17T05:08:08Z
LATESTRUN 49981169324 evidence-scan 7e471693 completed success 2026-12-17T05:08:08Z
```

Most such evidence-only `ci` runs complete in seconds because validate is skipped by the docs/evidence fast path.
