# Fleet analysis 3 — exact mechanical reproduction

Observed-through integration commit: `4153ef6`.
Working directory used: `C:\Users\scara\lane-work\devin-coach`.
No secrets were read or written. Python snippets are complete commands, not abbreviated pseudocode. Outputs are copied verbatim from the runs reflected in `lane-evidence/devin-coach/fleet-analysis-3.md`. On this Windows host, Python subprocess output may use CRLF transport newlines; exact-output comparison normalizes only that transport framing, not bytes or tokens inside the output.

## R1. Window velocity and commit classification

```bash
python - <<'PY'
import subprocess,datetime,re,os,collections
base='023dbca'; head='4153ef6'
raw=subprocess.check_output(['git','log','--format=@%H%x09%cI%x09%s','--name-only',base+'..'+head],text=True)
commits=[]; cur=None
for line in raw.splitlines():
 if line.startswith('@'):
  h,ci,s=line[1:].split('\t',2); cur={'h':h,'ci':ci,'s':s,'files':[]}; commits.append(cur)
 elif line.strip() and cur is not None: cur['files'].append(line.strip())
def parse(s): return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
times=[parse(c['ci']) for c in commits]; span=(max(times)-min(times)).total_seconds()/60
fmt=lambda d:d.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
print('window',base+'..'+head); print('commit_count',len(commits)); print('utc_first_included',fmt(min(times))); print('utc_head',fmt(max(times))); print('span_minutes',round(span,1)); print('commits_per_hour',round(len(commits)/(span/60),1))
print('lane_evidence_subjects',sum(1 for c in commits if c['s'].lower().startswith('lane-evidence')))
print('scan_subjects_case_insensitive',sum(1 for c in commits if re.search('scan',c['s'],re.I)))
def docsish(f): return f.startswith('docs/') or f.startswith('lane-evidence/') or f in ('README.md','AGENTS.md') or f.endswith('.md')
non=[c for c in commits if any(not docsish(f) for f in c['files'])]
print('commits_with_nondocsish_files',len(non))
files=subprocess.check_output(['git','diff','--name-only',base+'..'+head],text=True).splitlines()
le=[f for f in files if f.startswith('lane-evidence/')]
tree=subprocess.check_output(['git','ls-tree','-r','-l',head,'--','lane-evidence'],text=True)
sizes={}
for line in tree.splitlines():
 parts=line.split(None,4)
 if len(parts)==5 and parts[1]=='blob': sizes[parts[4]]=int(parts[3])
missing=[f for f in le if f not in sizes]
stats=collections.defaultdict(lambda:[0,0])
for f in le:
 if f not in sizes: continue
 ext=os.path.splitext(f)[1].lower() or '<none>'; sz=sizes[f]; stats[ext][0]+=1; stats[ext][1]+=sz
print('lane_evidence_files_in_cumulative_diff',len(le))
print('files_present_at_head',len(le)-len(missing),'missing_at_head',len(missing))
print('committed_head_bytes_for_present_files',sum(v[1] for v in stats.values()))
for ext,(n,sz) in sorted(stats.items(),key=lambda kv:-kv[1][1]): print(ext,n,sz)
png=[f for f in le if f.lower().endswith('.png') and f in sizes]
print('png_files',len(png),'png_bytes',sum(sizes[f] for f in png),'png_over_500k',sum(sizes[f]>500000 for f in png),'png_bytes_over_500k',sum(sizes[f] for f in png if sizes[f]>500000),'png_over_1mb',sum(sizes[f]>1000000 for f in png))
PY
```

Output:

```text
window 023dbca..4153ef6
commit_count 76
utc_first_included 2026-12-16T07:43:44Z
utc_head 2026-12-16T08:40:29Z
span_minutes 56.8
commits_per_hour 80.4
lane_evidence_subjects 37
scan_subjects_case_insensitive 5
commits_with_nondocsish_files 29
lane_evidence_files_in_cumulative_diff 146
files_present_at_head 146 missing_at_head 0
committed_head_bytes_for_present_files 31887915
.png 55 30446327
.txt 48 1105811
.md 35 316847
.json 8 18930
png_files 55 png_bytes 30446327 png_over_500k 18 png_bytes_over_500k 22269747 png_over_1mb 8
```

