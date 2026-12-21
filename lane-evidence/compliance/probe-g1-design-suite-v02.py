from pathlib import Path
import hashlib
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
run_out = OUT / 'g1-design-suite-v02-probe.txt'
err_out = OUT / 'g1-design-suite-v02-probe-stderr.txt'
exit_file = OUT / 'g1-design-suite-v02-probe-exit.txt'
checks = []
errors = []

def run(cmd):
    return subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, encoding='utf-8', errors='replace')

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))
    if not ok:
        errors.append(name + (': ' + detail if detail else ''))

DESIGN = '05255884a88cc541913fde53d8531a123f42e6d0'
TIP = '7f91854c9f9b82b55c773ae238eb764d5254d254'
FILES = {
    'grammar': ('docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md', 555, '46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e', 33312),
    'source': ('docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md', 542, 'b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d', 34390),
    'entity': ('docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md', 432, 'bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72', 37622),
    'resolver': ('docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md', 456, 'a487f55413124a2a6613cef980410bd559b757f634c080277c4ac8d60de11a5c', 35615),
}
texts = {}
check('off-integration branch tip exact', run(['git','rev-parse','origin/devin/g1-domain-contract-v02-hardening']).stdout.strip() == TIP, run(['git','rev-parse','origin/devin/g1-domain-contract-v02-hardening']).stdout.strip())
for key,(path,lines_expected,sha_expected,bytes_expected) in FILES.items():
    show = run(['git','show',DESIGN + ':' + path])
    raw = show.stdout.encode('utf-8') if show.returncode == 0 else b''
    lf = raw.replace(b'\r\n', b'\n')
    text = lf.decode('utf-8', errors='replace')
    texts[key] = text
    check(key + ' retrievable at design SHA', show.returncode == 0, show.stderr.strip())
    check(key + ' line count exact', len(lf.splitlines()) == lines_expected, str(len(lf.splitlines())))
    check(key + ' canonical LF sha exact', hashlib.sha256(lf).hexdigest() == sha_expected, hashlib.sha256(lf).hexdigest())
    check(key + ' canonical LF bytes exact', len(lf) == bytes_expected, str(len(lf)))
    check(key + ' absent on integration HEAD', run(['git','cat-file','-e','HEAD:' + path]).returncode != 0)

# v0.3 exact artifacts unchanged.
for path,sha_expected in [
    ('docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md','373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2'),
    ('docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md','52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec'),
]:
    show = run(['git','show',DESIGN + ':' + path])
    lf = show.stdout.encode('utf-8').replace(b'\r\n', b'\n') if show.returncode == 0 else b''
    check('unchanged v0.3 artifact ' + path.split('/')[-1], hashlib.sha256(lf).hexdigest() == sha_expected, hashlib.sha256(lf).hexdigest())

# Pin chain.
check('source pins grammar hash', '46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e' in texts['source'])
check('entity pins grammar hash', '46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e' in texts['entity'])
check('entity pins source hash', 'b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d' in texts['entity'])
check('resolver pins grammar hash', '46104081ed3ddf7dbe36182c680bd19543f9f23ae5453f2d2476008592423a6e' in texts['resolver'])
check('resolver pins source hash', 'b1b94ebee37bdda25e7fb9d0eceb2093b36ab31d6812a36a94ef5780c0a7af7d' in texts['resolver'])
check('resolver pins entity hash', 'bc67cc65bdf39ca115ff1f5c7dd5ae99c923777c7cee156feab3da7d79f69b72' in texts['resolver'])

