from pathlib import Path
import hashlib
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
REVIEWED_HEAD = '6d4d4f289b7cc1ef7bfcd52f175b31e3cc7629e3'
AUDIT_COMMIT = 'ade7807995bc7eb8bacd4f6e36155251374eb042'
GOLDEN_COMMIT = '933f732ec6388bc63650113d8d184170fdd8bcbc'
GINO_NOTE_COMMIT = '7be455dd646d843e87f60a1c20c3039d2f2b1ae0'
GINO_RESPONSE_COMMIT = '2b74df50913f5c934fec1116f9363581aa877832'
MECHANICS_COMMIT = 'd73a82ce3aa1b9142ebd999cfd66c2385263435e'
AUDIT_MD = 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.md'
AUDIT_JSON = 'lane-evidence/qa-engineer/fixture-hallucination-vector-audit-2026-12-18.json'
GOLDEN_MD = 'lane-evidence/qa-engineer/golden-harness-anticircularity-review-2026-12-18.md'
GOLDEN_JSON = 'lane-evidence/qa-engineer/golden-harness-anticircularity-review-2026-12-18.json'
GINO_NOTE = 'lane-evidence/gino/g1-anti-circularity-design-note.md'
GINO_RESPONSE = 'lane-evidence/gino/g1-anticircularity-qa-review-response.md'
MECHANICS_MD = 'lane-evidence/qa-engineer/fixture-money-representation-enforcement-mechanics-2026-12-18.md'
MONEY_PATCH = 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch'
WIRING_PATCH = 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch'
MANIFEST = 'lane-evidence/compliance/v5-oracle-manifest-compliance-pin-2026-12-17.json'
PRIOR_REVIEW = 'lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md'
HARNESS = 'tests/helpers/v5-golden-fixtures.ts'
HARNESS_TEST = 'tests/unit/v5-golden-fixture-harness.test.ts'
EXPECTED = {
    AUDIT_MD: ('4d22b256ec799674e003381e88ea89d7ae28e1bced3e3b23f56c911214299ee8', 7199, 64),
    AUDIT_JSON: ('14cfb08324726ff5c49dd8a4e19f2c18d68d9e3e1d5c77099da6bf3c42b0bbd0', 5889, 83),
    GOLDEN_MD: ('0141e77ea9b90b1208cfc170c41ab17920cd59203cf0be7acd78378b5397a11b', 4405, 46),
    GOLDEN_JSON: ('94e590895b6c22d69c77b82ea656e9da3ba4ea43387d2231035d5f6a8e7c3fef', 3874, 46),
    GINO_NOTE: ('38cea9cf8e2150476a0e1154ced246654942676013b44ce597c8f980a91d3f88', 2963, 21),
    GINO_RESPONSE: ('301c25dc6f32c5935b24e71e8327849e2a410267589984f5b546dc5c00629dca', 2596, 24),
    MECHANICS_MD: ('f9642e83d3ac7a06d6a241a63b8327e43236186514215f9f072bc600093b4bba', 8982, 58),
    MONEY_PATCH: ('1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef', 26663, 564),
    WIRING_PATCH: ('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb', 1438, 34),
    MANIFEST: ('850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737', 1131, 28),
    PRIOR_REVIEW: ('6c79754995fa6a612e9fcac8f9a658172ed4209681b87ecdaeb4b61b296988dc', 25364, 226),
    HARNESS: ('34691e8c7913addda79b175f8a8aa6982a7c3a6a1034e528306d0a25dfa45724', 15529, 374),
    HARNESS_TEST: ('a80ef835fb1e96b1a5b9bede385c8c412ec8fa11a9e84f4af5112d35a43524bb', 12907, 260),
}
MONEY_KEYS = [
    'annual_usd', 'monthly_usd', 'addon_mrr', 'blended_monthly', 'combined_annualized',
    'core_arr', 'core_mrr', 'gmv', 'share_before_adjustments', 'annualized_if_sustained',
    'capacity_value_not_necessarily_cash', 'gross_economic_benefit', 'net_economic_benefit',
    'net_contribution', 'cash_collection', 'new_revenue', 'gross_wages', 'labor_cost',
    'modeled_profit', 'carrier_contribution', 'carrier_retention', 'owner_gross'
]
OUT = Path(__file__).resolve().parent / 'fixture-anticircularity-doctrine-probe.txt'
checks = []

def git(args):
    return subprocess.run(['git'] + args, cwd=ROOT, capture_output=True)

def show(rev, path):
    cp = git(['show', f'{rev}:{path}'])
    if cp.returncode != 0:
        raise RuntimeError(cp.stderr.decode('utf-8', errors='replace'))
    return cp.stdout

def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))

