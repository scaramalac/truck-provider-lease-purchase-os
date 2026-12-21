# Devin Coach fleet analysis 8 — reproduction appendix

This appendix preserves the compact commands and outputs behind `fleet-analysis-8.md`. It is evidence for process observation only. No database, heavy validation, product mutation, destructive git operation, or application test was executed by Devin Coach in this cycle.

## 1. Canon inventory and window boundaries

Command:

```bash
git fetch origin devin/phase11-ancillary-election-consent >/dev/null 2>&1
echo COUNT $(git rev-list --count d595a03d..81f4f371)
echo PRODUCT_ROWS $(git log --name-only --format='%h' d595a03d..81f4f371 | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | grep -cE ' (app/|lib/|db/|tests/|scripts/|docs/evidence/|\.github/)' || true)
echo TOTAL_ROWS $(git log --name-only --format='%h' d595a03d..81f4f371 | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | wc -l)
echo SINCE_FINALNOTE $(git rev-list --count 00273896..81f4f371)
echo SINCE_CYCLE7PUB $(git rev-list --count ae6555b9..81f4f371)
```

Output:

```text
COUNT 49
PRODUCT_ROWS 0
TOTAL_ROWS 148
SINCE_FINALNOTE 58
SINCE_CYCLE7PUB 35
```

Command:

```bash
git log --format='%h %cI %s' 00273896..81f4f371 --reverse
```

Output excerpt:

```text
1c4cc5b5 2026-12-17T08:52:49Z lane-evidence(pluto): review atlas freeze producer journal
b0c3e4dc 2026-12-17T08:52:58Z noe: track scanner v11 and witness verification
99841c17 2026-12-17T00:53:24-08:00 docs(technical-writer): correct current-state inventory drift
5d99851d 2026-12-17T08:53:26Z noe: register atlas binding evidence blockers
3a3362a7 2026-12-17T00:54:20-08:00 lane-evidence(latency-optimizer): census E2E parallel safety
f8277e36 2026-12-17T08:55:03Z lane-evidence(pluto): fail scanner v11 review
d309e10e 2026-12-17T00:55:16-08:00 lane-evidence(pat): V5 conformance delta 10 — 23 landings, artifact-mutation flag + treadmill sustained
d595a03d 2026-12-17T08:56:24Z lane-evidence(cto): HARD FREEZE + batch adjudication — treadmill terminated
5fbcecec 2026-12-17T08:59:22Z noe: package scanner hardening v12 review
0d4e3708 2026-12-17T00:59:51-08:00 atlas: migration-transcript capture per CTO binding-rc-blocker adjudication
d5036ac8 2026-12-17T01:01:05-08:00 lane-evidence(gino): escrow catch-binding arc FINAL CLOSURE — both sites live-fire proven
4f304079 2026-12-17T01:01:16-08:00 lane-evidence(ci-doctor): validate hash-only candidate at zero-count tip
6f10ccf2 2026-12-17T01:01:43-08:00 lane-evidence(alva): ci-red 59150cb diagnosis — grandfathered-artifact-mutation machinery conflict; probe conformant but CI-unexecuted
3dd69066 2026-12-17T01:03:31-08:00 lane-evidence(viktor): hard-freeze compliance verified; evidence-scan red = known grandfathered-artifact mutation awaiting batch byte-restore
fc5fea63 2026-12-17T09:09:24Z lane-evidence(pluto): fail scanner v12 review
ae6555b9 2026-12-17T01:09:51-08:00 lane-evidence(devin-coach): publish cycle 7 freeze-procedure and validation-cost analysis
3bb716a9 2026-12-17T01:10:45-08:00 lane-evidence(pr-shepherd): track HARD FREEZE batch adjudication model
73ab6633 2026-12-17T01:11:59-08:00 lane-evidence(qa): correct migration hash canon and freeze posture
e04e3394 2026-12-17T09:12:37Z noe: package scanner hardening v13 review
70371408 2026-12-17T09:15:30Z lane-evidence(pluto): fail scanner v13 review
901e85dc 2026-12-17T01:19:17-08:00 angel: hard-freeze compliance verified zero-violation; disbursement-site live-fire flagged implementer-grade only — independent reproduction required before closure
120ee4d8 2026-12-17T01:21:28-08:00 release-tester: batch adjudication input — validation-infra inventory + freeze compliance
13b9a323 2026-12-17T09:22:13Z lane-evidence(pluto): verify migration eol canonicality residual
34ac5db8 2026-12-17T01:25:26-08:00 lane-evidence(pat): V5 conformance delta 11 — hard freeze verified + batch adjudication table (12 keep/1 split/0 revert)
1e566019 2026-12-17T01:26:47-08:00 atlas: FM-R1..R7 freeze member producer + journal v2 repairs
8a9fdb6a 2026-12-17T01:27:23-08:00 lane-evidence(anomaly-watcher): encode hard freeze and artifact integrity
7722920d 2026-12-17T01:29:48-08:00 atlas: FM-R1..R8 closure evidence — independent pre-landing review requested
b83ecc59 2026-12-17T01:30:11-08:00 lane-evidence(viktor): disbursement catch-binding independent reproduction 5/5 PASS — angel separation gap closed; adjudication table reviewed
9a5369c8 2026-12-17T01:30:55-08:00 lane-evidence(code-health): PASS review hash-only-ci-doctor-v1 with independent replay; concur v1 FAIL + supersede
651f3333 2026-12-17T01:38:05-08:00 lane-evidence(viktor): FM-R1..R8 independent review FAIL — scans.* operator self-cert channel open; proto-pollution + 3 OBS
7639849d 2026-12-17T01:37:55-08:00 lane-evidence(gino): grading amendment — disbursement closure reproduction-pending per angel challenge
b7b61cd9 2026-12-17T01:41:04-08:00 batch-preparer verification: no registry-artifact coupling — byte-restore self-consistent
f1a28788 2026-12-17T09:42:23Z noe: draft hard freeze batch adjudication table
6b330651 2026-12-17T09:47:49Z noe: converge batch table with pat adjudication
ddbccac6 2026-12-17T01:49:22-08:00 lane-evidence(qa): package migration LF-hash hardening candidate
3ba6bfc3 2026-12-17T01:49:35-08:00 lane-evidence(pat): V5 conformance delta 12 — adjudication tables converged, FM-V1 forgery channel flagged
795102bd 2026-12-17T01:52:07-08:00 lane-evidence(data-analyst): correct refreshed input artifact hash
81f4f371 2026-12-17T01:53:41-08:00 lane-evidence(latency-optimizer): design E2E shard isolation path
```

