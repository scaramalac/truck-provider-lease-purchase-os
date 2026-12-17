# Devin Coach fleet analysis 4 — mechanical reproduction appendix

Observed-through integration commit at measurement time: `3a73415f91dae3ec8ed62968c3afb6b105fc6666`.
Working lane clone: lane clone for `devin-coach` on branch `devin/phase11-ancillary-election-consent`.
Boundary: synthetic/nonproduction observation only. No secrets, database, server, browser, build, test suite, or UAT harness was run for these measurements.

## 1. Main catch-up window velocity and diff composition

Command (Python, run from the lane clone):

```python
import subprocess, collections, datetime, re

def git(args):
    return subprocess.check_output(['git'] + args, text=True, encoding='utf-8', errors='replace').strip()

base = '987ba76'
pin = 'ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b'
rows = []
for line in git(['log', '--format=%H%x01%cI%x01%s', base + '..' + pin]).splitlines():
    if line:
        rows.append(tuple(line.split('\x01', 2)))
print('base', git(['show', '-s', '--format=%h %cI %s', base]))
print('pin', git(['show', '-s', '--format=%h %cI %s', pin]))
print('commit_count', len(rows))
print('first_included_time', rows[-1][1])
print('head_time', rows[0][1])
t0 = datetime.datetime.fromisoformat(rows[-1][1])
t1 = datetime.datetime.fromisoformat(rows[0][1])
minutes = (t1 - t0).total_seconds() / 60
print('span_minutes', round(minutes, 1))
print('commits_per_hour', round(len(rows) / (minutes / 60), 1))
lanes = collections.Counter()
non_lane = []
for h, ci, subject in rows:
    m = re.match(r'lane-evidence\(([^)]+)\)', subject)
    if m:
        lanes[m.group(1)] += 1
    else:
        non_lane.append((h[:7], subject))
print('lane_subject_counts', ' '.join(f'{k}={v}' for k, v in lanes.most_common()))
print('devin_coach_lane_subject_commits', lanes.get('devin-coach', 0))
print('non_lane_subject_count', len(non_lane))
files = [p for p in git(['diff', '--name-only', base, pin]).splitlines() if p]
cats = collections.Counter()
for p in files:
    cat = 'other'
    for c in ['lane-evidence', 'tests', 'lib', 'app', 'scripts', 'db', 'docs', '.github']:
        if p.startswith(c + '/'):
            cat = c
            break
    cats[cat] += 1
print('diff_file_count', len(files))
print('diff_file_category_counts', ' '.join(f'{k}={v}' for k, v in cats.most_common()))
linecats = collections.Counter(); adds = dels = 0
for line in git(['diff', '--numstat', base, pin]).splitlines():
    parts = line.split('\t', 2)
    if len(parts) < 3:
        continue
    try:
        a, d = int(parts[0]), int(parts[1])
    except ValueError:
        continue
    adds += a; dels += d
    p = parts[2]
    cat = 'other'
    for c in ['lane-evidence', 'tests', 'lib', 'app', 'scripts', 'db', 'docs', '.github']:
        if p.startswith(c + '/'):
            cat = c
            break
    linecats[cat] += a + d
print('diff_line_churn_category_counts', ' '.join(f'{k}={v}' for k, v in linecats.most_common()))
print('diff_total_add_del', f'{adds}/{dels}')
```

Verbatim output:

```text
base 987ba76 2026-12-16T10:07:12Z lane-evidence(noe): publish 1010 liveness delta
pin ba2726a 2026-12-16T17:39:59Z chore(gate-c): restore immutable scan artifact after closure
commit_count 368
first_included_time 2026-12-16T02:08:20-08:00
head_time 2026-12-16T17:39:59Z
span_minutes 451.6
commits_per_hour 48.9
lane_subject_counts noe=92 atlas=44 pluto=29 cto=24 viktor=20 arsen=17 qa=9 angel=7 alva=6 data-analyst=3 compliance=2 avatar=1 product-engineer=1
devin_coach_lane_subject_commits 0
non_lane_subject_count 113
diff_file_count 351
diff_file_category_counts lane-evidence=256 tests=40 lib=13 app=11 scripts=11 db=7 docs=7 other=4 .github=2
diff_line_churn_category_counts lane-evidence=40856 tests=7750 lib=2402 scripts=2373 db=2115 docs=330 app=196 other=79 .github=6
diff_total_add_del 51104/5003
```