PNG addition-status corroboration:

```bash
python - <<'PY'
import subprocess,collections
base='023dbca'; head='4153ef6'
raw=subprocess.check_output(['git','diff','--name-status',base+'..'+head],text=True)
tree=subprocess.check_output(['git','ls-tree','-r','-l',head,'--','lane-evidence'],text=True)
sizes={}
for line in tree.splitlines():
 parts=line.split(None,4)
 if len(parts)==5 and parts[1]=='blob': sizes[parts[4]]=int(parts[3])
counts=collections.Counter(); png_added=[]; png_other=[]
for line in raw.splitlines():
 parts=line.split('\t')
 if len(parts)>=2:
  st,path=parts[0],parts[-1]
  if path.startswith('lane-evidence/') and path.lower().endswith('.png'):
   counts[st[0]]+=1
   (png_added if st.startswith('A') else png_other).append((st,path))
print('png_status_counts',dict(counts))
print('added_count',len(png_added),'other',png_other[:10])
print('added_bytes',sum(sizes.get(p,0) for _,p in png_added))
PY
```

Output:

```text
png_status_counts {'A': 55}
added_count 55 other []
added_bytes 30446327
```

## R2. UAT evidence inventory/schema state

```bash
python - <<'PY'
import subprocess,re,collections
commit='4153ef6'
root='lane-evidence/atlas/uat-execution'
raw=subprocess.check_output(['git','ls-tree','-r','--name-only',commit,'--',root],text=True)
paths=sorted(p for p in raw.splitlines() if re.search(r'/uat-[^/]+-evidence\.md$',p))
def show(path):
 return subprocess.check_output(['git','show',commit+':'+path]).decode('utf-8','replace')
def exists(path):
 return subprocess.run(['git','cat-file','-e',commit+':'+path],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0
ids=[]; disp=collections.Counter(); pins=collections.Counter(); shapes=collections.defaultdict(int); operator_count=0
for path in paths:
 t=show(path); name=path.rsplit('/',1)[-1]
 m=re.match(r'uat-(g\d+|eg-\d+)-evidence\.md',name,re.I); ids.append(m.group(1).upper() if m else name)
 d=re.search(r'^\*\*Disposition:\*\*\s*(.+)$',t,re.M); disp[d.group(1).strip().split()[0] if d else '<missing>']+=1
 cm=re.search(r'^\*\*Commit under test:\*\*\s*([0-9a-f]{40})',t,re.M); pins[cm.group(1) if cm else '<missing>']+=1
 labs=[]
 for line in t.splitlines()[:12]:
  for lab in ['Executed','Execution window','Started','Finished']:
   if ('**'+lab+':**') in line: labs.append(lab)
 shapes['+'.join(labs) or '<none>']+=1
 operator_count += bool(re.search(r'^\*\*Operator role:\*\*',t,re.M))
required=[f'G{i:02d}' for i in range(0,15)]+[f'EG-{i:02d}' for i in range(1,38)]
index_path=root+'/INDEX.md'
index_text=show(index_path).lower() if exists(index_path) else ''
print('required_scripts',len(required))
print('records_present',len(paths))
print('missing_ids',','.join(x for x in required if x not in ids) or '<none>')
print('disposition_first_token_counts',dict(disp))
print('pin_counts',dict(pins))
print('explicit_operator_role_field_count',operator_count)
print('time_field_shape_counts',dict(shapes))
print('index_exists',exists(index_path))
print('rollup_files',len([p for p in raw.splitlines() if 'rollup' in p.rsplit('/',1)[-1].lower()]))
print('verbatim_nonauthorization_in_index','does not authorize production use' in index_text)
PY
```

Output:

```text
required_scripts 52
records_present 52
missing_ids <none>
disposition_first_token_counts {'pass': 51, 'fail-open': 1}
pin_counts {'7a63e227c73d7fdb564b1a3c5519b0060369cd5b': 52}
explicit_operator_role_field_count 0
time_field_shape_counts {'Executed': 42, 'Started+Finished': 8, 'Execution window': 2}
index_exists True
rollup_files 0
verbatim_nonauthorization_in_index False
```

Required-wording probe:

```bash
python - <<'PY'
import subprocess
commit='4153ef6'
path='lane-evidence/atlas/uat-execution/INDEX.md'
t=subprocess.check_output(['git','show',commit+':'+path]).decode('utf-8','replace').lower()
for phrase in ['not production authorization','does not constitute legal','synthetic-development evidence only','synthetic-only boundary absolute']:
 print(phrase,phrase in t)
PY
```

Output:

```text
not production authorization False
does not constitute legal False
synthetic-development evidence only False
synthetic-only boundary absolute True
```

Pin-distance probe:

```bash
python - <<'PY'
import subprocess,datetime
pin='7a63e227c73d7fdb564b1a3c5519b0060369cd5b'; head='4153ef6'
count=int(subprocess.check_output(['git','rev-list','--count',pin+'..'+head],text=True).strip())
base=subprocess.check_output(['git','show','-s','--format=%cI',pin],text=True).strip(); tip=subprocess.check_output(['git','show','-s','--format=%cI',head],text=True).strip()
def parse(s): return datetime.datetime.fromisoformat(s.replace('Z','+00:00'))
mins=(parse(tip)-parse(base)).total_seconds()/60
raw=subprocess.check_output(['git','log','--format=@%H','--name-only',pin+'..'+head],text=True)
rows=[]; cur=None
for line in raw.splitlines():
 if line.startswith('@'):
  cur=line[1:]; rows.append([cur,[]])
 elif line.strip() and cur:
  rows[-1][1].append(line.strip())
def docsish(f): return f.startswith('docs/') or f.startswith('lane-evidence/') or f in ('README.md','AGENTS.md') or f.endswith('.md')
nd=[h[:7] for h,fs in rows if any(not docsish(f) for f in fs)]
print('commits_since_pin',count)
print('minutes_since_pin',round(mins,1))
print('commits_since_pin_with_nondocsish_files',len(nd))
print('first_nondocsish_after_pin',list(reversed(nd))[:8])
PY
```

Output:

```text
commits_since_pin 223
minutes_since_pin 367.8
commits_since_pin_with_nondocsish_files 74
first_nondocsish_after_pin ['5ada32d', '5281789', '6fc920b', 'a13fdd2', '0728e16', 'f381169', '864741d', 'a9c563c']
```

## R3. Evidence chronology spot check

```bash
python - <<'PY'
import subprocess,re,datetime
head='4153ef6'
for rel in ['lane-evidence/atlas/uat-execution/uat-g10-evidence.md','lane-evidence/atlas/uat-execution/uat-g11-evidence.md','lane-evidence/atlas/uat-execution/uat-g14-evidence.md']:
 h=subprocess.check_output(['git','log','--diff-filter=A','--format=%H',head,'--',rel],text=True).strip().splitlines()[-1]
 ci=subprocess.check_output(['git','show','-s','--format=%cI',h],text=True).strip()
 cd=datetime.datetime.fromisoformat(ci.replace('Z','+00:00')).astimezone(datetime.timezone.utc)
 t=subprocess.check_output(['git','show',head+':'+rel]).decode('utf-8','replace')
 head_lines='\n'.join(t.splitlines()[:12])
 times=[datetime.datetime.fromisoformat(x.replace('Z','+00:00')).astimezone(datetime.timezone.utc) for x in re.findall(r'20\d\d-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?Z',head_lines)]
 fmt=lambda d:d.strftime('%Y-%m-%dT%H:%M:%SZ')
 print(rel.split('/')[-1],h[:7],'committer_utc',fmt(cd),'evidence_first_utc',fmt(min(times)),'evidence_last_utc',fmt(max(times)),'commit_minus_evidence_end_minutes',round((cd-max(times)).total_seconds()/60,1))
PY
```

Output:

```text
uat-g10-evidence.md 2a7007b committer_utc 2026-12-16T08:13:54Z evidence_first_utc 2026-12-16T08:40:00Z evidence_last_utc 2026-12-16T09:05:00Z commit_minus_evidence_end_minutes -51.1
uat-g11-evidence.md e26090f committer_utc 2026-12-16T08:20:08Z evidence_first_utc 2026-12-16T09:05:00Z evidence_last_utc 2026-12-16T09:35:00Z commit_minus_evidence_end_minutes -74.9
uat-g14-evidence.md f7acecf committer_utc 2026-12-16T07:47:23Z evidence_first_utc 2026-12-16T08:05:00Z evidence_last_utc 2026-12-16T08:25:00Z commit_minus_evidence_end_minutes -37.6
```

## R4. Committed-blob capture shape

```bash
python - <<'PY'
import subprocess,re
commit='4153ef6'
needle=(chr(92)+'r').encode()
raw=subprocess.check_output(['git','ls-tree','-r','--name-only',commit,'--','lane-evidence/atlas/uat-execution'],text=True)
files=[p for p in raw.splitlines() if re.search(r'/uat-[^/]+-evidence\.md$',p)]
rows=[]; total=0; crlf=0
for p in files:
 b=subprocess.check_output(['git','show',commit+':'+p])
 n=b.count(needle); c=b.count(b'\r\n')
 if n: rows.append((p.split('/')[-1],n)); total+=n
 crlf+=c
print('committed_uat_files',len(files))
print('files_with_literal_backslash_r',len(rows))
print('total_literal_backslash_r_occurrences',total)
print('per_file',','.join(f'{n}:{c}' for n,c in rows))
print('committed_crlf_endings_total',crlf)
PY
```

Output:

```text
committed_uat_files 52
files_with_literal_backslash_r 11
total_literal_backslash_r_occurrences 279
per_file uat-g00-evidence.md:16,uat-g01-evidence.md:16,uat-g02-evidence.md:16,uat-g03-evidence.md:16,uat-g04-evidence.md:77,uat-g05-evidence.md:77,uat-g06-evidence.md:23,uat-g07-evidence.md:23,uat-g10-evidence.md:6,uat-g11-evidence.md:1,uat-g12-evidence.md:8
committed_crlf_endings_total 0
```

Reproduction caution verified separately:

```bash
git config --get core.autocrlf || echo unset
python - <<'PY'
import subprocess
commit='4153ef6'
p='lane-evidence/atlas/uat-execution/uat-g10-evidence.md'
wb=open(p,'rb').read()
bb=subprocess.check_output(['git','show',commit+':'+p])
print('working_crlf',wb.count(b'\r\n'),'blob_crlf',bb.count(b'\r\n'))
PY
```

Output shape on this clone:

```text
true
working_crlf 66 blob_crlf 0
```

## R5. Registry adjudication state

```bash
python - <<'PY'
import subprocess,re,collections
commit='4153ef6'
s=subprocess.check_output(['git','show',commit+':scripts/gate-c-evidence-registry.ts']).decode('utf-8','replace')
positions=[(m.start(),m.group(1)) for m in re.finditer(r'^    id: "(scan-\d+)",$',s,re.M)]
counts=collections.Counter(); mism=[]
for idx,(pos,eid) in enumerate(positions):
 end=positions[idx+1][0] if idx+1<len(positions) else s.index('];',pos)
 e=s[pos:end]
 status=re.search(r'adjudicationStatus: "([^"]*)"',e); approval=re.search(r'approvalSource: "([^"]*)"',e)
 sp=bool(status and 'pending security-reviewer spot-adjudication' in status.group(1)); ap=bool(approval and 'pending security-reviewer spot-adjudication' in approval.group(1))
 counts['entries']+=1; counts['status_pending']+=sp; counts['approval_pending']+=ap; counts['either_pending']+=sp or ap; counts['no_status']+=not bool(status)
 if sp != ap: mism.append((eid,'approval_only' if ap else 'status_only'))
print('registry_entries',counts['entries'])
print('status_pending_spot_adjudication',counts['status_pending'])
print('approval_source_pending_spot_adjudication',counts['approval_pending'])
print('either_pending_spot_adjudication',counts['either_pending'])
print('entries_without_adjudication_status',counts['no_status'])
print('status_approval_mismatches',len(mism),mism)
for eid in ['scan-306','scan-307','scan-308']:
 m=re.search(r'id: "'+eid+r'",([\s\S]*?)\n  \},',s)
 print(eid,(re.search(r'adjudicationStatus: "([^"]*)"',m.group(1)).group(1) if m and re.search(r'adjudicationStatus: "([^"]*)"',m.group(1)) else '<none>') if m else 'missing')
PY
```

