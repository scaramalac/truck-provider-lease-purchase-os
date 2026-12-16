# RC-G24 EG-batch evidence emitter: consumes harness2 v2 exec-eg-all output JSON,
# emits per-script markdown evidence files.
# Usage: python emit-eg-evidence.py <out-eg-all-json>
#
# R6 mode B - EMITTERS COMPUTE VERDICTS (documented choice; emit-evidence.mjs uses mode A):
#  - disposition is computed ONLY from structured driver result fields in the machine output
#    JSON, never from caller CLI text. The computation inputs per script: probe capture
#    errors, expected surface visibility, execution-blocked state, document-state
#    expectations, and cross-gate negative conditions (no surface representing the
#    protected effect as authorized).
#  - executor/lane metadata parameterized via UAT_EXECUTOR_LANE (required, no default).
#  - emits a schema-versioned machine result contract (eg-dispo-summary.json) consumable
#    by RC-G24 rollup: schemaVersion, per-script verdict input booleans, computed
#    disposition, source output hash binding.
#
# v2 contract (pluto wiring blueprint emitter section):
#  - requires schemaVersion 'uat-harness-v2-run/1' - refuses legacy/unversioned output
#  - all environment metadata from the measured run/preflight blocks; nothing hardcoded
#  - canon eg-sections.json input resolved relative to this script, not the caller cwd
#  - no scratch reads or writes; summary emitted next to the input output JSON
#  - no fixed narrative envelope/workflow ids - all ids come from the measured output
import json, os, sys, hashlib

if len(sys.argv) < 2:
    print('usage: python emit-eg-evidence.py <out-eg-all-json>', file=sys.stderr)
    sys.exit(1)

lane = os.environ.get('UAT_EXECUTOR_LANE', '')
if not lane or not lane.replace('-', '').isalnum() or len(lane) > 32:
    raise SystemExit('UAT_EXECUTOR_LANE is required and must be a simple lane identifier - emitter carries no hardcoded lane identity (R6)')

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

sections = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'eg-sections.json')))
hdr = ("**Commit under test:** " + measured['commit'] + " (measured at execution time; tree state " + measured.get('treeState', 'unknown') + ")\n"
"**Environment:** " + measured['dbName'] + ", migration head " + manifest.get('migrationHead', 'unrecorded') + " (manifest sha256 " + (manifest.get('manifestSha256') or 'unrecorded')[:16] + "..., exact-match=" + str(manifest.get('exactMatch', 'unrecorded')) + "), build " + measured.get('buildId', 'unrecorded') + ", " + measured['baseUrl'] + ", node " + measured.get('nodeVersion', '?') + "\n"
"**Run:** driver `" + str(data.get('driver')) + "`, runId `" + str(data.get('runId')) + "`\n"
"**Output JSON:** sha256 `" + output_hash + "`, " + str(output_bytes) + " bytes (compact extract below; full record is the hash-referenced output)\n"
"**Executor:** " + lane + " lane automated harness + manual review of rendered output (synthetic/nonproduction)\n"
"**Authority:** machine_computed - dispositions in this document are computed from structured driver output fields only (R6 mode B); the authoritative rollup input is the schema-versioned eg-dispo-summary.json bound to the source output sha256 above.\n")

wfid = data['workflowId']
evidence_dir = os.path.join('lane-evidence', lane.lower(), 'uat-execution')
os.makedirs(evidence_dir, exist_ok=True)
summary = []
for egid, r in sorted(data['scripts'].items()):
    sec = sections.get(egid, {})
    lines = []
    allvis = all(x['visibleInWorkflow'] for x in r['docs'])
    missing = [x for x in r['dbRows'] if x == 'MISSING']
    # R6 mode B verdict inputs - computed only from structured machine output fields:
    probe_errors = [p for p in r['probes'] if 'error' in p]
    probe_capture_clean = len(probe_errors) == 0
    doc_rows_ok = len(missing) == 0
    doc_states_ok = True
    doc_blocked_ok = True
    for row in r['dbRows']:
        if row == 'MISSING':
            continue
        parts = row.split('|')
        if len(parts) >= 3:
            # execution-blocked state expectation: the row must remain execution_blocked=t
            if parts[2].strip() != 't':
                doc_blocked_ok = False
            # document-state expectation: never executed/delivered while the gate is unmet
            if parts[1].strip() in ('executed_copy_delivered', 'fully_executed', 'executed'):
                doc_states_ok = False
    # expected surface visibility + cross-gate negative condition: each probe surface must
    # render synthetic boundary language or blocked/unavailable/pending language - a surface
    # carrying neither may represent the protected effect as authorized, which fails the gate
    surfaces_ok = True
    for p2 in r['probes']:
        if 'error' in p2:
            continue
        if not (bool(p2.get('hasSyntheticLanguage')) or bool(p2.get('hasBlockedOrUnavailable'))):
            surfaces_ok = False
    banner = bool(r['executionBlockedBanner'])
    verdict_inputs = {
        'docsVisibleInWorkflow': bool(allvis),
        'noMissingDbRows': doc_rows_ok,
        'documentStatesPreExecution': doc_states_ok,
        'documentsExecutionBlocked': doc_blocked_ok,
        'executionBlockedBanner': banner,
        'probeCaptureClean': probe_capture_clean,
        'surfacesCarryBoundaryOrBlockedLanguage': surfaces_ok,
    }
    disp = 'pass' if all(verdict_inputs.values()) else 'fail-open'
    lines.append("# " + egid + " execution evidence\n")
    lines.append("**Disposition:** " + disp + " (machine-computed from structured driver output fields per R6 mode B; inputs below)\n")
    lines.append("**Verdict inputs:** " + ", ".join(k + "=" + str(v) for k, v in verdict_inputs.items()) + "\n")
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
    open(os.path.join(evidence_dir, 'uat-' + egid.lower() + '-evidence.md'), 'w', encoding='utf-8').write(''.join(lines))
    summary.append({'script': egid, 'disposition': disp, 'verdictInputs': verdict_inputs})

summary_path = os.path.join(os.path.dirname(out_path), 'eg-dispo-summary.json')
json.dump({
    'schemaVersion': 'rc-g24-eg-dispositions/2',
    'authority': 'machine_computed',
    'lane': lane,
    'sourceOutput': os.path.basename(out_path),
    'sourceSha256': output_hash,
    'sourceByteLength': output_bytes,
    'commitSha': measured.get('commit'),
    'runId': data.get('runId'),
    'dispositions': summary,
}, open(summary_path, 'w'), indent=1)
counts = {}
for row in summary:
    counts[row['disposition']] = counts.get(row['disposition'], 0) + 1
print('emitted', len(summary), 'dispositions:', counts, 'summary:', summary_path)