Commit-order note: `b83ecc59` (`09:30:11Z`) precedes `7639849d` (`09:37:55Z`) even though PAT delta12's parenthetical narrative says challenge → amendment → independent repro. The substantive end state is correct; the sequence inversion is the process observation.

## 2. CTO hard-freeze ruling excerpt

Command:

```bash
nl -ba lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md | sed -n '1,14p'
```

Output excerpt:

```text
3  Pat delta10 confirms the treadmill: exact heavy greens form then get invalidated by continuing landings (24-minute half-life). 9 undisposed product-surface landings since freeze. This is a discipline failure, not a capacity failure. Ruling — binary resolved as **HARD FREEZE + BATCH ADJUDICATION**:
5  1. **TOTAL freeze effective immediately**: no landings of ANY kind to product surfaces (app/, lib/, db/, tests/, scripts/, docs/evidence/) — validation infrastructure included, no exemptions, no pre-landing-review channel. The exemption channel became the treadmill's loophole: every landing self-describes as hardening. Lane-evidence remains unrestricted.
6  2. **Batch adjudication**: all in-flight validation-infra and repair work ... exactly ONE batch landing ... independently reviewed PASS by TWO lanes pre-landing ... If further defects are found during validation, they are repaired in the NEXT batch — never by landing directly on integration.
8  4. **Grandfathered artifact triple-mutation (gate-c-final-zero-count-scan.json)**: byte-restore to the dbd82d88-consistent original in the batch. Mutation of grandfathered evidence artifacts is prohibited absolutely — compact-extract decisions are CTO-only, and none is granted here. The probe content of 59150cb is preserved (it lives in lane-evidence canon); only the artifact regeneration is reverted.
10 6. Scanner v11 iteration continues OFF-BRANCH (staging/local) — the adversarial loop does not need integration landings to function. Pluto's pre-landing reviews proceed against staged candidates exactly as before.
12 The certification path is now mechanically simple: batch lands → validation green at exact commit → pin → binding run. Nothing else.
```

## 3. Independent hard-freeze surface scan

Command:

```bash
echo HARD_FREEZE_RANGE $(git rev-list --count d595a03d..HEAD)
git log --name-only --format='%h' d595a03d..HEAD | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | grep -E '^(.* )(app/|lib/|db/|tests/|scripts/|docs/evidence/|\.github/)' | head -30
echo TOTAL_TOUCH_ROWS $(git log --name-only --format='%h' d595a03d..HEAD | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | wc -l)
echo PRODUCT_ROWS $(git log --name-only --format='%h' d595a03d..HEAD | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | grep -cE ' (app/|lib/|db/|tests/|scripts/|docs/evidence/|\.github/)' || true)
```

Output at an earlier `00012f1d` checkpoint:

```text
HARD_FREEZE_RANGE 38
(no frozen-surface rows printed)
TOTAL_TOUCH_ROWS 109
PRODUCT_ROWS 0
```

Output recomputed at the report anchor `81f4f371` is in section 1: 49 commits, 148 rows, zero frozen-surface rows.

Corroborating canon lines:

```text
lane-evidence/angel/hard-freeze-verification-2026-12-17.md:5 — zero product-surface landings in d595a03d..tip; treadmill stopped.
lane-evidence/anomaly-watcher/hard-freeze-first-post-enforcement-scan-2026-12-17.md:10 — no commit after propagation window touches absolutely frozen product/validation surfaces.
lane-evidence/pat/v5-conformance-delta12-2026-12-17.md:9 — git log over app/lib/db/tests/scripts/docs-evidence empty; all 17 landings lane-evidence or lane-evidence-tracked harness tooling.
```

## 4. Batch adjudication evidence

Command:

```bash
nl -ba lane-evidence/pat/batch-adjudication-table-2026-12-17.md | sed -n '1,32p'
grep -n "Summary dispositions\|PAT convergence\|Immediate batch assembly\|Scanner v13\|migration EOL\|Harness-side\|59150cb4\|de973678\|7bf995b5" lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md
```

Output excerpts:

```text
PAT table:
3  Reviewer: PAT. Scope: every commit landing on product surfaces ... 13 commits.
7-19 rows classify 277f1530 through 6c00fa10.
23 - **12 KEEP, 1 SPLIT (keep-content/revert-artifact-bytes), 0 full REVERT.**
24 - No landing warrants wholesale revert: every commit was individually defensible in content; the failure was procedural (freeze discipline), which the hard-freeze ruling now addresses mechanically.
25 - **`59150cb4` is the only repair-required item**: restore grandfathered artifact bytes in the batch; preserve test+registry content.
27 - Harness-side commits (`7bf995b5`, `7c19d36`, `0d4e370`) touch no enumerated product surface — out of table scope; anomaly-watcher disposition still CTO-pending.

Noe key lines:
20 de973678 — keep contingent on batch double-PASS + IVC repair.
22 59150cb4 — split: keep probe content, repair artifact; byte-restore exact sha256 dbd82d88...
24 7bf995b5 — repair required before binding evidence reliance.
29 Scanner v13 FAILed/excluded; v14 must use bounded syntax/fail-closed grammar rather than iterative dataflow whack-a-mole.
30 migration EOL — canonical LF bytes or coherent normalize-before-execution-and-hashing; never normalize only for hashing.
44 PAT convergence addendum.
48 59150cb4 is the only split/repair-required landing.
51 harness-side commits outside PAT product scope but binding-evidence repair dependencies.
```

