#!/usr/bin/env python3
"""Mechanical evidence-density classifier for lane-evidence artifacts.

This is an analysis probe, not a semantic truth validator. It scores only
machine-visible reproducibility signals in point-in-time blobs added to the
integration branch during a caller-selected window.
"""
import argparse
import collections
import datetime as dt
import json
import os
import re
import subprocess
import sys

BINARY_EXTS = {'.png', '.jpg', '.jpeg', '.gif', '.mp4', '.zip', '.pdf', '.docx'}
MACHINE_EXTS = {'.json', '.csv', '.tsv', '.sql', '.txt', '.log'}
EXEC_EXTS = {'.py', '.cjs', '.mjs', '.js', '.ts', '.tsx'}
SHA_RE = re.compile(r'\b[0-9a-f]{40}\b|\b[0-9a-f]{7,12}\b', re.I)
FILELINE_RE = re.compile(r'(?:[\w./-]+\.(?:ts|tsx|js|mjs|cjs|py|sql|md|json|csv|txt)):\d+(?::\d+)?')
MECH_RE = re.compile(r'(```(?:json|sql|text|sh|bash)?|\bexit_code\b|\bSELECT\b|\bINSERT\b|\bsha256\b|\bhash\b|\bcount\b|\brows?\b|\bquery\b|\bcommand\b|\boutput\b|\bpq\b|\bpsql\b|\bnpm\b|\bgit\b)', re.I)
PROVENANCE_RE = re.compile(r'(generatedAt|generated at|commit(?:ted)?(?:\s+at)?[:\s]|exact(?:-|\s)?(?:sha|commit)|integration tip|observed (?:tip|commit)|database\s*[:=]|20\d\d-\d\d-\d\d[T ][0-9:]{4,8}Z?)', re.I)
VERDICT_RE = re.compile(r'\b(verdict|pass(?:ed)?|fail(?:ed)?|violationcount|mismatch|invariant|zero\b|balanced|reconcil)', re.I)
MOVING_RE = re.compile(r'\b(current tip|latest|afterward|now green|currently)\b', re.I)