Output:

```text
registry_entries 305
status_pending_spot_adjudication 168
approval_source_pending_spot_adjudication 169
either_pending_spot_adjudication 169
entries_without_adjudication_status 119
status_approval_mismatches 1 [('scan-300', 'approval_only')]
scan-306 batch-registered by Noe to prevent silent fixture-callback omission; pending security-reviewer spot-adjudication
scan-307 batch-registered by Noe to prevent silent fixture-callback omission; pending security-reviewer spot-adjudication
scan-308 batch-registered by Noe to prevent silent fixture-callback omission; pending security-reviewer spot-adjudication
```

## R6. Commit subject/path coherence

```bash
python - <<'PY'
import subprocess
base='023dbca'; head='4153ef6'
raw=subprocess.check_output(['git','log','--format=@%H%x09%s','--name-only',base+'..'+head],text=True)
commits=[]; cur=None
for line in raw.splitlines():
 if line.startswith('@'):
  h,s=line[1:].split('\t',1); cur={'h':h,'s':s,'files':[]}; commits.append(cur)
 elif line.strip() and cur is not None: cur['files'].append(line.strip())
lane=[c for c in commits if c['s'].lower().startswith('lane-evidence')]
zero=[]; mixed=[]
for c in lane:
 le=[f for f in c['files'] if f.startswith('lane-evidence/')]
 other=[f for f in c['files'] if not f.startswith('lane-evidence/')]
 if not le: zero.append((c['h'][:7],c['s']))
 elif other: mixed.append((c['h'][:7],c['s']))
print('window_lane_subject_commits',len(lane))
print('zero_lane_files',len(zero),zero)
print('mixed_lane_and_non_lane_files',len(mixed),mixed)
PY
```

Output:

```text
window_lane_subject_commits 37
zero_lane_files 2 [('f16aa21', 'lane-evidence(code-health): unify divergent money presentation on canonical formatCents'), ('3568cd6', 'lane-evidence(code-health): consolidate spreadsheet columnName and xml aliases')]
mixed_lane_and_non_lane_files 0 []
```

Scoped orphan-reference probe:

```bash
git grep -n 'g12-01-exports' 4153ef6 -- lane-evidence/atlas docs/phase11-execution-gate-uat-scripts.md docs/phase12-rc-validation-plan.md 2>/dev/null || echo 'no exact reference in atlas evidence or UAT/RC docs'
git show --name-status --format='%h %s' 2a7007b | grep 'g12-01-exports\|^2a7007b'
```

Output:

```text
no exact reference in atlas evidence or UAT/RC docs
2a7007b UAT-G10 execution evidence: decline terminal-state semantics verified
A	lane-evidence/atlas/uat-execution/screenshots/g12-01-exports.png
```

## R7. RBAC sequence timing

```bash
python - <<'PY'
import subprocess,datetime
ids=['27382ea','74ffdff','f08ffd3','1a0b4e3','7e73379','df3153d','2bd74ca','5a31b94','1b59fec','2a99a52','d60ef76']
for h in ids:
 print(subprocess.check_output(['git','show','-s','--format=%h %cI %s',h],text=True).strip())
print('minutes_f08_to_5a',round((datetime.datetime.fromisoformat('2026-12-16T08:36:07+00:00')-datetime.datetime.fromisoformat('2026-12-16T08:25:49+00:00')).total_seconds()/60,1))
PY
```

Output:

```text
27382ea 2026-12-16T08:15:14Z fix auth control-plane management reference read policies
74ffdff 2026-12-16T08:17:50Z fix auth reference policy catalog type comparisons
f08ffd3 2026-12-16T00:25:49-08:00 fix(ci): align conformance sanctioned-read set with post-0230 posture
1a0b4e3 2026-12-16T08:26:20Z test: align rbac reference visibility with registry
7e73379 2026-12-16T08:27:23Z lane-evidence(noe): escalate rbac reference doctrine conflict
df3153d 2026-12-16T08:30:12Z fix: restore least-privilege rbac reference boundary
2bd74ca 2026-12-16T08:32:58Z lane-evidence(cto): adjudicate RBAC reference-read doctrine — registry-aligned widening stands
5a31b94 2026-12-16T08:36:07Z fix: restore registry-aligned rbac reference reads
1b59fec 2026-12-16T00:38:46-08:00 lane-evidence(viktor): erratum — f08ffd3 reverted under doctrine-A adjudication
2a99a52 2026-12-16T08:39:15Z test: pin org-scoped invitation uniqueness index
d60ef76 2026-12-16T08:36:55Z lane-evidence(noe): record final rbac consistency state
minutes_f08_to_5a 10.3
```

## R8. Post-window G12 rerun authority scan

Input commit for this scan is `d762850`, the upstream tip used for the publication-time correction. The scan reads pinned blobs, not the incidental working tree.

```bash
python - <<'PY'
import subprocess,re
commit='d762850'
path='lane-evidence/atlas/uat-execution/uat-g12-rerun-evidence.md'
t=subprocess.check_output(['git','show',commit+':'+path]).decode('utf-8','replace')
def tracked(p):
 return subprocess.run(['git','cat-file','-e',commit+':'+p],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0
root='lane-evidence/atlas/uat-execution'
tree=subprocess.check_output(['git','ls-tree','-r','--name-only',commit,'--',root],text=True).splitlines()
print('disposition_line',re.search(r'^## Disposition:.*$',t,re.M).group(0))
print('exact_uppercase_PASS_literal',bool(re.search(r'\bPASS\b',t)))
print('operator_role_field',bool(re.search(r'^\*\*Operator role:\*\*',t,re.M)))
print('iso_started_field',bool(re.search(r'^\*\*started_at',t,re.M|re.I)))
print('iso_finished_field',bool(re.search(r'^\*\*finished_at',t,re.M|re.I)))
print('committed_result_json_exists',tracked(root+'/out-g12-rerun.json'))
print('scratch_result_json_tracked',tracked('scratch/uat/out-g12-rerun.json'))
print('xlsx_pdf_artifact_files',sorted(p.rsplit('/',1)[-1] for p in tree if 'export-rerun-' in p and ('xlsx' in p or 'pdf' in p)))
print('sha256_full_values_in_evidence',len(re.findall(r'\b[0-9a-f]{64}\b',t)))
print('mentions_negative_guard_probe_absent','No guard-rejection negative probe was executed' in t)
print('uses_long_lived_atlas_db','lease_purchase_os_atlas' in t)
print('says_authoritative_rc_g24','authoritative RC-G24 reliance' in t)
pin='037276a606cf0456f6d892f8ae90e68d8e4ecb4c'
print('pin_commit_exists',subprocess.run(['git','cat-file','-e',pin+'^{commit}'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0)
print('commits_between_pin_and_d762850',subprocess.check_output(['git','rev-list','--count',pin+'..'+commit],text=True).strip())
PY
```

Output:

```text
disposition_line ## Disposition: **pass** (supersedes prior fail-open)
exact_uppercase_PASS_literal False
operator_role_field False
iso_started_field False
iso_finished_field False
committed_result_json_exists False
scratch_result_json_tracked False
xlsx_pdf_artifact_files []
sha256_full_values_in_evidence 0
mentions_negative_guard_probe_absent True
uses_long_lived_atlas_db True
says_authoritative_rc_g24 True
pin_commit_exists True
commits_between_pin_and_d762850 26
```