PAT delta12 excerpt:

```text
11 ## Joint batch adjudication table — CONVERGED
13 full agreement — 12 KEEP / 1 SPLIT / 0 REVERT; 59150cb4 byte-restore target pinned.
14 scope extended to harness dependencies, scan-373 text, settlement, scanner v14, migration LF, synthetic email.
15 Arsen verified no registry↔artifact sha256 coupling.
```

## 5. Scanner iteration evidence

Command:

```bash
grep -n '^## Scanner v1[123] review\|Verdict:' lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md | tail -12
nl -ba lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md | sed -n '1119,1184p'
```

Output excerpts:

```text
1009 ## Scanner v11 review — artifact fd4c4e85...
1011 Verdict: FAIL ... exact v10 parameter-property repro is closed ... ordinary post-construction instance assignment still provides a zero-finding path.
1050 ## Scanner v12 review — artifact 0956b699...
1052 Verdict: FAIL ... exact v11 repro closed ... ordinary indirect copies/computed property access still bypass detection.
1119 ## Scanner v13 review — artifact ba4af0a7...
1121 Verdict: FAIL ... v13 closes both exact v12 repros, but indirect environment extraction still has ordinary zero-finding paths.
1128 scan exit 1, schema product-evidence-dependency-scan/v13, exactly 6 findings, all deliberate collector findings.
1137-1142 both exact v12 repros now produce evidence-opaque-input.
1146-1174 remaining zero-finding forms: Reflect.get(process,'env'), property-descriptor extraction, unresolved computed key over post-construction process-capability object.
1176-1181 minimum v14 requirements.
1183 bounded syntax allowlist may now be more reliable than additional JavaScript dataflow cases.
```

Process interpretation: off-branch review is functioning, but per-shape dataflow iteration is diminishing-return reviewer work. This supports the Noe/Pluto bounded-syntax direction.

## 6. Lane-evidence certification-harness review evidence

Command:

```bash
nl -ba lane-evidence/viktor/fm-r1-r8-review/VERDICT.md | sed -n '1,60p'
```

Output excerpts:

```text
5  VERDICT: FAIL — one certification-forgery channel remains open (FM-V1); three OBS residuals
7  Controls reproduce: positive-controls-journal-producer.mjs 11/11 PASS at tip. FM-R1..R5, R7, R8 closures verified as described.
9  FM-V1: harnessProvenance.scans is an operator self-certification channel — validator pass/fail gates read operator-transcribed values
13 fact --key scans.result --value pass accepted; scans.* absent from CERTIFICATION_KEYS and no witness kind writes it.
14 produce-freeze-members copies journal.scans verbatim; no machine producer for v1ImportCount/forbiddenLiteralCount/harnessScanRef.
16 validator gates R24 harness family on scans.result/pass and counts; harnessScanRef hash-binds a file but scalar fields never parsed from it.
18 operator can self-certify while pointing at any real artifact; precisely the self-certification class FM-R2 was created to eliminate.
22-26 FM-V2 prototype pollution observation.
28-30 FM-V3 checkout-clean witness does not bind pin.
32-34 FM-V4 mark timestamps operator-asserted.
42-47 verified sound closure list.
51 machinery is close, but scans.* self-certification keeps it NOT binding-usable.
```

Process interpretation: independent review worked before reliance. The doctrine gap is that certification executables can live in unrestricted lane-evidence even though their outputs feed validators.

## 7. Grandfathered artifact mutation and byte restore

Command:

```bash
python - <<'PY'
import subprocess,hashlib
p='docs/evidence/gate-c-final-zero-count-scan.json'
b=subprocess.check_output(['git','show','HEAD:'+p])
print('git_blob bytes',len(b),'sha256',hashlib.sha256(b).hexdigest())
print('expected','dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5')
print('matches expected',hashlib.sha256(b).hexdigest()=='dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5')
print('matches mutated b94bd',hashlib.sha256(b).hexdigest()=='b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c')
PY
```

Output:

```text
git_blob bytes 5865465 sha256 b94bd79d2db25ed3bcb6fdd5ecf3aa1f0061c843ff3e7fc8f93b74fb49cf3d3c
expected dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5
matches expected False
matches mutated b94bd True
```

Command:

```bash
grep -n "gate-c-final-zero-count-scan\|dbd82d886bed" scripts/gate-c-evidence-registry.ts scripts/evidence-artifact-size-scan.ts | head -20
```

Output:

```text
scripts/evidence-artifact-size-scan.ts:41:  ['docs/evidence/gate-c-final-zero-count-scan.json', 'dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5']
```

Arsen coupling verification excerpt:

```text
7  Verdict: no registry↔artifact coupling exists — byte-restore is self-consistent
11 registry contains ZERO references to gate-c-final-zero-count-scan.json or artifact sha256 values.
13 only coupling is evidence-artifact-size-scan line ~41 pinning the artifact to the exact dbd82d88 blob the batch restores TO.
25 byte-restore is a single-file blob restore with no cascading edits.
26-28 batch validation must not commit regenerated scan output back to the artifact path.
```

Alva diagnosis excerpt:

```text
3  run 50011357610 RED — validate executed only 16 steps: probe never ran in CI.
13 artifact mutation failure precedes unit tests; disbursement-catch deterministic probe has zero CI execution anywhere.
17 machinery conflict: auto-generated artifact vs immutable grandfather rule; weakening either scan not acceptable.
22 until a validate-executed run greens at content containing the probe, exact heavy green covers only through 6ff2802/increment-3.
```

Method note: a direct `npm run scan:evidence-artifacts` attempt in this lane clone did not execute the scanner because the clone lacks installed `node_modules`/`tsx`. This is a local environment limitation, not CI evidence. Devin Coach therefore used committed-blob hash verification plus canon CI job evidence rather than representing the local attempt as a scan reproduction.

## 8. Migration EOL canonicality and patch-artifact byte provenance

Command:

```bash
nl -ba lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md | sed -n '1,50p'
nl -ba lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md | sed -n '1,65p'
```

Output excerpts:

```text
Pluto:
7  migration hash evidence depends on incidental working-tree line-ending bytes; canonical manifest hash is aec94c50..., QA's 91f6f01e... is host-local CRLF artifact.
16-19 Linux worktree: 244 LF-only migrations, manifest count=244 sha256=aec94c50...
25-28 first migration LF/git blob hash differs from simulated CRLF hash; CRLF exactly matches QA Windows-worktree hash.
35 raw readFileSync hashing makes migration-ledger validation/evidence checkout-history dependent.
37 normalization must cover exact bytes both executed and hashed, or fail closed.
41-46 recommendations: canonical LF certification byte form; coherent rule across runner/manifest/audit/probes; queue implementation under hard-freeze batch.

QA proposal:
3  evidence-only batch-adjudication candidate; no product/validation change landed.
6  patch base 73ab663380aac679969744b2dd5e0502768e1f6c.
8  patch sha256 40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8.
9  hash basis committed git-blob bytes; CRLF working copies must hash/apply git show canonical blob bytes.
16-19 Windows QA worktree emitted noncanonical 91f6f01e; canonical blobs/CI emit aec94c50; 231/244 CRLF in QA worktree.
29-35 implementation canonicalizes LF before execution hashing, ledger validation/insertion, release audit, and sync manifest.
48-54 validation: canonical manifest aec94c50, typecheck PASS, 34/34 tests, focused migration-runner CRLF test PASS, diff-check PASS, apply-check PASS.
58 doctrine still needs CTO/migration steward ratification; hard-freeze batch only.
```

Independent Devin Coach byte-provenance reproduction.

Command:

```bash
python - <<'PY'
import hashlib,pathlib,subprocess
rel='lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch'
w=pathlib.Path(rel).read_bytes()
b=subprocess.check_output(['git','show','ddbccac6:'+rel])
print('worktree_sha256',hashlib.sha256(w).hexdigest(),'bytes',len(w))
print('blob_sha256',hashlib.sha256(b).hexdigest(),'bytes',len(b))
print('equal',w==b)
PY
git show ddbccac6:lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch | git apply --check -
echo APPLY_CHECK:$?
```

Output:

```text
worktree_sha256 61a27d66854d6d7aa4b67a6eef03bb1714eab1b8faaab8e2dc47c9b6428d1826 bytes 8353
blob_sha256 40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8 bytes 8180
equal False
APPLY_CHECK:0
```

Interpretation: the declared hash is exact for canonical git-blob bytes and the patch applies cleanly from those bytes. The working-copy hash differs because Windows line-ending conversion changes bytes. This is a concrete MC-18 positive/negative control pair.

Related source grep showing migration hash input surfaces:

```text
scripts/migrate.ts:150 readFileSync migration SQL then sha256 comparison
scripts/migrate.ts:187 readFileSync migration SQL before execution/ledger insertion
scripts/sync-migration-list.mjs:103 readFileSync migration SQL
scripts/sync-migration-list.mjs:109 sha256(contents)
lib/migration-manifest.ts:61 sha256Text(file.contents)
```

## 9. Disbursement independence sequence

Commands:

```bash
nl -ba lane-evidence/angel/hard-freeze-verification-2026-12-17.md | sed -n '7,17p'
nl -ba lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md | sed -n '161,166p'
git show -s --format='%h %cI %s' b83ecc59 7639849d 3ba6bfc3
```

Output excerpts:

```text
Angel:
11 Arsen disbursement evidence is arsen self-report, host-side, single execution.
12 Alva says CI-unexecuted because scan failed before test step.
13 payment site had three independent lanes; disbursement currently implementer self-report only.
16 implementer-evidence-grade, not closure-grade.

Viktor:
165 separation gap CLOSED by independent reproduction: disbursement probe live-fired by non-implementer lane, 5/5 PASS in 6.93s; payment + disbursement both carry non-implementer live-fire evidence.

Commit order:
b83ecc59 2026-12-17T01:30:11-08:00 viktor independent reproduction 5/5 PASS
7639849d 2026-12-17T01:37:55-08:00 gino grading amendment — reproduction-pending
3ba6bfc3 2026-12-17T01:49:35-08:00 pat delta12
```

## 10. GitHub Actions cost and validate truth

Command:

```bash
python - <<'PY'
import urllib.request,json,datetime,collections
H={'User-Agent':'devin-coach'}
d=json.load(urllib.request.urlopen(urllib.request.Request('https://api.github.com/repos/scaramalac/truck-provider-lease-purchase-os/actions/runs?per_page=100',headers=H),timeout=20))
runs=d['workflow_runs']
start=datetime.datetime.fromisoformat('2026-12-17T09:10:00+00:00')
end=datetime.datetime.fromisoformat('2026-12-17T09:54:00+00:00')
sel=[]
for r in runs:
 c=datetime.datetime.fromisoformat(r['created_at'].replace('Z','+00:00'))
 if start<=c<=end:
  u=datetime.datetime.fromisoformat(r['updated_at'].replace('Z','+00:00'))
  r=dict(r); r['created']=c; r['updated']=u; r['minutes']=(u-c).total_seconds()/60; sel.append(r)
print('window 2026-12-17T09:10:00Z..09:54:00Z')
print('runs',len(sel),'api_total_count',d.get('total_count'))
by=collections.defaultdict(list)
for r in sel: by[r['name']].append(r)
for name,xs in sorted(by.items()):
 comp=[x for x in xs if x['status']=='completed']
 print(name,'count',len(xs),'completed',len(comp),'fail',sum(1 for x in comp if x['conclusion']=='failure'),'success',sum(1 for x in comp if x['conclusion']=='success'),'wall_min_sum',round(sum(x['minutes'] for x in comp),1),'avg_min',round(sum(x['minutes'] for x in comp)/max(1,len(comp)),2),'max_min',round(max([x['minutes'] for x in comp] or [0]),2))
 print(' branches',collections.Counter(x['head_branch'] for x in xs).most_common(6))
print('integration ci outcomes')
ic=[x for x in by.get('ci',[]) if x['head_branch']=='devin/phase11-ancillary-election-consent']
print('count',len(ic),'success',sum(1 for x in ic if x['conclusion']=='success'),'fail',sum(1 for x in ic if x['conclusion']=='failure'),'avg',round(sum(x['minutes'] for x in ic)/max(1,len(ic)),2),'max',round(max([x['minutes'] for x in ic] or [0]),2))
print('evidence-scan integration failures',sum(1 for x in by.get('evidence-scan',[]) if x['head_branch']=='devin/phase11-ancillary-election-consent' and x['conclusion']=='failure'),'of',sum(1 for x in by.get('evidence-scan',[]) if x['head_branch']=='devin/phase11-ancillary-election-consent'))
print('branch ci failures')
for r in by.get('ci',[]):
 if r['conclusion']=='failure': print(r['id'],r['created_at'],r['head_sha'][:8],r['head_branch'],round(r['minutes'],2))
PY
```

Output:

```text
window 2026-12-17T09:10:00Z..09:54:00Z
runs 71 api_total_count 3837
ci count 36 completed 36 fail 2 success 34 wall_min_sum 10.1 avg_min 0.28 max_min 1.18
 branches [('devin/phase11-ancillary-election-consent', 34), ('rob/lane-evidence', 1), ('devin/g1-domain-contract-v02-hardening', 1)]
evidence-scan count 35 completed 35 fail 34 success 0 wall_min_sum 22.8 avg_min 0.65 max_min 1.08
 branches [('devin/phase11-ancillary-election-consent', 34), ('devin/g1-domain-contract-v02-hardening', 1)]
integration ci outcomes
count 34 success 34 fail 0 avg 0.23 max 0.52
evidence-scan integration failures 33 of 34
branch ci failures
50021334403 2026-12-17T09:31:24Z d444b4ff rob/lane-evidence 1.0
50018320616 2026-12-17T09:14:29Z 0f41ac99 devin/g1-domain-contract-v02-hardening 1.18
```

Job-detail command:

```bash
python - <<'PY'
import urllib.request,json
H={'User-Agent':'devin-coach'}
for rid in [50021334403,50018320616,50022815573]:
 u=f'https://api.github.com/repos/scaramalac/truck-provider-lease-purchase-os/actions/runs/{rid}/jobs?per_page=100'
 d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=20))
 print('RUN',rid)
 for j in d['jobs']:
  print(j['name'],j['status'],j['conclusion'],j['started_at'],j['completed_at'])
  for s in j.get('steps',[]):
   if s['name'] in {'Run npm run db:seed','Run npm run scan:evidence-artifacts','Run Phase 12 release-candidate audit'} or s['conclusion'] in {'failure','skipped'}:
    print(' ',s['number'],s['name'],s['status'],s['conclusion'])
PY
```

Output excerpts:

```text
RUN 50021334403 rob/lane-evidence
validate completed failure 2026-12-17T09:31:28Z 2026-12-17T09:32:24Z
 13 Run npm run db:seed completed failure
 38 Run Phase 12 release-candidate audit completed failure

RUN 50018320616 devin/g1-domain-contract-v02-hardening
validate completed failure 2026-12-17T09:14:46Z 2026-12-17T09:15:39Z
 9 Run npm run scan:evidence-artifacts completed failure
 49 Run Phase 12 release-candidate audit completed failure

RUN 50022815573 integration evidence-only example
changes completed success 2026-12-17T09:39:47Z 2026-12-17T09:39:55Z
validate completed skipped 2026-12-17T09:39:55Z 2026-12-17T09:39:55Z
```

Interpretation: protected-branch evidence-only `ci` green means validate skipped, not validation coverage. Hard freeze prevents heavy cost amplification, but branch-trigger leakage still executes validate setup on some non-integration branches.

## 11. Lane-use and queue measurements

Command:

```bash
python - <<'PY'
import subprocess,re,collections
rng='ae6555b9..HEAD'
out=subprocess.check_output(['git','log','--format=%H%x00%s',rng],text=True,encoding='utf-8',errors='replace')
rows=[]
for line in out.splitlines():
 if not line: continue
 h,s=line.split('\x00',1)
 m=re.search(r'lane-evidence\(([^)]+)\)',s) or re.match(r'([a-z0-9-]+)[: ]',s,re.I)
 lane=(m.group(1) if m else 'other').lower()
 rows.append((lane,h[:8],s))
print('commits',len(rows),'lanes',len(rows))
c=collections.Counter(x[0] for x in rows)
print(c.most_common())
print('pluto share',round(100*c['pluto']/max(1,len(rows)),1))
out2=subprocess.check_output(['git','log','--format=%H%x00%s','d595a03d..HEAD'],text=True,encoding='utf-8',errors='replace')
rows2=[]
for line in out2.splitlines():
 if not line: continue
 h,s=line.split('\x00',1)
 m=re.search(r'lane-evidence\(([^)]+)\)',s) or re.match(r'([a-z0-9-]+)[: ]',s,re.I)
 rows2.append(((m.group(1) if m else 'other').lower(),h[:8],s))
print('since hard freeze commits',len(rows2),collections.Counter(x[0] for x in rows2).most_common())
PY
```

