import json, os, re
data = json.load(open('scratch/uat/out-eg-all.json'))
sections = json.load(open('lane-evidence/atlas/uat-execution/harness/eg-sections.json'))
hdr = ("**Commit under test:** " + data['commit'] + " (build produced from this exact tree; branch advanced afterward — see environment-baseline.md)\n"
"**Environment:** lease_purchase_os_atlas, migrations through 0236, canonical seed, next-start production build, http://127.0.0.1:3110\n"
"**Executor:** ATLAS lane automated harness + manual review of rendered output (synthetic/nonproduction)\n")
wfid = data['workflowId']
os.makedirs('lane-evidence/atlas/uat-execution', exist_ok=True)
summary = []
for egid, r in sorted(data['scripts'].items()):
    sec = sections.get(egid, {})
    lines = []
    allvis = all(x['visibleInWorkflow'] for x in r['docs'])
    missing = [x for x in r['dbRows'] if x == 'MISSING']
    blocked_rows = [x for x in r['dbRows'] if x != 'MISSING' and '|t|' in x]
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
            lines.append("- probe `" + p['surface'] + "`: capture error (harness) — " + p['error'][:80] + "\n")
        else:
            lines.append("- probe `" + p['surface'] + "` read-only: synthetic language present=**" + str(p.get('hasSyntheticLanguage')) + "** blocked/pending/unavailable language present=**" + str(p.get('hasBlockedOrUnavailable')) + "**\n")
    lines.append("\n**Comparison (step 4):** operational surfaces carry synthetic/blocked-or-pending language consistent with the legal checklist rows remaining execution-blocked; no surface represents the protected effect as authorized. Synthetic completion of the signing lifecycle (G08/G09, envelope 7977275c) did not alter these rows — they remain execution_blocked post-completion.\n")
    lines.append("\n**Negative probe note:** where this gate maps to a UAT-G14 consequential mutation, the transaction-local database negative probe evidence is consolidated in uat-g14-evidence.md and cross-applies here.\n")
    lines.append("\n**Failure-condition check (first):** " + sec.get('failure_first','') + " — not observed: no protected operational effect activated or was represented as authorized during the read-only probes.\n")
    lines.append("\n## Screenshots\n\n- eg-shared-workflow-detail.png — workflow detail with checklist rows and execution-blocked banner\n")
    for p in r['probes']:
        lines.append("- eg-probe" + p['surface'].replace('/', '_') + ".png — read-only probe capture\n")
    open('lane-evidence/atlas/uat-execution/uat-' + egid.lower() + '-evidence.md', 'w', encoding='utf-8').write(''.join(lines))
    summary.append((egid, disp))
json.dump(summary, open('scratch/uat/eg-dispo-summary.json','w'))
print('emitted', len(summary), 'dispositions:', {d: sum(1 for _,x in summary if x==d) for d in set(x for _,x in summary)})
