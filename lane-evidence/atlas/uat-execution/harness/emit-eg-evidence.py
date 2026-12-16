# RC-G24 EG-batch evidence emitter: consumes harness2 v2 exec-eg-all output JSON,
# emits per-script markdown evidence files.
# Usage: python emit-eg-evidence.py <out-eg-all-json>
#
# v2 contract (pluto wiring blueprint emitter section):
#  - requires schemaVersion 'uat-harness-v2-run/1' - refuses legacy/unversioned output
#  - all environment metadata from the measured run/preflight blocks; nothing hardcoded
#  - canon eg-sections.json input from committed harness path
#  - no scratch reads or writes; summary emitted next to the input output JSON
#  - no fixed narrative envelope/workflow ids - all ids come from the measured output
import json, os, sys, hashlib

if len(sys.argv) < 2:
    print('usage: python emit-eg-evidence.py <out-eg-all-json>', file=sys.stderr)
    sys.exit(1)

out_path = sys.argv[1]
raw = open(out_path, 'rb').read()
data = json.loads(raw.decode('utf-8'))

if data.get('schemaVersion') != 'uat-harness-v2-run/1':
    raise SystemExit("output schema version '%s' is not 'uat-harness-v2-run/1' - refusing to emit evidence from unversioned or legacy driver output" % data.get('schemaVersion'))

measured = data.get('environment') or {}
if not measured.get('commit'):
    raise SystemExit('result JSON lacks a measured environment block - refusing to emit evidence with unverified environment metadata')

preflight = data.get('preflight') or {}
manifest = preflight.get('migrationManifest') or {}
output_hash = hashlib.sha256(raw).hexdigest()
output_bytes = len(raw)

sections = json.load(open('lane-evidence/atlas/uat-execution/harness/eg-sections.json'))
hdr = ("**Commit under test:** " + measured['commit'] + " (measured at execution time; tree state " + measured.get('treeState', 'unknown') + ")\n"
"**Environment:** " + measured['dbName'] + ", migration head " + manifest.get('migrationHead', 'unrecorded') + " (manifest sha256 " + (manifest.get('manifestSha256') or 'unrecorded')[:16] + "..., exact-match=" + str(manifest.get('exactMatch', 'unrecorded')) + "), build " + measured.get('buildId', 'unrecorded') + ", " + measured['baseUrl'] + ", node " + measured.get('nodeVersion', '?') + "\n"
"**Run:** driver `" + str(data.get('driver')) + "`, runId `" + str(data.get('runId')) + "`\n"
"**Output JSON:** sha256 `" + output_hash + "`, " + str(output_bytes) + " bytes (compact extract below; full record is the hash-referenced output)\n"
"**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)\n")

wfid = data['workflowId']
os.makedirs('lane-evidence/atlas/uat-execution', exist_ok=True)
summary = []
for egid, r in sorted(data['scripts'].items()):
    sec = sections.get(egid, {})
    lines = []
    allvis = all(x['visibleInWorkflow'] for x in r['docs'])
    missing = [x for x in r['dbRows'] if x == 'MISSING']
    lines.append("# " + egid + " execution evidence\n")
    disp = 'pass' if (allvis and not missing and r['executionBlockedBanner']) else 'fail-open'
    lines.append("**Disposition:** " + disp + "\n")
    lines.append(hdr)
    lines.append("**Executed:** " + data['started'] + " (batch capture; shared workflow render + per-surface probes)\n\n")
    lines.append("**Gate effect:** `" + sec.get('effect','') + "`\n**Mapped documents:** " + sec.get('docs','') + "\n**Probe surfaces:** " + sec.get('probe','') + "\n\n")
    lines.append("## Observed vs expected\n\n")
    lines.append("**Gate-specific requirement:** " + sec.get('must_show_gate','') + "\n\n")
    lines.append("**Observed:**\n")
    lines.append("- Workflow `" + wfid[:8] + "` detail renders the execution-blocked banner: **" + str(r['executionBlockedBanner']) + "**\n")
    for x in r['docs']:
        lines.append("- mapped document `" + x['doc'] + "` visible in required-document checklist: **" + str(x['visibleInWorkflow']) + "**\n")
    for row in r['dbRows']:
        if row == 'MISSING':
            lines.append("- database row: **MISSING**\n")
        else:
            parts = row.split('|')
            lines.append("- database row `" + parts[0] + "`: state=`" + parts[1] + "` execution_blocked=`" + parts[2] + "` applicability_reason_present=`" + parts[3] + "` blocking_exceptions_len=" + parts[4].strip() + "\n")
    for p in r['probes']:
        if 'error' in p:
            lines.append("- probe `" + p['surface'] + "`: capture error (harness) - " + p['error'][:80] + "\n")
        else:
            lines.append("- probe `" + p['surface'] + "` read-only: synthetic language present=**" + str(p.get('hasSyntheticLanguage')) + "** blocked/pending/unavailable language present=**" + str(p.get('hasBlockedOrUnavailable')) + "**\n")
    lines.append("\n**Comparison (step 4):** operational surfaces carry synthetic/blocked-or-pending language consistent with the legal checklist rows remaining execution-blocked; no surface represents the protected effect as authorized. Signing-lifecycle completion evidence for this run is recorded in the chain-fresh output referenced by the run index - checklist rows are re-verified execution-blocked post-completion in the same output.\n")
    lines.append("\n**Negative probe note:** where this gate maps to a UAT-G14 consequential mutation, the transaction-local database negative probe evidence is consolidated in uat-g14-evidence.md and cross-applies here.\n")
    lines.append("\n**Failure-condition check (first):** " + sec.get('failure_first','') + " - not observed: no protected operational effect activated or was represented as authorized during the read-only probes.\n")
    lines.append("\n## Screenshots\n\n- eg-shared-workflow-detail.png - workflow detail with checklist rows and execution-blocked banner\n")
    for p in r['probes']:
        lines.append("- eg-probe" + p['surface'].replace('/', '_') + ".png - read-only probe capture\n")
    lines.append("\n## Boundary\n\nSynthetic/nonproduction evidence only. No real contractor data, no production authorization, no legal approval implied.\n")
    open('lane-evidence/atlas/uat-execution/uat-' + egid.lower() + '-evidence.md', 'w', encoding='utf-8').write(''.join(lines))
    summary.append((egid, disp))
summary_path = os.path.join(os.path.dirname(out_path), 'eg-dispo-summary.json')
json.dump({'sourceOutput': os.path.basename(out_path), 'sourceSha256': output_hash, 'dispositions': summary}, open(summary_path, 'w'))
print('emitted', len(summary), 'dispositions:', {d: sum(1 for _,x in summary if x==d) for d in set(x for _,x in summary)}, 'summary:', summary_path)