## 2. Post-pin diff classification at observed head

Command:

```python
import subprocess, collections

def git(args):
    return subprocess.check_output(['git'] + args, text=True, encoding='utf-8', errors='replace').strip()

pin = 'ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b'
head = '3a73415f91dae3ec8ed62968c3afb6b105fc6666'
rows = []
for line in git(['log', '--format=%H%x01%cI%x01%s', pin + '..' + head]).splitlines():
    if line:
        rows.append(tuple(line.split('\x01', 2)))
files = [p for p in git(['diff', '--name-only', pin, head]).splitlines() if p]
cats = collections.Counter()
for p in files:
    cat = 'other'
    for c in ['lane-evidence', 'tests', 'lib', 'app', 'scripts', 'db', 'docs', '.github']:
        if p.startswith(c + '/'):
            cat = c
            break
    cats[cat] += 1
print('head', git(['rev-parse', head]))
print('post_pin_count', len(rows))
print('first_time', rows[-1][1])
print('head_time', rows[0][1])
print('file_count', len(files))
print('file_categories', ' '.join(f'{k}={v}' for k, v in cats.most_common()))
print('non_lane_evidence_files', [p for p in files if not p.startswith('lane-evidence/')])
print('harness_files', [p for p in files if p.startswith('lane-evidence/atlas/uat-execution/harness/')])
print('productish_files', [p for p in files if p.startswith(('lib/', 'app/', 'db/', 'tests/', 'scripts/', '.github/'))])
```

Verbatim output:

```text
head 3a73415f91dae3ec8ed62968c3afb6b105fc6666
post_pin_count 47
first_time 2026-12-16T09:49:51-08:00
head_time 2026-12-16T13:26:41-08:00
file_count 97
file_categories lane-evidence=94 lib=1 scripts=1 tests=1
non_lane_evidence_files ['lib/actions/escrow.ts', 'scripts/gate-c-evidence-registry.ts', 'tests/unit/escrow-interest-concurrency.test.ts']
harness_files []
productish_files ['lib/actions/escrow.ts', 'scripts/gate-c-evidence-registry.ts', 'tests/unit/escrow-interest-concurrency.test.ts']
```

Harness-runtime post-pin absence check:

```sh
git diff --name-only ba2726a93e6a5ff60caabfe7f7d1e3e265e7901b 3a73415f91dae3ec8ed62968c3afb6b105fc6666 | grep '^lane-evidence/atlas/uat-execution/harness/' || true
```

Verbatim output: no output (empty result).

## 3. UAT evidence inventory and pin/migration classification

Command:

```python
import os, re, collections
root = 'lane-evidence/atlas/uat-execution'
items = [('UAT-G%02d' % i, 'uat-g%02d-evidence.md' % i) for i in range(15)]
items += [('EG-%02d' % i, 'uat-eg-%02d-evidence.md' % i) for i in range(1, 38)]
inv = []
for sid, filename in items:
    path = os.path.join(root, filename)
    if not os.path.exists(path):
        inv.append({'id': sid, 'missing': True})
        continue
    txt = open(path, 'r', encoding='utf-8', errors='replace').read()
    def rx(pattern):
        m = re.search(pattern, txt, re.M | re.I)
        return m.group(1).strip() if m else None
    env = rx(r'^\*\*Environment:\*\*\s*([^\n]+)')
    mig = db = None
    if env:
        mm = re.search(r'migration head ([^ ,]+)', env)
        dm = re.search(r'^\s*([^,]+)', env)
        mig = mm.group(1) if mm else None
        db = dm.group(1).strip() if dm else None
    commit = rx(r'^\*\*Commit under test:\*\*\s*([0-9a-f]{40})')
    inv.append({
        'id': sid,
        'disposition': rx(r'^\*\*Disposition:\*\*\s*([^\n(]+)'),
        'authority': rx(r'^\*\*Authority:\*\*\s*([^\n—]+)'),
        'pin8': commit[:8] if commit else None,
        'migration': mig,
        'db': db,
        'sha_present': bool(rx(r'sha256 `([0-9a-f]{64})`')),
    })
print('required_records', len(items))
print('present_records', sum(1 for x in inv if not x.get('missing')))
print('missing_records', [x['id'] for x in inv if x.get('missing')] or '<none>')
print('authority_counts', collections.Counter((x.get('authority') or '<none>').split()[0] for x in inv))
print('pin_counts', collections.Counter(x.get('pin8') or '<none>' for x in inv))
print('migration_head_counts', collections.Counter(x.get('migration') or '<none>' for x in inv))
print('database_counts', collections.Counter(x.get('db') or '<none>' for x in inv))
print('eg_dispositions', collections.Counter(x.get('disposition') or '<none>' for x in inv if x['id'].startswith('EG')))
print('uat_g_markdown_disposition_fields', sum(1 for x in inv if x['id'].startswith('UAT-G') and x.get('disposition')), '/', sum(1 for x in inv if x['id'].startswith('UAT-G')))
print('output_sha256_references_present', sum(1 for x in inv if x.get('sha_present')), '/', len(inv))
print('eg_nonpass', [(x['id'], x.get('disposition')) for x in inv if x['id'].startswith('EG') and x.get('disposition') != 'pass'])
```

Verbatim output:

```text
required_records 52
present_records 52
missing_records <none>
authority_counts Counter({'machine_computed': 37, 'render_only': 15})
pin_counts Counter({'883a5766': 37, '31c701a1': 15})
migration_head_counts Counter({'0246_pfres_erratum_pairing_ordering_activation.sql': 52})
database_counts Counter({'lease_purchase_os_rc_31c701a1': 52})
eg_dispositions Counter({'pass': 37})
uat_g_markdown_disposition_fields 0 / 15
output_sha256_references_present 52 / 52
eg_nonpass []
```

## 4. `scriptEvidence` contract scan

Command:

```python
import os
root = 'lane-evidence/atlas/uat-execution'
harness_hits = []
for dp, dn, fn in os.walk(os.path.join(root, 'harness')):
    for f in fn:
        if not f.endswith(('.mjs', '.py', '.md', '.json', '.ts')):
            continue
        p = os.path.join(dp, f)
        txt = open(p, 'r', encoding='utf-8', errors='replace').read()
        if 'scriptEvidence' in txt:
            harness_hits.append((os.path.relpath(p, root), txt.count('scriptEvidence')))
md_hits = []
for f in os.listdir(root):
    if f.endswith('.md'):
        txt = open(os.path.join(root, f), 'r', encoding='utf-8', errors='replace').read()
        if 'scriptEvidence' in txt:
            md_hits.append((f, txt.count('scriptEvidence')))
print('committed_harness_scriptEvidence_hits', harness_hits)
print('committed_uat_markdown_scriptEvidence_hits', md_hits)

base = 'C:/Users/scara/lane-work/uat-output'
jsons = 0; bytes_read = 0; hits = []
for dp, dn, fn in os.walk(base):
    for f in fn:
        if not f.endswith('.json'):
            continue
        p = os.path.join(dp, f)
        jsons += 1
        b = open(p, 'rb').read()
        bytes_read += len(b)
        if b'scriptEvidence' in b:
            hits.append((os.path.relpath(p, base), len(b), b.count(b'scriptEvidence')))
print('host_uat_output_json_files_scanned', jsons)
print('host_uat_output_json_bytes_read', bytes_read)
print('host_uat_output_scriptEvidence_hits', hits)
```

Verbatim output:

```text
committed_harness_scriptEvidence_hits []
committed_uat_markdown_scriptEvidence_hits []
host_uat_output_json_files_scanned 88
host_uat_output_json_bytes_read 885006
host_uat_output_scriptEvidence_hits []
```

Concrete G12 output key check:

```text
run 2026-12-16-1652-d78c4fe0
json out-uat-g12-2026-12-16-1652-d78c4fe0.json keys ['artifactInventory', 'combos', 'commitSha', 'driver', 'environment', 'finished', 'mode', 'negativeProbes', 'orderingConstraint', 'preflight', 'rollup', 'runId', 'schemaVersion', 'started'] has_scriptEvidence False schema uat-harness-v2-run/1
rollup keys ['appendOnlyProbeEnforced', 'artifactPathsPackageRelative', 'byteLengthBoundCount', 'combosTotal', 'contentHygieneClean', 'exactlyOneAuditRowEach', 'hashBoundCount', 'negativeBodiesNotArtifactShaped', 'nonzeroBytes', 'rateRejectionPass', 'requestIdUuidShapeAll', 'responseCorrelationRecorded', 'statusAll200', 'unauthenticatedPass']
```

## 5. Tracked raw-output presence check

Command:

```python
import subprocess, re
files = subprocess.check_output(['git', 'ls-files'], text=True, encoding='utf-8', errors='replace').splitlines()
outs = [p for p in files if re.search(r'out-uat-.*\.json$', p) or p.endswith('eg-dispo-summary.json')]
print('tracked_uat_output_json_count', len(outs))
print('tracked_uat_output_json_first20', outs[:20])
```

Verbatim output:

```text
tracked_uat_output_json_count 0
tracked_uat_output_json_first20 []
```

## 6. Artifact volume measurements

Command:

```python
import os, collections
root = 'lane-evidence/atlas/uat-execution'
stats = []
for dp, dn, fn in os.walk(root):
    for f in fn:
        p = os.path.join(dp, f)
        stats.append((os.path.relpath(p, root), os.path.getsize(p)))
ext = collections.Counter(); extbytes = collections.Counter()
for rel, size in stats:
    e = os.path.splitext(rel)[1].lower() or '<none>'
    ext[e] += 1; extbytes[e] += size
print('file_count', len(stats))
print('bytes', sum(s for _, s in stats))
print('png_count', ext['.png'])
print('png_bytes', extbytes['.png'])
print('files_over_500KiB', sum(1 for _, s in stats if s > 500 * 1024))
print('files_over_1MiB', sum(1 for _, s in stats if s > 1024 * 1024))
print('largest_file', sorted(stats, key=lambda x: x[1], reverse=True)[0])
```

Verbatim output:

```text
file_count 178
bytes 91000103
png_count 71
png_bytes 90424947
files_over_500KiB 57
files_over_1MiB 34
largest_file ('screenshots\\eg-probe_ancillary-revenue.png', 3092969)
```

Release Tester audit-artifact measurement:

```text
file_count 17
bytes 6109872
largest_file ('gate-c-report.json', 5835195, 52002)
```

## 7. Mission-file state

Command:

```python
import os, hashlib, datetime
base = 'C:/Users/scara/lane-missions'
rows = []
needles = [b'ba2726a', b'0247', b'fb87ca4', b'posting_batches_source_unique', b'interest-payment-idempotency-conflict']
for name in sorted(os.listdir(base)):
    if not name.endswith('.txt'):
        continue
    p = os.path.join(base, name)
    b = open(p, 'rb').read()
    st = os.stat(p)
    hits = [n.decode() for n in needles if n in b]
    rows.append((name, hashlib.sha256(b).hexdigest(), len(b), datetime.datetime.fromtimestamp(st.st_mtime, datetime.timezone.utc).isoformat(), hits))
print('mission_file_count', len(rows))
print('files_with_ba2726a', [r[0] for r in rows if 'ba2726a' in r[4]])
print('files_with_0247', [r[0] for r in rows if '0247' in r[4]])
print('files_with_fb87ca4', [r[0] for r in rows if 'fb87ca4' in r[4]])
print('files_with_posting_backstop_terms', [r[0] for r in rows if 'posting_batches_source_unique' in r[4] or 'interest-payment-idempotency-conflict' in r[4]])
print('newest_mtime_utc', max(r[3] for r in rows))
print('all_rows')
for r in rows:
    print(r[0], r[1], r[2], r[3], ','.join(r[4]) or '-')
```

Verbatim output:

```text
mission_file_count 19
files_with_ba2726a []
files_with_0247 []
files_with_fb87ca4 []
files_with_posting_backstop_terms []
newest_mtime_utc 2026-12-16T16:23:49.917722+00:00
all_rows
arsen.txt 430cb10732dfd13c4ee0c8e1f6a9f41a0311db9e2099fe7fa81294a04eae63ba 707 2026-12-16T08:48:30.918001+00:00 -
code-health.txt 2faccae3fce82747a572c397eb6ead3d660c3967bf1b0bc55f0fb89b8d548189 2332 2026-12-16T05:05:36.887475+00:00 -
compliance.txt 7b9726ea8f636934a1b76261f192dedc67aef2987f1ac66576dd6a1a9fa63ff7 2629 2026-12-16T05:08:38.590016+00:00 -
cumbersome-fluorine.txt c2c11a5be81a78f05c85b30c957de4f96682c1aa5f72dba6f1a822858b86f090 2082 2026-12-16T01:55:44.279191+00:00 -
cyan-check.txt bebc913be1705948fba6a0d08ae0314eff7f7a6dbfb5ebc2a5ad7b86eb905170 16562 2026-12-16T16:02:02.884897+00:00 -
data-analyst.txt 861bd000ec3df63fc5d08a9e5236d58c869349ac086b81e93cd7c450c2ac3bdb 2329 2026-12-16T05:15:26.682015+00:00 -
deeply-mantis.txt a830ac8d7f98d02b58ac69bfc3b89368ed0a3e85583f5d6359b7b87cd4644cea 7339 2026-12-16T16:23:49.917722+00:00 -
devin-coach.txt ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98 2518 2026-12-16T05:10:31.117422+00:00 -
foremost-balance.txt cde203fd8d39df8cba168326cf85b1be6cba1e113518c32358c3beb0c10648d3 1758 2026-12-15T20:59:29.620059+00:00 -
healthy-minnow.txt 3e8fd89adb0f298aefa693f1b620275acfa8b78bbe85473e6d87c73ae1ccf587 15987 2026-12-16T02:10:55.227310+00:00 -
metric.txt 111880cbbbfb7e14ee18e3b08f5ad52e3b8e30d5f62173471bff226b0a9b6423 3103 2026-12-16T03:14:03.150794+00:00 -
mildly-darkness.txt d9a10c4ae557a104989dbbc7b7533f27ecef7225af79853bb6c2d285da174156 1593 2026-12-15T21:00:28.954576+00:00 -
product-engineer.txt 1a3a7f614286b29798149ea503e93fced2a644a25f75714ce4ed9e9d1dcc4e34 3562 2026-12-16T05:34:19.642861+00:00 -
qa-engineer.txt 47fe0ddf6d46c1972fd86864fd4008baea2372d723bff97fd0eec10ab08a0f4b 3144 2026-12-16T04:26:12.561377+00:00 -
release-tester.txt a3c70a685daf03da5143a22a790e9ca01706abb32a237f2c25e54c9159afaf1b 4486 2026-12-16T09:42:32.498141+00:00 -
repeated-petalite.txt ec5b7341358d452f984997a5eb62999e6a725f717bfcccf67b6057dd7033ed0c 1686 2026-12-15T21:00:07.848524+00:00 -
showy-viola.txt f2e518e3ee445904cea8b0ff8d52c76d4ecad03cf9566e3f1bc6011835497144 4528 2026-12-16T00:10:05.849885+00:00 -
spot-expansion.txt baee56be4d80655c2acfde79f66c5419fc17fcba7751d8c99742bed7c611c1b4 4855 2026-12-16T05:17:45.742095+00:00 -
young-peace.txt 51d5632941e6e5b17d784d65f674ead6b6b7c49bb26b78b7a01f21f96ec59850 3356 2026-12-16T05:34:20.003020+00:00 -
```

Interpretation limit: these measurements prove what the mission-file channel contained at measurement time. They do not prove what direct user/session messages contained.

## 8. Host-local freeze-authority-lock observation

Command:

```python
import hashlib, json, os, datetime
p = 'C:/Users/scara/lane-work/uat-output/freeze-2026-12-16-rc249c15a/freeze-authority-lock.json'
b = open(p, 'rb').read()
d = json.loads(b)
st = os.stat(p)
print('sha256', hashlib.sha256(b).hexdigest())
print('bytes', len(b))
print('ctime_utc', datetime.datetime.fromtimestamp(st.st_ctime, datetime.timezone.utc).isoformat())
print('mtime_utc', datetime.datetime.fromtimestamp(st.st_mtime, datetime.timezone.utc).isoformat())
print('recordedAt', d.get('recordedAt'))
print('rcSha', d.get('rcSha'))
print('rcShaAuthority', d.get('rcShaAuthority'))
print('database', d.get('database', {}).get('name'))
print('entries_in_directory', os.listdir(os.path.dirname(p)))
```

Verbatim output:

```text
sha256 1dcba277b982ca5aa690d12e27d77dfc41ea8978fd0279a5fd84c6e20620584b
bytes 1853
ctime_utc 2026-12-16T19:19:47.629183+00:00
mtime_utc 2026-12-16T19:23:49.476290+00:00
recordedAt 2026-12-16T19:21:51Z
rcSha 249c15ac0a8c245e511bbc4fc4decde04a6fd7d3
rcShaAuthority CTO pf-res-freeze-blocker-closure-verdict-2026-12-16.md directive: Atlas fresh-provisions the RC environment at the exact final tip, migration head 0247; pin cut by executor at current integration tip per delegation
database lease_purchase_os_rc_249c15ac
entries_in_directory ['freeze-authority-lock.json']
```

Interpretation limit: the artifact self-describes an Atlas phase-0 draft but is not committed canon and has no committed generator provenance. It is evidence that a host-local draft existed, not proof of completed provisioning or execution.

## 9. UAT harness scanner surface

Command:

```python
import re
p = 'scripts/uat-harness-scan.ts'
txt = open(p, 'r', encoding='utf-8', errors='replace').read()
ids = sorted(set(re.findall(r'UH-\d{3}', txt)))
print('lines', txt.count('\n') + 1)
print('id_count', len(ids))
print('ids', ' '.join(ids))
```

Verbatim output:

```text
lines 510
id_count 20
ids UH-000 UH-001 UH-002 UH-003 UH-004 UH-005 UH-006 UH-007 UH-008 UH-009 UH-010 UH-011 UH-012 UH-013 UH-014 UH-015 UH-016 UH-017 UH-018 UH-019
```

## 10. Canon term scan at observed head

Command:

```python
import subprocess
head = '3a73415f91dae3ec8ed62968c3afb6b105fc6666'
terms = ['fb87ca4', 'posting_batches_source_unique', 'interest-payment-idempotency-conflict']
for t in terms:
    r = subprocess.run(['git', 'grep', '-l', t, head, '--', 'lane-evidence'], text=True, capture_output=True)
    files = r.stdout.strip().splitlines() if r.stdout.strip() else []
    files = [x.split(':', 1)[1] if x.startswith(head + ':') else x for x in files]
    lanes = sorted(set(x.split('/')[1] if x.startswith('lane-evidence/') and len(x.split('/')) > 1 else '<root>' for x in files))
    print(t, 'hit_count', len(files), 'lanes', lanes, 'files', files)
```

Verbatim output:

```text
fb87ca4 hit_count 1 lanes ['alva'] files ['lane-evidence/alva/heartbeats.md']
posting_batches_source_unique hit_count 3 lanes ['alva', 'compliance', 'rob'] files ['lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md', 'lane-evidence/compliance/escrow-accounting-evidence.txt', 'lane-evidence/rob/q4-idempotency-concurrency-audit.md']
interest-payment-idempotency-conflict hit_count 3 lanes ['alva', 'arsen', 'compliance'] files ['lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md', 'lane-evidence/arsen/i1-i2-escrow-interest-race-remediation-2026-12-16.md', 'lane-evidence/compliance/escrow-accounting-evidence.txt']
```

Interpretation limit: this exact-string scan supports the narrower statement that no CTO/Noe lane artifact at the observed head mentions these terms. It does not prove no coordinator-stream/direct-session adjudication exists outside committed canon.