blobs = {}
for path, (digest, byte_len, line_len) in EXPECTED.items():
    blob = show(REVIEWED_HEAD, path)
    blobs[path] = blob
    check(path + ' sha256 exact', hashlib.sha256(blob).hexdigest() == digest, hashlib.sha256(blob).hexdigest())
    check(path + ' LF only', b'\r' not in blob, 'cr=' + str(blob.count(b'\r')))
    check(path + ' byte length exact', len(blob) == byte_len, str(len(blob)))
    check(path + ' line count exact', len(blob.splitlines()) == line_len, str(len(blob.splitlines())))
    try:
        blob.decode('utf-8')
        utf8 = True
    except UnicodeDecodeError:
        utf8 = False
    check(path + ' valid utf8', utf8)

audit = blobs[AUDIT_MD].decode('utf-8')
auditj = json.loads(blobs[AUDIT_JSON].decode('utf-8'))
golden = blobs[GOLDEN_MD].decode('utf-8')
goldenj = json.loads(blobs[GOLDEN_JSON].decode('utf-8'))
note = blobs[GINO_NOTE].decode('utf-8')
response = blobs[GINO_RESPONSE].decode('utf-8')
mechanics = blobs[MECHANICS_MD].decode('utf-8')
patch = blobs[MONEY_PATCH].decode('utf-8')
prior = blobs[PRIOR_REVIEW].decode('utf-8')
harness = blobs[HARNESS].decode('utf-8')
test = blobs[HARNESS_TEST].decode('utf-8')
manifest = json.loads(blobs[MANIFEST].decode('utf-8'))

for commit, paths in [
    (AUDIT_COMMIT, [AUDIT_JSON, AUDIT_MD]),
    (GOLDEN_COMMIT, [GOLDEN_JSON, GOLDEN_MD, 'lane-evidence/qa-engineer/heartbeats.md']),
    (GINO_NOTE_COMMIT, [GINO_NOTE, 'lane-evidence/gino/heartbeats.md']),
    (GINO_RESPONSE_COMMIT, [GINO_RESPONSE, 'lane-evidence/gino/heartbeats.md']),
    (MECHANICS_COMMIT, [MECHANICS_MD]),
]:
    cp = git(['diff', '--name-only', f'{commit}^', commit])
    changed = sorted(x for x in cp.stdout.decode().splitlines() if x)
    check(commit[:8] + ' changes expected lane evidence only', changed == sorted(paths), ';'.join(changed))
    controlled = [p for p in changed if p.startswith(('app/', 'lib/', 'db/', 'tests/', 'scripts/', 'legal-package/'))]
    check(commit[:8] + ' touches zero controlled surfaces', not controlled, ';'.join(controlled))

for name, needle in [
    ('audit taxonomy class A input specification', 'Input-specification fixtures'),
    ('audit taxonomy class D machinery output shaped', 'Machinery-output-shaped artifacts'),
    ('audit HV1 originating circular agreement', 'fixture/producer circular agreement'),
    ('audit HV1 remediated by real emitter', 'emit-environment-attestation.mjs'),
    ('audit HV2 unverified evaluation metadata', 'unverified evaluation metadata'),
    ('audit HV3 host checkout bytes', 'derivation machinery hashes host checkout bytes'),
    ('audit HV3 recommends normalize-or-refuse', 'normalize-or-refuse non-LF input bytes'),
    ('audit positive g14 byte identical', 'reproduces the committed artifact **byte-identically**'),
    ('audit honest labels insufficient', 'honest labels do not break circular fixture/producer agreement'),
    ('audit consumer citation discipline', 'fixture-member validation may prove parser/logic correctness, never production existence'),
    ('audit validator stubs legitimate', 'validator-input stubs are legitimate class C'),
    ('audit QA estate clean', 'No machinery-output-representation artifact exists in the QA estate unverified against a real emitter'),
    ('audit generalized rule conjunctive', 'The complete rule is conjunctive'),
    ('audit machine produced or verified limb', 'machine-produced or machine-verified artifacts'),
    ('audit citation discipline limb', 'consumer-citation discipline binding each validation result'),
    ('audit no product mutation boundary', 'No product, test, script, fixture, seed, or database state was mutated'),
]:
    check(name, needle in audit)
check('audit machine json schema versioned', auditj.get('schemaVersion') == 'qa-fixture-hallucination-vector-audit-v1')
check('audit machine json findings include HV1 HV2 HV3', {'HV-1','HV-2','HV-3'}.issubset({x.get('id') for x in auditj.get('findings', [])}))

