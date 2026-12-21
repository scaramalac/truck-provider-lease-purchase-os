from pathlib import Path
import hashlib
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
run_out = OUT / 'g1-entity-contract-probe.txt'
err_out = OUT / 'g1-entity-contract-probe-stderr.txt'
exit_file = OUT / 'g1-entity-contract-probe-exit.txt'
checks = []
errors = []

def run(cmd):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))
    if not ok:
        errors.append(name + (': ' + detail if detail else ''))

CAND = '9ffd968868fa30f5e53b64409ef507e34e8fefce'
DOC = 'docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md'
SHOW = run(['git','show',CAND + ':' + DOC])
content = SHOW.stdout.encode('utf-8') if SHOW.returncode == 0 else b''
check('candidate document retrievable at exact SHA', SHOW.returncode == 0, SHOW.stderr.strip())
check('candidate SHA exact', run(['git','rev-parse','origin/devin/g1-domain-contract-v02-hardening']).stdout.strip() == CAND, run(['git','rev-parse','origin/devin/g1-domain-contract-v02-hardening']).stdout.strip())
check('candidate line count 337', len(content.splitlines()) == 337, str(len(content.splitlines())))
lf = content.replace(b'\r\n',b'\n')
sha = hashlib.sha256(lf).hexdigest()
check('canonical LF sha matches notice', sha == '5ea0eac41cf45bb9ef5b63fdaf9cc5412549e2bab97bd3e2259b3771196edd43', sha)
check('canonical LF byte length 24832', len(lf) == 24832, str(len(lf)))
headshow = run(['git','cat-file','-e','HEAD:' + DOC])
check('entity contract document absent on integration HEAD', headshow.returncode != 0)

text = content.decode('utf-8', errors='replace')
positive_tokens = [
    'Canonical IDs are opaque and tenant-scoped', 'Existing systems of record remain authoritative',
    'No unsafe polymorphic identity', 'Every cross-reference carries tenant discipline',
    'Forward-only correction', 'Unknown is first-class', 'No activation boolean', 'Artifact identity is exact',
    'No blanket backfill', 'DomainParty', 'PartyRelationshipEvidence', 'ownershipBasisPoints',
    'through party', 'chain parent evidence', 'Circular/unresolvable chains fail closed',
    'ReviewArtifactRef` may be used only for review/approval artifact kinds',
    'Signed elections, generated documents, financing elections, related-party matrices',
    'No table/entity may contain a single cross-gate activation boolean',
    'ContractCanonReadiness` must remain a projection of the compliance-controlled path',
    '(organization_id, source_system, source_object_type, external_object_id, source_revision)',
    'Same key with changed payload hash is correction/conflict, not silent overwrite',
    'Unresolved/proposed/rejected/conflicted mappings remain visible',
    'synthetic_active` or analytical visibility never implies external operational existence',
    'forced RLS consistent with neighboring domain tables',
    'constraints preventing payroll facts from being marked contractor settlement',
    'company-fleet observed-1099 activation without exact scoped qualified review',
    'Legacy LP rows and behavior remain unchanged except through reviewed read-only adapters',
    'does not authorize or design', 'database DDL, migrations, ORM models',
]
for tok in positive_tokens:
    check('positive token: ' + tok[:54], tok in text)

negative_forbidden = [
    'name similarity may merge parties', 'single activation boolean is required', 'null means independent',
    'possession implies ownership', 'last-write-wins', 'confidential oracle values', 'TODO', 'FIXME',
]
for tok in negative_forbidden:
    check('forbidden token absent: ' + tok[:48], tok not in text)

gap_evidence = {
    'single partyType field': 'explicit `partyType` consistent with the v0.3 contract',
    'performance-driver semantic ambiguity': '`performance_drivers` only where semantically correct',
    'overlap effective ranges': 'Overlapping effective ranges are permitted only',
    'review artifact vague necessity': 'Required for verified/approved use where review is semantically required',
    'physical representation open': 'whether `DomainParty` is a physical supertype table, a typed read model, or a narrow compatibility registry',
    'snapshot persistence open': 'immutable snapshot projection persistence policy',
    'audit shapes open': 'final audit-event shapes for mapping approval, party merge/split, correction, and lifecycle transitions',
}
for name,tok in gap_evidence.items():
    check('gap evidence present: ' + name, tok in text)

for scope,label in [
    (['app','lib','db','tests/fixtures/v5','scripts','docs/evidence'],'frozen/product surfaces'),
    (['docs/legal-package','scripts/generate-legal-package.ts','scripts/validate-legal-package.ts','docs/contract-generation-inventory.json'],'controlled legal-package surface'),
]:
    d = run(['git','diff','--name-only','origin/devin/phase11-ancillary-election-consent..HEAD','--'] + scope)
    check(label + ' unchanged by compliance evidence commits', d.returncode == 0 and not d.stdout.strip(), d.stdout.strip()[:200])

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
