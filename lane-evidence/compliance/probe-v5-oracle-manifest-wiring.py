from pathlib import Path
import hashlib
import json
import re
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
out_dir = Path(__file__).resolve().parent
proposal_path = root / 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md'
patch_path = root / 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch'
validation_path = root / 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-validation-2026-12-17.json'
machinery_path = root / 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch'
manifest_path = out_dir / 'v5-oracle-manifest-compliance-pin-2026-12-17.json'
gino_path = root / 'lane-evidence/gino/g1-oracle-manifest-r1-satisfaction.md'
review_path = out_dir / 'g1-dom00-oracle-hardening-canon-review-2026-12-17.md'
currentness_path = out_dir / 'v5-oracle-manifest-wiring-currentness-2026-12-17.txt'
ref_path = Path('C:/Users/scara/v5-docs/v5/08_Reference_Test_Fixtures.json')
golden_path = Path('C:/Users/scara/v5-docs/v4/07_Golden_Fixtures.md')

checks = []
def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

def lf_bytes(path):
    return path.read_bytes().replace(bytes([13,10]), bytes([10])) if path.exists() else b''

def run(args):
    return subprocess.run(args, cwd=root, text=True, encoding='utf-8', errors='replace', capture_output=True)

proposal = proposal_path.read_text(encoding='utf-8') if proposal_path.exists() else ''
patch_bytes = lf_bytes(patch_path)
patch = patch_bytes.decode('utf-8') if patch_bytes else ''
machinery_bytes = lf_bytes(machinery_path)
machinery = machinery_bytes.decode('utf-8') if machinery_bytes else ''
manifest_bytes = lf_bytes(manifest_path)
gino = gino_path.read_text(encoding='utf-8') if gino_path.exists() else ''
prior_review = review_path.read_text(encoding='utf-8') if review_path.exists() else ''
currentness = currentness_path.read_text(encoding='utf-8') if currentness_path.exists() else ''

check('QA wiring proposal exists', proposal_path.exists())
check('QA wiring patch exists', patch_path.exists())
check('QA validation artifact exists', validation_path.exists())
check('proposal says patch is not landed', 'not landed' in proposal)
check('proposal frames patch as freeze-compliant batch input only', 'freeze-compliant batch input only' in proposal)
check('proposal cites compliance canonical manifest sha', '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737' in proposal)
check('proposal scopes approval to synthetic-validation oracle identity only', 'synthetic-validation oracle identity only' in proposal)
check('proposal states manifest alone is inert without machinery', 'manifest file alone is inert' in proposal)
check('proposal requires governed batch/independent review', 'independent pre-landing PASS review' in proposal)

patch_sha = hashlib.sha256(patch_bytes).hexdigest()
check('wiring patch canonical LF sha256 exact', patch_sha == '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb', patch_sha)
check('wiring patch canonical byte length exact', len(patch_bytes) == 1438, str(len(patch_bytes)))
check('wiring patch line count exact', len(patch.splitlines()) == 34, str(len(patch.splitlines())))
targets = re.findall(r'^diff --git a/(\S+) b/\S+$', patch, re.M)
check('wiring patch targets exactly product oracle manifest path', targets == ['tests/fixtures/v5/oracle-manifest.json'], ','.join(targets))
check('wiring patch does not touch machinery source files', not any(t in {'scripts/validate-v5-reference-fixtures.ts','tests/helpers/v5-golden-fixtures.ts','tests/unit/v5-golden-fixture-harness.test.ts'} for t in targets))
check('wiring patch does not touch app/lib/db/legal surfaces', not any(t.startswith(('app/','lib/','db/','legal-package/')) for t in targets))
check('wiring patch declares expected canonical blob id', '1785995f0682977dc5f18bff4e64c0ba1c7e60ff' in patch)

added = []
in_hunk = False
for line in patch.splitlines():
    if line.startswith('@@'):
        in_hunk = True
        continue
    if in_hunk and line.startswith('+'):
        added.append(line[1:])
recon = ('\n'.join(added) + '\n').encode('utf-8') if added else b''
check('patch added-line reconstruction exists', bool(recon))
check('patch reconstruction exactly matches compliance manifest bytes', recon == manifest_bytes)
check('patch reconstruction canonical sha/bytes exact', hashlib.sha256(recon).hexdigest() == '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737' and len(recon) == 1131)
check('compliance manifest canonical sha/bytes exact', hashlib.sha256(manifest_bytes).hexdigest() == '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737' and len(manifest_bytes) == 1131)

manifest = None
try:
    manifest = json.loads(manifest_bytes.decode('utf-8'))
except Exception:
    pass
check('compliance manifest parses as JSON', isinstance(manifest, dict))
if isinstance(manifest, dict):
    docs = manifest.get('documents', [])
    check('manifest schema/version/approval exact', manifest.get('schemaVersion') == 'v5-oracle-manifest/v1' and manifest.get('manifestVersion') == '2026-12-17.compliance-pin.v1' and manifest.get('approvalStatus') == 'approved')
    check('manifest has exactly two pinned oracle documents', len(docs) == 2)
    check('manifest approval owner is narrowly scoped', all('synthetic-validation oracle identity only' in str(d.get('approvalOwner','')) for d in docs if isinstance(d, dict)))
    check('manifest initial supersession lineage explicit empty', all(d.get('supersedes') == [] for d in docs if isinstance(d, dict)))

