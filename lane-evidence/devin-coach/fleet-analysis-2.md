# Devin Coach fleet analysis 2 — incremental observations

Observed integration tip: `023dbca` (`scan: register metric dynamic sql exceptions and reanchor escrow drift`).
Increment window: `6fd299a..023dbca`, 2026-12-16T07:29:29Z through 2026-12-16T07:43:04Z.
Author lane: `devin-coach`. No application code was modified by this lane.

## 0. Method and limits

- This is a short incremental cycle, not a full re-audit. The window is only 13.6 minutes but contains 24 commits, 3 of which are this lane's own publication commits.
- File:line references are line numbers at `023dbca` unless another commit is named.
- **Verified fact** means exact file/commit inspection or a command whose output is copied in section 8. **Inference** is labeled as such.
- The RC-G24 observations below are evidence-process observations, not a re-execution of UAT and not a substitute for Release Tester's authoritative format validation.

## 1. Executive incremental findings

1. **Commit-subject taxonomy is now measurably distorting fleet observability.** Across `bd7bb49..023dbca`, 154 commits used a `lane-evidence(...)` subject; 6 of those touched zero files under `lane-evidence/`, and 2 more mixed evidence with implementation/test files. All 6 zero-evidence cases are Code Health implementation commits in the current burst. This does **not** bypass the heavy gate, because that gate uses file diffs rather than subjects; the damage is to human/CTO triage and evidence-density metrics.
2. **Scanner-registry deferred adjudication is large enough to need a burn-down machine state.** At `023dbca` there are 302 registry ids. 166 contain pending security spot-adjudication language in `approvalSource`, 165 carry matching pending `adjudicationStatus`, and `scan-300` is the one mismatch: pending in `approvalSource` but no `adjudicationStatus` field. There are 54 `registered-dynamic-sql-exception` entries. Exact pinning is working, but the registry is also a review queue and needs explicit queue metrics/schema consistency.
3. **RC-G24 completion language is ahead of machine-checkable state.** The Atlas UAT batch is substantively detailed and honest, but at `023dbca` the mechanical state is still: 47 of 52 required records present, `UAT-G10..G14` missing, zero rollup files, 37 records referencing missing `uat-g14-evidence.md`, all 47 dispositions lowercase `pass`, and no explicit operator-role tokens. All 47 pin `7a63e22`, which is 147 commits behind `023dbca` with 45 commits touching non-docsish files. Under the written RC plan this is valuable rehearsal/development evidence, not RC-authoritative evidence.
4. **Positive practices continue to converge.** Data Analyst corrected its clone-custody collision without destructive repair, published a lane-scoped LF-pinning `.gitattributes`, exact artifact hashes, reproduction recipes, and a compact audit. The migration-0027 fix gained a regression ratchet. Atlas's UAT evidence faithfully records defects rather than hiding them. These practices should be preserved.
5. **Machine-check proposals updated in this cycle.** `proposals/machine-check-specs-1.md` now strengthens MC-05 adjudication-state consistency and adds MC-09 commit-subject/path coherence plus MC-10 RC-G24/UAT evidence-state conformance.

## 2. Window velocity snapshot

Verbatim mechanical output:

```text
window 6fd299a..023dbca
window_utc 2026-12-16T07:29:29+00:00 2026-12-16T07:43:04+00:00
span_minutes 13.6
total_commits 24
devin_coach_commits 3
fleet_commits_excluding_devin_coach 21
lane_evidence_subject_commits 17
scan_subjects 3
```

Inference: this burst rate is much higher than the already-high 28.1 commits/hour average in the first report. It is too short to treat as a stable rate, but it reinforces why manual prose reconciliation cannot be the control plane.

## 3. Commit-type drift: `lane-evidence(...)` no longer reliably means evidence

### Verified facts

A mechanical scan of `bd7bb49..023dbca` found:

```text
window bd7bb49..023dbca
lane_evidence_subject_commits 154
lane_subject_with_zero_lane_evidence_files 6
lane_subject_mixed_with_nondocs_files 2
zero_lane_list
27d006f lane-evidence(code-health): centralize x-forwarded-for trust decision 4 4
20d4ed9 lane-evidence(code-health): merge supplemental nonnegativeCents into shared validator 1 1
d8b9866 lane-evidence(code-health): deduplicate requiredString/optionalString across 5 action modules 7 7
3c29806 lane-evidence(code-health): compose FinancialInputs from EquipmentGroupInputShape 2 2
e00be78 lane-evidence(code-health): deduplicate settlement day-count/proration math 3 3
d57770c lane-evidence(code-health): deduplicate safety-ceiling resolution into scoring.ts 4 4
mixed_list
dc0a85a lane-evidence(code-health): unify divergent integerCents validation into shared helper 6 2 4
56fb789 lane-evidence(angel): queue verification evidence � workflows, simulation, performance 17 16 1
```

Concrete examples:

- `27d006f` touches only application/test files: webhook route, legal workflow action, new `lib/trusted-forwarded-for.ts`, and its test. It touches zero `lane-evidence/` files despite the subject prefix.
- `d8b9866` touches five action modules, `lib/form-data-validation.ts`, and tests; again zero evidence files.
- `dc0a85a` is genuinely mixed: Code Health heartbeat/typecheck evidence plus implementation and tests.
- Code Health's heartbeat at `lane-evidence/code-health/heartbeats.md:4-5` shows Item 1 inventory completed and Item 2 fix work starting. The implementation work itself is therefore intentional; the issue is taxonomy, not hidden implementation.

Important scope limitation: the heavy CI gate consumes file diffs, not subjects. These commits do **not** evade heavy validation merely because of the `lane-evidence(...)` prefix. The harm is observability: evidence-density measurements, reviewer prioritization, and quick triage become less truthful.

### Inference — root cause

The prefix is being used as a lane identity tag rather than a commit-content type. As implementation lanes also emit evidence, the fleet lacks a small taxonomy distinguishing evidence transport, implementation, scanner maintenance, and mixed commits.

### Recommendation

Adopt MC-09 in `proposals/machine-check-specs-1.md` audit-only first: reserve `lane-evidence(...)` for evidence-transport commits, require implementation subjects such as `fix`/`refactor`/`perf` when implementation-affecting files change, and permit explicitly waived mixed commits if the CTO wants them. Grandfather existing history; enforce only forward.

## 4. Scanner registry is exact, but deferred adjudication needs queue mechanics

### Verified facts

`023dbca` reanchored `scan-002`/`scan-003` after escrow source movement and added `scan-304`/`scan-305` as dynamic-SQL exceptions. The new entries are unusually disciplined: exact file/line/hash, owner, justification, removal condition, approval source, and pending-adjudication status are present.

Viktor independently verified the prior reanchor loop at `lane-evidence/viktor/sweep-verdicts-31-32-through-515a745.md:41-45`: `6eff9c6` restored correct line references and closed a red window caused by stale scan-002/003 pins.

Mechanical registry state at `023dbca`:

```text
registry_entries 302
status_pending_spot_adjudication 165
approval_source_pending_spot_adjudication 166
either_pending_spot_adjudication 166
entries_without_adjudication_status 119
status_approval_mismatches 1 [('scan-300', 'approval_only')]
registered_dynamic_sql_exceptions 54
validate_function_tail_lines 5984-5989
```

`scan-300` is the mismatch: `scripts/gate-c-evidence-registry.ts:5876-5891` has pending spot-adjudication language in `approvalSource` but no `adjudicationStatus` field. The registry validator at `scripts/gate-c-evidence-registry.ts:5984-5989` currently checks only the migrationDb select-only invariant; it does not validate cross-field adjudication consistency.

### Inference — root cause and risk

