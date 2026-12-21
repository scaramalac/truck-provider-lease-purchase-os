#!/usr/bin/env python3
"""Data Analyst throughput analysis probe.

Separates product PR merge throughput from operational integration-branch commit
velocity. Uses metric-lane report output as an input, but performs content
analysis rather than replacing the metric-lane generator.
"""
import argparse
import collections
import datetime as dt
import json
import os
import re
import statistics
import subprocess

LANES = 'alva|angel|anomaly-watcher|arsen|atlas|avatar|ci-doctor|code-health|compliance|cto|data-analyst|devin-coach|gino|latency-optimizer|metric|noe|pablo|pat|pluto|pr-shepherd|product-engineer|qa|qa-engineer|release-tester|rob|security-reviewer|software-factory|swarm-bot|technical-writer|viktor'
LANE_RE = re.compile(r'lane-evidence\(([^)]+)\)|evidence\(([^)]+)\)|\b(' + LANES + r')\b', re.I)

def git(repo, *args):
    return subprocess.run(['git', '-C', repo, *args], check=True, stdout=subprocess.PIPE).stdout.decode('utf-8', 'replace')

def parse_time(s):
    return dt.datetime.fromisoformat(s.replace('Z', '+00:00'))

def parse_window_log(text):
    commits = []
    cur = None
    for line in text.splitlines():
        if line.startswith('COMMIT '):
            parts = line.split('\t')
            if len(parts) >= 3:
                committed_at = parse_time(parts[1]).astimezone(dt.timezone.utc).isoformat().replace('+00:00', 'Z')
                cur = {'sha': parts[0].split(' ', 1)[1], 'committedAt': committed_at, 'subject': '\t'.join(parts[2:]), 'files': []}
                commits.append(cur)
        elif cur is not None and line.strip():
            cur['files'].append(line.strip())
    return commits

def classify_lane(subject, files):
    m = LANE_RE.search(subject)
    if m:
        return (m.group(1) or m.group(2) or m.group(3) or 'shared/unknown').lower()
    lanes = sorted({f.split('/')[1] for f in files if f.startswith('lane-evidence/') and len(f.split('/')) > 2})
    if len(lanes) == 1:
        return lanes[0]
    return 'shared/unknown'

def commit_kind(files):
    if not files:
        return 'no-file-list'
    evidence = [f.startswith('lane-evidence/') for f in files]
    if all(evidence):
        return 'evidence-only'
    if any(evidence):
        return 'mixed-product-and-evidence'
    return 'product-or-repo-only'