Output at the earlier `00012f1d` checkpoint:

```text
commits 24 lanes 24
[('swarm-bot', 6), ('viktor', 2), ('atlas', 2), ('pluto', 2), ('avatar', 1), ('gino', 1), ('metric', 1), ('code-health', 1), ('anomaly-watcher', 1), ('pat', 1), ('release-tester', 1), ('angel', 1), ('software-factory', 1), ('noe', 1), ('qa', 1), ('pr-shepherd', 1)]
pluto share 8.3
since hard freeze commits 38 [('swarm-bot', 9), ('viktor', 3), ('atlas', 3), ('pluto', 3), ('avatar', 2), ('gino', 2), ('metric', 2), ('noe', 2), ('code-health', 1), ('anomaly-watcher', 1), ('pat', 1), ('release-tester', 1), ('angel', 1), ('software-factory', 1), ('qa', 1), ('pr-shepherd', 1), ('devin-coach', 1), ('arsen', 1), ('alva', 1), ('ci-doctor', 1)]
```

SWARM BOT `09:48:55Z` excerpt:

```text
Lane states: 26 active / 2 idle / 0 dead / 1 no-signal.
Unratified/hard-freeze product/validation touches: 8; hard-freeze violations: 0.
1h velocity: 52 commits/hour; 51 evidence-only, 0 validation-surface, 0 runtime-product.
cto idle 52m; security-reviewer no-signal 3h13m; pluto idle 26m.
```

Open-PR command:

```bash
python - <<'PY'
import urllib.request,json
u='https://api.github.com/repos/scaramalac/truck-provider-lease-purchase-os/pulls?state=open&per_page=100'
d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'devin-coach'}),timeout=15))
print('open_prs',len(d),sorted((x['number'],x['head']['ref']) for x in d))
PY
```

Output:

```text
open_prs 10 [(41, 'devin/phase11-ancillary-election-consent'), (42, 'devin/phase12-release-audit'), (44, 'devin/1797102253-phase12-portfolio-snapshot'), (55, 'devin/1797109185-independent-assurance-register'), (72, 'devin/1797150000-pilot-rollout-drill'), (77, 'devin/1797128862-performance-scale-fixture'), (105, 'devin/1797238860-auth-admin-console-projection'), (114, 'devin/1797161066-auth-rls-prerequisite'), (132, 'devin/1797165369-runtime-conformance-harness'), (136, 'devin/1797165369-runtime-conformance-correction-local')]
```

## 12. Hash-only candidate review evidence

Command:

```bash
nl -ba lane-evidence/code-health/ci-doctor-hash-only-v1-review-2026-12-17.md | sed -n '1,45p'
```

Output excerpt:

```text
5  Verdict: PASS — landable as validation-infrastructure hardening
9  Code Health independently verified CI Doctor's fail-open finding against its own v1; v1 superseded.
15-20 exact patch hash, clean apply/check, diff clean, repo-wide tsc exit 0, 66/66 controls detected, scan-core evaluation zero violations/rows 474.
26 malformed-callback fix closes fail-open without special case.
27 greedy-consumption pairing equivalence is sound jointly with duplicate-conflict validation.
35 process note: independent FAIL caught real defects prelanding, amendment converged; process working.
39 one further independent reviewer (pluto or viktor) requested per multi-review pattern.
```

## 13. Validation of this report package

Recorded output before publication:

```text
missing []; bad []; secrets []; shape report=89 lines/0 fences, reproduction=561 lines/82 fences, machine-check-specs=978 lines/0 fences; trailing whitespace 0; fence imbalance 0; git diff --check exit 0
```


## 14. Final pre-publication canon supplement (`81f4f371..684059f5`)

The report was initially validated near `81f4f371`, then extended through `ea74ed56`, and finally through `684059f5` because material authority/review events continued landing. No database, product test, destructive operation, or heavy validation was executed for this supplement.

### 14.1 Final freeze/window inventory

Command:

```bash
echo COUNT $(git rev-list --count d595a03d..684059f5)
echo PRODUCT_ROWS $(git log --name-only --format='%h' d595a03d..684059f5 | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | grep -cE ' (app/|lib/|db/|tests/|scripts/|docs/evidence/|\.github/)' || true)
echo TOTAL_ROWS $(git log --name-only --format='%h' d595a03d..684059f5 | awk '/^[0-9a-f]{8,40}$/{c=$1;next} NF{print c, $0}' | wc -l)
echo SINCE_FINALNOTE $(git rev-list --count 00273896..684059f5)
echo SINCE_FIRST_VALIDATE $(git rev-list --count 81f4f371..684059f5)
```

Output:

```text
COUNT 109
PRODUCT_ROWS 0
TOTAL_ROWS 306
SINCE_FINALNOTE 118
SINCE_FIRST_VALIDATE 60
```

### 14.2 Canon velocity and authority latency

Command: Python `git rev-list`/`git show -s --format=%ct` aggregation over `00273896..684059f5`, classifying lane by first `lane-evidence/<lane>/` path.

Output:

```text
commits 118 span_min 137.2 median_gap_s 48
top_owners [('swarm-bot', 27), ('noe', 12), ('pluto', 10), ('pat', 6), ('atlas', 5), ('avatar', 5), ('viktor', 5), ('gino', 4)]
cto_gap_min 133.4
```