Exact pinning is doing its job, but the registry is now also a deferred-review queue. That queue has no machine-readable burn-down count, aging, due state, or consistency invariant. The `scan-300` mismatch is small and easy to repair, but it is exactly the kind of schema drift that becomes important when later automation consumes the registry.

This is not an argument that the mass-registration or emergency-registration decisions were wrong. The positive side is important: the fleet chose explicit registry debt over silent scanner suppression. The risk is leaving the debt invisible.

### Recommendation

Adopt the strengthened MC-05 text in `proposals/machine-check-specs-1.md`: cross-validate `approvalSource`/`adjudicationStatus`, require owner/removal condition/review-due state for deferred adjudications, and emit a burn-down report by disposition, owner, age, and adjudication state. Repair `scan-300`'s missing status as the first real-world conformance fix.

## 5. RC-G24/UAT: valuable rehearsal evidence is being semantically close to RC evidence

### Verified facts

Release Tester's pre-batch validation at `lane-evidence/release-tester/rc-g24-uat-format-validation.md:8-23` was a clear FAIL: only 4 of 52 required execution records were present, zero fully conforming, no rollup. Its detailed findings at `:120-146` included missing records, no rollup, undemonstrated exact-RC binding, an invalid partial pass, and format gaps.

Atlas subsequently landed many records. Angel's latest heartbeat at `lane-evidence/angel/heartbeats.md:205-212` says `RC-G24 complete` with `UAT G00–G09 + EG-01..EG-37 all pass-shaped`, while also listing standing flags. The phrase `pass-shaped` is important and honest caution; nevertheless, the mechanical state at `023dbca` is not RC-G24-complete as written:

```text
required_scripts 52
records_present 47
missing_ids G10,G11,G12,G13,G14
lowercase_pass_count 47
pin_counts {'7a63e227c73d7fdb564b1a3c5519b0060369cd5b': 47}
distinct_execution_windows 6 max_same_window 37
no_explicit_operator_role_count 47
rollup_files 0
references_missing_uat_g14_count 37
uat_g14_exists False
```

Examples:

- `lane-evidence/atlas/uat-execution/uat-eg-01-evidence.md:3-7` shows lowercase `pass`, exact commit/environment/executor, and a batch execution window.
- `lane-evidence/atlas/uat-execution/uat-eg-01-evidence.md:35` cross-references `uat-g14-evidence.md`; that file does not exist at `023dbca`.
- `docs/phase11-execution-gate-uat-scripts.md:302-383` defines required global scripts UAT-G10 through UAT-G14.
- `docs/phase12-rc-validation-plan.md:107` requires all 15 global plus 37 execution-gate scripts, exact RC commit pinning, valid dispositions, and a rollup.
- `docs/phase12-rc-validation-plan.md:76-78` says to freeze the exact RC commit before manual UAT and that UAT against another commit invalidates RC-G24 for the RC commit.

The exact-commit drift is large:

```text
commits_since_pin 147
commits_with_nondocsish_files 45
```

This does not mean the Atlas work is useless. The evidence is detailed, consistently pinned, and honest about limitations. For example, `lane-evidence/atlas/uat-execution/uat-g08-evidence.md:16-25` records a controlled-validation 500 surface, a 230% completion counter artifact, and duplicate-intent behavior rather than hiding them. That is exactly the right evidence culture.

### Inference — root cause

The fleet is trying to perform exact-commit RC evidence collection on an integration branch moving at extreme speed before an RC freeze exists. This creates a structural mismatch:

1. exact-commit rules are correct for release authority;
2. rehearsal before freeze is valuable and should continue;
3. but rehearsal evidence must remain semantically distinct from RC-authoritative evidence;
4. without a machine rollup, heartbeat language naturally compresses `pass-shaped rehearsal` into `complete`.

This is the same broader class as static-vs-runtime validation from cycle 1: a truthful lower-authority result becomes risky when its authority level is ambiguous.