def iso_z(value):
    return value.isoformat().replace('+00:00', 'Z')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default='.')
    ap.add_argument('--ref', required=True)
    ap.add_argument('--since', required=True)
    ap.add_argument('--metric-report', required=True)
    ap.add_argument('--pr-json', required=True)
    ap.add_argument('--out', required=True)
    ns = ap.parse_args()
    ref_sha = git(ns.repo, 'rev-parse', ns.ref).strip()
    log_text = git(ns.repo, 'log', ns.ref, f'--since={ns.since}', '--name-only', '--format=COMMIT %H\t%cI\t%s')
    commits = parse_window_log(log_text)
    for c in commits:
        c['lane'] = classify_lane(c['subject'], c['files'])
        c['kind'] = commit_kind(c['files'])
    by_lane = collections.Counter(c['lane'] for c in commits)
    by_kind = collections.Counter(c['kind'] for c in commits)
    lane_kind = collections.defaultdict(collections.Counter)
    hourly = collections.defaultdict(collections.Counter)
    for c in commits:
        lane_kind[c['lane']][c['kind']] += 1
        hour = c['committedAt'][:13] + ':00Z'
        hourly[hour]['total'] += 1
        hourly[hour][c['kind']] += 1
    metric = json.load(open(ns.metric_report, encoding='utf-8'))
    pr_capture = json.load(open(ns.pr_json, encoding='utf-8'))
    captured = parse_time(pr_capture['capturedAtUtc'])
    start24 = captured - dt.timedelta(hours=24)
    train_start = parse_time('2026-12-17T00:00:00Z')
    pulls = pr_capture['pulls']
    merged = []
    for p in pulls:
        if p.get('merged_at'):
            merged.append((parse_time(p['merged_at']), p))
    merged.sort(key=lambda x: (x[0], x[1]['number']))
    rolling = [(d, p) for d, p in merged if d >= start24]
    train = [(d, p) for d, p in merged if d >= train_start]
    gaps = [(b[0] - a[0]).total_seconds() / 60 for a, b in zip(train, train[1:])]
    open_prs = sorted([p for p in pulls if p.get('state') == 'open'], key=lambda p: p['number'])
    result = {
        'generatedAtUtc': iso_z(dt.datetime.now(dt.timezone.utc)),
        'inputs': {
            'repo': os.path.abspath(ns.repo),
            'integrationRef': ns.ref,
            'integrationSha': ref_sha,
            'since': ns.since,
            'metricReport': os.path.abspath(ns.metric_report),
            'metricReportGeneratedAt': metric.get('generatedAt'),
            'githubPrCapture': os.path.abspath(ns.pr_json),
            'githubCapturedAtUtc': pr_capture.get('capturedAtUtc'),
        },
        'integrationBranchVelocity': {
            'commitsInWindow': len(commits),
            'commitsPerHour': len(commits) / max((captured - parse_time(ns.since)).total_seconds() / 3600, 0.001),
            'byLane': dict(by_lane.most_common()),
            'byKind': dict(by_kind),
            'byLaneKind': {lane: dict(c) for lane, c in sorted(lane_kind.items())},
            'hourly': {hour: dict(hourly[hour]) for hour in sorted(hourly)},
            'method': 'lane inferred from explicit lane prefixes first, then exactly-one touched evidence lane; unattributed implementation remains shared/unknown; hourly buckets normalized to UTC; merge commits without first-order file lists are reported separately as no-file-list',
        },
        'githubPrThroughput': {
            'totalPullsObserved': len(pulls),
            'open': len(open_prs),
            'closedUnmerged': sum(1 for p in pulls if p.get('state') == 'closed' and not p.get('merged_at')),
            'mergedAllTimeObserved': len(merged),
            'rolling24h': {
                'merged': len(rolling),
                'hours': (captured - start24).total_seconds() / 3600,
                'mergesPerHour': len(rolling) / ((captured - start24).total_seconds() / 3600),
                'firstMergedAt': iso_z(min([d for d, p in rolling])) if rolling else None,
                'lastMergedAt': iso_z(max([d for d, p in rolling])) if rolling else None,
            },
            'mergeTrainSince20261217T000000Z': {
                'merged': len(train),
                'elapsedHoursAtCapture': (captured - train_start).total_seconds() / 3600,
                'mergesPerElapsedHour': len(train) / ((captured - train_start).total_seconds() / 3600),
                'medianIntermergeMinutes': statistics.median(gaps) if gaps else None,
                'meanIntermergeMinutes': statistics.mean(gaps) if gaps else None,
                'maxIntermergeMinutes': max(gaps) if gaps else None,
                'mergedPrNumbersInOrder': [p['number'] for d, p in train],
                'mergeEvents': [{'pr': p['number'], 'mergedAt': iso_z(d), 'mergeCommitSha': p.get('merge_commit_sha'), 'title': p.get('title')} for d, p in train],
            },
            'openPrs': [{'pr': p['number'], 'title': p['title'], 'base': p.get('base'), 'head': p.get('head')} for p in open_prs],
        },
        'metricLaneSignals': {
            'verificationArtifactsFilenamePatternCount': metric.get('verification', {}).get('artifactsInWindow'),
            'utilization': {k: metric.get('utilization', {}).get(k) for k in ['lanes', 'active', 'stale', 'silent']},
            'blockerLineCount': len(metric.get('blockers', [])),
            'currentGate': metric.get('gates', {}).get('current'),
        },
        'interpretationGuards': [
            'PR merges are accepted-deliverable units; integration-branch commits are operational activity and include evidence/coordination churn.',
            'The verification-artifact count is filename-pattern volume, not a count of independently verified product behaviors.',
            'Lane attribution for product commits is under-specified by commit metadata; shared/unknown is a measurement limit, not a lane.',
        ],
    }
    with open(ns.out, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(result, f, indent=2)
        f.write('\n')
    print(json.dumps({
        'out': ns.out,
        'integrationCommits': len(commits),
        'byKind': dict(by_kind),
        'trainMerges': len(train),
        'trainRate': result['githubPrThroughput']['mergeTrainSince20261217T000000Z']['mergesPerElapsedHour'],
        'openPrs': len(open_prs),
    }, indent=2))

if __name__ == '__main__':
    main()
