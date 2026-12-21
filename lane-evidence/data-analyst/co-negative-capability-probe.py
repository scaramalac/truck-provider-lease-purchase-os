#!/usr/bin/env python3
"""Negative string probes for selected V5 capability terms in product runtime.

Negative string evidence is not proof of absence. It is a bounded mechanical
signal used only with positive architecture inspection.
"""
import argparse
import datetime as dt
import io
import json
import re
import subprocess
import tarfile

ROOTS = ['lib', 'app', 'db']
EXTS = ('.ts', '.tsx', '.sql', '.js', '.mjs', '.cjs')
PROBES = {
    'recipe_or_autonomy_runtime': [re.compile(r'\b(recipe registry|recipe_id|autonomy|kill switch|transactional outbox|execution attempt)\b', re.I)],
    'payroll_or_wage_model': [
        re.compile(r'\b(payroll|wage|wages|salary)\b', re.I),
        re.compile(r'(?<![A-Za-z0-9_-])W-2(?![A-Za-z0-9-])'),
    ],
    'digital_twin_or_opportunity_engine': [re.compile(r'\b(digital twin|opportunity engine|portfolio optimization)\b', re.I)],
    'marketplace_or_entitlement': [re.compile(r'\b(marketplace|entitlement|subscription tier|usage metering)\b', re.I)],
    'outcome_or_customer_value_ledger': [re.compile(r'\b(outcome ledger|customer value|value ledger|causal attribution)\b', re.I)],
    'source_authority_matrix': [re.compile(r'\b(source authority|source_authority)\b', re.I)],
    'canonical_data_fabric': [re.compile(r'\b(data fabric|canonical record|ingestion time|valid time)\b', re.I)],
}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--ref', default='HEAD')
    args = parser.parse_args()
    ref = subprocess.check_output(['git', 'rev-parse', args.ref], text=True).strip()
    archive = subprocess.check_output(['git', 'archive', '--format=tar', ref] + ROOTS)
    file_texts = []
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        for member in tar.getmembers():
            if member.isfile() and member.name.endswith(EXTS):
                blob = tar.extractfile(member).read()
                file_texts.append((member.name, blob.decode('utf-8', errors='ignore')))
    result = {
        'generatedAtUtc': dt.datetime.now(dt.timezone.utc).isoformat().replace('+00:00', 'Z'),
        'integrationSha': ref,
        'scope': 'product runtime paths lib/, app/, db/ at exact committed ref; string-negative probes only, not proof of absence',
        'probes': {},
    }
    for name, regexes in PROBES.items():
        matches = []
        for path, text in file_texts:
            for line_no, line in enumerate(text.splitlines(), 1):
                if any(rx.search(line) for rx in regexes):
                    matches.append({'path': path, 'line': line_no, 'text': line.strip()[:180]})
        result['probes'][name] = {
            'patterns': [rx.pattern for rx in regexes],
            'filesScanned': len(file_texts),
            'matchCount': len(matches),
            'matches': matches[:20],
        }
    out = 'lane-evidence/data-analyst/co-negative-capability-probes-2026-12-17.json'
    with open(out, 'w', encoding='utf-8', newline='\n') as fh:
        json.dump(result, fh, indent=2)
        fh.write('\n')
    print(json.dumps({k: v['matchCount'] for k, v in result['probes'].items()}, indent=2))

if __name__ == '__main__':
    main()