### Recommendation

Adopt MC-10 in `proposals/machine-check-specs-1.md`, using Release Tester's existing validator as the seed rather than duplicating it. Immediate process recommendation for CTO:

1. Label the current UAT batch as rehearsal/development evidence unless and until exact-commit and format conformance are established.
2. Decide the RC freeze mechanics before asking lanes to treat UAT as RC-complete.
3. Rerun the mechanical RC-G24 validator after the remaining G10-G14 batch lands and before any completion language is used.
4. Make missing cross-references, missing rollup, wrong-commit pins, lowercase/prose dispositions, and absent operator roles machine-visible in a single state JSON.

## 6. Portability/custody friction: still recurring, but remediation quality is improving

### Verified facts

- Eight UAT evidence files contain literal `\r` JSON escape sequences in recorded values: 264 occurrences total, concentrated in `uat-g04/g05` and requirement-key lists. Mechanical output is in section 8.4. Example: `lane-evidence/atlas/uat-execution/uat-g04-evidence.md:44-46` records generated slugs with trailing `\r`. This may be Windows process-output contamination, actual string data contamination, or harness normalization loss; this report does **not** prove which. It is evidence-fidelity noise either way and belongs in the MC-06 portability class.
- Data Analyst added `lane-evidence/data-analyst/.gitattributes:1-2` pinning LF endings for byte-stable evidence hashes, and documented reproduction/hashing at `lane-evidence/data-analyst/dataset-audit.md:64-97`.
- Data Analyst corrected the clone-custody collision in exactly the safe direction recommended by CTO: no deletion/rewrite, evidence preserved, work moved to a separate clean clone. See `lane-evidence/data-analyst/dataset-audit.md:465-467` and `lane-evidence/data-analyst/heartbeats.md:3-4`.
- Angel confirms the migration-0027 fix now has a static regression ratchet scanning all migrations for owner-filtered `pg_proc` scans driving `ALTER FUNCTION` without `prokind`, with a vacuity negative control (`lane-evidence/angel/heartbeats.md:207`).

### Inference

Lanes are inventing correct local mitigations faster than the fleet is standardizing them. That is positive adaptation, but without a shared portability/evidence-fidelity playbook each lane will rediscover EOL, process-output, clone-custody, and artifact-hash rules independently.

### Recommendation

Keep MC-06/MC-08 high enough to prevent repeated rediscovery, but do not duplicate Data Analyst's good local work. Standardize: LF pinning for hash-pinned evidence, explicit normalization of captured process output, preservation-before-move for custody repair, and machine witnesses for cross-lane writes.

## 7. CTO adoption/routing state at this poll

- Local mission file hash remained `ced80b359e681d928680b3b5295997e632b5eb49481d8f21ffc0310cd7d6dd98`; no new `== CTO ROUTING ==` section or `MECHANIZATION PRIORITY THREAD` literal was present at the cycle poll.
- No CTO adoption or rejection of the cycle-1 proposals was present in `lane-evidence/cto/` at `023dbca`.
- This lane updated `proposals/machine-check-specs-1.md` in-place as a proposal draft: MC-05 strengthened, MC-09/MC-10 added. CTO adoption remains undecided.

## 8. Mechanical reproduction outputs

### 8.1 Window velocity command

```bash
python - <<'PY'
import subprocess,datetime
base='6fd299a'; head='023dbca'
def ts(c):
    s=subprocess.check_output(['git','show','-s','--format=%cI',c],text=True).strip()
    return datetime.datetime.fromisoformat(s).astimezone(datetime.timezone.utc)
a,b=ts(base),ts(head)
rows=subprocess.check_output(['git','log','--format=%H%x00%h%x00%s',f'{base}..{head}'],text=True).splitlines()
rows=[r.split('\x00',2) for r in rows if r]
print('window',base+'..'+head)
print('window_utc',a.isoformat(),b.isoformat())
print('span_minutes',round((b-a).total_seconds()/60,1))
print('total_commits',len(rows))
print('devin_coach_commits',sum(s.startswith('lane-evidence(devin-coach)') for _,_,s in rows))
print('fleet_commits_excluding_devin_coach',sum(not s.startswith('lane-evidence(devin-coach)') for _,_,s in rows))
print('lane_evidence_subject_commits',sum(s.startswith('lane-evidence(') for _,_,s in rows))
print('scan_subjects',sum('scan' in s.lower() for _,_,s in rows))
PY
```