for name, needle in [
    ('golden review exact harness commit', '6005bce'),
    ('golden review expectation verbatim copy', 'copied **verbatim**'),
    ('golden review no canonical representation', 'no canonical representation'),
    ('golden review deep strict type sensitive', 'isDeepStrictEqual'),
    ('golden review integer helpers unwired', 'not wired into the golden comparison path'),
    ('golden review JS float hole', 'JavaScript cannot distinguish integer arithmetic from float arithmetic'),
    ('golden AC1 loader gap', 'AC-1 — loader does not enforce canonical monetary representation'),
    ('golden AC1 circular value space', 'circular agreement in value-space'),
    ('golden AC2 negative space gap', 'AC-2 — no negative-space self-test'),
    ('golden AC positive narrow corrective', 'AC-POSITIVE — the corrective is narrow, not a redesign'),
    ('golden loader enforcement corrective', 'Loader enforcement'),
    ('golden permanent negative probe corrective', 'Permanent negative-space probe'),
    ('golden doctrine decision boundary', 'doctrine/compliance'),
    ('golden analysis only boundary', 'Analysis only. No product/test/script mutation'),
]:
    check(name, needle in golden)
check('golden machine findings AC1 AC2 positive', {'AC-1','AC-2','AC-POSITIVE'} == {x.get('id') for x in goldenj.get('findings', [])})
check('golden machine corrective elements count 3', len(goldenj.get('correctiveDesign', {}).get('elements', [])) == 3)
check('golden machine says representation policy belongs doctrine compliance', 'representation policy decision belongs to doctrine/compliance' in goldenj.get('correctiveDesign', {}).get('elements', [])[2])

for name, needle in [
    ('gino note class A correct class', 'Golden fixtures are Class A'),
    ('gino note external oracle anti circularity', 'the oracle is external'),
    ('gino note R2 bare number must fail', 'bare-number-correct-cents handlers must FAIL'),
    ('gino note harness pass limited meaning', 'never production correctness of the finance engine against real money'),
    ('gino note R3 oracle pair watch', 'probe R3'),
    ('gino response adopts QA gaps', 'QA\'s two-element gap analysis ADOPTED'),
    ('gino response R4 armed', 'R4 armed'),
    ('gino response standing witness stronger', 'standing'),
    ('gino response integration R2 complementary', 'integration-level'),
]:
    check(name, needle in note or needle in response)


for name, needle in [
    ('mechanics exact decision input boundary', 'decision input only'),
    ('mechanics representation policy compliance doctrine', 'Compliance/CTO doctrine decisions'),
    ('mechanics json integral identity fact', '`JSON.parse("1")` and `JSON.parse("1.0")` produce the identical double'),
    ('mechanics whole unit invisibility fact', 'invisible for exactly the most common money case'),
    ('mechanics float arithmetic inexact fact', '`0.1 + 0.2 !== 0.3`'),
    ('mechanics integer cents exact fact', 'Integer cents are exact in doubles up to 2^53'),
    ('mechanics reviver lexical blindness fact', 'reviver callbacks cannot see source representation'),
    ('mechanics numeric cents invisible row', '**No — invisible for integral values**'),
    ('mechanics tagged object visible row', 'unit-tagged object'),
    ('mechanics three exact decision questions', 'three exact questions'),
    ('mechanics asks encoding question', '**Which encoding**'),
    ('mechanics asks enforcement layer question', '**Which enforcement layer**'),
    ('mechanics asks integral residual question', '**Whether the integral-float residual is closed or explicitly accepted**'),
    ('mechanics no oracle contents boundary', 'No fixture contents, confidential or otherwise, were inspected'),
]:
    check(name, needle in mechanics)

check('current harness canonical expectation is verbatim wrapper', 'export function canonicalV5Expectation(fixtureCase: GoldenFixtureCase): Record<string, unknown> {\n  return canonicalGoldenExpectation(fixtureCase);\n}' in harness)
check('current harness copies expected object verbatim', 'Object.assign(expectation, fixtureCase.expected);' in harness)
check('current harness copies expected star keys verbatim', 'expectation[normalizedKey] = value;' in harness)
check('current harness uses deep strict equality', 'isDeepStrictEqual(actual, expected)' in harness)
check('current harness exact cent helper exists', 'export function assertExactIntegerCents' in harness)
check('current harness lacks money key registry', 'V5_MONEY_EXPECTATION_KEYS' not in harness)
check('current harness lacks exact money actual validator', 'assertV5ExactMoneyActual' not in harness)
check('current harness lacks oracle manifest loader', 'loadV5OracleManifest' not in harness)
check('current harness test lacks wrong representation money witness', 'exact tagged integer-cent money objects' not in test and 'unitless floats' not in test)
check('oracle manifest product path absent at reviewed head', git(['cat-file','-e',REVIEWED_HEAD+':tests/fixtures/v5/oracle-manifest.json']).returncode != 0)

