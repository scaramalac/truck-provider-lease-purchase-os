from pathlib import Path
import hashlib
import os
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
run_out = OUT / 'g1-snapshot-resolver-probe.txt'
err_out = OUT / 'g1-snapshot-resolver-probe-stderr.txt'
exit_file = OUT / 'g1-snapshot-resolver-probe-exit.txt'
checks = []
errors = []

def run(cmd):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))
    if not ok:
        errors.append(name + (': ' + detail if detail else ''))

CAND = 'f10e656abf8d05eea9f448a560e5f0ad4b335e88'
DOC = 'docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md'
SHOW = run(['git','show',CAND + ':' + DOC])
content = SHOW.stdout.encode('utf-8') if SHOW.returncode == 0 else b''
check('candidate document retrievable at exact SHA', SHOW.returncode == 0, SHOW.stderr.strip())
check('candidate SHA exact', run(['git','rev-parse','origin/devin/g1-domain-contract-v02-hardening']).stdout.strip() == CAND, run(['git','rev-parse','origin/devin/g1-domain-contract-v02-hardening']).stdout.strip())
check('candidate line count 358', len(content.splitlines()) == 358, str(len(content.splitlines())))
sha = hashlib.sha256(content.replace(b'\r\n',b'\n')).hexdigest()
check('canonical LF sha matches notice', sha == '7801de8f38351d63447a2832ca04e4c477cbf7349edbedac46b7a05bbf3dda77', sha)
check('canonical LF byte length 24286', len(content.replace(b'\r\n',b'\n')) == 24286, str(len(content.replace(b'\r\n',b'\n'))))

headshow = run(['git','cat-file','-e','HEAD:' + DOC])
check('snapshot resolver document absent on integration HEAD', headshow.returncode != 0)

text = content.decode('utf-8', errors='replace')
positive_tokens = [
    'Read-only derivation', 'No silent inference', 'Unknown remains explicit', 'Conflict is visible',
    'Time is three-dimensional', 'Corrections are lineage, not overwrite', 'Artifact identity is exact',
    'Domain completeness is not legal readiness', 'Gates are consumed, not executed', 'Tenant isolation is structural',
    'ResolveDimensionSnapshotRequest', 'VersionedFact<T>', 'snapshot_replay', 'resolutionPolicyVersion',
    'validAt', 'observedAt', 'sourceEventAt', 'payloadHash', 'supersedesFactId',
    'Competing corrections without a single ordered lineage create conflict',
    'consume the compliance-controlled `ContractCanonReadiness` projection exactly',
    'Wrong-tenant, wrong-jurisdiction, stale, wrong-scope, missing-lineage, or hash-mismatched decisions',
    'blocked` first, then `conflicted`, then `materially_incomplete`, then `domain_complete',
    'Possession/control never implies ownership', 'Evidenced absence requires evidence source/date/document lineage',
    'Later corrections must not mutate that replay', 'Artifact substitution after a snapshot decision creates detectable digest mismatch',
    'AI may summarize but may not decide classification', 'high_risk_observed_1099_activation_block',
    'Synthetic/mock source facts are visibly synthetic', 'migration ordering/numbering, assigned only by the migration steward',
    'does not authorize or design', 'resolver implementation, schema migration, database access',
]
for tok in positive_tokens:
    check('positive token: ' + tok[:54], tok in text)

negative_forbidden = [
    'last-write-wins is permitted', 'domain_complete implies legal readiness', 'resolver executes activation',
    'null means independent', 'confidential oracle values', 'TP-LP-048 terms follow', 'TODO', 'FIXME',
]
for tok in negative_forbidden:
    check('forbidden token absent: ' + tok[:48], tok not in text)

# Design-gap evidence tokens that motivate compliance residuals.
gap_evidence = {
    'source contract dependency v0.1': '`docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md` v0.1 candidate',
    'subjectRef typed as SourceObjectRef': 'subjectRef: SourceObjectRef;',
    'requesterLineage typed as SourceObjectRef': 'requesterLineage: SourceObjectRef | null;',
    'requiredDimensions raw strings': 'requiredDimensions: string[];',
    'dimension raw string': 'dimension: string;',
    'not_applicable state present': "| 'not_applicable'",
    'audit boundary open': 'exact audit-event emission boundary for read-only resolution and replay verification',
    'persistence open': 'whether snapshots are purely computed on demand, persisted as immutable projections, or both',
}
for name,tok in gap_evidence.items():
    check('gap evidence present: ' + name, tok in text)

# Integration controlled surfaces remain untouched locally.
for scope,label in [
    (['app','lib','db','tests/fixtures/v5','scripts','docs/evidence'],'frozen/product surfaces'),
    (['docs/legal-package','scripts/generate-legal-package.ts','scripts/validate-legal-package.ts','docs/contract-generation-inventory.json'],'controlled legal-package surface'),
]:
    d = run(['git','diff','--name-only','origin/devin/phase11-ancillary-election-consent..HEAD','--'] + scope)
    check(label + ' unchanged by compliance evidence commit', d.returncode == 0 and not d.stdout.strip(), d.stdout.strip()[:200])

lines = []
for name,ok,detail in checks:
    lines.append(('PASS' if ok else 'FAIL') + ' ' + name + ((' — ' + detail) if detail and not ok else ''))
passed=sum(1 for _,ok,_ in checks if ok)
lines.append(f'passed={passed}/{len(checks)}')
run_out.write_text('\n'.join(lines)+'\n', encoding='utf-8', newline='\n')
err_out.write_text('\n'.join(errors)+'\n', encoding='utf-8', newline='\n')
exit_file.write_text('0' if not errors else '1', encoding='ascii')
print('\n'.join(lines))
raise SystemExit(0 if not errors else 1)