mach_sha = hashlib.sha256(machinery_bytes).hexdigest()
check('machinery patch canonical sha exact', mach_sha == '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef', mach_sha)
check('machinery patch recognizes product manifest candidate path', 'tests/fixtures/v5/oracle-manifest.json' in machinery)
check('machinery patch implements required-manifest mode', 'V5_REQUIRE_ORACLE_MANIFEST' in machinery)
check('machinery patch implements manifest-version pinning', 'V5_ORACLE_MANIFEST_VERSION' in machinery)
check('machinery patch implements oracle sha mismatch fail-closed', 'approved oracle sha256 mismatch' in machinery)
check('machinery patch implements oracle byteLength mismatch fail-closed', 'approved oracle byteLength mismatch' in machinery)
check('machinery patch implements manifest version mismatch fail-closed', 'approved oracle manifest version mismatch' in machinery)

for label, args in [
    ('wiring patch apply-check passes at reviewed tree', ['git','apply','--check','lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch']),
    ('machinery patch apply-check passes at reviewed tree', ['git','apply','--check','lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch']),
    ('combined machinery+wiring apply-check passes at reviewed tree', ['git','apply','--check','lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch','lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch']),
]:
    r = run(args)
    check(label, r.returncode == 0, (r.stderr or r.stdout).strip()[:120])

check('product oracle manifest target absent on integration', not (root / 'tests/fixtures/v5/oracle-manifest.json').exists())
base_ancestor = run(['git','merge-base','--is-ancestor','872d6e4e644dbb3960296fa0d9555161db00a60c','HEAD'])
check('QA composition base is ancestor of reviewed head', base_ancestor.returncode == 0)

validation = None
try:
    validation = json.loads(validation_path.read_text(encoding='utf-8'))
except Exception:
    pass
check('QA machine validation artifact parses', isinstance(validation, dict))
if isinstance(validation, dict):
    pm = validation.get('productManifest', {})
    val = validation.get('validation', {})
    harness = val.get('compositionHarnessTests', {})
    required = val.get('requiredModeRealSourceValidation', {})
    wrong = val.get('wrongVersionNegativeControl', {})
    check('QA artifact says exact canonical copy', pm.get('exactCanonicalCopy') is True)
    check('QA artifact records composition typecheck pass', val.get('compositionTypecheck') == 'pass')
    check('QA artifact records harness 19/19 pass', harness.get('status') == 'pass' and harness.get('passed') == 19 and harness.get('total') == 19)
    check('QA artifact records required-mode validation pass', required.get('status') == 'pass' and required.get('oracleManifestSourceKind') == 'repository' and required.get('manifestVersionPinned') is True)
    check('QA artifact records wrong-version negative control', wrong.get('status') == 'pass-as-failure-control' and wrong.get('exitCode') == 1)
    check('QA artifact does not claim domain handlers', 'no domain handlers' in validation.get('nonClaims', []))

check('Gino corroborates exact digest concordance', 'Digest concordance — exact on all four independent signals' in gino)
check('Gino limits satisfaction to approval-chain level', 'R1 probe satisfied at approval-chain level' in gino)
check('prior compliance review requires exact landing and post-landing validation', 'exact landing/wiring conditions' in prior_review and 'post-landing validation' in prior_review)
check('prior compliance review identifies product manifest path', 'tests/fixtures/v5/oracle-manifest.json' in prior_review)

confidential_hits = 0
oracle_descriptions = []
if ref_path.exists():
    try:
        data = json.loads(ref_path.read_text(encoding='utf-8'))
        oracle_descriptions = [str(c.get('description','')) for c in data.get('cases',[])]
    except Exception:
        pass
if golden_path.exists():
    for line in golden_path.read_text(encoding='utf-8').splitlines():
        line = line.strip()
        if len(line) >= 40 and line in patch:
            confidential_hits += 1
for desc in oracle_descriptions:
    if len(desc) >= 20 and desc in patch:
        confidential_hits += 1
check('wiring patch copies no long confidential oracle lines/descriptions', confidential_hits == 0, 'hits=' + str(confidential_hits))

for idx, label in [(1,'V5 fixture harness/helper controlled scope'),(2,'product oracle-manifest target absent'),(3,'contract-generation controlled scope'),(4,'controlled legal-package scope')]:
    check(f'currentness command {idx} verifies {label}', f'## command {idx}:' in currentness and f'# end command {idx} output;' in currentness)
check('mechanical currentness scan exit zero', 'mechanical_scan_exit: 0' in currentness)
check('currentness notes wiring remains unlanded batch input', 'remains unlanded batch input' in currentness)

passed = sum(1 for _, ok, _ in checks if ok)
failed = len(checks) - passed
lines = [
    'V5 oracle-manifest wiring compliance probe',
    'confidential values are not emitted; only control labels, counts, approved hashes, and structural facts are reported',
    f'checks_passed: {passed}',
    f'checks_failed: {failed}',
    '',
]
for name, ok, detail in checks:
    lines.append(('PASS' if ok else 'FAIL') + ': ' + name + ((' — ' + detail) if detail else ''))
text = '\n'.join(lines) + '\n'
(out_dir / 'v5-oracle-manifest-wiring-probe.txt').write_text(text, encoding='utf-8')
print(text)
sys.exit(1 if failed else 0)