positive = {
    'grammar canonical RFC8785': ('grammar','RFC 8785/JCS'),
    'grammar microsecond UTC': ('grammar','Exactly microsecond precision is canonical'),
    'grammar inclusive-exclusive': ('grammar','inclusive-start/exclusive-end'),
    'grammar actor refs': ('grammar','interface ActorRef'),
    'grammar provenance': ('grammar','EvidenceProvenanceClass'),
    'grammar artifact matrix': ('grammar','HS-ARTIFACT-MATRIX-1'),
    'grammar relationship derivation': ('grammar','DerivedRelationshipFact'),
    'source review artifact typed': ('source','reviewArtifactRef: ReviewArtifactRef | null'),
    'source correction congruence': ('source','Envelope-level `correctionOf` and payload-specific correction references must be congruent'),
    'source exact units': ('source','unitless, floating-point, or ambiguous money fails closed'),
    'source temporal enforcement': ('source','Source evidence outside the requested valid time must not satisfy dependent domain facts or gates'),
    'entity capacity assignment': ('entity','interface PartyCapacityAssignment'),
    'entity role occupancy': ('entity','interface PartyRoleOccupancy'),
    'entity overlap tuple': ('entity','`(organizationId, layer, scopeRef, validInterval)`'),
    'entity derived separation': ('entity','asserted-evidence edge'),
    'entity no vague applicability': ('entity','there is no discretionary applicability escape'),
    'entity access retention': ('entity','Sensitive evidence access, audit, retention, and privacy lifecycle'),
    'resolver canonical subject': ('resolver','subjectRef: CanonicalSubjectRef'),
    'resolver actor': ('resolver','actor: ActorRef'),
    'resolver fact identity': ('resolver','Fact identity is the controlled tuple'),
    'resolver NA governed': ('resolver','`not_applicable` is itself a governed fact/decision'),
    'resolver digest schema': ('resolver','HS-SNAPSHOT-DIGEST-1'),
    'resolver access audit': ('resolver','Read/replay audit lineage is required when sensitive dimensions are accessed'),
    'resolver persistence lifecycle': ('resolver','Persisted snapshots are immutable/versioned projections'),
}
for name,(key,tok) in positive.items():
    check('positive token: ' + name, tok in texts[key])

for forbidden in ['TODO','FIXME','confidential oracle values','5,995','8,750','3,450','12,500']:
    for key,text in texts.items():
        check('forbidden absent in '+key+': '+forbidden, forbidden not in text)

# Gap evidence for residual review.
check('vocab registry type aliases are strings', 'type ControlledDimensionKey = string;' in texts['grammar'])
check('vocab registry storage open', 'exact vocabulary registry storage/versioning mechanism' in texts['grammar'])
check('scope value remains raw string', 'scopeValue: string;' in texts['grammar'])
party_block = re.search(r'intrinsic `partyKind` \(([^)]+)\)', texts['entity'])
check('party kind block present', bool(party_block))
if party_block:
    check('party kind omits unknown_or_unresolved', 'unknown' not in party_block.group(1).lower(), party_block.group(1))
check('derived input evidence ids raw strings', 'inputRelationshipEvidenceIds: string[];' in texts['grammar'])
check('derived value present but generic unknown', 'derivedValue: unknown;' in texts['grammar'])
digest_sentence = 'Derivation digest is `HS-CANON-JSON-1` SHA-256 over the exact input evidence IDs/revisions/artifact hashes, derivation policy/version, valid/observation times, and canonical subject identity.'
check('derivation digest sentence exact', digest_sentence in texts['grammar'])
check('derivation digest omits derivedValue in sentence', 'derivedValue' not in digest_sentence)
check('resolver unauthorized is request error', 'unauthorized purpose/scope access' in texts['resolver'])
check('resolver exclusion/redaction alternative present', 'excluded/redacted according to the access policy' in texts['resolver'])
check('dimension resolution has no redacted state', "'redacted'" not in texts['resolver'] and "'suppressed'" not in texts['resolver'])
check('request audit ref circularity token', 'requestAuditRef' in texts['resolver'])

# Frozen/controlled surfaces unaffected by compliance work.
for scope,label in [
    (['app','lib','db','tests/fixtures/v5','scripts','docs/evidence'],'frozen/product surfaces'),
    (['docs/legal-package','scripts/generate-legal-package.ts','scripts/validate-legal-package.ts','docs/contract-generation-inventory.json'],'controlled legal-package surface'),
]:
    d = run(['git','diff','--name-only','origin/devin/phase11-ancillary-election-consent..HEAD','--'] + scope)
    check(label + ' unchanged by compliance evidence commits', d.returncode == 0 and not d.stdout.strip(), d.stdout.strip()[:200])

lines=[]
for name,ok,detail in checks:
    lines.append(('PASS' if ok else 'FAIL')+' '+name+((' — '+detail) if detail and not ok else ''))
passed=sum(1 for _,ok,_ in checks if ok)
lines.append(f'passed={passed}/{len(checks)}')
run_out.write_text('\n'.join(lines)+'\n',encoding='utf-8',newline='\n')
err_out.write_text('\n'.join(errors)+'\n',encoding='utf-8',newline='\n')
exit_file.write_text('0' if not errors else '1',encoding='ascii')
print('\n'.join(lines))
raise SystemExit(0 if not errors else 1)