check('money patch adds controlled money key registry', 'export const V5_MONEY_EXPECTATION_KEYS' in patch)
for key in MONEY_KEYS:
    check('money patch key includes ' + key, "'" + key + "'" in patch)
check('money key doctrine inventory exactly 22 keys', len(MONEY_KEYS) == 22)
check('money patch exact cents type tagged', "Readonly<{ unit: 'usd_cents'; cents: number }>" in patch)
check('money patch exact decimal parse integer arithmetic', 'major * 100 + fraction' in patch and 'padEnd(2' in patch)
check('money patch rejects beyond two fractional digits', 'at most two fractional digits' in patch)
check('money patch rejects unsafe cents', 'safe integer cent amount' in patch)
check('money patch canonicalizes expectations', 'canonicalizeV5MoneyExpectations' in patch)
check('money patch validates handler actual money representation', 'assertV5ExactMoneyActual' in patch)
check('money patch forbids unitless money actuals', 'unitless numbers and floating-point approximations are prohibited' in patch)
check('money patch wires validation into V5 runner', 'validateActual: (actual, expected) => assertV5ExactMoneyActual(actual, expected)' in patch)
check('money patch permanent negative control exists', 'requires adapters to return exact tagged integer-cent money objects rather than unitless floats' in patch)
check('money patch negative raw handlers become handler-error', 'rawResults.every((result) => result.status === \'handler-error\')' in patch)
check('money patch exact handlers pass positive control', "exactResults.map((result) => result.status)).toEqual(Array(12).fill('passed'))" in patch)
check('money patch oracle pinning machinery exists', 'V5_REQUIRE_ORACLE_MANIFEST' in patch and 'V5_ORACLE_MANIFEST_VERSION' in patch)
check('wiring patch exact product manifest destination', 'tests/fixtures/v5/oracle-manifest.json' in blobs[WIRING_PATCH].decode('utf-8'))

check('manifest schema exact', manifest.get('schemaVersion') == 'v5-oracle-manifest/v1')
check('manifest version exact', manifest.get('manifestVersion') == '2026-12-17.compliance-pin.v1')
check('manifest approved', manifest.get('approvalStatus') == 'approved')
check('manifest pins exactly two oracle documents', len(manifest.get('documents', [])) == 2)
check('manifest reference digest exact', any(d.get('documentId') == 'v5.reference-test-fixtures' and d.get('sha256') == '706187379dda34ea5db1a153099185916551b2888a07a8ab0a4eb208b5dfec8c' and d.get('byteLength') == 3024 for d in manifest.get('documents', [])))
check('manifest golden digest exact', any(d.get('documentId') == 'v4.golden-fixture-spec' and d.get('sha256') == '535b9802c959615096d07c0fc628f7bfb6c3808b72bd357c7e7927a9afa4e1d3' and d.get('byteLength') == 3451 for d in manifest.get('documents', [])))
check('prior compliance review canon fit money patch', 'Compliance canon-fit PASS for the exact patch' in prior)
check('prior compliance review exact tagged cents', "{ unit: 'usd_cents', cents: <safe integer> }" in prior)
check('prior compliance review operational only after landing', 'Operational pass only after exact landing' in prior)
check('prior compliance review manifest hash exact', '850e27524b38885d660a7ba2844029e483443a1bfebf47f418596ba33593e737' in prior)
check('prior compliance review confidential boundary', 'no confidential oracle content is copied into the repository' in prior)

passed = sum(1 for _, ok, _ in checks if ok)
failed = [(n, d) for n, ok, d in checks if not ok]
lines = [
    'Fixture-hallucination/anti-circularity doctrine canon-review mechanical probe',
    f'reviewed_head={REVIEWED_HEAD}',
    f'audit_commit={AUDIT_COMMIT}',
    f'golden_review_commit={GOLDEN_COMMIT}',
    f'gino_note_commit={GINO_NOTE_COMMIT}',
    f'gino_response_commit={GINO_RESPONSE_COMMIT}',
    f'mechanics_commit={MECHANICS_COMMIT}',
    f'audit_sha256={EXPECTED[AUDIT_MD][0]}',
    f'golden_review_sha256={EXPECTED[GOLDEN_MD][0]}',
    f'money_patch_sha256={EXPECTED[MONEY_PATCH][0]}',
    f'manifest_sha256={EXPECTED[MANIFEST][0]}',
    f'mechanics_sha256={EXPECTED[MECHANICS_MD][0]}',
    f'checks_passed={passed}/{len(checks)}',
]
if failed:
    lines.append('failures:')
    lines.extend(f'- {n} {d}' for n, d in failed)
OUT.write_text('\n'.join(lines) + '\n', encoding='utf-8', newline='\n')
print('\n'.join(lines))
sys.exit(1 if failed else 0)