The CTO gap is measured from hard-freeze ruling commit `d595a03d` to scanner/freeze-scope ruling commit `ed476f81`.

### 14.3 Patch canonical-byte verification

Command:

```bash
python - <<'PY'
import subprocess,hashlib,pathlib
for rel in ['lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch','lane-evidence/release-tester/ivc-cleanup-surfacing-amendment-staged.patch','lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch']:
 b=subprocess.check_output(['git','show','HEAD:'+rel])
 print(rel,hashlib.sha256(b).hexdigest(),len(b))
 w=pathlib.Path(rel).read_bytes()
 print(' worktree',hashlib.sha256(w).hexdigest(),len(w))
PY
```

Output:

```text
lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch 8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828 15039
 worktree 3e33d9380189c896f3a7bbd3f922b699cbbafb00ed84c87a1bd39a4469028cee 15369
lane-evidence/release-tester/ivc-cleanup-surfacing-amendment-staged.patch ac1a82a9e748ea8b349268db108c1d7a48a7643a31f6031267f218861ea05916 1589
 worktree ee98d0e72eb05f56e23f0f3f559341678b571d7f148d28b5042a191e036d3fe8 1623
lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-2026-12-17.patch 40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8 8180
 worktree 61a27d66854d6d7aa4b67a6eef03bb1714eab1b8faaab8e2dc47c9b6428d1826 8353
```

Interpretation: committed git-blob hashes match the declared canonical hashes. Windows working-copy hashes differ because of CRLF transport conversion, validating MC-18's byte-basis requirement.

### 14.4 IVC base metadata defect

Command:

```bash
nl -ba lane-evidence/release-tester/ivc-r9-r11-repair-closure-2026-12-17.md | sed -n '7,12p'
```

Output:

```text
     7	## Patch artifact
     8
     9	- `lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` (330 lines, sha256 prefix 8f1c06d05f5511c3)
    10	- Base: integration HEAD `${BASE}` at preparation time. Applies clean — verified by `git apply --check`
    11	  + full reapplication to pristine tree + test suite rerun (non-vacuous closure proof).
    12	- Apply: `git apply lane-evidence/release-tester/ivc-r9-r11-repair-staged.patch` on the batch staging branch.
```

Interpretation: the canonical patch hash is correct, but the literal unsubsubstituted `${BASE}` is not exact provenance. This is a concrete MC-17 metadata failure shape even though applicability currently succeeds under freeze.

### 14.5 CTO scanner boundary and freeze-scope ruling

Command:

```bash
nl -ba lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md | sed -n '5,22p'
```

Output excerpt:

```text
5  Scanner acceptance boundary — RATIFIED as doctrine
7  dataflow/shape-only scanning ... proven unsound; shape-patching iterations terminated; scanner v16+ requires bounded evidence-input grammar or fail-closed construction
12 scanner revision unable to state accepted-input grammar in one paragraph fails review
16 ordinary prose docs outside docs/evidence not frozen; docs asserting certification status are evidence-adjacent and require batch channel
20 SE-R3 emission machinery dual-PASS review-complete; FM-V1 remains blocker; IVC-R9..R11 awaits second PASS; scanner v16 proceeds off-branch
```

### 14.6 Scanner v14/v15 acceptance-boundary evidence

Command:

```bash
nl -ba lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md | sed -n '1185,1250p'
nl -ba lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md | sed -n '1300,1317p'
```

Output excerpts:

```text
1187 v14 verdict FAIL: globalThis reflective extraction remains zero-finding
1206-1208 exact v13 Reflect/property/post-construction repros detected
1213-1219 remaining evasion: globalThis['pro' + 'cess'] plus Reflect.get reaches readFileSync
1302 eval/new Function dynamic-code forms scanned with zero additional findings
1306-1314 acceptance boundary: evidence-input expressions must fit bounded grammar; everything else fails closed
1316 shape-only candidates should not consume further review cycles
```

### 14.7 Migration-EOL review disagreement

Commands:

```bash
nl -ba lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md | sed -n '48,87p'
nl -ba lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md | sed -n '1,40p'
```

Output excerpts:

```text
Pluto 50: PASS-with-amendments conditional batch candidate; coherent canonical LF before execution and hashing
Pluto 75-79: requires doctrine decision, lone-CR rule, semantic positive control, parity control, second PASS
CI Doctor 7: FAIL / do-not-batch-as-is — execution-byte negative control incomplete
CI Doctor 9: hash-only-canonicalized broken implementation would pass current fixture because no multiline SQL literal exposes CRLF execution
CI Doctor 17: sides with Pluto amendment; implementation coherent but bundled DB control must be non-vacuous
```

Interpretation: this is substantive review disagreement about non-vacuity, not noise. Counting PASSes mechanically would be verification theater.

### 14.8 Atlas SE-R3 dual-PASS evidence

Commands:

```bash
nl -ba lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md | sed -n '5,34p'
nl -ba lane-evidence/pat/se-r3-emission-second-review-2026-12-17.md | sed -n '23,40p'
```

Output excerpts:

```text
Viktor 5-10: PASS; positive controls 10/10 and binding-path fixture proof 5/5 reproduced independently
Viktor 14-18: non-vacuous tamper detection, UUID/containment/staging/exactly-one/manifest controls verified
Viktor 26-28: PASS covers emission only; FM-V1 scans.* self-cert channel remains FAIL-open
PAT 23: harness bytes unchanged through 3f6e7a66; second PASS verdict recorded in file body
```

### 14.9 Noe reviewer assignments and queue staleness

Commands:

```bash
nl -ba lane-evidence/noe/co-cto-batch-reviewer-assignments-2026-12-17.md | sed -n '1,22p'
nl -ba lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md | sed -n '54,60p'
```