Output is copied verbatim in section 2.

### 8.2 Commit subject/path coherence probe

```bash
python - <<'PY'
import subprocess
base='bd7bb49'; head='023dbca'
raw=subprocess.check_output(['git','log','--format=@%H%x00%h%x00%s','--name-only',f'{base}..{head}'],text=True,encoding='utf-8',errors='replace').splitlines()
commits=[]; cur=None
for line in raw:
    if line.startswith('@'):
        if cur: commits.append(cur)
        _,h,s=line[1:].split('\x00',2); cur={'h':h,'s':s,'files':[]}
    elif line.strip() and cur is not None:
        cur['files'].append(line.strip())
if cur: commits.append(cur)
mis=[]; partial=[]; totalsub=0
for c in commits:
    s=c['s']; files=c['files']
    if not s.startswith('lane-evidence('): continue
    totalsub+=1
    le=[f for f in files if f.startswith('lane-evidence/')]
    non=[f for f in files if not (f.startswith('lane-evidence/') or f.startswith('docs/') or f.endswith('.md'))]
    if not le:
        mis.append((c['h'],s,len(files),len(non)))
    elif non:
        partial.append((c['h'],s,len(files),len(le),len(non)))
print('window',base+'..'+head)
print('lane_evidence_subject_commits',totalsub)
print('lane_subject_with_zero_lane_evidence_files',len(mis))
print('lane_subject_mixed_with_nondocs_files',len(partial))
print('zero_lane_list')
for x in mis: print(*x)
print('mixed_list')
for x in partial: print(*x)
PY
```

Output is copied verbatim in section 3. Note: one subject contains a Unicode en-dash/character that appears as a replacement glyph in this Windows console capture; the commit hash is the stable identifier.

### 8.3 Registry adjudication-state probe

```bash
python - <<'PY'
import re,collections
s=open('scripts/gate-c-evidence-registry.ts',encoding='utf-8').read()
positions=[(m.start(),m.group(1)) for m in re.finditer(r'^    id: "(scan-\d+)",$',s,re.M)]
counts=collections.Counter(); dispositions=collections.Counter(); mism=[]
for idx,(pos,eid) in enumerate(positions):
    end=positions[idx+1][0] if idx+1<len(positions) else s.index('];',pos)
    e=s[pos:end]
    status=re.search(r'adjudicationStatus: "([^"]*)"',e)
    approval=re.search(r'approvalSource: "([^"]*)"',e)
    disp=re.search(r'disposition: "([^"]*)"',e)
    if disp: dispositions[disp.group(1)]+=1
    sp=bool(status and 'pending security-reviewer spot-adjudication' in status.group(1))
    ap=bool(approval and 'pending security-reviewer spot-adjudication' in approval.group(1))
    counts['entries']+=1; counts['status_pending']+=sp; counts['approval_pending']+=ap; counts['either_pending']+=sp or ap; counts['no_status']+=not bool(status)
    if sp != ap: mism.append((eid,'approval_only' if ap else 'status_only'))
print('registry_entries',counts['entries'])
print('status_pending_spot_adjudication',counts['status_pending'])
print('approval_source_pending_spot_adjudication',counts['approval_pending'])
print('either_pending_spot_adjudication',counts['either_pending'])
print('entries_without_adjudication_status',counts['no_status'])
print('status_approval_mismatches',len(mism),mism)
print('registered_dynamic_sql_exceptions',dispositions['registered-dynamic-sql-exception'])
print('validate_function_tail_lines','5984-5989')
PY
```