def git(repo, *args, binary=False):
    res = subprocess.run(['git', '-C', repo, *args], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return res.stdout if binary else res.stdout.decode('utf-8', 'replace')


class BatchCatFile:
    def __init__(self, repo):
        self.proc = subprocess.Popen(
            ['git', '-C', repo, 'cat-file', '--batch'],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )

    def read(self, object_expr):
        self.proc.stdin.write(object_expr.encode('utf-8') + b'\n')
        self.proc.stdin.flush()
        header = self.proc.stdout.readline().decode('utf-8', 'replace').strip()
        parts = header.split()
        if len(parts) < 3 or parts[1] == 'missing' or header.endswith(' missing'):
            raise KeyError(object_expr)
        size = int(parts[2])
        data = self.proc.stdout.read(size)
        self.proc.stdout.read(1)
        return data

    def close(self):
        if self.proc.stdin:
            self.proc.stdin.close()
        self.proc.wait(timeout=5)


def parse_added(log_text):
    rows = []
    commit = None
    for line in log_text.splitlines():
        if line.startswith('COMMIT '):
            commit = line.split(' ', 1)[1]
        elif line.startswith('lane-evidence/') and commit:
            rows.append((commit, line.strip()))
    return rows


def classify(reader, ref, commit, path):
    # Classify exact committed bytes at the selected analysis ref. Do not read
    # the local worktree: host autocrlf conversion is a checkout artifact, not
    # evidence content. If a later deletion/move makes the ref path absent,
    # fall back to the exact introducing blob.
    try:
        blob = reader.read(f'{ref}:{path}')
    except KeyError:
        try:
            blob = reader.read(f'{commit}:{path}')
        except KeyError:
            return {'path': path, 'commit': commit, 'class': 'missing-at-introduction', 'score': None, 'signals': []}
    ext = os.path.splitext(path)[1].lower()
    is_binary = ext in BINARY_EXTS or b'\x00' in blob[:8192]
    size = len(blob)
    lines = blob.count(b'\n') + (1 if blob and not blob.endswith(b'\n') else 0)
    if is_binary:
        cls = 'binary-capture'
        score = None
        signals = []
    else:
        text = blob.decode('utf-8', 'replace')
        signals = []
        if SHA_RE.search(text): signals.append('exact-sha-or-hash-token')
        if FILELINE_RE.search(text): signals.append('file-line-ref')
        if MECH_RE.search(text): signals.append('command-query-output-vocabulary')
        if ext in MACHINE_EXTS: signals.append('machine-readable-extension')
        if ext in EXEC_EXTS: signals.append('executable-probe')
        if PROVENANCE_RE.search(text): signals.append('provenance-or-chronology')
        if VERDICT_RE.search(text): signals.append('verdict-or-control-result')
        # one point per independent quality dimension, max 4
        score = 0
        if SHA_RE.search(text) or FILELINE_RE.search(text): score += 1
        if MECH_RE.search(text) or ext in MACHINE_EXTS or ext in EXEC_EXTS: score += 1
        if PROVENANCE_RE.search(text): score += 1
        if VERDICT_RE.search(text): score += 1
        if os.path.basename(path) == 'heartbeats.md':
            cls = 'operational-heartbeat'
        elif score >= 3:
            cls = 'tier-a-high-mechanical-density'
        elif score == 2:
            cls = 'tier-b-anchored-or-reproducible'
        elif score == 1:
            cls = 'tier-c-single-anchor'
        else:
            cls = 'tier-d-narrative-only'
    return {
        'path': path,
        'commit': commit,
        'class': cls,
        'score': score,
        'signals': signals,
        'bytes': size,
        'lines': lines,
        'oversizeArtifact': lines > 10000 or size > 1024 * 1024,
        'actualCarriageReturnOccurrences': blob.count(b'\r') if not is_binary else 0,
        'literalBackslashROccurrences': blob.count(bytes([92, 114])) if not is_binary else 0,
        'movingReferenceTerms': len(MOVING_RE.findall(blob.decode('utf-8', 'replace'))) if not is_binary else 0,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default='.')
    ap.add_argument('--ref', required=True)
    ap.add_argument('--since', required=True)
    ap.add_argument('--out', required=True)
    ns = ap.parse_args()
    added_log = git(ns.repo, 'log', ns.ref, f'--since={ns.since}', '--name-only', '--format=COMMIT %H', '--diff-filter=A', '--', 'lane-evidence')
    added = parse_added(added_log)
    # Unique commit/path pairs only. If a path was deleted and re-added, both are distinct evidence events.
    unique = list(dict.fromkeys(added))
    reader = BatchCatFile(ns.repo)
    try:
        rows = [classify(reader, ns.ref, c, p) for c, p in unique]
    finally:
        reader.close()
    by_lane_class = collections.defaultdict(collections.Counter)
    class_totals = collections.Counter()
    signal_totals = collections.Counter()
    lane_totals = collections.Counter()
    for r in rows:
        lane = r['path'].split('/')[1] if r['path'].startswith('lane-evidence/') else 'unknown'
        lane_totals[lane] += 1
        class_totals[r['class']] += 1
        by_lane_class[lane][r['class']] += 1
        for sig in r.get('signals', []): signal_totals[sig] += 1
    result = {
        'generatedAtUtc': dt.datetime.now(dt.timezone.utc).isoformat().replace('+00:00', 'Z'),
        'repo': os.path.abspath(ns.repo),
        'ref': ns.ref,
        'refSha': git(ns.repo, 'rev-parse', ns.ref).strip(),
        'since': ns.since,
        'method': {
            'unit': 'unique added lane-evidence file; exact committed bytes sampled at analysis ref where present, introducing commit otherwise',
            'scoreDimensions': ['exactness(file:line or SHA/hash)', 'mechanical reproducibility(command/query/output/machine artifact/executable probe)', 'provenance/chronology', 'verdict/control result'],
            'tiers': {'A': 'score >= 3', 'B': 'score = 2', 'C': 'score = 1', 'D': 'score = 0'},
            'limit': 'mechanical density only; does not validate factual correctness, independence, or semantic adequacy'
        },
        'totals': {'files': len(rows), 'byClass': dict(class_totals), 'byLane': dict(lane_totals), 'bySignal': dict(signal_totals)},
        'byLaneClass': {lane: dict(c) for lane, c in sorted(by_lane_class.items())},
        'qualityFlags': {
            'oversizeArtifacts': sum(1 for r in rows if r.get('oversizeArtifact')),
            'filesWithActualCarriageReturnBytes': sum(1 for r in rows if r.get('actualCarriageReturnOccurrences')),
            'filesWithLiteralBackslashR': sum(1 for r in rows if r.get('literalBackslashROccurrences')),
            'filesWithMovingReferenceTerms': sum(1 for r in rows if r.get('movingReferenceTerms')),
        },
        'examplesByClass': {cls: [r['path'] for r in rows if r['class'] == cls][:12] for cls in sorted(class_totals)},
        'artifacts': rows,
    }
    with open(ns.out, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(result, f, indent=2)
        f.write('\n')
    print(json.dumps({'out': ns.out, 'files': len(rows), 'byClass': dict(class_totals), 'flags': result['qualityFlags']}, indent=2))

if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        print(f'evidence-quality-probe error: {exc}', file=sys.stderr)
        raise