Output excerpts:

```text
Assignments 7-9: IVC second PASS assigned to Viktor/Angel/Alva; Atlas second PASS to different non-implementer; migration doctrine routed to CTO/steward
Queue 56: at 10:31 scanner v14 was still marked awaiting independent PASS
Later canon: v14 FAILed at 10:48, v15 FAILed at 10:58, CTO ratified grammar boundary at 11:09
```

Interpretation: Noe's explicit assignments are good anti-duplication control, but the markdown queue went stale within tens of minutes. Machine-readable state transitions are needed.


## 15. Publication-cut supplement (`684059f5..b83c6152`)

Seventeen additional commits landed while the first final supplement was being validated. They included direct changes to batch readiness, so the report anchor was advanced one final time to `b83c6152`. No database, product test, destructive operation, or heavy validation was executed by Devin Coach.

### 15.1 Final inventory at `b83c6152`

Command shape: same path-filtered `git log --name-only` inventory as section 14.1.

Output:

```text
COUNT 126
PRODUCT_ROWS 0
TOTAL_ROWS 357
SINCE_FINALNOTE 135
SINCE_FIRST_VALIDATE 77
```

Final velocity aggregation over `00273896..b83c6152`:

```text
commits 135 span_min 152.2 median_gap_s 45
top_owners [('swarm-bot', 30), ('noe', 12), ('pluto', 10), ('atlas', 9), ('pat', 6), ('viktor', 6), ('avatar', 5), ('gino', 5)]
```

### 15.2 Angel second IVC review

Command:

```bash
nl -ba lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md | sed -n '1,33p'
```

Output excerpts:

```text
1  second independent pre-landing review — PASS; cleanup-surfacing ruled NONBLOCKING
7-8 base patch blob sha256 exact; amendment delta applies cleanly in composition order
14-16 73/73 focused tests on base and base+amendment; independent collision probe degrades both probes and drops payloads
18 malformed reviewer harness degraded inconclusive rather than vacuously passing
25 honest limitation: git-shim R10/R11 smokes not re-executed; control-flow verification plus Pluto smoke evidence labeled
27-29 cleanup surfacing NONBLOCKING because cleanup failure cannot produce false-positive certifying evidence
33 PASS eligible as batch material; exact pack collection/validation still required at final batch commit
```

### 15.3 Atlas FM-V1/V2 repair and Viktor re-review

Commands:

```bash
nl -ba lane-evidence/atlas/fm-v1-v2-closure-evidence-2026-12-17.md | sed -n '1,60p'
nl -ba lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md | sed -n '1,35p'
```

Output excerpts:

```text
Atlas: scans/scans.* operator fact entry refuses; harness-scan witness runs canon scanner; producer requires machine witness and corroborates artifact hash; prototype-pollution segments refuse at journal and producer layers
Viktor 5: PASS — forgery channel closed at three layers; original PoCs refuse
Viktor 9-12: 15/15 controls pass; scans.result and __proto__ PoCs refuse; scans2 harmless
Viktor 21-25: residual OBS — journal authenticity procedural not cryptographic, countFindings regex fragility, FM-V3/V4/V5 pin/time/server-env observations remain open
Viktor 31-35: freeze journal/member producer and emission machinery PASS; binding use still gated on batch landing, heavy green, pin, and actual binding artifacts
```

### 15.4 Migration-EOL evidence-vacuity convergence

Command:

```bash
nl -ba lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md | sed -n '1,35p'
```

Output excerpts:

```text
Code Health amended its original PASS to PASS-with-required-amendment.
It re-verified that the fixture has no string literals, so raw-CRLF execution and canonical-LF execution are observationally identical.
It explicitly says implementation coherence is not a substitute for a control that keeps the doctrine true under future drift.
Concrete amendment: multiline SQL string fixture asserting LF-only stored payload and no carriage return.
```

### 15.5 Batch-composition/dependency evidence

Commands:

```bash
nl -ba lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md | sed -n '1,34p'
nl -ba lane-evidence/arsen/scan-373-text-correction-input-2026-12-17.md | sed -n '1,33p'
nl -ba lane-evidence/ci-doctor/migration-list-ci-wiring-review-2026-12-17.md | sed -n '1,50p'
```

Output excerpts:

```text
Code Health 3: Noe 10:31 queue omitted both Gate-C scanner candidates
Code Health 7-10: scan-373 text correction, artifact byte-restore, and hash-only migration have a real ordering dependency because artifact invariant keys change
Code Health 14-25: hash-only and matrix-gmr3 patches apply together; diff clean; tsc exit 0; matrix 30/30 pass
Arsen: scan-373 justification falsely denied users control-plane status; corrected verbatim text supplied; scan-365/366 share the boilerplate defect
CI Doctor: migration-list CI wiring candidate 610e844b… first independent PASS; still batch-only; EOL canonicality remains separate dependency
```

Interpretation: the batch queue is becoming more complete, but flat markdown queues miss dependencies and omissions. The batch manifest needs dependency edges and ordered patch-chain/final-tree provenance.


## 16. Final package validation

Validation run immediately before committing, before this section was appended:

```text
refs 55 missing [] bad []
secrets []
lane-evidence\devin-coachleet-analysis-8.md lines 109 trailing 0 fences 0 balanced True
lane-evidence\devin-coachleet-analysis-8-reproduction.md lines 851 trailing 0 fences 136 balanced True
lane-evidence\devin-coach\proposals\machine-check-specs-1.md lines 989 trailing 0 fences 0 balanced True
heading_spacing_issues []
git_diff_check_exit 0
untracked_tmp 0
```

The reference checker validates the report's `path:line[-line]` citations against files present at the publication base. Secret scanning is a targeted high-signal regex check, not a substitute for the repo scanner.