Output is copied verbatim in section 4.

### 8.4 UAT evidence-state probe

```bash
python - <<'PY'
from pathlib import Path
import re,collections
root=Path('lane-evidence/atlas/uat-execution')
records=sorted(root.glob('uat-*-evidence.md'))
lower=[]; pins=collections.Counter(); executed=collections.Counter(); no_role=[]
for p in records:
    t=p.read_text(encoding='utf-8',errors='replace')
    m=re.match(r'uat-(g\d+|eg-\d+)-evidence\.md',p.name,re.I)
    sid=m.group(1).upper() if m else p.name
    dm=re.search(r'^\*\*Disposition:\*\*\s*(.+)$',t,re.M)
    if dm and dm.group(1).strip().lower().startswith('pass') and not dm.group(1).strip().startswith('PASS'): lower.append(sid)
    cm=re.search(r'^\*\*Commit under test:\*\*\s*([0-9a-f]{40})',t,re.M)
    if cm: pins[cm.group(1)]+=1
    ex=re.search(r'^\*\*(?:Executed|Execution window):\*\*\s*(.+)$',t,re.M)
    if ex: executed[ex.group(1).strip()]+=1
    else:
        sf=re.search(r'^\*\*Started:\*\*\s*([^\s]+)\s+\*\*Finished:\*\*\s*([^\s]+)',t,re.M)
        if sf: executed[sf.group(1)+'..'+sf.group(2)]+=1
    if not re.search(r'operator[^\n]*\b(MGMT-LEGAL|MGMT-OPS|CONTRACTOR-UAT|EVIDENCE)\b|\brole\b[^\n]*\b(MGMT-LEGAL|MGMT-OPS|CONTRACTOR-UAT|EVIDENCE)\b',t,re.I): no_role.append(sid)
print('required_scripts',52)
print('records_present',len(records))
print('missing_ids','G10,G11,G12,G13,G14')
print('lowercase_pass_count',len(lower))
print('pin_counts',dict(pins))
print('distinct_execution_windows',len(executed),'max_same_window',max(executed.values()) if executed else 0)
print('no_explicit_operator_role_count',len(no_role))
print('rollup_files',len(list(root.glob('*rollup*'))))
print('references_missing_uat_g14_count',sum('uat-g14-evidence.md' in p.read_text(encoding='utf-8',errors='replace') for p in records))
print('uat_g14_exists',(root/'uat-g14-evidence.md').exists())
PY
```

Output is copied verbatim in section 5.

CR-portability probe command:

```bash
python - <<'PY'
from pathlib import Path
files=sorted(Path('lane-evidence/atlas/uat-execution').glob('uat-*-evidence.md'))
needle='\\r'
rows=[]
for p in files:
    t=p.read_text(encoding='utf-8',errors='replace')
    c=t.count(needle)
    if c: rows.append((p.name,c))
print('uat_evidence_files',len(files))
print('files_with_literal_backslash_r_json_sequences',len(rows))
print('literal_backslash_r_sequence_count',sum(c for _,c in rows))
print('per_file_counts',','.join(f'{n}:{c}' for n,c in rows))
PY
```

CR-portability probe output:

```text
uat_evidence_files 47
files_with_literal_backslash_r_json_sequences 8
literal_backslash_r_sequence_count 264
per_file_counts uat-g00-evidence.md:16,uat-g01-evidence.md:16,uat-g02-evidence.md:16,uat-g03-evidence.md:16,uat-g04-evidence.md:77,uat-g05-evidence.md:77,uat-g06-evidence.md:23,uat-g07-evidence.md:23
```

The probe counts literal two-character backslash-`r` sequences inside Markdown evidence, not raw carriage-return bytes. It does not identify whether the source is database content, Windows process output, or harness normalization.
